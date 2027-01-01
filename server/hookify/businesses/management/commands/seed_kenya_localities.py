import csv
import io
import json
import re
import urllib.request
import zipfile

from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from businesses.models import Country, AdministrativeArea, Locality
from businesses.data.kenya_manual_localities import (
    KENYA_MANUAL_LOCALITIES,
)


GEONAMES_URL = "https://download.geonames.org/export/dump/KE.zip"

GEOBOUNDARIES_API = (
    "https://www.geoboundaries.org/api/current/"
    "gbOpen/KEN/ADM1/"
)

POPULATED_PLACE_CODES = {
    "PPL", "PPLA", "PPLA2", "PPLA3", "PPLA4",
    "PPLC", "PPLF", "PPLG", "PPLL", "PPLR", "PPLS",
}

CITY_CODES = {"PPLC", "PPLA"}
TOWN_CODES = {"PPLA2", "PPLA3", "PPLA4"}

VALID_LOCALITY_TYPES = {
    "city",
    "town",
    "municipality",
    "village",
    "other",
}


class Command(BaseCommand):
    help = (
        "Import Kenya localities using GeoNames, geoBoundaries "
        "and manually defined records. Existing countries and "
        "administrative areas are never created or modified."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--refresh",
            action="store_true",
            help="Redownload geographical datasets.",
        )
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Preview imports without writing database records.",
        )
        parser.add_argument(
            "--limit",
            type=int,
            default=0,
            help="Limit automatically imported GeoNames localities.",
        )

    # ========================================================
    # MAIN COMMAND
    # ========================================================

    def handle(self, *args, **options):
        self.dry_run = options["dry_run"]
        self.refresh = options["refresh"]
        self.limit = options["limit"]

        if self.limit < 0:
            raise CommandError("--limit cannot be negative.")

        cache_dir = (
            Path(settings.BASE_DIR)
            / ".cache"
            / "kenya_geodata"
        )
        cache_dir.mkdir(parents=True, exist_ok=True)

        geonames_path = cache_dir / "KE.zip"
        boundaries_path = cache_dir / "kenya_counties.geojson"

        self.stdout.write(
            self.style.NOTICE(
                "\nStarting Kenya locality import..."
            )
        )

        self.download_file(GEONAMES_URL, geonames_path)

        boundary_data = self.download_boundaries(
            boundaries_path
        )
        counties = self.load_counties(boundary_data)

        if len(counties) != 47:
            raise CommandError(
                f"Expected 47 county boundaries, received {len(counties)}."
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Loaded {len(counties)} county boundaries."
            )
        )

        country = self.get_country()

        county_records = self.prepare_county_records(
            country,
            counties,
        )

        if self.dry_run:
            self.import_manual_localities(county_records)
            self.import_localities(geonames_path, county_records)
        else:
            with transaction.atomic():
                self.import_manual_localities(county_records)
                self.import_localities(geonames_path, county_records)

        self.stdout.write(
            self.style.SUCCESS(
                "\nKenya locality import finished."
            )
        )

    # ========================================================
    # DOWNLOAD DATASETS
    # ========================================================

    def download_file(self, url, destination):
        if destination.exists() and not self.refresh:
            self.stdout.write(
                f"Using cached file: {destination.name}"
            )
            return

        self.stdout.write(f"Downloading: {url}")

        request = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Youpata-Kenya-Locality-Importer/1.0"
            },
        )

        try:
            with urllib.request.urlopen(
                request,
                timeout=180,
            ) as response:
                data = response.read()

            if not data:
                raise CommandError("Downloaded file is empty.")

            destination.write_bytes(data)

        except Exception as exc:
            raise CommandError(
                f"Could not download {url}: {exc}"
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Downloaded {destination.name}"
            )
        )

    def fetch_json(self, url):
        request = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Youpata-Kenya-Locality-Importer/1.0"
            },
        )

        with urllib.request.urlopen(
            request,
            timeout=180,
        ) as response:
            return json.loads(
                response.read().decode("utf-8")
            )

    def download_boundaries(self, destination):
        if destination.exists() and not self.refresh:
            self.stdout.write(
                "Using cached Kenya county boundaries."
            )

            try:
                return json.loads(
                    destination.read_text(encoding="utf-8")
                )
            except Exception as exc:
                raise CommandError(
                    f"Cached boundary file is invalid: {exc}"
                )

        self.stdout.write(
            "Fetching Kenya county boundary metadata..."
        )

        try:
            metadata = self.fetch_json(GEOBOUNDARIES_API)

            download_url = (
                metadata.get("gjDownloadURL")
                or metadata.get("simplifiedGeometryGeoJSON")
            )

            if not download_url:
                raise CommandError(
                    "geoBoundaries did not return a GeoJSON URL."
                )

            self.stdout.write(
                "Downloading county GeoJSON..."
            )

            geojson = self.fetch_json(download_url)

            destination.write_text(
                json.dumps(geojson),
                encoding="utf-8",
            )

            return geojson

        except Exception as exc:
            if isinstance(exc, CommandError):
                raise

            raise CommandError(
                f"Could not retrieve county boundaries: {exc}"
            )

    # ========================================================
    # COUNTY DATA
    # ========================================================

    def normalize_name(self, value):
        value = str(value or "").strip().lower()
        value = re.sub(r"\bcounty\b", "", value)
        value = re.sub(r"[^a-z0-9]+", "", value)

        # geoBoundaries may identify Tharaka-Nithi as Tharaka.
        # This alias is only for matching; it does not rename
        # or modify the database county.
        aliases = {
            "tharaka": "tharakanithi",
        }

        return aliases.get(value, value)

    def collect_coordinates(self, value, points):
        """Recursively collect GeoJSON coordinate pairs."""
        if (
            isinstance(value, list)
            and len(value) >= 2
            and isinstance(value[0], (int, float))
            and isinstance(value[1], (int, float))
        ):
            points.append(value)
            return

        if isinstance(value, list):
            for child in value:
                self.collect_coordinates(child, points)

    def load_counties(self, geojson):
        features = geojson.get("features", [])

        if not features:
            raise CommandError(
                "No county features found in GeoJSON."
            )

        counties = []

        for feature in features:
            properties = feature.get("properties", {})
            geometry = feature.get("geometry")

            county_name = (
                properties.get("shapeName")
                or properties.get("shapeName_1")
                or properties.get("NAME_1")
                or properties.get("name")
            )

            if not county_name or not geometry:
                continue

            points = []
            self.collect_coordinates(
                geometry.get("coordinates", []),
                points,
            )

            if not points:
                continue

            bounds = (
                min(point[0] for point in points),
                min(point[1] for point in points),
                max(point[0] for point in points),
                max(point[1] for point in points),
            )

            counties.append({
                "name": county_name.strip(),
                "normalized": self.normalize_name(county_name),
                "geometry": geometry,
                "bounds": bounds,
            })

        if not counties:
            raise CommandError(
                "Could not extract county names and geometries."
            )

        normalized_names = [
            county["normalized"] for county in counties
        ]

        if len(normalized_names) != len(set(normalized_names)):
            raise CommandError(
                "Duplicate county names found in boundary dataset."
            )

        return counties

    # ========================================================
    # GEOGRAPHIC MATCHING
    # ========================================================

    def point_in_ring(self, longitude, latitude, ring):
        inside = False
        count = len(ring)

        if count < 3:
            return False

        j = count - 1

        for i in range(count):
            xi, yi = ring[i][0], ring[i][1]
            xj, yj = ring[j][0], ring[j][1]

            intersects = (
                (yi > latitude) != (yj > latitude)
            ) and (
                longitude
                < (xj - xi)
                * (latitude - yi)
                / ((yj - yi) or 1e-15)
                + xi
            )

            if intersects:
                inside = not inside

            j = i

        return inside

    def point_in_polygon(self, longitude, latitude, rings):
        if not rings:
            return False

        if not self.point_in_ring(
            longitude,
            latitude,
            rings[0],
        ):
            return False

        for hole in rings[1:]:
            if self.point_in_ring(
                longitude,
                latitude,
                hole,
            ):
                return False

        return True

    def point_in_geometry(self, longitude, latitude, geometry):
        geometry_type = geometry.get("type")
        coordinates = geometry.get("coordinates", [])

        if geometry_type == "Polygon":
            return self.point_in_polygon(
                longitude,
                latitude,
                coordinates,
            )

        if geometry_type == "MultiPolygon":
            return any(
                self.point_in_polygon(
                    longitude,
                    latitude,
                    polygon,
                )
                for polygon in coordinates
            )

        return False

    def find_county(self, longitude, latitude, counties):
        matches = []

        for county in counties:
            min_lon, min_lat, max_lon, max_lat = county["bounds"]

            if not (
                min_lon <= longitude <= max_lon
                and min_lat <= latitude <= max_lat
            ):
                continue

            if self.point_in_geometry(
                longitude,
                latitude,
                county["geometry"],
            ):
                matches.append(county)

        if len(matches) != 1:
            return None

        return matches[0]

    # ========================================================
    # EXISTING COUNTRY AND COUNTIES
    # ========================================================

    def get_country(self):
        try:
            country = Country.objects.get(iso2_code="KE")
        except Country.DoesNotExist:
            raise CommandError(
                "Kenya country record does not exist. "
                "Create it before importing localities."
            )
        except Country.MultipleObjectsReturned:
            raise CommandError(
                "Multiple Kenya country records found. "
                "Resolve duplicates before importing."
            )

        self.stdout.write(
            f"Using existing country: {country.name}"
        )

        return country

    def prepare_county_records(self, country, counties):
        existing_areas = list(
            AdministrativeArea.objects.filter(
                country=country,
                area_type="county",
            )
        )

        existing = {}

        for area in existing_areas:
            normalized = self.normalize_name(area.name)

            if normalized in existing:
                raise CommandError(
                    f"Duplicate county records detected: {area.name}"
                )

            existing[normalized] = area

        records = {}
        missing_counties = []

        for county in counties:
            normalized = county["normalized"]
            area = existing.get(normalized)

            if area is None:
                missing_counties.append(county["name"])
                continue

            records[normalized] = {
                "name": area.name,
                "object": area,
            }

        if missing_counties:
            raise CommandError(
                "The following counties are missing from your "
                "database: " + ", ".join(missing_counties)
            )

        if len(records) != 47 or len(existing_areas) != 47:
            raise CommandError(
                "Expected exactly 47 existing county records. "
                f"Found {len(existing_areas)}."
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Verified all 47 existing counties. "
                "No country or county records will be created "
                "or modified."
            )
        )

        records["_county_features"] = counties

        return records

    # ========================================================
    # MANUAL LOCALITIES
    # ========================================================

    def import_manual_localities(self, county_records):
        created_count = 0
        existing_count = 0
        skipped_count = 0
        missing_counties = []

        self.stdout.write(
            self.style.NOTICE(
                "\nImporting manually defined localities..."
            )
        )

        for county_name, localities in KENYA_MANUAL_LOCALITIES.items():
            normalized = self.normalize_name(county_name)
            county_record = county_records.get(normalized)

            if county_record is None:
                missing_counties.append(county_name)
                continue

            if not isinstance(localities, list):
                raise CommandError(
                    f"Localities for {county_name} must be a list."
                )

            for item in localities:
                if not isinstance(item, dict):
                    raise CommandError(
                        f"Invalid manual locality entry in "
                        f"{county_name}: expected a dictionary."
                    )

                name = str(item.get("name", "")).strip()
                locality_type = item.get("locality_type")

                if not name:
                    skipped_count += 1
                    continue

                if locality_type not in VALID_LOCALITY_TYPES:
                    raise CommandError(
                        f"Invalid locality type '{locality_type}' "
                        f"for {name} in {county_name}."
                    )

                if self.dry_run:
                    self.stdout.write(
                        f"Would import: {name} → {county_name} "
                        f"({locality_type})"
                    )
                    continue

                administrative_area = county_record["object"]

                _, created = Locality.objects.get_or_create(
                    administrative_area=administrative_area,
                    name=name,
                    defaults={
                        "locality_type": locality_type,
                        "is_active": True,
                    },
                )

                if created:
                    created_count += 1
                else:
                    existing_count += 1

        if missing_counties:
            raise CommandError(
                "Manual locality data contains unknown counties: "
                + ", ".join(missing_counties)
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Manual localities created: {created_count}"
            )
        )
        self.stdout.write(
            f"Manual localities already existing: {existing_count}"
        )
        self.stdout.write(
            f"Manual localities skipped: {skipped_count}"
        )

    # ========================================================
    # AUTOMATIC LOCALITIES
    # ========================================================

    def get_locality_type(self, feature_code, population):
        if feature_code in CITY_CODES:
            return "city"

        if feature_code in TOWN_CODES:
            return "town"

        if population >= 10000:
            return "town"

        return "village"

    def get_geonames_data_file(self, archive):
        data_file = next(
            (
                name
                for name in archive.namelist()
                if Path(name).name.upper() == "KE.TXT"
            ),
            None,
        )

        if not data_file:
            raise CommandError(
                "KE.txt was not found in the GeoNames ZIP. "
                f"Available files: {archive.namelist()}"
            )

        return data_file

    def import_localities(self, zip_path, county_records):
        county_features = county_records["_county_features"]

        created_count = 0
        existing_count = 0
        unmatched_count = 0
        processed_count = 0
        skipped_count = 0
        candidate_count = 0

        unmatched_samples = []

        self.stdout.write(
            self.style.NOTICE(
                "\nImporting automatically matched localities..."
            )
        )

        try:
            with zipfile.ZipFile(zip_path) as archive:
                data_file = self.get_geonames_data_file(archive)

                self.stdout.write(
                    f"Reading GeoNames data file: {data_file}"
                )

                with archive.open(data_file) as file:
                    text_file = io.TextIOWrapper(
                        file,
                        encoding="utf-8",
                        errors="replace",
                    )

                    reader = csv.reader(
                        text_file,
                        delimiter="\t",
                    )

                    for row in reader:
                        if len(row) < 19:
                            skipped_count += 1
                            continue

                        feature_class = row[6]
                        feature_code = row[7]
                        country_code = row[8]

                        if country_code != "KE":
                            continue

                        if feature_class != "P":
                            continue

                        if feature_code not in POPULATED_PLACE_CODES:
                            continue

                        candidate_count += 1

                        name = row[1].strip() or row[2].strip()

                        if not name:
                            skipped_count += 1
                            continue

                        try:
                            latitude = float(row[4])
                            longitude = float(row[5])
                            population = int(row[14] or 0)
                        except (ValueError, TypeError):
                            skipped_count += 1
                            continue

                        county = self.find_county(
                            longitude,
                            latitude,
                            county_features,
                        )

                        if county is None:
                            unmatched_count += 1

                            if len(unmatched_samples) < 30:
                                unmatched_samples.append(
                                    f"{name} ({latitude}, {longitude})"
                                )

                            continue

                        county_record = county_records.get(
                            county["normalized"]
                        )

                        if not county_record:
                            unmatched_count += 1
                            continue

                        # Limit counts only successfully matched places.
                        if self.limit and processed_count >= self.limit:
                            break

                        processed_count += 1

                        if self.dry_run:
                            continue

                        administrative_area = county_record["object"]

                        locality_type = self.get_locality_type(
                            feature_code,
                            population,
                        )

                        _, created = Locality.objects.get_or_create(
                            administrative_area=administrative_area,
                            name=name,
                            defaults={
                                "locality_type": locality_type,
                                "is_active": True,
                            },
                        )

                        if created:
                            created_count += 1
                        else:
                            existing_count += 1

        except zipfile.BadZipFile:
            raise CommandError(
                "The GeoNames ZIP file is invalid."
            )
        except Exception as exc:
            if isinstance(exc, CommandError):
                raise

            raise CommandError(
                f"Locality import failed: {exc}"
            )

        self.stdout.write("")
        self.stdout.write(
            self.style.SUCCESS(
                "AUTOMATIC LOCALITY IMPORT REPORT"
            )
        )

        self.stdout.write(f"Candidate records: {candidate_count}")
        self.stdout.write(f"Processed: {processed_count}")

        if self.dry_run:
            self.stdout.write(
                self.style.WARNING(
                    "Dry run: no database records were created."
                )
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(
                    f"Created: {created_count}"
                )
            )
            self.stdout.write(
                f"Already existing: {existing_count}"
            )

        self.stdout.write(
            f"Unmatched county: {unmatched_count}"
        )
        self.stdout.write(
            f"Skipped records: {skipped_count}"
        )

        if unmatched_samples:
            self.stdout.write(
                self.style.WARNING(
                    "\nExamples of unmatched settlements:"
                )
            )

            for name in unmatched_samples:
                self.stdout.write(f" - {name}")

        self.stdout.write(
            self.style.NOTICE(
                "\nData attribution:"
                "\nPopulated places: GeoNames, CC BY 4.0."
                "\nAdministrative boundaries: geoBoundaries."
            )
        )