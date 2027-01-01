import csv
import io
import json
import zipfile
from pathlib import Path

from businesses.management.commands.seed_kenya_localities import (
    Command,
    POPULATED_PLACE_CODES,
)

cache = Path(".cache/kenya_geodata")
cmd = Command()

geojson = json.loads(
    (cache / "kenya_counties.geojson").read_text(encoding="utf-8")
)

counties = cmd.load_counties(geojson)
unmatched = []

with zipfile.ZipFile(cache / "KE.zip") as archive:
    with archive.open("KE.txt") as file:
        reader = csv.reader(
            io.TextIOWrapper(file, encoding="utf-8"),
            delimiter="\t",
        )

        for row in reader:
            if len(row) < 19:
                continue

            if row[8] != "KE" or row[6] != "P":
                continue

            if row[7] not in POPULATED_PLACE_CODES:
                continue

            try:
                latitude = float(row[4])
                longitude = float(row[5])
            except ValueError:
                continue

            county = cmd.find_county(
                longitude, latitude, counties
            )

            if county is None:
                unmatched.append({
                    "name": row[1],
                    "latitude": latitude,
                    "longitude": longitude,
                    "feature_code": row[7],
                    "admin1_code": row[10],
                    "admin2_code": row[11],
                    "population": row[14],
                })

print(f"\nTotal unmatched: {len(unmatched)}\n")

for item in unmatched:
    print(item)
