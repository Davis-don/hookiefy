# account/management/commands/seed_data.py

import random
from pathlib import Path
from datetime import timedelta

import cloudinary.api

from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from account.models import Accounts, UserProfile
from account.controllers.cloudinary_utils import (
    ImageValidationError,
    upload_image_to_cloudinary,
)

from businesses.models import Businesses
from categories.models import Category, Subcategory
from listings.models import Listing, ListingImage, ListingProperty


# ============================================================
# CONFIG
# ============================================================

IMAGE_FOLDER = Path("/home/davis-ikou/warehouse/test images")
CLOUDINARY_FOLDER = "seed_listings"
CLOUDINARY_PREFIX = "seed_listing"
IMAGE_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp")


# ============================================================
# STATIC POOLS (people + brand words)
# ============================================================

FIRST_NAMES = [
    "John", "Mary", "Peter", "Grace", "David", "Sarah", "James", "Lucy",
    "Brian", "Faith", "Michael", "Jane", "Daniel", "Elizabeth", "Samuel",
    "Mercy", "Joseph", "Anne", "Robert", "Joyce", "Patrick", "Beatrice",
    "Kevin", "Nancy", "Stephen", "Ruth", "Edwin", "Esther", "Victor",
    "Catherine", "Martin", "Monica", "Vincent", "Rosemary", "Dennis",
    "Lydia", "George", "Winnie", "Alex", "Irene", "Paul", "Christine",
    "Mark", "Susan", "Kennedy", "Agnes", "Edward", "Rose", "Felix", "Clara",
]

LAST_NAMES = [
    "Kamau", "Wanjiku", "Ochieng", "Muthoni", "Kiprop", "Achieng",
    "Mwangi", "Njeri", "Otieno", "Nyambura", "Odhiambo", "Wangari",
    "Kiptoo", "Akinyi", "Mbugua", "Wambui", "Onyango", "Chepkemoi",
    "Njoroge", "Atieno", "Kibet", "Kariuki", "Mutua", "Ngugi", "Owuor",
    "Cherono", "Macharia", "Wairimu", "Kagwe", "Auma", "Juma", "Njoki",
    "Kiplagat", "Moraa", "Ndungu", "Wanjala", "Karanja", "Wambua",
    "Muchiri", "Gacheri", "Kimani", "Mutiso", "Mwende",
]

BUSINESS_PREFIXES = [
    "Prime", "Elite", "Pro", "Ultra", "Mega", "Smart", "Super", "Top",
    "Best", "Fresh", "Golden", "Silver", "Royal", "Modern", "Classic",
    "Global", "Local", "New", "Blue", "Red", "Green", "Swift", "Bright",
]

BUSINESS_SUFFIXES = [
    "Hub", "Shop", "Store", "Services", "Ventures", "Solutions",
    "Traders", "Enterprises", "Co", "Group", "Express", "Plus",
    "Pro", "Center", "Place",
]

CITIES = [
    "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret",
    "Thika", "Nyeri", "Machakos", "Meru", "Kakamega",
]


# ============================================================
# LISTING TEMPLATES — keyed by CATEGORY SLUG
#
# Only used if a matching category exists in the DB. If a business's
# category slug isn't in here, a generic template is used instead.
# ============================================================

