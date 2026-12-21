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
# STATIC POOLS — people + brand words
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
    "Sunrise", "Sunset", "Highland", "Savannah", "Baobab", "Acacia",
]

BUSINESS_SUFFIXES = [
    "Hub", "Shop", "Store", "Services", "Ventures", "Solutions",
    "Traders", "Enterprises", "Co", "Group", "Express", "Plus",
    "Pro", "Center", "Place", "House", "Works", "Mall", "Point",
]

CITIES = [
    "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret",
    "Thika", "Nyeri", "Machakos", "Meru", "Kakamega",
    "Kitale", "Garissa", "Lodwar", "Malindi", "Kericho",
]

# Extra local colour — seeded per business, just to look like real data
LOCAL_STREETS = [
    "Kenyatta Ave", "Moi Ave", "Ngong Road", "Kimathi Street",
    "Biashara Street", "Tom Mboya Street", "Koinange Street",
    "Mama Ngina Street", "Kenyatta Road", "Nkrumah Road",
    "Digo Road", "Oginga Odinga Street", "Kenyatta Highway",
]


# ============================================================
# LISTING TEMPLATES — keyed by CATEGORY SLUG
#
# Each template carries:
#   - title        : human title (suffix "#N" is added at creation)
#   - type         : product | service | rental | property | job | other
#   - price_range  : (min_kes, max_kes)
#   - subcategory  : preferred subcategory SLUG (falls back to any of the
#                    category's subcategories if that slug doesn't exist)
#   - properties   : list of (name, value) pairs
#   - listing_status_bias: optional override for `status` field
# ============================================================

