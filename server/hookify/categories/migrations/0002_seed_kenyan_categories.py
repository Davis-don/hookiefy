# categories/migrations/0002_seed_kenyan_categories.py

from django.db import migrations


# ════════════════════════════════════════════════════════════
# DATA — same list as categories/dummy_data.py
# ════════════════════════════════════════════════════════════

CATEGORIES = [
    {
        "name": "Food & Beverage",
        "slug": "food-beverage",
        "description": "Restaurants, cafés, food trucks, butchers, bakeries, and drinks.",
        "subcategories": [
            ("Restaurants & Eateries", "restaurants-eateries"),
            ("Cafés & Coffee Shops", "cafes-coffee-shops"),
            ("Food Trucks & Street Food", "food-trucks-street-food"),
            ("Bakeries & Cakes", "bakeries-cakes"),
            ("Butcheries & Meat", "butcheries-meat"),
            ("Fresh Produce & Groceries", "fresh-produce-groceries"),
            ("Bars, Clubs & Lounges", "bars-clubs-lounges"),
            ("Catering Services", "catering-services"),
            ("Juice & Smoothie Bars", "juice-smoothie-bars"),
            ("Confectionery & Snacks", "confectionery-snacks"),
        ],
    },
    {
        "name": "Retail & Shopping",
        "slug": "retail-shopping",
        "description": "Shops, supermarkets, boutiques, and general retail.",
        "subcategories": [
            ("Supermarkets & Mini-Marts", "supermarkets-mini-marts"),
            ("Clothing & Fashion Stores", "clothing-fashion-stores"),
            ("Shoe Stores", "shoe-stores"),
            ("Electronics & Gadgets", "electronics-gadgets"),
            ("Home & Furniture", "home-furniture"),
            ("Hardware & Building Supplies", "hardware-building-supplies"),
            ("Pharmaceuticals & Chemists", "pharmaceuticals-chemists"),
            ("Cosmetics & Beauty Supplies", "cosmetics-beauty-supplies"),
            ("Books & Stationery", "books-stationery"),
            ("Sports & Outdoor Gear", "sports-outdoor-gear"),
            ("Baby & Kids Stores", "baby-kids-stores"),
            ("Jewellery & Accessories", "jewellery-accessories"),
        ],
    },
    {
        "name": "Beauty & Personal Care",
        "slug": "beauty-personal-care",
        "description": "Salons, barbers, spas, and personal grooming services.",
        "subcategories": [
            ("Hair Salons", "hair-salons"),
            ("Barbershops", "barbershops"),
            ("Nail Salons & Manicure", "nail-salons-manicure"),
            ("Spas & Massage", "spas-massage"),
            ("Makeup Artists", "makeup-artists"),
            ("Skincare & Aesthetics", "skincare-aesthetics"),
            ("Tattoo & Piercing Studios", "tattoo-piercing-studios"),
            ("Braiding & Dreadlocks", "braiding-dreadlocks"),
        ],
    },
    {
        "name": "Health & Medical",
        "slug": "health-medical",
        "description": "Clinics, pharmacies, labs, and wellness services.",
        "subcategories": [
            ("Clinics & Hospitals", "clinics-hospitals"),
            ("Pharmacies & Chemists", "pharmacies-chemists"),
            ("Dental Clinics", "dental-clinics"),
            ("Opticians & Eye Care", "opticians-eye-care"),
            ("Diagnostic Labs", "diagnostic-labs"),
            ("Physiotherapy", "physiotherapy"),
            ("Mental Health & Counselling", "mental-health-counselling"),
            ("Traditional & Herbal Medicine", "traditional-herbal-medicine"),
            ("Veterinary Services", "veterinary-services"),
        ],
    },
    {
        "name": "Automotive & Transport",
        "slug": "automotive-transport",
        "description": "Car sales, repairs, spare parts, and transport services.",
        "subcategories": [
            ("Car Dealerships", "car-dealerships"),
            ("Car Repairs & Garages", "car-repairs-garages"),
            ("Spare Parts & Accessories", "spare-parts-accessories"),
            ("Motorcycle Dealers & Repairs", "motorcycle-dealers-repairs"),
            ("Car Wash & Detailing", "car-wash-detailing"),
            ("Tyre Shops", "tyre-shops"),
            ("Driving Schools", "driving-schools"),
            ("Logistics & Couriers", "logistics-couriers"),
            ("Taxi & Ride-Hailing", "taxi-ride-hailing"),
            ("Car Hire & Rentals", "car-hire-rentals"),
        ],
    },
    {
        "name": "Real Estate & Property",
        "slug": "real-estate-property",
        "description": "Property sales, rentals, and real estate services.",
        "subcategories": [
            ("Property Sales", "property-sales"),
            ("Property Rentals", "property-rentals"),
            ("Land & Plots", "land-plots"),
            ("Property Management", "property-management"),
            ("Real Estate Agents", "real-estate-agents"),
            ("Building & Construction", "building-construction"),
            ("Architects & Interior Design", "architects-interior-design"),
            ("Surveying & Valuation", "surveying-valuation"),
        ],
    },
    {
        "name": "Technology & Digital",
        "slug": "technology-digital",
        "description": "Tech services, software, and digital products.",
        "subcategories": [
            ("Software Development", "software-development"),
            ("Web Design & Hosting", "web-design-hosting"),
            ("Mobile App Development", "mobile-app-development"),
            ("IT Support & Networking", "it-support-networking"),
            ("Computer Repair & Sales", "computer-repair-sales"),
            ("Cyber Cafés & Printing", "cyber-cafes-printing"),
            ("Digital Marketing & SEO", "digital-marketing-seo"),
            ("Graphic Design & Branding", "graphic-design-branding"),
            ("Electronics Repair", "electronics-repair"),
            ("Data & Analytics", "data-analytics"),
        ],
    },
    {
        "name": "Professional Services",
        "slug": "professional-services",
        "description": "Legal, accounting, consulting, and business services.",
        "subcategories": [
            ("Legal & Advocate Services", "legal-advocate-services"),
            ("Accounting & Bookkeeping", "accounting-bookkeeping"),
            ("Tax & Audit Services", "tax-audit-services"),
            ("Business Consultancy", "business-consultancy"),
            ("HR & Recruitment", "hr-recruitment"),
            ("Insurance Services", "insurance-services"),
            ("Banking & Financial Services", "banking-financial-services"),
            ("Marketing & PR Agencies", "marketing-pr-agencies"),
            ("Translation & Secretarial", "translation-secretarial"),
        ],
    },
    {
        "name": "Education & Training",
        "slug": "education-training",
        "description": "Schools, colleges, training centres, and tutors.",
        "subcategories": [
            ("Primary & Secondary Schools", "primary-secondary-schools"),
            ("Universities & Colleges", "universities-colleges"),
            ("Vocational & Technical Training", "vocational-technical-training"),
            ("Driving Schools", "driving-schools-education"),
            ("Language Schools", "language-schools"),
            ("Tutoring & Coaching", "tutoring-coaching"),
            ("Music & Arts Schools", "music-arts-schools"),
            ("Online Courses & E-Learning", "online-courses-elearning"),
            ("Exam Preparation", "exam-preparation"),
        ],
    },
    {
        "name": "Events & Entertainment",
        "slug": "events-entertainment",
        "description": "Event planning, DJs, photography, and entertainment.",
        "subcategories": [
            ("Event Planning & Management", "event-planning-management"),
            ("Wedding Services", "wedding-services"),
            ("DJs & Sound Systems", "djs-sound-systems"),
            ("Photography & Videography", "photography-videography"),
            ("Tents, Chairs & Decor", "tents-chairs-decor"),
            ("Catering & Bar Services", "catering-bar-services"),
            ("Live Bands & Musicians", "live-bands-musicians"),
            ("Party Supplies & Balloons", "party-supplies-balloons"),
            ("Casinos & Gaming", "casinos-gaming"),
        ],
    },
    {
        "name": "Arts, Crafts & Design",
        "slug": "arts-crafts-design",
        "description": "Handmade crafts, artworks, and creative design.",
        "subcategories": [
            ("Handmade Crafts", "handmade-crafts"),
            ("Art Galleries & Paintings", "art-galleries-paintings"),
            ("Sculpture & Wood Carving", "sculpture-wood-carving"),
            ("Beadwork & Jewellery Making", "beadwork-jewellery-making"),
            ("Pottery & Ceramics", "pottery-ceramics"),
            ("Textile & Fabric Design", "textile-fabric-design"),
            ("Furniture Making & Carpentry", "furniture-making-carpentry"),
            ("Leatherworks", "leatherworks"),
        ],
    },
    {
        "name": "Agriculture & Farming",
        "slug": "agriculture-farming",
        "description": "Farming inputs, produce, livestock, and agri-services.",
        "subcategories": [
            ("Seeds & Fertilizers", "seeds-fertilizers"),
            ("Agrochemicals & Pesticides", "agrochemicals-pesticides"),
            ("Farm Equipment & Tools", "farm-equipment-tools"),
            ("Livestock & Poultry", "livestock-poultry"),
            ("Animal Feeds", "animal-feeds"),
            ("Fresh Farm Produce Wholesale", "fresh-farm-produce-wholesale"),
            ("Agri-consulting & Extension", "agri-consulting-extension"),
            ("Fish Farming & Aquaculture", "fish-farming-aquaculture"),
            ("Dairy & Milk Products", "dairy-milk-products"),
            ("Coffee & Tea Farming", "coffee-tea-farming"),
        ],
    },
    {
        "name": "Home Services & Repairs",
        "slug": "home-services-repairs",
        "description": "Plumbers, electricians, cleaners, and home repair pros.",
        "subcategories": [
            ("Plumbing Services", "plumbing-services"),
            ("Electrical Services", "electrical-services"),
            ("Cleaning Services", "cleaning-services"),
            ("Pest Control & Fumigation", "pest-control-fumigation"),
            ("Painting & Decorating", "painting-decorating"),
            ("Carpentry & Woodwork", "carpentry-woodwork"),
            ("Masonry & Tiling", "masonry-tiling"),
            ("Welding & Metalworks", "welding-metalworks"),
            ("HVAC & Air Conditioning", "hvac-air-conditioning"),
            ("Laundry & Dry Cleaning", "laundry-dry-cleaning"),
        ],
    },
    {
        "name": "Hospitality & Tourism",
        "slug": "hospitality-tourism",
        "description": "Hotels, guest houses, tours, and travel services.",
        "subcategories": [
            ("Hotels & Lodges", "hotels-lodges"),
            ("Guest Houses & B&Bs", "guest-houses-bnb"),
            ("Airbnb & Short-Stay Rentals", "airbnb-short-stay-rentals"),
            ("Travel Agencies & Tours", "travel-agencies-tours"),
            ("Safari Operators", "safari-operators"),
            ("Conference & Event Venues", "conference-event-venues"),
            ("Tour Guides", "tour-guides"),
            ("Car Hire with Driver", "car-hire-with-driver"),
        ],
    },
    {
        "name": "Media & Publishing",
        "slug": "media-publishing",
        "description": "Print, radio, digital media, and publishing services.",
        "subcategories": [
            ("Printing & Photocopying", "printing-photocopying"),
            ("Signage & Banners", "signage-banners"),
            ("Publishing & Book Printing", "publishing-book-printing"),
            ("Radio & TV Stations", "radio-tv-stations"),
            ("Newspapers & Magazines", "newspapers-magazines"),
            ("Podcasting & Audio Production", "podcasting-audio-production"),
            ("Photography Studios", "photography-studios"),
            ("Video Production", "video-production"),
        ],
    },
    {
        "name": "Fashion & Tailoring",
        "slug": "fashion-tailoring",
        "description": "Tailors, boutiques, and fashion design.",
        "subcategories": [
            ("Tailoring & Alterations", "tailoring-alterations"),
            ("Custom Fashion Design", "custom-fashion-design"),
            ("Boutiques & Ready-to-Wear", "boutiques-ready-to-wear"),
            ("Kitenge & African Prints", "kitenge-african-prints"),
            ("Bridal & Wedding Wear", "bridal-wedding-wear"),
            ("Shoe Making & Repair", "shoe-making-repair"),
            ("Bag & Luggage Making", "bag-luggage-making"),
            ("Fashion Accessories", "fashion-accessories"),
        ],
    },
    {
        "name": "Sports, Fitness & Recreation",
        "slug": "sports-fitness-recreation",
        "description": "Gyms, sports clubs, and recreation venues.",
        "subcategories": [
            ("Gyms & Fitness Centres", "gyms-fitness-centres"),
            ("Yoga & Pilates Studios", "yoga-pilates-studios"),
            ("Sports Clubs & Academies", "sports-clubs-academies"),
            ("Swimming Pools & Lessons", "swimming-pools-lessons"),
            ("Sports Equipment & Kits", "sports-equipment-kits"),
            ("Recreation Centres", "recreation-centres"),
            ("Martial Arts & Boxing", "martial-arts-boxing"),
        ],
    },
    {
        "name": "Financial Services",
        "slug": "financial-services",
        "description": "Microfinance, SACCOs, mobile money, and fintech.",
        "subcategories": [
            ("Microfinance Institutions", "microfinance-institutions"),
            ("SACCOs", "saccos"),
            ("Mobile Money Agents", "mobile-money-agents"),
            ("Money Transfer Services", "money-transfer-services"),
            ("Forex Bureaus", "forex-bureaus"),
            ("Lending & Credit Services", "lending-credit-services"),
            ("Insurance Brokers", "insurance-brokers"),
            ("Investment Advisors", "investment-advisors"),
        ],
    },
    {
        "name": "Construction & Building",
        "slug": "construction-building",
        "description": "Contractors, materials, and construction services.",
        "subcategories": [
            ("General Contractors", "general-contractors"),
            ("Cement & Building Materials", "cement-building-materials"),
            ("Timber & Wood Suppliers", "timber-wood-suppliers"),
            ("Roofing Materials & Services", "roofing-materials-services"),
            ("Steel & Metal Fabricators", "steel-metal-fabricators"),
            ("Glass & Aluminium", "glass-aluminium"),
            ("Paints & Coatings", "paints-coatings"),
            ("Architects & Quantity Surveyors", "architects-quantity-surveyors"),
        ],
    },
    {
        "name": "Religious & Community",
        "slug": "religious-community",
        "description": "Churches, mosques, and community organisations.",
        "subcategories": [
            ("Churches", "churches"),
            ("Mosques", "mosques"),
            ("Community Organisations", "community-organisations"),
            ("NGOs & Charities", "ngos-charities"),
            ("Youth Groups", "youth-groups"),
            ("Women's Groups", "womens-groups"),
            ("Elder & Care Homes", "elder-care-homes"),
        ],
    },
    {
        "name": "Pets & Animal Care",
        "slug": "pets-animal-care",
        "description": "Pet shops, vets, grooming, and animal services.",
        "subcategories": [
            ("Pet Shops & Supplies", "pet-shops-supplies"),
            ("Veterinary Clinics", "veterinary-clinics"),
            ("Pet Grooming", "pet-grooming"),
            ("Pet Boarding & Sitting", "pet-boarding-sitting"),
            ("Animal Feed & Supplies", "animal-feed-supplies"),
            ("Dog Training", "dog-training"),
        ],
    },
]


# ════════════════════════════════════════════════════════════
# MIGRATION
# ════════════════════════════════════════════════════════════

def seed(apps, schema_editor):
    Category = apps.get_model("categories", "Category")
    Subcategory = apps.get_model("categories", "Subcategory")

    for entry in CATEGORIES:
        category, _ = Category.objects.get_or_create(
            slug=entry["slug"],
            defaults={
                "name": entry["name"],
                "description": entry.get("description", ""),
                "is_active": True,
            },
        )

        for sub_name, sub_slug in entry["subcategories"]:
            Subcategory.objects.get_or_create(
                category=category,
                slug=sub_slug,
                defaults={
                    "name": sub_name,
                    "is_active": True,
                },
            )


def unseed(apps, schema_editor):
    """Reverse: delete the categories we seeded (CASCADE removes subcategories)."""
    Category = apps.get_model("categories", "Category")
    Category.objects.filter(
        slug__in=[e["slug"] for e in CATEGORIES]
    ).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("categories", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed, unseed),
    ]