LISTING_TEMPLATES = {
    "automotive-transport": [
        {"title": "Toyota Axio", "type": "product",
         "price_range": (1200000, 1800000),
         "properties": [("Mileage", "109,000 km"), ("Engine", "1500cc"),
                        ("Fuel", "Petrol"), ("Transmission", "Auto"),
                        ("Condition", "Kenyan Used")]},
        {"title": "Honda Civic", "type": "product",
         "price_range": (900000, 1400000),
         "properties": [("Mileage", "85,000 km"), ("Engine", "1800cc"),
                        ("Fuel", "Petrol"), ("Transmission", "Auto"),
                        ("Condition", "Foreign Used")]},
        {"title": "Full Car Service", "type": "service",
         "price_range": (5000, 15000),
         "properties": [("Duration", "3-4 hours"),
                        ("Includes", "Oil, filters, brake check"),
                        ("Warranty", "30 days")]},
        {"title": "Tire Replacement", "type": "service",
         "price_range": (3000, 8000),
         "properties": [("Duration", "1-2 hours"),
                        ("Coverage", "All 4 tires"),
                        ("Warranty", "6 months")]},
    ],
    "real-estate-property": [
        {"title": "3 Bedroom Apartment", "type": "property",
         "price_range": (6000000, 12000000),
         "properties": [("Bedrooms", "3"), ("Bathrooms", "2"),
                        ("Area", "120 sqm"), ("Parking", "2 spaces"),
                        ("Condition", "New")]},
        {"title": "2 Bedroom Rental", "type": "rental",
         "price_range": (30000, 60000),
         "properties": [("Bedrooms", "2"), ("Bathrooms", "1"),
                        ("Area", "90 sqm"), ("Term", "Monthly")]},
        {"title": "5 Acre Land", "type": "property",
         "price_range": (3000000, 8000000),
         "properties": [("Area", "5 acres"), ("Title", "Freehold"),
                        ("Soil", "Red volcanic")]},
    ],
    "technology-digital": [
        {"title": "Samsung Galaxy A15", "type": "product",
         "price_range": (15000, 25000),
         "properties": [("Storage", "128GB"), ("RAM", "6GB"),
                        ("Battery", "5000mAh"), ("Condition", "Brand New")]},
        {"title": "iPhone 13 Pro", "type": "product",
         "price_range": (80000, 120000),
         "properties": [("Storage", "256GB"), ("RAM", "6GB"),
                        ("Screen", "6.1 inch"),
                        ("Condition", "Refurbished")]},
        {"title": "HP Pavilion Laptop", "type": "product",
         "price_range": (55000, 85000),
         "properties": [("RAM", "8GB"), ("Storage", "512GB SSD"),
                        ("Processor", "Intel i5"), ("Screen", "15.6 inch")]},
    ],
    "fashion-tailoring": [
        {"title": "Ankara Print Dress", "type": "product",
         "price_range": (2500, 5500),
         "properties": [("Size", "M"), ("Color", "Multi"),
                        ("Material", "Cotton"), ("Condition", "New")]},
        {"title": "Leather Handbag", "type": "product",
         "price_range": (3000, 8000),
         "properties": [("Color", "Brown"), ("Material", "Leather"),
                        ("Condition", "New")]},
    ],
    "beauty-personal-care": [
        {"title": "Hair Styling", "type": "service",
         "price_range": (1000, 4000),
         "properties": [("Duration", "1-2 hours"),
                        ("Includes", "Wash, treatment, style")]},
    ],
    "food-beverage": [
        {"title": "Event Catering", "type": "service",
         "price_range": (20000, 100000),
         "properties": [("Min guests", "50"), ("Per head", "KES 500"),
                        ("Includes", "Buffet, servers, decor")]},
        {"title": "Lunch Delivery", "type": "service",
         "price_range": (500, 1500),
         "properties": [("Per meal", "KES 500"),
                        ("Delivery", "Available"),
                        ("Cuisine", "Kenyan")]},
    ],
    "professional-services": [
        {"title": "Photography Session", "type": "service",
         "price_range": (5000, 15000),
         "properties": [("Duration", "2 hours"), ("Photos", "50 edited"),
                        ("Deliverable", "High-res digital")]},
        {"title": "Website Development", "type": "service",
         "price_range": (30000, 150000),
         "properties": [("Deliverable", "Responsive website"),
                        ("Stack", "React, Django"),
                        ("Duration", "2-4 weeks")]},
    ],
    "home-services-repairs": [
        {"title": "Plumbing Repair", "type": "service",
         "price_range": (2000, 8000),
         "properties": [("Coverage", "Nairobi"),
                        ("Availability", "Weekdays & weekends"),
                        ("Warranty", "30 days")]},
    ],
    "arts-crafts-design": [
        {"title": "Wooden Dining Table", "type": "product",
         "price_range": (25000, 60000),
         "properties": [("Material", "Mahogany"), ("Seats", "6"),
                        ("Condition", "New")]},
        {"title": "Handmade Beaded Necklace", "type": "product",
         "price_range": (1500, 6000),
         "properties": [("Material", "Beads & Leather"),
                        ("Condition", "New")]},
    ],
    "sports-fitness-recreation": [
        {"title": "Yoga Classes", "type": "service",
         "price_range": (1000, 5000),
         "properties": [("Duration", "1 hour"),
                        ("Level", "All levels"),
                        ("Frequency", "Weekly")]},
        {"title": "Treadmill", "type": "product",
         "price_range": (80000, 200000),
         "properties": [("Brand", "Merax"), ("Max speed", "12 km/h"),
                        ("Condition", "New")]},
    ],
    "education-training": [
        {"title": "Programming Books Bundle", "type": "product",
         "price_range": (1500, 5000),
         "properties": [("Books", "5"), ("Topics", "Python, JS, SQL"),
                        ("Condition", "Used")]},
        {"title": "Private Tutoring", "type": "service",
         "price_range": (1500, 6000),
         "properties": [("Duration", "1 hour"),
                        ("Subjects", "Math, Science"),
                        ("Level", "High School")]},
    ],
    "health-medical": [
        {"title": "Vitamin D Supplements", "type": "product",
         "price_range": (800, 3000),
         "properties": [("Brand", "Nature's Way"), ("Count", "100 tablets"),
                        ("Dosage", "1000 IU")]},
        {"title": "Massage Therapy", "type": "service",
         "price_range": (2000, 8000),
         "properties": [("Duration", "60 minutes"),
                        ("Type", "Deep tissue"),
                        ("Location", "Nairobi")]},
    ],
    "hospitality-tourism": [
        {"title": "Maasai Mara Safari", "type": "service",
         "price_range": (30000, 80000),
         "properties": [("Duration", "3 days"),
                        ("Includes", "Transport, meals, lodge"),
                        ("Group size", "6")]},
        {"title": "Diani Beach Package", "type": "service",
         "price_range": (20000, 50000),
         "properties": [("Nights", "3"),
                        ("Includes", "Flight, hotel, meals"),
                        ("Season", "Year-round")]},
    ],
}