LISTING_TEMPLATES = {

    # ────────────────────────────────────────────────────────
    # Food & Beverage
    # ────────────────────────────────────────────────────────
    "food-beverage": [
        {"title": "Catering Package", "type": "service",
         "price_range": (20000, 100000),
         "subcategory": "catering-services",
         "properties": [("Min guests", "50"), ("Per head", "KES 500"),
                        ("Includes", "Buffet, servers, decor")]},
        {"title": "Lunch Delivery", "type": "service",
         "price_range": (500, 1500),
         "subcategory": "restaurants-eateries",
         "properties": [("Per meal", "KES 500"), ("Delivery", "Available"),
                        ("Cuisine", "Kenyan")]},
        {"title": "Ugali & Sukuma Combo", "type": "product",
         "price_range": (250, 600),
         "subcategory": "restaurants-eateries",
         "properties": [("Portion", "Regular"), ("Includes", "Meat, greens"),
                        ("Prep time", "10 min")]},
        {"title": "Chapati (5 pcs)", "type": "product",
         "price_range": (150, 400),
         "subcategory": "bakeries-cakes",
         "properties": [("Pack", "5 pieces"), ("Fresh", "Baked daily"),
                        ("Weight", "450 g")]},
        {"title": "Nyama Choma Platter", "type": "product",
         "price_range": (1200, 3500),
         "subcategory": "restaurants-eateries",
         "properties": [("Portion", "Family size"), ("Meat", "Goat"),
                        ("Sides", "Kachumbari, ugali")]},
        {"title": "Fresh Passion Juice", "type": "product",
         "price_range": (200, 500),
         "subcategory": "juice-smoothie-bars",
         "properties": [("Size", "500 ml"), ("Sugar", "No added sugar")]},
        {"title": "Samosa (10 pcs)", "type": "product",
         "price_range": (300, 700),
         "subcategory": "confectionery-snacks",
         "properties": [("Pack", "10 pieces"), ("Filling", "Beef or veg"),
                        ("Crispy", "Fried to order")]},
        {"title": "Cocktail & Mocktail Night", "type": "service",
         "price_range": (300, 1200),
         "subcategory": "bars-clubs-lounges",
         "properties": [("Duration", "Evening"), ("Venue", "On-site"),
                        ("Music", "DJ included")]},
        {"title": "Butchery Meat Pack", "type": "product",
         "price_range": (800, 3500),
         "subcategory": "butcheries-meat",
         "properties": [("Weight", "1 kg"), ("Cut", "Goat or beef"),
                        ("Fresh", "Daily")]},
        {"title": "Morning Coffee & Chapati", "type": "product",
         "price_range": (120, 350),
         "subcategory": "cafes-coffee-shops",
         "properties": [("Portion", "1 person"),
                        ("Drink", "Kenyan AA coffee"),
                        ("Food", "Chapati + ndengu")]},
    ],

    # ────────────────────────────────────────────────────────
    # Retail & Shopping
    # ────────────────────────────────────────────────────────
    "retail-shopping": [
        {"title": "Ankara Fabric (2m)", "type": "product",
         "price_range": (800, 2500),
         "subcategory": "clothing-fashion-stores",
         "properties": [("Length", "2 metres"), ("Color", "Assorted"),
                        ("Material", "Cotton")]},
        {"title": "Leather School Shoes", "type": "product",
         "price_range": (1500, 4000),
         "subcategory": "shoe-stores",
         "properties": [("Size", "Assorted"), ("Material", "Genuine leather"),
                        ("Condition", "New")]},
        {"title": "Samsung TV 43\"", "type": "product",
         "price_range": (30000, 55000),
         "subcategory": "electronics-gadgets",
         "properties": [("Screen", "43 inch"), ("Type", "Smart TV"),
                        ("Warranty", "1 year")]},
        {"title": "3-Seater Sofa", "type": "product",
         "price_range": (25000, 80000),
         "subcategory": "home-furniture",
         "properties": [("Seats", "3"), ("Material", "Fabric"),
                        ("Color", "Assorted")]},
        {"title": "Cement (50 kg)", "type": "product",
         "price_range": (750, 1100),
         "subcategory": "hardware-building-supplies",
         "properties": [("Bag", "50 kg"), ("Grade", "32.5"),
                        ("Brand", "Bamburi / Simba")]},
        {"title": "Painkillers (Blister)", "type": "product",
         "price_range": (80, 300),
         "subcategory": "pharmaceuticals-chemists",
         "properties": [("Pack", "10 tablets"),
                        ("Type", "Paracetamol / Ibuprofen")]},
        {"title": "Shea Butter (250 g)", "type": "product",
         "price_range": (400, 1200),
         "subcategory": "cosmetics-beauty-supplies",
         "properties": [("Weight", "250 g"), ("Origin", "West Africa"),
                        ("Grade", "Raw")]},
        {"title": "A4 Exercise Books (10)", "type": "product",
         "price_range": (300, 700),
         "subcategory": "books-stationery",
         "properties": [("Pack", "10 books"), ("Pages", "48"),
                        ("Size", "A4")]},
        {"title": "Football (Size 5)", "type": "product",
         "price_range": (1200, 2800),
         "subcategory": "sports-outdoor-gear",
         "properties": [("Size", "5"), ("Material", "Synthetic leather"),
                        ("Condition", "New")]},
        {"title": "Baby Diapers (Pack)", "type": "product",
         "price_range": (1200, 2500),
         "subcategory": "baby-kids-stores",
         "properties": [("Size", "Medium"), ("Count", "36 pieces")]},
        {"title": "Maasai Beaded Bracelet", "type": "product",
         "price_range": (500, 2000),
         "subcategory": "jewellery-accessories",
         "properties": [("Material", "Beads & leather"),
                        ("Handmade", "Yes"),
                        ("Origin", "Kenya")]},
    ],

    # ────────────────────────────────────────────────────────
    # Beauty & Personal Care
    # ────────────────────────────────────────────────────────
    "beauty-personal-care": [
        {"title": "Box Braids Installation", "type": "service",
         "price_range": (1500, 5000),
         "subcategory": "braiding-dreadlocks",
         "properties": [("Duration", "3-4 hours"),
                        ("Includes", "Hair, wash, style"),
                        ("Style", "Assorted")]},
        {"title": "Hair Wash & Blow Dry", "type": "service",
         "price_range": (800, 2500),
         "subcategory": "hair-salons",
         "properties": [("Duration", "1 hour"),
                        ("Products", "Organic"),
                        ("Extras", "Treatment available")]},
        {"title": "Men's Fade & Beard Trim", "type": "service",
         "price_range": (300, 1000),
         "subcategory": "barbershops",
         "properties": [("Duration", "30 min"),
                        ("Includes", "Line-up, hot towel"),
                        ("Style", "Fade, kids cuts")]},
        {"title": "Manicure & Pedicure", "type": "service",
         "price_range": (800, 2500),
         "subcategory": "nail-salons-manicure",
         "properties": [("Duration", "1.5 hours"),
                        ("Includes", "Gel polish"),
                        ("Extras", "Nail art")]},
        {"title": "Full Body Massage", "type": "service",
         "price_range": (2500, 8000),
         "subcategory": "spas-massage",
         "properties": [("Duration", "90 minutes"),
                        ("Type", "Deep tissue / Swedish"),
                        ("Includes", "Oils")]},
        {"title": "Bridal Makeup", "type": "service",
         "price_range": (5000, 20000),
         "subcategory": "makeup-artists",
         "properties": [("Includes", "Trial + day-of application"),
                        ("Coverage", "Full face")]},
        {"title": "Facial + Skincare Consult", "type": "service",
         "price_range": (1500, 5000),
         "subcategory": "skincare-aesthetics",
         "properties": [("Duration", "45 minutes"),
                        ("Includes", "Deep cleanse, mask"),
                        ("Products", "Assorted brands")]},
    ],

    # ────────────────────────────────────────────────────────
    # Health & Medical
    # ────────────────────────────────────────────────────────
    "health-medical": [
        {"title": "General Check-up", "type": "service",
         "price_range": (2000, 5000),
         "subcategory": "clinics-hospitals",
         "properties": [("Duration", "30 min"),
                        ("Includes", "BP, blood sugar, consultation")]},
        {"title": "Dental Cleaning", "type": "service",
         "price_range": (2000, 6000),
         "subcategory": "dental-clinics",
         "properties": [("Duration", "45 min"),
                        ("Includes", "Scaling & polishing")]},
        {"title": "Eye Test", "type": "service",
         "price_range": (500, 2000),
         "subcategory": "opticians-eye-care",
         "properties": [("Duration", "20 min"),
                        ("Includes", "Vision chart, pressure test")]},
        {"title": "Full Lab Panel", "type": "service",
         "price_range": (3000, 8000),
         "subcategory": "diagnostic-labs",
         "properties": [("Includes", "FBC, urinalysis, glucose"),
                        ("Results", "Same day")]},
        {"title": "Physiotherapy Session", "type": "service",
         "price_range": (1500, 5000),
         "subcategory": "physiotherapy",
         "properties": [("Duration", "45 min"),
                        ("Focus", "Back, neck, sports")]},
        {"title": "Counselling Session", "type": "service",
         "price_range": (1000, 4000),
         "subcategory": "mental-health-counselling",
         "properties": [("Duration", "50 min"),
                        ("Mode", "In-person or online")]},
        {"title": "Veterinary Visit", "type": "service",
         "price_range": (1500, 4000),
         "subcategory": "veterinary-services",
         "properties": [("Duration", "30 min"),
                        ("Covers", "Cats, dogs, small pets")]},
    ],

    # ────────────────────────────────────────────────────────
    # Automotive & Transport
    # ────────────────────────────────────────────────────────
    "automotive-transport": [
        {"title": "Toyota Axio", "type": "product",
         "price_range": (1200000, 1800000),
         "subcategory": "car-dealerships",
         "properties": [("Mileage", "109,000 km"), ("Engine", "1500cc"),
                        ("Fuel", "Petrol"), ("Transmission", "Auto"),
                        ("Condition", "Kenyan Used")]},
        {"title": "Honda Civic", "type": "product",
         "price_range": (900000, 1400000),
         "subcategory": "car-dealerships",
         "properties": [("Mileage", "85,000 km"), ("Engine", "1800cc"),
                        ("Fuel", "Petrol"), ("Transmission", "Auto"),
                        ("Condition", "Foreign Used")]},
        {"title": "Full Car Service", "type": "service",
         "price_range": (5000, 15000),
         "subcategory": "car-repairs-garages",
         "properties": [("Duration", "3-4 hours"),
                        ("Includes", "Oil, filters, brake check"),
                        ("Warranty", "30 days")]},
        {"title": "Tire Replacement (4x)", "type": "service",
         "price_range": (12000, 30000),
         "subcategory": "tyre-shops",
         "properties": [("Coverage", "4 tyres"),
                        ("Brands", "Assorted"),
                        ("Warranty", "6 months")]},
        {"title": "Car Wash & Detailing", "type": "service",
         "price_range": (500, 3000),
         "subcategory": "car-wash-detailing",
         "properties": [("Duration", "1 hour"),
                        ("Includes", "Exterior wash, vacuum"),
                        ("Extras", "Wax, polish")]},
        {"title": "Brake Pads", "type": "product",
         "price_range": (1500, 6000),
         "subcategory": "spare-parts-accessories",
         "properties": [("Position", "Front / rear"),
                        ("Fit", "Assorted vehicles"),
                        ("Condition", "New")]},
        {"title": "Boda Boda Delivery", "type": "service",
         "price_range": (100, 800),
         "subcategory": "taxi-ride-hailing",
         "properties": [("Range", "Within Nairobi"),
                        ("Speed", "Same-day")]},
        {"title": "Car Hire (Per Day)", "type": "rental",
         "price_range": (2500, 8000),
         "subcategory": "car-hire-rentals",
         "properties": [("Duration", "24 hours"),
                        ("Includes", "Insurance, driver optional")]},
        {"title": "Driving School (10 lessons)", "type": "service",
         "price_range": (8000, 18000),
         "subcategory": "driving-schools",
         "properties": [("Lessons", "10"),
                        ("Type", "Automatic or manual")]},
        {"title": "Motorcycle Servicing", "type": "service",
         "price_range": (500, 2000),
         "subcategory": "motorcycle-dealers-repairs",
         "properties": [("Duration", "1 hour"),
                        ("Includes", "Oil, chain, brakes")]},
    ],

    # ────────────────────────────────────────────────────────
    # Real Estate & Property
    # ────────────────────────────────────────────────────────
    "real-estate-property": [
        {"title": "3 Bedroom Apartment", "type": "property",
         "price_range": (6000000, 12000000),
         "subcategory": "property-sales",
         "properties": [("Bedrooms", "3"), ("Bathrooms", "2"),
                        ("Area", "120 sqm"), ("Parking", "2 spaces"),
                        ("Condition", "New")]},
        {"title": "2 Bedroom Rental", "type": "rental",
         "price_range": (30000, 60000),
         "subcategory": "property-rentals",
         "properties": [("Bedrooms", "2"), ("Bathrooms", "1"),
                        ("Area", "90 sqm"), ("Term", "Monthly")]},
        {"title": "5 Acre Land", "type": "property",
         "price_range": (3000000, 8000000),
         "subcategory": "land-plots",
         "properties": [("Area", "5 acres"), ("Title", "Freehold"),
                        ("Soil", "Red volcanic")]},
        {"title": "Plot in Kitengela", "type": "property",
         "price_range": (1500000, 4000000),
         "subcategory": "land-plots",
         "properties": [("Size", "50 x 100 ft"), ("Title", "Ready"),
                        ("Road access", "Yes")]},
        {"title": "Property Management", "type": "service",
         "price_range": (3000, 15000),
         "subcategory": "property-management",
         "properties": [("Term", "Monthly"),
                        ("Includes", "Rent collection, maintenance")]},
        {"title": "Valuation Report", "type": "service",
         "price_range": (5000, 20000),
         "subcategory": "surveying-valuation",
         "properties": [("Duration", "3 days"),
                        ("Deliverable", "Written report")]},
    ],

    # ────────────────────────────────────────────────────────
    # Technology & Digital
    # ────────────────────────────────────────────────────────
    "technology-digital": [
        {"title": "Samsung Galaxy A15", "type": "product",
         "price_range": (15000, 25000),
         "subcategory": "computer-repair-sales",
         "properties": [("Storage", "128GB"), ("RAM", "6GB"),
                        ("Battery", "5000mAh"), ("Condition", "Brand New")]},
        {"title": "iPhone 13 Pro", "type": "product",
         "price_range": (80000, 120000),
         "subcategory": "computer-repair-sales",
         "properties": [("Storage", "256GB"), ("RAM", "6GB"),
                        ("Screen", "6.1 inch"), ("Condition", "Refurbished")]},
        {"title": "HP Pavilion Laptop", "type": "product",
         "price_range": (55000, 85000),
         "subcategory": "computer-repair-sales",
         "properties": [("RAM", "8GB"), ("Storage", "512GB SSD"),
                        ("Processor", "Intel i5"), ("Screen", "15.6 inch")]},
        {"title": "Website Development", "type": "service",
         "price_range": (30000, 150000),
         "subcategory": "web-design-hosting",
         "properties": [("Deliverable", "Responsive website"),
                        ("Stack", "React, Django"),
                        ("Duration", "2-4 weeks")]},
        {"title": "Mobile App (MVP)", "type": "service",
         "price_range": (80000, 400000),
         "subcategory": "mobile-app-development",
         "properties": [("Deliverable", "iOS + Android MVP"),
                        ("Duration", "4-8 weeks")]},
        {"title": "Digital Marketing Package", "type": "service",
         "price_range": (15000, 80000),
         "subcategory": "digital-marketing-seo",
         "properties": [("Term", "Monthly"),
                        ("Channels", "Meta, Google, TikTok")]},
        {"title": "Logo & Brand Kit", "type": "service",
         "price_range": (8000, 40000),
         "subcategory": "graphic-design-branding",
         "properties": [("Deliverable", "Logo, fonts, palette"),
                        ("Files", "AI, PNG, SVG")]},
        {"title": "Phone Screen Repair", "type": "service",
         "price_range": (1500, 8000),
         "subcategory": "electronics-repair",
         "properties": [("Duration", "1-2 hours"),
                        ("Warranty", "30 days")]},
    ],

    # ────────────────────────────────────────────────────────
    # Professional Services
    # ────────────────────────────────────────────────────────
    "professional-services": [
        {"title": "Company Registration", "type": "service",
         "price_range": (5000, 15000),
         "subcategory": "business-consultancy",
         "properties": [("Duration", "5-10 working days"),
                        ("Deliverable", "Certificate + KRA PIN")]},
        {"title": "Annual Tax Filing", "type": "service",
         "price_range": (5000, 25000),
         "subcategory": "tax-audit-services",
         "properties": [("Includes", "Returns + advisory"),
                        ("Duration", "3-5 days")]},
        {"title": "Bookkeeping (Monthly)", "type": "service",
         "price_range": (8000, 40000),
         "subcategory": "accounting-bookkeeping",
         "properties": [("Term", "Monthly"),
                        ("Includes", "Ledger, bank recon")]},
        {"title": "Legal Consultation", "type": "service",
         "price_range": (3000, 12000),
         "subcategory": "legal-advocate-services",
         "properties": [("Duration", "1 hour"),
                        ("Mode", "In-person or video")]},
        {"title": "Recruitment Package", "type": "service",
         "price_range": (20000, 80000),
         "subcategory": "hr-recruitment",
         "properties": [("Deliverable", "Shortlist + interviews"),
                        ("Duration", "2-4 weeks")]},
        {"title": "Insurance Quote", "type": "service",
         "price_range": (500, 5000),
         "subcategory": "insurance-services",
         "properties": [("Type", "Motor, medical, life"),
                        ("Deliverable", "Custom quote")]},
        {"title": "PR & Media Campaign", "type": "service",
         "price_range": (25000, 150000),
         "subcategory": "marketing-pr-agencies",
         "properties": [("Term", "Monthly"),
                        ("Deliverable", "Press, social, content")]},
    ],

    # ────────────────────────────────────────────────────────
    # Education & Training
    # ────────────────────────────────────────────────────────
    "education-training": [
        {"title": "Programming Books Bundle", "type": "product",
         "price_range": (1500, 5000),
         "subcategory": "online-courses-elearning",
         "properties": [("Books", "5"), ("Topics", "Python, JS, SQL"),
                        ("Condition", "Used")]},
        {"title": "Private Tutoring", "type": "service",
         "price_range": (1500, 6000),
         "subcategory": "tutoring-coaching",
         "properties": [("Duration", "1 hour"),
                        ("Subjects", "Math, Science"),
                        ("Level", "High School")]},
        {"title": "Swahili Lessons", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "language-schools",
         "properties": [("Duration", "1 hour"),
                        ("Level", "Beginner to intermediate")]},
        {"title": "KCSE Revision Course", "type": "service",
         "price_range": (5000, 20000),
         "subcategory": "exam-preparation",
         "properties": [("Duration", "4 weeks"),
                        ("Subjects", "Math, English, Sciences")]},
        {"title": "Guitar Lessons", "type": "service",
         "price_range": (2000, 6000),
         "subcategory": "music-arts-schools",
         "properties": [("Duration", "1 hour"),
                        ("Level", "Beginner")]},
    ],

    # ────────────────────────────────────────────────────────
    # Events & Entertainment
    # ────────────────────────────────────────────────────────
    "events-entertainment": [
        {"title": "Wedding Photography", "type": "service",
         "price_range": (40000, 150000),
         "subcategory": "wedding-services",
         "properties": [("Duration", "Full day"),
                        ("Deliverable", "500+ edited photos")]},
        {"title": "Event Photography", "type": "service",
         "price_range": (5000, 15000),
         "subcategory": "photography-videography",
         "properties": [("Duration", "2 hours"), ("Photos", "50 edited"),
                        ("Deliverable", "High-res digital")]},
        {"title": "DJ & Sound System", "type": "service",
         "price_range": (15000, 50000),
         "subcategory": "djs-sound-systems",
         "properties": [("Duration", "4-8 hours"),
                        ("Includes", "Lighting, MC")]},
        {"title": "Tent & Chair Hire", "type": "service",
         "price_range": (15000, 80000),
         "subcategory": "tents-chairs-decor",
         "properties": [("Guests", "100-500"),
                        ("Includes", "Tables, decor")]},
        {"title": "Full Event Planning", "type": "service",
         "price_range": (30000, 200000),
         "subcategory": "event-planning-management",
         "properties": [("Type", "Wedding, birthday, corporate"),
                        ("Deliverable", "End-to-end")]},
    ],

    # ────────────────────────────────────────────────────────
    # Arts, Crafts & Design
    # ────────────────────────────────────────────────────────
    "arts-crafts-design": [
        {"title": "Wooden Dining Table", "type": "product",
         "price_range": (25000, 60000),
         "subcategory": "furniture-making-carpentry",
         "properties": [("Material", "Mahogany"), ("Seats", "6"),
                        ("Condition", "New")]},
        {"title": "Handmade Beaded Necklace", "type": "product",
         "price_range": (1500, 6000),
         "subcategory": "beadwork-jewellery-making",
         "properties": [("Material", "Beads & Leather"),
                        ("Condition", "New")]},
        {"title": "Acrylic on Canvas", "type": "product",
         "price_range": (8000, 40000),
         "subcategory": "art-galleries-paintings",
         "properties": [("Size", "60 x 90 cm"), ("Framed", "No"),
                        ("Style", "Abstract")]},
        {"title": "Handmade Soap (Pack)", "type": "product",
         "price_range": (500, 2000),
         "subcategory": "handmade-crafts",
         "properties": [("Pack", "3 bars"),
                        ("Ingredients", "Natural oils")]},
        {"title": "Wooden Salad Bowl Set", "type": "product",
         "price_range": (1500, 6000),
         "subcategory": "sculpture-wood-carving",
         "properties": [("Pieces", "3"), ("Material", "Mahogany")]},
    ],

    # ────────────────────────────────────────────────────────
    # Agriculture & Farming
    # ────────────────────────────────────────────────────────
    "agriculture-farming": [
        {"title": "DAP Fertilizer (50 kg)", "type": "product",
         "price_range": (3000, 5500),
         "subcategory": "seeds-fertilizers",
         "properties": [("Bag", "50 kg"), ("Type", "DAP"),
                        ("Brand", "Assorted")]},
        {"title": "Poultry Feed (50 kg)", "type": "product",
         "price_range": (2200, 3500),
         "subcategory": "animal-feeds",
         "properties": [("Bag", "50 kg"), ("Type", "Growers mash")]},
        {"title": "Day-Old Chicks (50)", "type": "product",
         "price_range": (5000, 15000),
         "subcategory": "livestock-poultry",
         "properties": [("Count", "50 chicks"),
                        ("Breed", "Kuroiler / broiler")]},
        {"title": "Fresh Avocados (10 kg)", "type": "product",
         "price_range": (800, 2500),
         "subcategory": "fresh-farm-produce-wholesale",
         "properties": [("Weight", "10 kg"), ("Grade", "Export")]},
        {"title": "Dairy Cow (Friesian)", "type": "product",
         "price_range": (60000, 150000),
         "subcategory": "livestock-poultry",
         "properties": [("Age", "2-3 years"), ("Milk/day", "15-20 litres")]},
        {"title": "Agricultural Consultancy", "type": "service",
         "price_range": (3000, 10000),
         "subcategory": "agri-consulting-extension",
         "properties": [("Duration", "Half-day farm visit"),
                        ("Deliverable", "Written report")]},
    ],

    # ────────────────────────────────────────────────────────
    # Home Services & Repairs
    # ────────────────────────────────────────────────────────
    "home-services-repairs": [
        {"title": "Plumbing Repair", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "plumbing-services",
         "properties": [("Coverage", "Nairobi"),
                        ("Availability", "Weekdays & weekends"),
                        ("Warranty", "30 days")]},
        {"title": "Electrical Wiring Job", "type": "service",
         "price_range": (3000, 15000),
         "subcategory": "electrical-services",
         "properties": [("Duration", "Half-day"),
                        ("Coverage", "Domestic & commercial")]},
        {"title": "Deep Cleaning (3BR)", "type": "service",
         "price_range": (3000, 10000),
         "subcategory": "cleaning-services",
         "properties": [("Duration", "4-6 hours"),
                        ("Includes", "Kitchen, bathrooms, floors")]},
        {"title": "Pest Control Service", "type": "service",
         "price_range": (3000, 12000),
         "subcategory": "pest-control-fumigation",
         "properties": [("Duration", "1 hour"),
                        ("Includes", "Cockroaches, termites, rodents"),
                        ("Warranty", "60 days")]},
        {"title": "House Painting", "type": "service",
         "price_range": (5000, 30000),
         "subcategory": "painting-decorating",
         "properties": [("Coverage", "Interior / exterior"),
                        ("Includes", "Primer, 2 coats, labour")]},
        {"title": "Custom Carpentry", "type": "service",
         "price_range": (8000, 50000),
         "subcategory": "carpentry-woodwork",
         "properties": [("Deliverable", "Custom furniture"),
                        ("Duration", "1-2 weeks")]},
        {"title": "Aircon Installation", "type": "service",
         "price_range": (4000, 15000),
         "subcategory": "hvac-air-conditioning",
         "properties": [("Duration", "3-4 hours"),
                        ("Includes", "Mounting, gas, test")]},
        {"title": "Laundry & Ironing", "type": "service",
         "price_range": (300, 2000),
         "subcategory": "laundry-dry-cleaning",
         "properties": [("Turnaround", "24-48 hours"),
                        ("Pickup", "Available")]},
    ],

    # ────────────────────────────────────────────────────────
    # Hospitality & Tourism
    # ────────────────────────────────────────────────────────
    "hospitality-tourism": [
        {"title": "Maasai Mara Safari", "type": "service",
         "price_range": (30000, 80000),
         "subcategory": "safari-operators",
         "properties": [("Duration", "3 days"),
                        ("Includes", "Transport, meals, lodge"),
                        ("Group size", "6")]},
        {"title": "Diani Beach Package", "type": "service",
         "price_range": (20000, 50000),
         "subcategory": "travel-agencies-tours",
         "properties": [("Nights", "3"),
                        ("Includes", "Flight, hotel, meals"),
                        ("Season", "Year-round")]},
        {"title": "Weekend Getaway", "type": "rental",
         "price_range": (8000, 30000),
         "subcategory": "airbnb-short-stay-rentals",
         "properties": [("Nights", "2"), ("Guests", "4"),
                        ("Amenities", "Wi-Fi, kitchen")]},
        {"title": "Hotel Room (Standard)", "type": "rental",
         "price_range": (3500, 12000),
         "subcategory": "hotels-lodges",
         "properties": [("Guests", "2"), ("Breakfast", "Included"),
                        ("Location", "City centre")]},
        {"title": "Conference Venue", "type": "rental",
         "price_range": (15000, 80000),
         "subcategory": "conference-event-venues",
         "properties": [("Capacity", "50-200"),
                        ("Includes", "Projector, sound, Wi-Fi")]},
    ],

    # ────────────────────────────────────────────────────────
    # Media & Publishing
    # ────────────────────────────────────────────────────────
    "media-publishing": [
        {"title": "Business Cards (100)", "type": "product",
         "price_range": (1500, 5000),
         "subcategory": "printing-photocopying",
         "properties": [("Count", "100"), ("Finish", "Matte / gloss"),
                        ("Turnaround", "2-3 days")]},
        {"title": "Vinyl Banner (2m x 1m)", "type": "product",
         "price_range": (2500, 8000),
         "subcategory": "signage-banners",
         "properties": [("Size", "2m x 1m"),
                        ("Material", "Vinyl"),
                        ("Eyelets", "Yes")]},
        {"title": "Company Video (2 min)", "type": "service",
         "price_range": (40000, 150000),
         "subcategory": "video-production",
         "properties": [("Duration", "2-3 minutes"),
                        ("Includes", "Script, shoot, edit")]},
        {"title": "Podcast Recording", "type": "service",
         "price_range": (3000, 12000),
         "subcategory": "podcasting-audio-production",
         "properties": [("Duration", "1 hour"),
                        ("Includes", "Studio, editing")]},
        {"title": "Studio Headshots", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "photography-studios",
         "properties": [("Duration", "30 min"),
                        ("Deliverable", "10 edited photos")]},
    ],

    # ────────────────────────────────────────────────────────
    # Fashion & Tailoring
    # ────────────────────────────────────────────────────────
    "fashion-tailoring": [
        {"title": "Ankara Print Dress", "type": "product",
         "price_range": (2500, 5500),
         "subcategory": "kitenge-african-prints",
         "properties": [("Size", "M"), ("Color", "Multi"),
                        ("Material", "Cotton"), ("Condition", "New")]},
        {"title": "Leather Handbag", "type": "product",
         "price_range": (3000, 8000),
         "subcategory": "bag-luggage-making",
         "properties": [("Color", "Brown"), ("Material", "Leather"),
                        ("Condition", "New")]},
        {"title": "Custom Suit", "type": "service",
         "price_range": (15000, 45000),
         "subcategory": "custom-fashion-design",
         "properties": [("Material", "Italian wool blend"),
                        ("Turnaround", "2-3 weeks")]},
        {"title": "Bridal Gown", "type": "product",
         "price_range": (30000, 120000),
         "subcategory": "bridal-wedding-wear",
         "properties": [("Size", "Custom fit"),
                        ("Material", "Lace + satin")]},
        {"title": "Shoe Repair", "type": "service",
         "price_range": (300, 1500),
         "subcategory": "shoe-making-repair",
         "properties": [("Turnaround", "Same day"),
                        ("Coverage", "All leather shoes")]},
    ],

    # ────────────────────────────────────────────────────────
    # Sports, Fitness & Recreation
    # ────────────────────────────────────────────────────────
    "sports-fitness-recreation": [
        {"title": "Gym Membership (Monthly)", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "gyms-fitness-centres",
         "properties": [("Term", "Monthly"),
                        ("Includes", "All classes, weights")]},
        {"title": "Yoga Classes", "type": "service",
         "price_range": (1000, 5000),
         "subcategory": "yoga-pilates-studios",
         "properties": [("Duration", "1 hour"),
                        ("Level", "All levels"),
                        ("Frequency", "Weekly")]},
        {"title": "Treadmill", "type": "product",
         "price_range": (80000, 200000),
         "subcategory": "sports-equipment-kits",
         "properties": [("Brand", "Merax"), ("Max speed", "12 km/h"),
                        ("Condition", "New")]},
        {"title": "Swimming Lessons", "type": "service",
         "price_range": (3000, 12000),
         "subcategory": "swimming-pools-lessons",
         "properties": [("Package", "8 sessions"),
                        ("Age", "Kids or adults")]},
        {"title": "Football Academy", "type": "service",
         "price_range": (5000, 20000),
         "subcategory": "sports-clubs-academies",
         "properties": [("Term", "Monthly"),
                        ("Ages", "8-16")]},
    ],

    # ────────────────────────────────────────────────────────
    # Financial Services
    # ────────────────────────────────────────────────────────
    "financial-services": [
        {"title": "Business Loan Advisory", "type": "service",
         "price_range": (2000, 10000),
         "subcategory": "lending-credit-services",
         "properties": [("Mode", "Consultation"),
                        ("Deliverable", "Application pack")]},
        {"title": "SACCO Membership", "type": "service",
         "price_range": (1000, 5000),
         "subcategory": "saccos",
         "properties": [("Deposit", "Monthly"), ("Benefits", "Dividends")]},
        {"title": "Mobile Money Float", "type": "service",
         "price_range": (100, 500),
         "subcategory": "mobile-money-agents",
         "properties": [("Service", "Deposit, withdraw, send")]},
        {"title": "Forex Exchange", "type": "service",
         "price_range": (100, 100000),
         "subcategory": "forex-bureaus",
         "properties": [("Currency", "USD, GBP, EUR")]},
        {"title": "Insurance Quote", "type": "service",
         "price_range": (500, 5000),
         "subcategory": "insurance-brokers",
         "properties": [("Type", "Motor, medical, life")]},
    ],

    # ────────────────────────────────────────────────────────
    # Construction & Building
    # ────────────────────────────────────────────────────────
    "construction-building": [
        {"title": "House Building (3BR)", "type": "service",
         "price_range": (1500000, 5000000),
         "subcategory": "general-contractors",
         "properties": [("Duration", "4-6 months"),
                        ("Size", "3 bedroom, 2 bath")]},
        {"title": "Cement (50 kg)", "type": "product",
         "price_range": (750, 1100),
         "subcategory": "cement-building-materials",
         "properties": [("Bag", "50 kg"), ("Grade", "32.5"),
                        ("Brand", "Bamburi / Simba")]},
        {"title": "Timber (per metre)", "type": "product",
         "price_range": (200, 800),
         "subcategory": "timber-wood-suppliers",
         "properties": [("Length", "Per metre"),
                        ("Type", "Cypress / pine")]},
        {"title": "Roofing Installation", "type": "service",
         "price_range": (5000, 50000),
         "subcategory": "roofing-materials-services",
         "properties": [("Roof type", "Iron sheets / tiles"),
                        ("Includes", "Labour + materials")]},
        {"title": "Metal Fabrication", "type": "service",
         "price_range": (3000, 30000),
         "subcategory": "steel-metal-fabricators",
         "properties": [("Deliverable", "Gates, grilles, frames")]},
        {"title": "Architect Consultation", "type": "service",
         "price_range": (5000, 30000),
         "subcategory": "architects-quantity-surveyors",
         "properties": [("Duration", "2 hours"),
                        ("Deliverable", "Conceptual drawings")]},
    ],

    # ────────────────────────────────────────────────────────
    # Religious & Community
    # ────────────────────────────────────────────────────────
    "religious-community": [
        {"title": "Church Service", "type": "service",
         "price_range": (0, 0),
         "subcategory": "churches",
         "properties": [("Day", "Sunday"), ("Time", "10 AM")]},
        {"title": "Community Event", "type": "service",
         "price_range": (0, 0),
         "subcategory": "community-organisations",
         "properties": [("Open to", "All"), ("Fee", "Free")]},
        {"title": "Youth Mentorship", "type": "service",
         "price_range": (0, 500),
         "subcategory": "youth-groups",
         "properties": [("Age group", "13-24")]},
        {"title": "Women's Group Meeting", "type": "service",
         "price_range": (0, 0),
         "subcategory": "womens-groups",
         "properties": [("Frequency", "Weekly")]},
    ],

    # ────────────────────────────────────────────────────────
    # Pets & Animal Care
    # ────────────────────────────────────────────────────────
    "pets-animal-care": [
        {"title": "Vet Consultation", "type": "service",
         "price_range": (1000, 4000),
         "subcategory": "veterinary-clinics",
         "properties": [("Duration", "20-30 min"),
                        ("Covers", "Cats, dogs, small pets")]},
        {"title": "Dog Grooming", "type": "service",
         "price_range": (1500, 5000),
         "subcategory": "pet-grooming",
         "properties": [("Duration", "1-2 hours"),
                        ("Includes", "Bath, trim, nails")]},
        {"title": "Dog Food (15 kg)", "type": "product",
         "price_range": (2500, 8000),
         "subcategory": "pet-shops-supplies",
         "properties": [("Weight", "15 kg"), ("Brand", "Assorted")]},
        {"title": "Pet Boarding (per night)", "type": "rental",
         "price_range": (1000, 3000),
         "subcategory": "pet-boarding-sitting",
         "properties": [("Nights", "1"), ("Includes", "Feeding, walking")]},
        {"title": "Dog Training (6 sessions)", "type": "service",
         "price_range": (5000, 15000),
         "subcategory": "dog-training",
         "properties": [("Sessions", "6"), ("Mode", "At home")]},
    ],
}