# ============================================================
# DEFAULT FALLBACK TEMPLATE
# ============================================================

FALLBACK_TEMPLATE = {
    "title": "Quality Item",
    "type": "other",
    "price_range": (1000, 10000),
    "properties": [("Condition", "New")],
}


# ============================================================
# IMAGE POOL — REUSE FROM CLOUDINARY
# ============================================================

def ensure_image_pool(self):
    if not IMAGE_FOLDER.exists():
        raise CommandError(
            f"Image folder not found: {IMAGE_FOLDER}\n"
            f"Create it and put some JPG/PNG files inside."
        )

    files = sorted(
        p for p in IMAGE_FOLDER.iterdir()
        if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
    )

    if not files:
        raise CommandError(
            f"No image files found in {IMAGE_FOLDER}. "
            f"Accepted extensions: {', '.join(IMAGE_EXTENSIONS)}"
        )

    self.stdout.write(f"Found {len(files)} image files in {IMAGE_FOLDER}")
    self.stdout.write(
        f"Checking Cloudinary for existing assets in '{CLOUDINARY_FOLDER}'..."
    )

    cloudinary_pool = {}
    try:
        next_cursor = None
        while True:
            resp = cloudinary.api.resources(
                type="upload",
                prefix=CLOUDINARY_FOLDER + "/",
                max_results=500,
                next_cursor=next_cursor,
            )
            for r in resp.get("resources", []):
                pid = r.get("public_id") or ""
                url = r.get("secure_url") or r.get("url") or ""
                if not pid or not url:
                    continue
                stem = pid.rsplit("/", 1)[-1]
                if stem.startswith(CLOUDINARY_PREFIX + "_"):
                    cloudinary_pool[stem] = {
                        "public_id": stem,
                        "url": url,
                        "filename": stem,
                    }
            next_cursor = resp.get("next_cursor")
            if not next_cursor:
                break
    except Exception as e:
        self.stdout.write(
            self.style.WARNING(f"  ! Could not query Cloudinary: {e}")
        )

    self.stdout.write(
        f"  Cloudinary has {len(cloudinary_pool)} existing seed assets"
    )

    mime_map = {
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "png": "image/png",
        "webp": "image/webp",
    }

    pool = []
    uploaded = 0
    skipped = 0
    failed = 0

    for file_path in files:
        stem = file_path.stem.replace(" ", "_")[:80]
        public_id = f"{CLOUDINARY_PREFIX}_{stem}"

        if public_id in cloudinary_pool:
            pool.append(cloudinary_pool[public_id])
            skipped += 1
            self.stdout.write(f"  = {file_path.name} -> (reused)")
            continue

        try:
            ext = file_path.suffix.lower().lstrip(".")
            content_type = mime_map.get(ext, "application/octet-stream")

            with open(file_path, "rb") as fh:
                uploaded_file = SimpleUploadedFile(
                    file_path.name,
                    fh.read(),
                    content_type=content_type,
                )

            result = upload_image_to_cloudinary(
                uploaded_file,
                folder=CLOUDINARY_FOLDER,
                public_id=public_id,
                validate=True,
            )
            pool.append({
                "public_id": result["public_id"],
                "url": result["url"],
                "filename": file_path.name,
            })
            uploaded += 1
            self.stdout.write(f"  + {file_path.name} -> {result['public_id']}")
        except ImageValidationError as e:
            failed += 1
            self.stdout.write(self.style.WARNING(f"  ! {file_path.name}: {e}"))
        except Exception as e:
            failed += 1
            self.stdout.write(self.style.WARNING(f"  ! {file_path.name}: {e}"))

    self.stdout.write(
        self.style.SUCCESS(
            f"Image pool ready: {len(pool)} total "
            f"({uploaded} uploaded, {skipped} reused, {failed} failed)"
        )
    )

    if not pool:
        raise CommandError("No images could be uploaded - cannot seed listings.")

    return pool


# ============================================================
# HELPERS
# ============================================================

def _pick_template(category_slug: str | None):
    if category_slug and category_slug in LISTING_TEMPLATES:
        return random.choice(LISTING_TEMPLATES[category_slug])
    return FALLBACK_TEMPLATE


def _pick_subcategory(category):
    """Pick a random active subcategory for `category`, or None."""
    if category is None:
        return None
    subs = list(category.subcategories.filter(is_active=True))
    if not subs:
        return None
    return random.choice(subs)


def _create_listing(idx, offset, business, image_pool):
    """
    Create a single Listing for `business` with properties + images.
    Returns (listing, prop_count, image_count).
    """
    category = business.category
    cat_slug = category.slug if category else None

    template = _pick_template(cat_slug)
    title = f"{template['title']} #{offset + idx + 1}"
    price = random.randint(*template["price_range"])
    days_ago = random.randint(0, 90)

    subcategory = _pick_subcategory(category)

    listing = Listing.objects.create(
        business=business,
        category=category,
        subcategory=subcategory,
        title=title,
        description=(
            f"{title} available at {business.name}. "
            f"Great condition and ready for immediate pickup. "
            f"Contact us for more details or to arrange a viewing."
        ),
        listing_type=template["type"],
        price=price,
        currency="KES",
        status=random.choices(
            ["active", "active", "active", "paused"],
            weights=[8, 2, 1, 0.5],
        )[0],
    )

    Listing.objects.filter(id=listing.id).update(
        created_at=timezone.now() - timedelta(days=days_ago),
    )

    prop_count = 0
    for position, (name, value) in enumerate(template["properties"]):
        ListingProperty.objects.create(
            listing=listing,
            name=name,
            value=value,
            position=position,
        )
        prop_count += 1

    img_count = 0
    num_images = random.randint(1, 3)
    chosen = random.sample(image_pool, min(num_images, len(image_pool)))
    for img_idx, img in enumerate(chosen):
        row_public_id = f"{img['public_id']}__{listing.id.hex[:8]}_{img_idx}"
        ListingImage.objects.create(
            listing=listing,
            image_url=img["url"],
            public_id=row_public_id,
        )
        img_count += 1

    return listing, prop_count, img_count