# ============================================================
# FALLBACK — used only if a category has no matching templates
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


def _pick_subcategory(category, template):
    """
    Pick the subcategory the template prefers — if it exists and is
    active — otherwise fall back to any active subcategory of that
    category. Returns None if the category has none.
    """
    if category is None:
        return None

    preferred_slug = template.get("subcategory")
    if preferred_slug:
        sub = category.subcategories.filter(
            slug=preferred_slug, is_active=True
        ).first()
        if sub is not None:
            return sub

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
    low, high = template["price_range"]
    price = 0 if low == 0 and high == 0 else random.randint(low, high)
    days_ago = random.randint(0, 90)

    subcategory = _pick_subcategory(category, template)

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
        parser.add_argument("--users", type=int, default=40)
        parser.add_argument("--businesses", type=int, default=20)
        parser.add_argument("--listings", type=int, default=1000)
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
                address=f"{random.randint(1, 999)} {random.choice(LOCAL_STREETS)}",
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
                website=f"https://www.seedbiz{i}.co.ke" if random.random() < 0.5 else None,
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

            if (i + 1) % 100 == 0 or (i + 1) == num_listings:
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

            if (i + 1) % 100 == 0 or (i + 1) == num_listings:
                self.stdout.write(f"    listings: {i + 1}/{num_listings}")

        self.stdout.write(self.style.SUCCESS(
            f"\nAdded {listing_count} new listings "
            f"({property_count} properties, {image_count} images)."
        ))