# ============================================================
# COMMAND
# ============================================================

class Command(BaseCommand):
    help = "Seed the database with users, businesses, and listings."

    def add_arguments(self, parser):
        parser.add_argument("--users", type=int, default=50)
        parser.add_argument("--businesses", type=int, default=40)
        parser.add_argument("--listings", type=int, default=200)
        parser.add_argument("--reset", action="store_true")
        parser.add_argument("--skip-images", action="store_true")
        parser.add_argument(
            "--add-listings", type=int, default=0,
            help="Add N new listings using existing businesses. "
                 "Skips users/businesses/reset.",
        )

    def handle(self, *args, **options):
        add_listings_only = options.get("add_listings", 0) or 0

        if add_listings_only > 0:
            self._add_listings_only(add_listings_only, options)
            return

        num_users = max(1, options["users"])
        num_businesses = max(1, options["businesses"])
        num_listings = max(1, options["listings"])

        # -- 0. RESET --
        if options["reset"]:
            self.stdout.write("Resetting sample data...")
            users_deleted, _ = Accounts.objects.filter(
                email__endswith="@example.com"
            ).delete()
            businesses_deleted, _ = Businesses.objects.filter(
                name__startswith="Seed "
            ).delete()
            self.stdout.write(
                f"  OK {users_deleted} users, {businesses_deleted} businesses deleted"
            )

        # -- 1. CATEGORIES (from the categories app) --
        self.stdout.write("Loading categories from the categories app...")
        categories = list(
            Category.objects
            .filter(is_active=True)
            .prefetch_related("subcategories")
        )
        if not categories:
            raise CommandError(
                "No active Category rows found. "
                "Run the categories seed migration first "
                "(categories/dummy_data.py or the data migration)."
            )
        self.stdout.write(
            f"  OK {len(categories)} categories with "
            f"{sum(c.subcategories.count() for c in categories)} subcategories"
        )

        # -- 2. IMAGE POOL --
        if options["skip_images"]:
            existing = list(
                ListingImage.objects.filter(
                    public_id__startswith=CLOUDINARY_PREFIX + "_"
                ).values("public_id", "image_url")
            )
            if not existing:
                raise CommandError(
                    "--skip-images was passed but no seed images exist yet."
                )
            image_pool = [
                {"public_id": e["public_id"], "url": e["image_url"], "filename": ""}
                for e in existing
            ]
            self.stdout.write(f"Using existing image pool: {len(image_pool)} images")
        else:
            image_pool = ensure_image_pool(self)

        if not image_pool:
            raise CommandError("Image pool is empty - cannot seed listings.")

        # -- 3. USERS --
        self.stdout.write(f"Creating {num_users} users...")
        users = []
        for i in range(num_users):
            first = random.choice(FIRST_NAMES)
            last = random.choice(LAST_NAMES)
            email = f"{first.lower()}.{last.lower()}.{i}@example.com"
            user, created = Accounts.objects.get_or_create(
                email=email,
                defaults={
                    "first_name": first,
                    "last_name": last,
                    "is_active": True,
                },
            )
            if created:
                user.set_password("SamplePass123!")
                user.save()
            UserProfile.objects.get_or_create(
                user=user, defaults={"role": "user"},
            )
            users.append(user)

            if (i + 1) % 10 == 0 or (i + 1) == num_users:
                self.stdout.write(f"    users: {i + 1}/{num_users}")

        self.stdout.write(f"  OK {len(users)} users (password: SamplePass123!)")

        # -- 4. BUSINESSES --
        self.stdout.write(f"Creating {num_businesses} businesses...")
        businesses = []
        for i in range(num_businesses):
            category = random.choice(categories)
            owner = random.choice(users)
            prefix = random.choice(BUSINESS_PREFIXES)
            suffix = random.choice(BUSINESS_SUFFIXES)
            cat_word = category.name.split(" ")[0]
            name = f"Seed {prefix} {cat_word} {suffix} {i}"
            business = Businesses.objects.create(
                owner=owner,
                name=name,
                category=category,
                location=random.choice(CITIES),
                description=f"{name} - your trusted {category.name.lower()} provider.",
                status=random.choices(
                    ["active", "active", "active", "paused", "draft"],
                    weights=[7, 2, 1, 0.5, 0.5],
                )[0],
                verification_status=random.choices(
                    ["verified", "pending"],
                    weights=[6, 4],
                )[0],
                phone_number=f"+2547{random.randint(10000000, 99999999)}",
                email=f"biz{i}@example.com",
                likes_count=random.randint(0, 100),
                follows_count=0,
            )
            businesses.append(business)

            if (i + 1) % 10 == 0 or (i + 1) == num_businesses:
                self.stdout.write(f"    businesses: {i + 1}/{num_businesses}")

        self.stdout.write(f"  OK {len(businesses)} businesses")

        # -- 5. LISTINGS --
        self.stdout.write(f"Creating {num_listings} listings...")
        listing_count = 0
        image_count = 0
        property_count = 0

        for i in range(num_listings):
            business = random.choice(businesses)
            _, p, im = _create_listing(i, 0, business, image_pool)
            listing_count += 1
            property_count += p
            image_count += im

            if (i + 1) % 10 == 0 or (i + 1) == num_listings:
                self.stdout.write(f"    listings: {i + 1}/{num_listings}")

        self.stdout.write(f"  OK {listing_count} listings")
        self.stdout.write(f"  OK {property_count} properties")
        self.stdout.write(f"  OK {image_count} images")

        # -- 6. SUMMARY --
        self.stdout.write(
            self.style.SUCCESS(
                f"\nSeed complete!\n"
                f"  {len(users)} users (password: SamplePass123!)\n"
                f"  {len(businesses)} businesses\n"
                f"  {listing_count} listings\n"
                f"  {property_count} properties\n"
                f"  {image_count} images (from pool of {len(image_pool)})\n"
            )
        )

    # ========================================================
    # ADDITIVE MODE — add N new listings only
    # ========================================================

    def _add_listings_only(self, num_listings, options):
        self.stdout.write(
            f"Add-listings mode: creating {num_listings} new listings"
        )

        businesses = list(
            Businesses.objects
            .select_related("category")
            .filter(status="active")
        )
        if not businesses:
            raise CommandError(
                "No active businesses in the DB — run a full seed first."
            )

        self.stdout.write(
            f"Found {len(businesses)} existing active businesses"
        )

        if options["skip_images"]:
            existing = list(
                ListingImage.objects.filter(
                    public_id__startswith=CLOUDINARY_PREFIX + "_"
                ).values("public_id", "image_url")
            )
            if not existing:
                raise CommandError(
                    "--skip-images was passed but no seed images exist yet."
                )
            image_pool = [
                {"public_id": e["public_id"], "url": e["image_url"], "filename": ""}
                for e in existing
            ]
            self.stdout.write(
                f"Using existing image pool: {len(image_pool)} images"
            )
        else:
            image_pool = ensure_image_pool(self)

        if not image_pool:
            raise CommandError("Image pool is empty - cannot seed listings.")

        listing_count = 0
        image_count = 0
        property_count = 0
        base_offset = Listing.objects.count()

        for i in range(num_listings):
            business = random.choice(businesses)
            _, p, im = _create_listing(i, base_offset, business, image_pool)
            listing_count += 1
            property_count += p
            image_count += im

            if (i + 1) % 10 == 0 or (i + 1) == num_listings:
                self.stdout.write(f"    listings: {i + 1}/{num_listings}")

        self.stdout.write(self.style.SUCCESS(
            f"\nAdded {listing_count} new listings "
            f"({property_count} properties, {image_count} images)."
        ))