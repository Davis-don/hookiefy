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
# STATIC POOLS — people + brand words (Kenyan flavour)
# ============================================================

FIRST_NAMES = [
    "John", "Mary", "Peter", "Grace", "David", "Sarah", "James", "Lucy",
    "Brian", "Faith", "Michael", "Jane", "Daniel", "Elizabeth", "Samuel",
    "Mercy", "Joseph", "Anne", "Robert", "Joyce", "Patrick", "Beatrice",
    "Kevin", "Nancy", "Stephen", "Ruth", "Edwin", "Esther", "Victor",
    "Catherine", "Martin", "Monica", "Vincent", "Rosemary", "Dennis",
    "Lydia", "George", "Winnie", "Alex", "Irene", "Paul", "Christine",
    "Mark", "Susan", "Kennedy", "Agnes", "Edward", "Rose", "Felix", "Clara",
    "Wanjiku", "Njeri", "Achieng", "Muthoni", "Nyambura", "Akinyi",
    "Chepkemoi", "Atieno", "Wairimu", "Njoki", "Moraa", "Gacheri", "Mwende",
]

LAST_NAMES = [
    "Kamau", "Wanjiku", "Ochieng", "Muthoni", "Kiprop", "Achieng",
    "Mwangi", "Njeri", "Otieno", "Nyambura", "Odhiambo", "Wangari",
    "Kiptoo", "Akinyi", "Mbugua", "Wambui", "Onyango", "Chepkemoi",
    "Njoroge", "Atieno", "Kibet", "Kariuki", "Mutua", "Ngugi", "Owuor",
    "Cherono", "Macharia", "Wairimu", "Kagwe", "Auma", "Juma", "Njoki",
    "Kiplagat", "Moraa", "Ndungu", "Wanjala", "Karanja", "Wambua",
    "Muchiri", "Gacheri", "Kimani", "Mutiso", "Mwende", "Maina",
    "Gitau", "Onyango", "Omondi", "Wafula", "Barasa", "Kilonzo",
]

BUSINESS_PREFIXES = [
    "Prime", "Elite", "Pro", "Ultra", "Mega", "Smart", "Super", "Top",
    "Best", "Fresh", "Golden", "Silver", "Royal", "Modern", "Classic",
    "Global", "Local", "New", "Blue", "Red", "Green", "Swift", "Bright",
    "Sunrise", "Sunset", "Highland", "Savannah", "Baobab", "Acacia",
    "Nairobi", "Mombasa", "Kisumu", "Rift", "Coastal", "Mount Kenya",
    "Simba", "Twiga", "Chui", "Kifaru", "Nyati",
]

BUSINESS_SUFFIXES = [
    "Hub", "Shop", "Store", "Services", "Ventures", "Solutions",
    "Traders", "Enterprises", "Co", "Group", "Express", "Plus",
    "Pro", "Center", "Place", "House", "Works", "Mall", "Point",
    "Empire", "Kingdom", "Bazaar", "Market", "Depot", "Link",
]

CITIES = [
    "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret",
    "Thika", "Nyeri", "Machakos", "Meru", "Kakamega",
    "Kitale", "Garissa", "Lodwar", "Malindi", "Kericho",
    "Naivasha", "Nanyuki", "Embu", "Nyahururu", "Bungoma",
    "Kitui", "Kilifi", "Voi", "Homa Bay", "Migori",
]

LOCAL_STREETS = [
    "Kenyatta Ave", "Moi Ave", "Ngong Road", "Kimathi Street",
    "Biashara Street", "Tom Mboya Street", "Koinange Street",
    "Mama Ngina Street", "Kenyatta Road", "Nkrumah Road",
    "Digo Road", "Oginga Odinga Street", "Kenyatta Highway",
    "Westlands Road", "Waiyaki Way", "Thika Road", "Jogoo Road",
    "Lang'ata Road", "Karen Road", "Ngong View Road",
]


# ============================================================
# LISTING TEMPLATES — keyed by CATEGORY SLUG
# Heavy Kenyan-market flavour: real brands, KES pricing, local terms
# ============================================================

LISTING_TEMPLATES = {

    # ══ Food & Beverage ═════════════════════════════════════
    "food-beverage": [
        {"title": "Catering Package", "type": "service",
         "price_range": (20000, 100000),
         "subcategory": "catering-services",
         "properties": [
             ("Min guests", "50"), ("Per head", "KES 500"),
             ("Menu", "Kenyan & continental"),
             ("Includes", "Buffet, servers, decor"),
             ("Service type", "On-site"),
             ("Duration", "4-8 hours"),
         ]},
        {"title": "Lunch Delivery", "type": "service",
         "price_range": (500, 1500),
         "subcategory": "restaurants-eateries",
         "properties": [
             ("Per meal", "KES 500"), ("Delivery", "Available"),
             ("Cuisine", "Kenyan"),
             ("Order window", "11 AM - 2 PM"),
             ("Packaging", "Eco-friendly"),
         ]},
        {"title": "Ugali & Sukuma Combo", "type": "product",
         "price_range": (250, 600),
         "subcategory": "restaurants-eateries",
         "properties": [
             ("Portion", "Regular"), ("Includes", "Meat, greens"),
             ("Prep time", "10 min"), ("Serving", "Hot"),
             ("Takeaway", "Yes"),
         ]},
        {"title": "Chapati (5 pcs)", "type": "product",
         "price_range": (150, 400),
         "subcategory": "bakeries-cakes",
         "properties": [
             ("Pack", "5 pieces"), ("Fresh", "Baked daily"),
             ("Weight", "450 g"), ("Flour", "Wheat"),
             ("Shelf life", "2 days"),
         ]},
        {"title": "Nyama Choma Platter", "type": "product",
         "price_range": (1200, 3500),
         "subcategory": "restaurants-eateries",
         "properties": [
             ("Portion", "Family size"), ("Meat", "Goat"),
             ("Sides", "Kachumbari, ugali"),
             ("Weight", "1.5 kg"), ("Prep time", "25 min"),
         ]},
        {"title": "Fresh Passion Juice", "type": "product",
         "price_range": (200, 500),
         "subcategory": "juice-smoothie-bars",
         "properties": [
             ("Size", "500 ml"), ("Sugar", "No added sugar"),
             ("Fruit", "Passion"), ("Freshness", "Daily"),
             ("Chilled", "Yes"),
         ]},
        {"title": "Samosa (10 pcs)", "type": "product",
         "price_range": (300, 700),
         "subcategory": "confectionery-snacks",
         "properties": [
             ("Pack", "10 pieces"), ("Filling", "Beef or veg"),
             ("Crispy", "Fried to order"),
             ("Weight", "300 g"),
         ]},
        {"title": "Cocktail & Mocktail Night", "type": "service",
         "price_range": (300, 1200),
         "subcategory": "bars-clubs-lounges",
         "properties": [
             ("Duration", "Evening"), ("Venue", "On-site"),
             ("Music", "DJ included"),
             ("Age restriction", "18+"),
         ]},
        {"title": "Butchery Meat Pack", "type": "product",
         "price_range": (800, 3500),
         "subcategory": "butcheries-meat",
         "properties": [
             ("Weight", "1 kg"), ("Cut", "Goat or beef"),
             ("Fresh", "Daily"), ("Chilled", "Yes"),
         ]},
        {"title": "Morning Coffee & Chapati", "type": "product",
         "price_range": (120, 350),
         "subcategory": "cafes-coffee-shops",
         "properties": [
             ("Portion", "1 person"),
             ("Drink", "Kenyan AA coffee"),
             ("Food", "Chapati + ndengu"),
             ("Serving time", "7 AM - 11 AM"),
         ]},
        {"title": "Mukimo Special", "type": "product",
         "price_range": (350, 800),
         "subcategory": "restaurants-eateries",
         "properties": [
             ("Portion", "Regular"),
             ("Includes", "Beef stew, greens"),
             ("Prep time", "15 min"),
             ("Region", "Central Kenya"),
         ]},
        {"title": "Pilau ya Nyama", "type": "product",
         "price_range": (300, 700),
         "subcategory": "restaurants-eateries",
         "properties": [
             ("Portion", "Regular"),
             ("Meat", "Beef"),
             ("Spice", "Swahili blend"),
             ("Served", "Hot"),
         ]},
        {"title": "Mandazi (10 pcs)", "type": "product",
         "price_range": (100, 300),
         "subcategory": "confectionery-snacks",
         "properties": [
             ("Pack", "10 pieces"),
             ("Fresh", "Fried to order"),
             ("Served with", "Chai or coffee"),
             ("Weight", "250 g"),
         ]},
        {"title": "Fresh Tilapia (1 kg)", "type": "product",
         "price_range": (700, 1500),
         "subcategory": "butcheries-meat",
         "properties": [
             ("Weight", "1 kg"),
             ("Origin", "Lake Victoria"),
             ("Freshness", "Daily catch"),
             ("Cleaned", "Yes"),
         ]},
        {"title": "Chai ya Tangawizi", "type": "product",
         "price_range": (50, 150),
         "subcategory": "cafes-coffee-shops",
         "properties": [
             ("Cup", "300 ml"),
             ("Spice", "Ginger"),
             ("Sugar", "To taste"),
             ("Served", "Hot"),
         ]},
        {"title": "Food Truck Event", "type": "service",
         "price_range": (15000, 60000),
         "subcategory": "food-trucks-street-food",
         "properties": [
             ("Duration", "4-6 hours"),
             ("Guests", "50-200"),
             ("Menu", "Customisable"),
             ("Location", "On-site"),
         ]},
    ],

    # ══ Retail & Shopping ═══════════════════════════════════
    "retail-shopping": [
        {"title": "Ankara Fabric (2m)", "type": "product",
         "price_range": (800, 2500),
         "subcategory": "clothing-fashion-stores",
         "properties": [
             ("Length", "2 metres"), ("Color", "Assorted"),
             ("Material", "Cotton"), ("Width", "1.15 m"),
             ("Pattern", "African print"),
         ]},
        {"title": "Leather School Shoes", "type": "product",
         "price_range": (1500, 4000),
         "subcategory": "shoe-stores",
         "properties": [
             ("Size", "Assorted (36-44)"),
             ("Material", "Genuine leather"),
             ("Color", "Black / Brown"),
             ("Condition", "New"),
             ("Sole", "Rubber"),
         ]},
        {"title": "Samsung TV 43\"", "type": "product",
         "price_range": (30000, 55000),
         "subcategory": "electronics-gadgets",
         "properties": [
             ("Brand", "Samsung"),
             ("Screen", "43 inch"),
             ("Type", "Smart TV"),
             ("Resolution", "Full HD"),
             ("Warranty", "1 year"),
             ("Condition", "Brand New"),
         ]},
        {"title": "3-Seater Sofa", "type": "product",
         "price_range": (25000, 80000),
         "subcategory": "home-furniture",
         "properties": [
             ("Seats", "3"), ("Material", "Fabric"),
             ("Color", "Assorted"),
             ("Dimensions", "210 x 90 cm"),
             ("Condition", "New"),
         ]},
        {"title": "Cement (50 kg)", "type": "product",
         "price_range": (750, 1100),
         "subcategory": "hardware-building-supplies",
         "properties": [
             ("Bag", "50 kg"), ("Grade", "32.5"),
             ("Brand", "Bamburi / Simba"),
             ("Usage", "General construction"),
         ]},
        {"title": "Painkillers (Blister)", "type": "product",
         "price_range": (80, 300),
         "subcategory": "pharmaceuticals-chemists",
         "properties": [
             ("Pack", "10 tablets"),
             ("Type", "Paracetamol / Ibuprofen"),
             ("Dosage", "500 mg"),
             ("Prescription", "Not required"),
         ]},
        {"title": "Shea Butter (250 g)", "type": "product",
         "price_range": (400, 1200),
         "subcategory": "cosmetics-beauty-supplies",
         "properties": [
             ("Weight", "250 g"),
             ("Origin", "West Africa"),
             ("Grade", "Raw / unrefined"),
             ("Skin type", "All types"),
         ]},
        {"title": "A4 Exercise Books (10)", "type": "product",
         "price_range": (300, 700),
         "subcategory": "books-stationery",
         "properties": [
             ("Pack", "10 books"), ("Pages", "48"),
             ("Size", "A4"), ("Paper", "Ruled"),
         ]},
        {"title": "Football (Size 5)", "type": "product",
         "price_range": (1200, 2800),
         "subcategory": "sports-outdoor-gear",
         "properties": [
             ("Size", "5"),
             ("Material", "Synthetic leather"),
             ("Condition", "New"),
             ("Inflation", "Pre-inflated"),
         ]},
        {"title": "Baby Diapers (Pack)", "type": "product",
         "price_range": (1200, 2500),
         "subcategory": "baby-kids-stores",
         "properties": [
             ("Size", "Medium"), ("Count", "36 pieces"),
             ("Age", "6-12 months"), ("Brand", "Assorted"),
         ]},
        {"title": "Maasai Beaded Bracelet", "type": "product",
         "price_range": (500, 2000),
         "subcategory": "jewellery-accessories",
         "properties": [
             ("Material", "Beads & leather"),
             ("Color", "Red, blue, white"),
             ("Handmade", "Yes"), ("Origin", "Kenya"),
         ]},
        {"title": "Sunglasses UV400", "type": "product",
         "price_range": (500, 3500),
         "subcategory": "jewellery-accessories",
         "properties": [
             ("Protection", "UV400"),
             ("Frame", "Assorted"),
             ("Lens", "Polarised"),
             ("Case", "Included"),
         ]},
        {"title": "Samsung Galaxy A05", "type": "product",
         "price_range": (10000, 16000),
         "subcategory": "electronics-gadgets",
         "properties": [
             ("Brand", "Samsung"),
             ("Storage", "64GB"), ("RAM", "4GB"),
             ("Battery", "5000mAh"),
             ("Condition", "Brand New"),
             ("Warranty", "1 year"),
         ]},
        {"title": "Sukuma Wiki Bundle", "type": "product",
         "price_range": (20, 60),
         "subcategory": "fresh-produce-groceries",
         "properties": [
             ("Bundle", "5 pieces"),
             ("Fresh", "Daily"),
             ("Origin", "Local farms"),
         ]},
        {"title": "Maize Flour (2 kg)", "type": "product",
         "price_range": (120, 200),
         "subcategory": "fresh-produce-groceries",
         "properties": [
             ("Weight", "2 kg"),
             ("Brand", "Jogoo / Pembe"),
             ("Fortified", "Yes"),
         ]},
        {"title": "Cooking Oil (5 L)", "type": "product",
         "price_range": (900, 1600),
         "subcategory": "fresh-produce-groceries",
         "properties": [
             ("Volume", "5 litres"),
             ("Brand", "Fresh Fri / Elianto"),
             ("Type", "Vegetable"),
         ]},
    ],

    # ══ Beauty & Personal Care ═════════════════════════════
    "beauty-personal-care": [
        {"title": "Box Braids Installation", "type": "service",
         "price_range": (1500, 5000),
         "subcategory": "braiding-dreadlocks",
         "properties": [
             ("Duration", "3-4 hours"),
             ("Includes", "Hair, wash, style"),
             ("Style", "Assorted"),
             ("Hair length", "Shoulder / mid-back"),
         ]},
        {"title": "Hair Wash & Blow Dry", "type": "service",
         "price_range": (800, 2500),
         "subcategory": "hair-salons",
         "properties": [
             ("Duration", "1 hour"),
             ("Products", "Organic"),
             ("Extras", "Treatment available"),
             ("Hair type", "All types"),
         ]},
        {"title": "Men's Fade & Beard Trim", "type": "service",
         "price_range": (300, 1000),
         "subcategory": "barbershops",
         "properties": [
             ("Duration", "30 min"),
             ("Includes", "Line-up, hot towel"),
             ("Style", "Fade, kids cuts"),
             ("Walk-in", "Yes"),
         ]},
        {"title": "Manicure & Pedicure", "type": "service",
         "price_range": (800, 2500),
         "subcategory": "nail-salons-manicure",
         "properties": [
             ("Duration", "1.5 hours"),
             ("Includes", "Gel polish"),
             ("Extras", "Nail art"),
             ("Polish brand", "Assorted"),
         ]},
        {"title": "Full Body Massage", "type": "service",
         "price_range": (2500, 8000),
         "subcategory": "spas-massage",
         "properties": [
             ("Duration", "90 minutes"),
             ("Type", "Deep tissue / Swedish"),
             ("Includes", "Oils"),
             ("Gender", "Male / female therapist"),
         ]},
        {"title": "Bridal Makeup", "type": "service",
         "price_range": (5000, 20000),
         "subcategory": "makeup-artists",
         "properties": [
             ("Includes", "Trial + day-of application"),
             ("Coverage", "Full face"),
             ("Products", "High-end brands"),
             ("Location", "On-site"),
         ]},
        {"title": "Facial + Skincare Consult", "type": "service",
         "price_range": (1500, 5000),
         "subcategory": "skincare-aesthetics",
         "properties": [
             ("Duration", "45 minutes"),
             ("Includes", "Deep cleanse, mask"),
             ("Products", "Assorted brands"),
             ("Skin type", "All types"),
         ]},
        {"title": "Dreadlocks Retwist", "type": "service",
         "price_range": (1000, 3500),
         "subcategory": "braiding-dreadlocks",
         "properties": [
             ("Duration", "2 hours"),
             ("Includes", "Wash, retwist, style"),
             ("Products", "Natural gels"),
         ]},
        {"title": "Gel Nails Full Set", "type": "service",
         "price_range": (1500, 4000),
         "subcategory": "nail-salons-manicure",
         "properties": [
             ("Duration", "1.5 hours"),
             ("Style", "Assorted"),
             ("Polish", "Gel"),
             ("Wear", "3-4 weeks"),
         ]},
        {"title": "Tattoo Session", "type": "service",
         "price_range": (3000, 15000),
         "subcategory": "tattoo-piercing-studios",
         "properties": [
             ("Size", "Small to medium"),
             ("Style", "Custom design"),
             ("Hygiene", "Sterile equipment"),
             ("Aftercare", "Included"),
         ]},
    ],

    # ══ Health & Medical ═══════════════════════════════════
    "health-medical": [
        {"title": "General Check-up", "type": "service",
         "price_range": (2000, 5000),
         "subcategory": "clinics-hospitals",
         "properties": [
             ("Duration", "30 min"),
             ("Includes", "BP, blood sugar, consultation"),
             ("Doctor", "General practitioner"),
             ("Report", "Same day"),
         ]},
        {"title": "Dental Cleaning", "type": "service",
         "price_range": (2000, 6000),
         "subcategory": "dental-clinics",
         "properties": [
             ("Duration", "45 min"),
             ("Includes", "Scaling & polishing"),
             ("Dentist", "Registered"),
             ("X-ray", "Available"),
         ]},
        {"title": "Eye Test", "type": "service",
         "price_range": (500, 2000),
         "subcategory": "opticians-eye-care",
         "properties": [
             ("Duration", "20 min"),
             ("Includes", "Vision chart, pressure test"),
             ("Optician", "Licensed"),
             ("Frames", "Available for sale"),
         ]},
        {"title": "Full Lab Panel", "type": "service",
         "price_range": (3000, 8000),
         "subcategory": "diagnostic-labs",
         "properties": [
             ("Includes", "FBC, urinalysis, glucose"),
             ("Results", "Same day"),
             ("Sample", "Blood, urine"),
             ("Home visit", "Optional"),
         ]},
        {"title": "Physiotherapy Session", "type": "service",
         "price_range": (1500, 5000),
         "subcategory": "physiotherapy",
         "properties": [
             ("Duration", "45 min"),
             ("Focus", "Back, neck, sports"),
             ("Therapist", "Licensed"),
             ("Location", "Clinic or home"),
         ]},
        {"title": "Counselling Session", "type": "service",
         "price_range": (1000, 4000),
         "subcategory": "mental-health-counselling",
         "properties": [
             ("Duration", "50 min"),
             ("Mode", "In-person or online"),
             ("Therapist", "Licensed psychologist"),
             ("Confidential", "Yes"),
         ]},
        {"title": "Veterinary Visit", "type": "service",
         "price_range": (1500, 4000),
         "subcategory": "veterinary-services",
         "properties": [
             ("Duration", "30 min"),
             ("Covers", "Cats, dogs, small pets"),
             ("Vaccination", "Available"),
             ("Location", "Clinic or farm visit"),
         ]},
        {"title": "NHIF/SHA Guidance", "type": "service",
         "price_range": (500, 1500),
         "subcategory": "clinics-hospitals",
         "properties": [
             ("Mode", "Consultation"),
             ("Covers", "Registration, claims"),
             ("Duration", "30 min"),
         ]},
        {"title": "Malaria Test", "type": "service",
         "price_range": (300, 800),
         "subcategory": "diagnostic-labs",
         "properties": [
             ("Sample", "Blood"),
             ("Results", "30 min"),
             ("Accuracy", "Rapid test"),
         ]},
        {"title": "Maternity Package", "type": "service",
         "price_range": (30000, 80000),
         "subcategory": "clinics-hospitals",
         "properties": [
             ("Includes", "Antenatal, delivery, postnatal"),
             ("Facility", "Level 4 / 5"),
             ("Duration", "Full term"),
         ]},
    ],

    # ══ Automotive & Transport ═════════════════════════════
    "automotive-transport": [
        {"title": "Toyota Axio", "type": "product",
         "price_range": (1200000, 1800000),
         "subcategory": "car-dealerships",
         "properties": [
             ("Make", "Toyota"), ("Model", "Axio"),
             ("Year", "2017"), ("Mileage", "109,000 km"),
             ("Engine", "1500cc"), ("Fuel", "Petrol"),
             ("Transmission", "Automatic"), ("Color", "Silver"),
             ("Condition", "Kenyan Used"),
         ]},
        {"title": "Honda Civic", "type": "product",
         "price_range": (900000, 1400000),
         "subcategory": "car-dealerships",
         "properties": [
             ("Make", "Honda"), ("Model", "Civic"),
             ("Year", "2016"), ("Mileage", "85,000 km"),
             ("Engine", "1800cc"), ("Fuel", "Petrol"),
             ("Transmission", "Automatic"), ("Color", "White"),
             ("Condition", "Foreign Used"),
         ]},
        {"title": "Full Car Service", "type": "service",
         "price_range": (5000, 15000),
         "subcategory": "car-repairs-garages",
         "properties": [
             ("Duration", "3-4 hours"),
             ("Includes", "Oil, filters, brake check"),
             ("Warranty", "30 days"),
             ("Car type", "Saloon / Hatchback"),
         ]},
        {"title": "Tire Replacement (4x)", "type": "service",
         "price_range": (12000, 30000),
         "subcategory": "tyre-shops",
         "properties": [
             ("Coverage", "4 tyres"),
             ("Brands", "Assorted"),
             ("Size", "14-18 inch"),
             ("Warranty", "6 months"),
         ]},
        {"title": "Car Wash & Detailing", "type": "service",
         "price_range": (500, 3000),
         "subcategory": "car-wash-detailing",
         "properties": [
             ("Duration", "1 hour"),
             ("Includes", "Exterior wash, vacuum"),
             ("Extras", "Wax, polish"),
             ("Water", "Recycled"),
         ]},
        {"title": "Brake Pads", "type": "product",
         "price_range": (1500, 6000),
         "subcategory": "spare-parts-accessories",
         "properties": [
             ("Position", "Front / rear"),
             ("Fit", "Assorted vehicles"),
             ("Condition", "New"),
             ("Warranty", "6 months"),
         ]},
        {"title": "Boda Boda Delivery", "type": "service",
         "price_range": (100, 800),
         "subcategory": "taxi-ride-hailing",
         "properties": [
             ("Range", "Within Nairobi"),
             ("Speed", "Same-day"),
             ("Package size", "Up to 20 kg"),
             ("Payment", "Cash or M-Pesa"),
         ]},
        {"title": "Car Hire (Per Day)", "type": "rental",
         "price_range": (2500, 8000),
         "subcategory": "car-hire-rentals",
         "properties": [
             ("Duration", "24 hours"),
             ("Includes", "Insurance, driver optional"),
             ("Car type", "Saloon / SUV"),
             ("Mileage cap", "200 km/day"),
         ]},
        {"title": "Driving School (10 lessons)", "type": "service",
         "price_range": (8000, 18000),
         "subcategory": "driving-schools",
         "properties": [
             ("Lessons", "10"),
             ("Type", "Automatic or manual"),
             ("Instructor", "NTSA certified"),
             ("Car", "Provided"),
         ]},
        {"title": "Motorcycle Servicing", "type": "service",
         "price_range": (500, 2000),
         "subcategory": "motorcycle-dealers-repairs",
         "properties": [
             ("Duration", "1 hour"),
             ("Includes", "Oil, chain, brakes"),
             ("Engine size", "100-250cc"),
             ("Warranty", "30 days"),
         ]},
        {"title": "Bajaj Boxer", "type": "product",
         "price_range": (120000, 180000),
         "subcategory": "motorcycle-dealers-repairs",
         "properties": [
             ("Brand", "Bajaj"), ("Model", "Boxer 150"),
             ("Year", "2023"), ("Engine", "150cc"),
             ("Condition", "New"),
             ("Warranty", "1 year"),
         ]},
        {"title": "Probox (Business)", "type": "product",
         "price_range": (600000, 900000),
         "subcategory": "car-dealerships",
         "properties": [
             ("Make", "Toyota"), ("Model", "Probox"),
             ("Year", "2015"), ("Mileage", "140,000 km"),
             ("Engine", "1500cc"), ("Fuel", "Petrol"),
             ("Condition", "Kenyan Used"),
         ]},
        {"title": "NTSA License Renewal", "type": "service",
         "price_range": (500, 2000),
         "subcategory": "driving-schools",
         "properties": [
             ("Service", "Driving license renewal"),
             ("Duration", "1 day"),
             ("Includes", "Medical, payment"),
         ]},
        {"title": "Exhaust System Repair", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "car-repairs-garages",
         "properties": [
             ("Duration", "1-2 hours"),
             ("Includes", "Weld, replace"),
             ("Warranty", "30 days"),
         ]},
        {"title": "Car Battery", "type": "product",
         "price_range": (6000, 18000),
         "subcategory": "spare-parts-accessories",
         "properties": [
             ("Brand", "Chloride / Exide"),
             ("Capacity", "60-100 Ah"),
             ("Warranty", "1 year"),
             ("Condition", "New"),
         ]},
    ],

    # ══ Real Estate & Property ═════════════════════════════
    "real-estate-property": [
        {"title": "3 Bedroom Apartment", "type": "property",
         "price_range": (6000000, 12000000),
         "subcategory": "property-sales",
         "properties": [
             ("Bedrooms", "3"), ("Bathrooms", "2"),
             ("Area", "120 sqm"), ("Parking", "2 spaces"),
             ("Condition", "New"), ("Tenure", "Freehold"),
             ("Floor", "3rd"),
         ]},
        {"title": "2 Bedroom Rental", "type": "rental",
         "price_range": (30000, 60000),
         "subcategory": "property-rentals",
         "properties": [
             ("Bedrooms", "2"), ("Bathrooms", "1"),
             ("Area", "90 sqm"), ("Term", "Monthly"),
             ("Deposit", "2 months"),
             ("Furnished", "Semi-furnished"),
         ]},
        {"title": "5 Acre Land", "type": "property",
         "price_range": (3000000, 8000000),
         "subcategory": "land-plots",
         "properties": [
             ("Area", "5 acres"), ("Title", "Freehold"),
             ("Soil", "Red volcanic"),
             ("Water", "Borehole available"),
         ]},
        {"title": "Plot in Kitengela", "type": "property",
         "price_range": (1500000, 4000000),
         "subcategory": "land-plots",
         "properties": [
             ("Size", "50 x 100 ft"), ("Title", "Ready"),
             ("Road access", "Yes"),
             ("Water", "Available"),
         ]},
        {"title": "Property Management", "type": "service",
         "price_range": (3000, 15000),
         "subcategory": "property-management",
         "properties": [
             ("Term", "Monthly"),
             ("Includes", "Rent collection, maintenance"),
             ("Coverage", "Nairobi"),
         ]},
        {"title": "Valuation Report", "type": "service",
         "price_range": (5000, 20000),
         "subcategory": "surveying-valuation",
         "properties": [
             ("Duration", "3 days"),
             ("Deliverable", "Written report"),
             ("Certified", "ISK registered"),
         ]},
        {"title": "Bedsitter Rental", "type": "rental",
         "price_range": (8000, 20000),
         "subcategory": "property-rentals",
         "properties": [
             ("Bedrooms", "1"), ("Bathrooms", "1"),
             ("Area", "35 sqm"), ("Term", "Monthly"),
             ("Deposit", "1 month"),
             ("Furnished", "Unfurnished"),
         ]},
        {"title": "Maisonette 4BR", "type": "property",
         "price_range": (10000000, 25000000),
         "subcategory": "property-sales",
         "properties": [
             ("Bedrooms", "4"), ("Bathrooms", "3"),
             ("Area", "250 sqm"), ("Parking", "3 spaces"),
             ("Condition", "New"), ("Tenure", "Freehold"),
             ("Compound", "Yes"),
         ]},
        {"title": "Office Space (Rental)", "type": "rental",
         "price_range": (30000, 150000),
         "subcategory": "property-rentals",
         "properties": [
             ("Area", "80-300 sqm"),
             ("Term", "Monthly"),
             ("Floor", "Assorted"),
             ("Parking", "Available"),
         ]},
        {"title": "Land Survey", "type": "service",
         "price_range": (5000, 30000),
         "subcategory": "surveying-valuation",
         "properties": [
             ("Deliverable", "Survey map + beacons"),
             ("Duration", "3-7 days"),
             ("Certified", "Licensed surveyor"),
         ]},
    ],

    # ══ Technology & Digital ═══════════════════════════════
    "technology-digital": [
        {"title": "Samsung Galaxy A15", "type": "product",
         "price_range": (15000, 25000),
         "subcategory": "computer-repair-sales",
         "properties": [
             ("Brand", "Samsung"),
             ("Storage", "128GB"), ("RAM", "6GB"),
             ("Battery", "5000mAh"), ("Screen", "6.5 inch"),
             ("Color", "Blue / Black"),
             ("Condition", "Brand New"),
         ]},
        {"title": "iPhone 13 Pro", "type": "product",
         "price_range": (80000, 120000),
         "subcategory": "computer-repair-sales",
         "properties": [
             ("Brand", "Apple"),
             ("Storage", "256GB"), ("RAM", "6GB"),
             ("Screen", "6.1 inch"), ("Color", "Graphite"),
             ("Condition", "Refurbished"),
             ("Battery health", "90%+"),
         ]},
        {"title": "HP Pavilion Laptop", "type": "product",
         "price_range": (55000, 85000),
         "subcategory": "computer-repair-sales",
         "properties": [
             ("Brand", "HP"), ("Model", "Pavilion 15"),
             ("RAM", "8GB"), ("Storage", "512GB SSD"),
             ("Processor", "Intel Core i5"),
             ("Screen", "15.6 inch"),
             ("OS", "Windows 11"),
             ("Condition", "New"),
         ]},
        {"title": "Dell Inspiron Laptop", "type": "product",
         "price_range": (60000, 95000),
         "subcategory": "computer-repair-sales",
         "properties": [
             ("Brand", "Dell"), ("Model", "Inspiron 15"),
             ("RAM", "16GB"), ("Storage", "1TB HDD + 256GB SSD"),
             ("Processor", "Intel Core i7"),
             ("Screen", "15.6 inch"),
             ("OS", "Windows 11"),
             ("Condition", "New"),
         ]},
        {"title": "MacBook Air M2", "type": "product",
         "price_range": (120000, 180000),
         "subcategory": "computer-repair-sales",
         "properties": [
             ("Brand", "Apple"),
             ("Model", "MacBook Air M2"),
             ("RAM", "8GB"), ("Storage", "256GB SSD"),
             ("Processor", "Apple M2"),
             ("Screen", "13.6 inch"),
             ("Condition", "Refurbished"),
         ]},
        {"title": "Website Development", "type": "service",
         "price_range": (30000, 150000),
         "subcategory": "web-design-hosting",
         "properties": [
             ("Deliverable", "Responsive website"),
             ("Stack", "React, Django"),
             ("Duration", "2-4 weeks"),
             ("Support", "3 months"),
         ]},
        {"title": "Mobile App (MVP)", "type": "service",
         "price_range": (80000, 400000),
         "subcategory": "mobile-app-development",
         "properties": [
             ("Deliverable", "iOS + Android MVP"),
             ("Duration", "4-8 weeks"),
             ("Stack", "React Native / Flutter"),
         ]},
        {"title": "Digital Marketing Package", "type": "service",
         "price_range": (15000, 80000),
         "subcategory": "digital-marketing-seo",
         "properties": [
             ("Term", "Monthly"),
             ("Channels", "Meta, Google, TikTok"),
             ("Reports", "Weekly"),
         ]},
        {"title": "Logo & Brand Kit", "type": "service",
         "price_range": (8000, 40000),
         "subcategory": "graphic-design-branding",
         "properties": [
             ("Deliverable", "Logo, fonts, palette"),
             ("Files", "AI, PNG, SVG"),
             ("Revisions", "3 rounds"),
         ]},
        {"title": "Phone Screen Repair", "type": "service",
         "price_range": (1500, 8000),
         "subcategory": "electronics-repair",
         "properties": [
             ("Duration", "1-2 hours"),
             ("Warranty", "30 days"),
             ("Covers", "iPhone, Samsung, Tecno"),
         ]},
        {"title": "Tecno Spark 20", "type": "product",
         "price_range": (12000, 18000),
         "subcategory": "computer-repair-sales",
         "properties": [
             ("Brand", "Tecno"),
             ("Storage", "128GB"), ("RAM", "8GB"),
             ("Battery", "5000mAh"),
             ("Condition", "Brand New"),
             ("Warranty", "1 year"),
         ]},
        {"title": "Starlink Installation", "type": "service",
         "price_range": (6000, 12000),
         "subcategory": "it-support-networking",
         "properties": [
             ("Duration", "2 hours"),
             ("Includes", "Mount, cable, config"),
             ("Warranty", "30 days"),
         ]},
        {"title": "CCTV Installation", "type": "service",
         "price_range": (8000, 40000),
         "subcategory": "it-support-networking",
         "properties": [
             ("Cameras", "4-8"),
             ("Includes", "DVR, cabling, config"),
             ("Warranty", "1 year"),
         ]},
        {"title": "Cyber Café Printing", "type": "service",
         "price_range": (5, 50),
         "subcategory": "cyber-cafes-printing",
         "properties": [
             ("Per page", "KES 10-20"),
             ("Color", "Optional"),
             ("Turnaround", "Minutes"),
         ]},
        {"title": "Data Analytics Dashboards", "type": "service",
         "price_range": (40000, 200000),
         "subcategory": "data-analytics",
         "properties": [
             ("Deliverable", "BI dashboard"),
             ("Stack", "Power BI / Looker"),
             ("Duration", "2-6 weeks"),
         ]},
    ],

    # ══ Professional Services ══════════════════════════════
    "professional-services": [
        {"title": "Company Registration", "type": "service",
         "price_range": (5000, 15000),
         "subcategory": "business-consultancy",
         "properties": [
             ("Duration", "5-10 working days"),
             ("Deliverable", "Certificate + KRA PIN"),
             ("Includes", "CR12, articles"),
         ]},
        {"title": "Annual Tax Filing", "type": "service",
         "price_range": (5000, 25000),
         "subcategory": "tax-audit-services",
         "properties": [
             ("Includes", "Returns + advisory"),
             ("Duration", "3-5 days"),
             ("Filing", "KRA iTax"),
         ]},
        {"title": "Bookkeeping (Monthly)", "type": "service",
         "price_range": (8000, 40000),
         "subcategory": "accounting-bookkeeping",
         "properties": [
             ("Term", "Monthly"),
             ("Includes", "Ledger, bank recon"),
             ("Software", "QuickBooks / Zoho"),
         ]},
        {"title": "Legal Consultation", "type": "service",
         "price_range": (3000, 12000),
         "subcategory": "legal-advocate-services",
         "properties": [
             ("Duration", "1 hour"),
             ("Mode", "In-person or video"),
             ("Advocate", "LSK registered"),
         ]},
        {"title": "Recruitment Package", "type": "service",
         "price_range": (20000, 80000),
         "subcategory": "hr-recruitment",
         "properties": [
             ("Deliverable", "Shortlist + interviews"),
             ("Duration", "2-4 weeks"),
             ("Roles", "Entry to mid-level"),
         ]},
        {"title": "Insurance Quote", "type": "service",
         "price_range": (500, 5000),
         "subcategory": "insurance-services",
         "properties": [
             ("Type", "Motor, medical, life"),
             ("Deliverable", "Custom quote"),
             ("Providers", "Multiple"),
         ]},
        {"title": "PR & Media Campaign", "type": "service",
         "price_range": (25000, 150000),
         "subcategory": "marketing-pr-agencies",
         "properties": [
             ("Term", "Monthly"),
             ("Deliverable", "Press, social, content"),
             ("Reach", "Targeted"),
         ]},
        {"title": "KRA PIN Registration", "type": "service",
         "price_range": (500, 2000),
         "subcategory": "tax-audit-services",
         "properties": [
             ("Duration", "1 day"),
             ("Deliverable", "KRA PIN"),
             ("Includes", "iTax activation"),
         ]},
        {"title": "Business Permit Renewal", "type": "service",
         "price_range": (3000, 10000),
         "subcategory": "business-consultancy",
         "properties": [
             ("Duration", "3-5 days"),
             ("County", "Assorted"),
             ("Deliverable", "Permit"),
         ]},
        {"title": "Business Plan Writing", "type": "service",
         "price_range": (15000, 60000),
         "subcategory": "business-consultancy",
         "properties": [
             ("Deliverable", "Full business plan"),
             ("Duration", "1-2 weeks"),
             ("Includes", "Financials, market analysis"),
         ]},
    ],

    # ══ Education & Training ═══════════════════════════════
    "education-training": [
        {"title": "Programming Books Bundle", "type": "product",
         "price_range": (1500, 5000),
         "subcategory": "online-courses-elearning",
         "properties": [
             ("Books", "5"), ("Topics", "Python, JS, SQL"),
             ("Condition", "Used"),
             ("Language", "English"),
         ]},
        {"title": "Private Tutoring", "type": "service",
         "price_range": (1500, 6000),
         "subcategory": "tutoring-coaching",
         "properties": [
             ("Duration", "1 hour"),
             ("Subjects", "Math, Science"),
             ("Level", "High School"),
             ("Mode", "In-person or online"),
         ]},
        {"title": "Swahili Lessons", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "language-schools",
         "properties": [
             ("Duration", "1 hour"),
             ("Level", "Beginner to intermediate"),
             ("Format", "Group or private"),
         ]},
        {"title": "KCSE Revision Course", "type": "service",
         "price_range": (5000, 20000),
         "subcategory": "exam-preparation",
         "properties": [
             ("Duration", "4 weeks"),
             ("Subjects", "Math, English, Sciences"),
             ("Mock exams", "Included"),
         ]},
        {"title": "Guitar Lessons", "type": "service",
         "price_range": (2000, 6000),
         "subcategory": "music-arts-schools",
         "properties": [
             ("Duration", "1 hour"),
             ("Level", "Beginner"),
             ("Instrument", "Acoustic or electric"),
         ]},
        {"title": "CBC Tuition", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "tutoring-coaching",
         "properties": [
             ("Grades", "1-9"),
             ("Subjects", "Core"),
             ("Mode", "Group or private"),
         ]},
        {"title": "KCPE Revision", "type": "service",
         "price_range": (3000, 12000),
         "subcategory": "exam-preparation",
         "properties": [
             ("Duration", "4 weeks"),
             ("Subjects", "Math, English, Science"),
             ("Mock exams", "Included"),
         ]},
        {"title": "Computer Driving License", "type": "service",
         "price_range": (8000, 20000),
         "subcategory": "vocational-technical-training",
         "properties": [
             ("Modules", "6"),
             ("Duration", "3 months"),
             ("Certificate", "Recognised"),
         ]},
        {"title": "Tailoring Course", "type": "service",
         "price_range": (15000, 40000),
         "subcategory": "vocational-technical-training",
         "properties": [
             ("Duration", "3-6 months"),
             ("Hands-on", "Yes"),
             ("Certificate", "Issued"),
         ]},
        {"title": "Driving School (Refresher)", "type": "service",
         "price_range": (3000, 8000),
         "subcategory": "driving-schools-education",
         "properties": [
             ("Lessons", "3-5"),
             ("Type", "Automatic or manual"),
             ("Instructor", "NTSA certified"),
         ]},
    ],

    # ══ Events & Entertainment ═════════════════════════════
    "events-entertainment": [
        {"title": "Wedding Photography", "type": "service",
         "price_range": (40000, 150000),
         "subcategory": "wedding-services",
         "properties": [
             ("Duration", "Full day"),
             ("Deliverable", "500+ edited photos"),
             ("Album", "Hardcover included"),
         ]},
        {"title": "Event Photography", "type": "service",
         "price_range": (5000, 15000),
         "subcategory": "photography-videography",
         "properties": [
             ("Duration", "2 hours"),
             ("Photos", "50 edited"),
             ("Deliverable", "High-res digital"),
         ]},
        {"title": "DJ & Sound System", "type": "service",
         "price_range": (15000, 50000),
         "subcategory": "djs-sound-systems",
         "properties": [
             ("Duration", "4-8 hours"),
             ("Includes", "Lighting, MC"),
             ("Equipment", "Professional grade"),
         ]},
        {"title": "Tent & Chair Hire", "type": "service",
         "price_range": (15000, 80000),
         "subcategory": "tents-chairs-decor",
         "properties": [
             ("Guests", "100-500"),
             ("Includes", "Tables, decor"),
             ("Setup", "Included"),
         ]},
        {"title": "Full Event Planning", "type": "service",
         "price_range": (30000, 200000),
         "subcategory": "event-planning-management",
         "properties": [
             ("Type", "Wedding, birthday, corporate"),
             ("Deliverable", "End-to-end"),
             ("Team", "Coordinator + assistants"),
         ]},
        {"title": "Ruracio Package", "type": "service",
         "price_range": (30000, 100000),
         "subcategory": "wedding-services",
         "properties": [
             ("Type", "Traditional wedding"),
             ("Includes", "Decor, food, coordination"),
             ("Guests", "50-200"),
         ]},
        {"title": "Live Band Hire", "type": "service",
         "price_range": (20000, 80000),
         "subcategory": "live-bands-musicians",
         "properties": [
             ("Duration", "3-4 hours"),
             ("Band", "5-8 members"),
             ("Genre", "Benga, Afrobeat"),
         ]},
        {"title": "Kids Party Package", "type": "service",
         "price_range": (15000, 60000),
         "subcategory": "party-supplies-balloons",
         "properties": [
             ("Guests", "20-50"),
             ("Includes", "Decor, cake, games"),
             ("Duration", "4 hours"),
         ]},
        {"title": "Bouncy Castle Rental", "type": "rental",
         "price_range": (5000, 15000),
         "subcategory": "party-supplies-balloons",
         "properties": [
             ("Duration", "6 hours"),
             ("Size", "Large"),
             ("Setup", "Included"),
         ]},
        {"title": "Corporate Event MC", "type": "service",
         "price_range": (10000, 50000),
         "subcategory": "event-planning-management",
         "properties": [
             ("Duration", "Full event"),
             ("Experience", "5+ years"),
             ("Language", "English / Swahili"),
         ]},
    ],

    # ══ Arts, Crafts & Design ══════════════════════════════
    "arts-crafts-design": [
        {"title": "Wooden Dining Table", "type": "product",
         "price_range": (25000, 60000),
         "subcategory": "furniture-making-carpentry",
         "properties": [
             ("Material", "Mahogany"), ("Seats", "6"),
             ("Condition", "New"),
             ("Finish", "Varnish"),
             ("Dimensions", "180 x 90 cm"),
         ]},
        {"title": "Handmade Beaded Necklace", "type": "product",
         "price_range": (1500, 6000),
         "subcategory": "beadwork-jewellery-making",
         "properties": [
             ("Material", "Beads & Leather"),
             ("Color", "Multi"),
             ("Condition", "New"),
             ("Handmade", "Yes"),
         ]},
        {"title": "Acrylic on Canvas", "type": "product",
         "price_range": (8000, 40000),
         "subcategory": "art-galleries-paintings",
         "properties": [
             ("Size", "60 x 90 cm"),
             ("Framed", "No"),
             ("Style", "Abstract"),
             ("Medium", "Acrylic"),
         ]},
        {"title": "Handmade Soap (Pack)", "type": "product",
         "price_range": (500, 2000),
         "subcategory": "handmade-crafts",
         "properties": [
             ("Pack", "3 bars"),
             ("Ingredients", "Natural oils"),
             ("Scent", "Lavender / lemongrass"),
         ]},
        {"title": "Wooden Salad Bowl Set", "type": "product",
         "price_range": (1500, 6000),
         "subcategory": "sculpture-wood-carving",
         "properties": [
             ("Pieces", "3"),
             ("Material", "Mahogany"),
             ("Finish", "Food-safe oil"),
         ]},
        {"title": "Kitenge Cushion Covers", "type": "product",
         "price_range": (800, 3000),
         "subcategory": "textile-fabric-design",
         "properties": [
             ("Pack", "2 covers"),
             ("Material", "Cotton"),
             ("Size", "45 x 45 cm"),
             ("Pattern", "African print"),
         ]},
        {"title": "Soapstone Carving", "type": "product",
         "price_range": (1500, 8000),
         "subcategory": "sculpture-wood-carving",
         "properties": [
             ("Material", "Kisii soapstone"),
             ("Style", "Animal / abstract"),
             ("Origin", "Kenya"),
             ("Handmade", "Yes"),
         ]},
        {"title": "Leather Sandals", "type": "product",
         "price_range": (1500, 5000),
         "subcategory": "leatherworks",
         "properties": [
             ("Material", "Genuine leather"),
             ("Size", "36-45"),
             ("Handmade", "Yes"),
             ("Origin", "Kenya"),
         ]},
        {"title": "Terracotta Pot Set", "type": "product",
         "price_range": (1000, 5000),
         "subcategory": "pottery-ceramics",
         "properties": [
             ("Pieces", "3"),
             ("Material", "Clay"),
             ("Finish", "Natural"),
         ]},
        {"title": "Custom Portrait Drawing", "type": "service",
         "price_range": (2000, 15000),
         "subcategory": "art-galleries-paintings",
         "properties": [
             ("Medium", "Pencil / charcoal"),
             ("Size", "A4-A2"),
             ("Turnaround", "3-7 days"),
         ]},
    ],

    # ══ Agriculture & Farming ══════════════════════════════
    "agriculture-farming": [
        {"title": "DAP Fertilizer (50 kg)", "type": "product",
         "price_range": (3000, 5500),
         "subcategory": "seeds-fertilizers",
         "properties": [
             ("Bag", "50 kg"), ("Type", "DAP"),
             ("Brand", "Assorted"),
             ("Usage", "Planting"),
         ]},
        {"title": "Poultry Feed (50 kg)", "type": "product",
         "price_range": (2200, 3500),
         "subcategory": "animal-feeds",
         "properties": [
             ("Bag", "50 kg"), ("Type", "Growers mash"),
             ("Stage", "Chicks to layers"),
         ]},
        {"title": "Day-Old Chicks (50)", "type": "product",
         "price_range": (5000, 15000),
         "subcategory": "livestock-poultry",
         "properties": [
             ("Count", "50 chicks"),
             ("Breed", "Kuroiler / broiler"),
             ("Vaccinated", "Yes"),
         ]},
        {"title": "Fresh Avocados (10 kg)", "type": "product",
         "price_range": (800, 2500),
         "subcategory": "fresh-farm-produce-wholesale",
         "properties": [
             ("Weight", "10 kg"),
             ("Grade", "Export"),
             ("Variety", "Hass"),
         ]},
        {"title": "Dairy Cow (Friesian)", "type": "product",
         "price_range": (60000, 150000),
         "subcategory": "livestock-poultry",
         "properties": [
             ("Age", "2-3 years"),
             ("Milk/day", "15-20 litres"),
             ("Breed", "Friesian"),
             ("Vaccinated", "Yes"),
         ]},
        {"title": "Agricultural Consultancy", "type": "service",
         "price_range": (3000, 10000),
         "subcategory": "agri-consulting-extension",
         "properties": [
             ("Duration", "Half-day farm visit"),
             ("Deliverable", "Written report"),
             ("Coverage", "Crops & livestock"),
         ]},
        {"title": "Maize Seeds (1 kg)", "type": "product",
         "price_range": (300, 1200),
         "subcategory": "seeds-fertilizers",
         "properties": [
             ("Weight", "1 kg"),
             ("Variety", "Hybrid H614 / H621"),
             ("Germination", "95%+"),
         ]},
        {"title": "Coffee Beans (1 kg)", "type": "product",
         "price_range": (500, 1500),
         "subcategory": "coffee-tea-farming",
         "properties": [
             ("Weight", "1 kg"),
             ("Grade", "AA"),
             ("Origin", "Central Kenya"),
             ("Roasted", "Green or roasted"),
         ]},
        {"title": "Tea Leaves (1 kg)", "type": "product",
         "price_range": (300, 800),
         "subcategory": "coffee-tea-farming",
         "properties": [
             ("Weight", "1 kg"),
             ("Grade", "BP1"),
             ("Origin", "Kericho"),
         ]},
        {"title": "Fish Fingerlings (100)", "type": "product",
         "price_range": (1500, 4000),
         "subcategory": "fish-farming-aquaculture",
         "properties": [
             ("Count", "100"),
             ("Species", "Tilapia / catfish"),
             ("Age", "4 weeks"),
         ]},
    ],

    # ══ Home Services & Repairs ════════════════════════════
    "home-services-repairs": [
        {"title": "Plumbing Repair", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "plumbing-services",
         "properties": [
             ("Coverage", "Nairobi"),
             ("Availability", "Weekdays & weekends"),
             ("Warranty", "30 days"),
         ]},
        {"title": "Electrical Wiring Job", "type": "service",
         "price_range": (3000, 15000),
         "subcategory": "electrical-services",
         "properties": [
             ("Duration", "Half-day"),
             ("Coverage", "Domestic & commercial"),
             ("Certified", "Yes"),
         ]},
        {"title": "Deep Cleaning (3BR)", "type": "service",
         "price_range": (3000, 10000),
         "subcategory": "cleaning-services",
         "properties": [
             ("Duration", "4-6 hours"),
             ("Includes", "Kitchen, bathrooms, floors"),
             ("Staff", "2 cleaners"),
         ]},
        {"title": "Pest Control Service", "type": "service",
         "price_range": (3000, 12000),
         "subcategory": "pest-control-fumigation",
         "properties": [
             ("Duration", "1 hour"),
             ("Includes", "Cockroaches, termites, rodents"),
             ("Warranty", "60 days"),
         ]},
        {"title": "House Painting", "type": "service",
         "price_range": (5000, 30000),
         "subcategory": "painting-decorating",
         "properties": [
             ("Coverage", "Interior / exterior"),
             ("Includes", "Primer, 2 coats, labour"),
             ("Colors", "Custom"),
         ]},
        {"title": "Custom Carpentry", "type": "service",
         "price_range": (8000, 50000),
         "subcategory": "carpentry-woodwork",
         "properties": [
             ("Deliverable", "Custom furniture"),
             ("Duration", "1-2 weeks"),
             ("Material", "Mahogany / cypress"),
         ]},
        {"title": "Aircon Installation", "type": "service",
         "price_range": (4000, 15000),
         "subcategory": "hvac-air-conditioning",
         "properties": [
             ("Duration", "3-4 hours"),
             ("Includes", "Mounting, gas, test"),
             ("Unit size", "1-2 HP"),
         ]},
        {"title": "Laundry & Ironing", "type": "service",
         "price_range": (300, 2000),
         "subcategory": "laundry-dry-cleaning",
         "properties": [
             ("Turnaround", "24-48 hours"),
             ("Pickup", "Available"),
             ("Pieces", "Up to 20"),
         ]},
        {"title": "Water Tank Cleaning", "type": "service",
         "price_range": (2000, 6000),
         "subcategory": "cleaning-services",
         "properties": [
             ("Tank size", "1000-10,000 L"),
             ("Duration", "2 hours"),
             ("Includes", "Disinfect, flush"),
         ]},
        {"title": "Masonry & Tiling", "type": "service",
         "price_range": (3000, 25000),
         "subcategory": "masonry-tiling",
         "properties": [
             ("Coverage", "Floors, walls"),
             ("Includes", "Labour, grout"),
             ("Tiles", "Client supplies / we source"),
         ]},
    ],

    # ══ Hospitality & Tourism ══════════════════════════════
    "hospitality-tourism": [
        {"title": "Maasai Mara Safari", "type": "service",
         "price_range": (30000, 80000),
         "subcategory": "safari-operators",
         "properties": [
             ("Duration", "3 days"),
             ("Includes", "Transport, meals, lodge"),
             ("Group size", "6"),
             ("Park fees", "Included"),
         ]},
        {"title": "Diani Beach Package", "type": "service",
         "price_range": (20000, 50000),
         "subcategory": "travel-agencies-tours",
         "properties": [
             ("Nights", "3"),
             ("Includes", "Flight, hotel, meals"),
             ("Season", "Year-round"),
         ]},
        {"title": "Weekend Getaway", "type": "rental",
         "price_range": (8000, 30000),
         "subcategory": "airbnb-short-stay-rentals",
         "properties": [
             ("Nights", "2"), ("Guests", "4"),
             ("Amenities", "Wi-Fi, kitchen"),
             ("Location", "Naivasha / Nanyuki"),
         ]},
        {"title": "Hotel Room (Standard)", "type": "rental",
         "price_range": (3500, 12000),
         "subcategory": "hotels-lodges",
         "properties": [
             ("Guests", "2"),
             ("Breakfast", "Included"),
             ("Location", "City centre"),
             ("Rating", "3-4 star"),
         ]},
        {"title": "Conference Venue", "type": "rental",
         "price_range": (15000, 80000),
         "subcategory": "conference-event-venues",
         "properties": [
             ("Capacity", "50-200"),
             ("Includes", "Projector, sound, Wi-Fi"),
             ("Catering", "Optional"),
         ]},
        {"title": "Amboseli Day Trip", "type": "service",
         "price_range": (12000, 30000),
         "subcategory": "safari-operators",
         "properties": [
             ("Duration", "1 day"),
             ("Includes", "Transport, park fees, lunch"),
             ("Group size", "6-8"),
         ]},
        {"title": "Mount Kenya Hike", "type": "service",
         "price_range": (25000, 60000),
         "subcategory": "safari-operators",
         "properties": [
             ("Duration", "4 days"),
             ("Includes", "Guide, porters, park fees"),
             ("Route", "Sirimon / Chogoria"),
         ]},
        {"title": "Airport Transfer", "type": "service",
         "price_range": (2000, 6000),
         "subcategory": "tour-guides",
         "properties": [
             ("Vehicle", "Saloon / shuttle"),
             ("Coverage", "JKIA / Wilson"),
             ("Duration", "1-2 hours"),
         ]},
        {"title": "Guest House (B&B)", "type": "rental",
         "price_range": (2000, 8000),
         "subcategory": "guest-houses-bnb",
         "properties": [
             ("Guests", "2"),
             ("Breakfast", "Included"),
             ("Rating", "3 star"),
         ]},
        {"title": "Naivasha Boat Ride", "type": "service",
         "price_range": (1000, 3000),
         "subcategory": "tour-guides",
         "properties": [
             ("Duration", "1 hour"),
             ("Guests", "Up to 8"),
             ("Includes", "Life jackets, guide"),
         ]},
    ],

    # ══ Media & Publishing ═════════════════════════════════
    "media-publishing": [
        {"title": "Business Cards (100)", "type": "product",
         "price_range": (1500, 5000),
         "subcategory": "printing-photocopying",
         "properties": [
             ("Count", "100"),
             ("Finish", "Matte / gloss"),
             ("Turnaround", "2-3 days"),
             ("Paper", "300 gsm"),
         ]},
        {"title": "Vinyl Banner (2m x 1m)", "type": "product",
         "price_range": (2500, 8000),
         "subcategory": "signage-banners",
         "properties": [
             ("Size", "2m x 1m"),
             ("Material", "Vinyl"),
             ("Eyelets", "Yes"),
         ]},
        {"title": "Company Video (2 min)", "type": "service",
         "price_range": (40000, 150000),
         "subcategory": "video-production",
         "properties": [
             ("Duration", "2-3 minutes"),
             ("Includes", "Script, shoot, edit"),
             ("Delivery", "2-3 weeks"),
         ]},
        {"title": "Podcast Recording", "type": "service",
         "price_range": (3000, 12000),
         "subcategory": "podcasting-audio-production",
         "properties": [
             ("Duration", "1 hour"),
             ("Includes", "Studio, editing"),
             ("Episodes", "1"),
         ]},
        {"title": "Studio Headshots", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "photography-studios",
         "properties": [
             ("Duration", "30 min"),
             ("Deliverable", "10 edited photos"),
             ("Backgrounds", "White / grey"),
         ]},
        {"title": "T-Shirt Printing", "type": "product",
         "price_range": (500, 2500),
         "subcategory": "printing-photocopying",
         "properties": [
             ("Type", "DTF / screen"),
             ("Quantity", "1-100"),
             ("Turnaround", "2-5 days"),
         ]},
        {"title": "Book Printing (100 copies)", "type": "product",
         "price_range": (20000, 80000),
         "subcategory": "publishing-book-printing",
         "properties": [
             ("Copies", "100"),
             ("Pages", "100-300"),
             ("Binding", "Paperback"),
             ("Turnaround", "1-2 weeks"),
         ]},
        {"title": "Radio Ad Production", "type": "service",
         "price_range": (5000, 30000),
         "subcategory": "radio-tv-stations",
         "properties": [
             ("Duration", "30-60 seconds"),
             ("Includes", "Voice-over, music"),
             ("Delivery", "3-5 days"),
         ]},
        {"title": "Newspaper Ad (Quarter)", "type": "service",
         "price_range": (15000, 60000),
         "subcategory": "newspapers-magazines",
         "properties": [
             ("Size", "Quarter page"),
             ("Placement", "Inside pages"),
             ("Days", "1-7"),
         ]},
        {"title": "Podcast Subscription", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "podcasting-audio-production",
         "properties": [
             ("Episodes", "4 per month"),
             ("Includes", "Record, edit, publish"),
             ("Duration", "30-60 min"),
         ]},
        {"title": "Product Photography", "type": "service",
         "price_range": (3000, 15000),
         "subcategory": "photography-studios",
         "properties": [
             ("Items", "10-30"),
             ("Backgrounds", "White / lifestyle"),
             ("Deliverable", "High-res digital"),
         ]},
    ],

    # ══ Fashion & Tailoring ════════════════════════════════
    "fashion-tailoring": [
        {"title": "Ankara Print Dress", "type": "product",
         "price_range": (2500, 5500),
         "subcategory": "kitenge-african-prints",
         "properties": [
             ("Size", "M"), ("Color", "Multi"),
             ("Material", "Cotton"), ("Condition", "New"),
             ("Pattern", "Ankara"),
         ]},
        {"title": "Leather Handbag", "type": "product",
         "price_range": (3000, 8000),
         "subcategory": "bag-luggage-making",
         "properties": [
             ("Color", "Brown"), ("Material", "Leather"),
             ("Condition", "New"),
             ("Size", "Medium"),
         ]},
        {"title": "Custom Suit", "type": "service",
         "price_range": (15000, 45000),
         "subcategory": "custom-fashion-design",
         "properties": [
             ("Material", "Italian wool blend"),
             ("Turnaround", "2-3 weeks"),
             ("Includes", "Jacket, trousers, waistcoat"),
             ("Fit", "Custom"),
         ]},
        {"title": "Bridal Gown", "type": "product",
         "price_range": (30000, 120000),
         "subcategory": "bridal-wedding-wear",
         "properties": [
             ("Size", "Custom fit"),
             ("Material", "Lace + satin"),
             ("Color", "White / ivory"),
         ]},
        {"title": "Shoe Repair", "type": "service",
         "price_range": (300, 1500),
         "subcategory": "shoe-making-repair",
         "properties": [
             ("Turnaround", "Same day"),
             ("Coverage", "All leather shoes"),
             ("Pickup", "Available"),
         ]},
        {"title": "Maasai Shuka", "type": "product",
         "price_range": (800, 2500),
         "subcategory": "kitenge-african-prints",
         "properties": [
             ("Size", "Standard"),
             ("Color", "Red / blue / green"),
             ("Material", "Cotton"),
             ("Origin", "Kenya"),
         ]},
        {"title": "Kitenge Shirt", "type": "product",
         "price_range": (1500, 4500),
         "subcategory": "boutiques-ready-to-wear",
         "properties": [
             ("Size", "S-XXL"),
             ("Material", "Cotton"),
             ("Style", "Short sleeve"),
             ("Pattern", "African print"),
         ]},
        {"title": "Beaded Heels", "type": "product",
         "price_range": (2500, 7000),
         "subcategory": "fashion-accessories",
         "properties": [
             ("Size", "36-42"),
             ("Material", "Leather + beads"),
             ("Handmade", "Yes"),
         ]},
        {"title": "Alterations", "type": "service",
         "price_range": (300, 1500),
         "subcategory": "tailoring-alterations",
         "properties": [
             ("Turnaround", "1-2 days"),
             ("Coverage", "Dresses, trousers, shirts"),
         ]},
        {"title": "School Uniform Sewing", "type": "service",
         "price_range": (800, 3000),
         "subcategory": "tailoring-alterations",
         "properties": [
             ("Set", "Shirt + trousers/skirt"),
             ("Quantity", "1-50"),
             ("Turnaround", "3-7 days"),
         ]},
    ],

    # ══ Sports, Fitness & Recreation ═══════════════════════
    "sports-fitness-recreation": [
        {"title": "Gym Membership (Monthly)", "type": "service",
         "price_range": (2000, 8000),
         "subcategory": "gyms-fitness-centres",
         "properties": [
             ("Term", "Monthly"),
             ("Includes", "All classes, weights"),
             ("Hours", "5 AM - 10 PM"),
         ]},
        {"title": "Yoga Classes", "type": "service",
         "price_range": (1000, 5000),
         "subcategory": "yoga-pilates-studios",
         "properties": [
             ("Duration", "1 hour"),
             ("Level", "All levels"),
             ("Frequency", "Weekly"),
         ]},
        {"title": "Treadmill", "type": "product",
         "price_range": (80000, 200000),
         "subcategory": "sports-equipment-kits",
         "properties": [
             ("Brand", "Merax"),
             ("Max speed", "12 km/h"),
             ("Condition", "New"),
             ("Warranty", "1 year"),
             ("Motor", "2.5 HP"),
         ]},
        {"title": "Swimming Lessons", "type": "service",
         "price_range": (3000, 12000),
         "subcategory": "swimming-pools-lessons",
         "properties": [
             ("Package", "8 sessions"),
             ("Age", "Kids or adults"),
             ("Pool", "Heated"),
         ]},
        {"title": "Football Academy", "type": "service",
         "price_range": (5000, 20000),
         "subcategory": "sports-clubs-academies",
         "properties": [
             ("Term", "Monthly"),
             ("Ages", "8-16"),
             ("Sessions", "3 per week"),
         ]},
        {"title": "Personal Trainer", "type": "service",
         "price_range": (1500, 5000),
         "subcategory": "gyms-fitness-centres",
         "properties": [
             ("Duration", "1 hour"),
             ("Sessions", "1-20"),
             ("Mode", "In-person"),
         ]},
        {"title": "Boxing Classes", "type": "service",
         "price_range": (1000, 4000),
         "subcategory": "martial-arts-boxing",
         "properties": [
             ("Duration", "1 hour"),
             ("Level", "Beginner to pro"),
             ("Equipment", "Provided"),
         ]},
        {"title": "Bicycle (Mountain)", "type": "product",
         "price_range": (15000, 45000),
         "subcategory": "sports-equipment-kits",
         "properties": [
             ("Type", "Mountain"),
             ("Gears", "21-speed"),
             ("Condition", "New"),
             ("Warranty", "1 year"),
         ]},
        {"title": "Soccer Jersey", "type": "product",
         "price_range": (1000, 3500),
         "subcategory": "sports-equipment-kits",
         "properties": [
             ("Size", "S-XXL"),
             ("Material", "Polyester"),
             ("Team", "Assorted"),
         ]},
        {"title": "Kids Swimming Lessons", "type": "service",
         "price_range": (2500, 10000),
         "subcategory": "swimming-pools-lessons",
         "properties": [
             ("Package", "8 sessions"),
             ("Ages", "4-12"),
             ("Pool", "Heated"),
         ]},
    ],

    # ══ Financial Services ═════════════════════════════════
    "financial-services": [
        {"title": "Business Loan Advisory", "type": "service",
         "price_range": (2000, 10000),
         "subcategory": "lending-credit-services",
         "properties": [
             ("Mode", "Consultation"),
             ("Deliverable", "Application pack"),
             ("Duration", "1 hour"),
         ]},
        {"title": "SACCO Membership", "type": "service",
         "price_range": (1000, 5000),
         "subcategory": "saccos",
         "properties": [
             ("Deposit", "Monthly"),
             ("Benefits", "Dividends"),
             ("Loans", "Available"),
         ]},
        {"title": "Mobile Money Float", "type": "service",
         "price_range": (100, 500),
         "subcategory": "mobile-money-agents",
         "properties": [
             ("Service", "Deposit, withdraw, send"),
             ("Providers", "M-Pesa, Airtel Money"),
         ]},
        {"title": "Forex Exchange", "type": "service",
         "price_range": (100, 100000),
         "subcategory": "forex-bureaus",
         "properties": [
             ("Currency", "USD, GBP, EUR"),
             ("Rates", "Market"),
         ]},
        {"title": "Insurance Quote", "type": "service",
         "price_range": (500, 5000),
         "subcategory": "insurance-brokers",
         "properties": [
             ("Type", "Motor, medical, life"),
             ("Providers", "Multiple"),
         ]},
        {"title": "M-Pesa Agent", "type": "service",
         "price_range": (100, 500),
         "subcategory": "mobile-money-agents",
         "properties": [
             ("Service", "Deposit, withdraw"),
             ("Float", "Available"),
             ("Hours", "7 AM - 9 PM"),
         ]},
        {"title": "Money Transfer", "type": "service",
         "price_range": (100, 5000),
         "subcategory": "money-transfer-services",
         "properties": [
             ("Providers", "Western Union, Wave"),
             ("Countries", "Worldwide"),
         ]},
        {"title": "Chama Investment Advisory", "type": "service",
         "price_range": (2000, 10000),
         "subcategory": "investment-advisors",
         "properties": [
             ("Mode", "Consultation"),
             ("Deliverable", "Investment plan"),
             ("Duration", "1 hour"),
         ]},
        {"title": "Microfinance Loan", "type": "service",
         "price_range": (1000, 50000),
         "subcategory": "microfinance-institutions",
         "properties": [
             ("Amount", "KES 5,000 - 500,000"),
             ("Term", "1-12 months"),
             ("Collateral", "Optional"),
         ]},
        {"title": "Hustler Fund Advisory", "type": "service",
         "price_range": (200, 1000),
         "subcategory": "lending-credit-services",
         "properties": [
             ("Mode", "Consultation"),
             ("Covers", "Application, repayment"),
         ]},
    ],

    # ══ Construction & Building ════════════════════════════
    "construction-building": [
        {"title": "House Building (3BR)", "type": "service",
         "price_range": (1500000, 5000000),
         "subcategory": "general-contractors",
         "properties": [
             ("Duration", "4-6 months"),
             ("Size", "3 bedroom, 2 bath"),
             ("Includes", "Labour + materials"),
         ]},
        {"title": "Cement (50 kg)", "type": "product",
         "price_range": (750, 1100),
         "subcategory": "cement-building-materials",
         "properties": [
             ("Bag", "50 kg"), ("Grade", "32.5"),
             ("Brand", "Bamburi / Simba"),
             ("Usage", "General construction"),
         ]},
        {"title": "Timber (per metre)", "type": "product",
         "price_range": (200, 800),
         "subcategory": "timber-wood-suppliers",
         "properties": [
             ("Length", "Per metre"),
             ("Type", "Cypress / pine"),
             ("Treatment", "Treated"),
         ]},
        {"title": "Roofing Installation", "type": "service",
         "price_range": (5000, 50000),
         "subcategory": "roofing-materials-services",
         "properties": [
             ("Roof type", "Iron sheets / tiles"),
             ("Includes", "Labour + materials"),
             ("Warranty", "1 year"),
         ]},
        {"title": "Metal Fabrication", "type": "service",
         "price_range": (3000, 30000),
         "subcategory": "steel-metal-fabricators",
         "properties": [
             ("Deliverable", "Gates, grilles, frames"),
             ("Material", "Steel / wrought iron"),
         ]},
        {"title": "Architect Consultation", "type": "service",
         "price_range": (5000, 30000),
         "subcategory": "architects-quantity-surveyors",
         "properties": [
             ("Duration", "2 hours"),
             ("Deliverable", "Conceptual drawings"),
             ("Certified", "BORAQS registered"),
         ]},
        {"title": "Iron Sheets (30 gauge)", "type": "product",
         "price_range": (700, 2500),
         "subcategory": "roofing-materials-services",
         "properties": [
             ("Length", "3 metres"),
             ("Gauge", "30"),
             ("Brand", "Assorted"),
             ("Coating", "Pre-painted"),
         ]},
        {"title": "Ballast (1 tonne)", "type": "product",
         "price_range": (1500, 3000),
         "subcategory": "cement-building-materials",
         "properties": [
             ("Weight", "1 tonne"),
             ("Delivery", "Included within Nairobi"),
             ("Type", "Crushed stone"),
         ]},
        {"title": "Steel Gates", "type": "product",
         "price_range": (15000, 80000),
         "subcategory": "steel-metal-fabricators",
         "properties": [
             ("Material", "Steel / wrought iron"),
             ("Size", "Custom"),
             ("Finish", "Painted / galvanised"),
         ]},
        {"title": "Paints (20 L)", "type": "product",
         "price_range": (4000, 12000),
         "subcategory": "paints-coatings",
         "properties": [
             ("Volume", "20 litres"),
             ("Type", "Emulsion / gloss"),
             ("Brand", "Crown / Duracoat"),
         ]},
    ],

    # ══ Religious & Community ══════════════════════════════
    "religious-community": [
        {"title": "Church Service", "type": "service",
         "price_range": (0, 0),
         "subcategory": "churches",
         "properties": [
             ("Day", "Sunday"), ("Time", "10 AM"),
             ("Language", "English & Swahili"),
         ]},
        {"title": "Community Event", "type": "service",
         "price_range": (0, 0),
         "subcategory": "community-organisations",
         "properties": [
             ("Open to", "All"), ("Fee", "Free"),
             ("Frequency", "Monthly"),
         ]},
        {"title": "Youth Mentorship", "type": "service",
         "price_range": (0, 500),
         "subcategory": "youth-groups",
         "properties": [
             ("Age group", "13-24"),
             ("Frequency", "Weekly"),
         ]},
        {"title": "Women's Group Meeting", "type": "service",
         "price_range": (0, 0),
         "subcategory": "womens-groups",
         "properties": [
             ("Frequency", "Weekly"),
             ("Open to", "Women"),
         ]},
        {"title": "Harambee Fundraiser", "type": "service",
         "price_range": (0, 0),
         "subcategory": "community-organisations",
         "properties": [
             ("Type", "Fundraiser"),
             ("Open to", "All"),
             ("Frequency", "As needed"),
         ]},
        {"title": "Mosque Prayer", "type": "service",
         "price_range": (0, 0),
         "subcategory": "mosques",
         "properties": [
             ("Day", "Friday"),
             ("Time", "1 PM"),
             ("Language", "Arabic & Swahili"),
         ]},
        {"title": "NGO Volunteer Drive", "type": "service",
         "price_range": (0, 0),
         "subcategory": "ngos-charities",
         "properties": [
             ("Open to", "All"),
             ("Commitment", "Flexible"),
         ]},
        {"title": "Elder Care Visit", "type": "service",
         "price_range": (0, 0),
         "subcategory": "elder-care-homes",
         "properties": [
             ("Open to", "All"),
             ("Frequency", "Monthly"),
         ]},
        {"title": "Church Choir Practice", "type": "service",
         "price_range": (0, 0),
         "subcategory": "churches",
         "properties": [
             ("Day", "Saturday"),
             ("Time", "4 PM"),
             ("Open to", "All"),
         ]},
        {"title": "Community Clean-up", "type": "service",
         "price_range": (0, 0),
         "subcategory": "community-organisations",
         "properties": [
             ("Open to", "All"),
             ("Frequency", "Monthly"),
             ("Location", "Assorted"),
         ]},
    ],

    # ══ Pets & Animal Care ════════════════════════════════
    "pets-animal-care": [
        {"title": "Vet Consultation", "type": "service",
         "price_range": (1000, 4000),
         "subcategory": "veterinary-clinics",
         "properties": [
             ("Duration", "20-30 min"),
             ("Covers", "Cats, dogs, small pets"),
             ("Vet", "Licensed"),
         ]},
        {"title": "Dog Grooming", "type": "service",
         "price_range": (1500, 5000),
         "subcategory": "pet-grooming",
         "properties": [
             ("Duration", "1-2 hours"),
             ("Includes", "Bath, trim, nails"),
             ("Dog size", "Small to medium"),
         ]},
        {"title": "Dog Food (15 kg)", "type": "product",
         "price_range": (2500, 8000),
         "subcategory": "pet-shops-supplies",
         "properties": [
             ("Weight", "15 kg"),
             ("Brand", "Assorted"),
             ("Life stage", "Adult"),
         ]},
        {"title": "Pet Boarding (per night)", "type": "rental",
         "price_range": (1000, 3000),
         "subcategory": "pet-boarding-sitting",
         "properties": [
             ("Nights", "1"),
             ("Includes", "Feeding, walking"),
             ("Pets", "Cats & dogs"),
         ]},
        {"title": "Dog Training (6 sessions)", "type": "service",
         "price_range": (5000, 15000),
         "subcategory": "dog-training",
         "properties": [
             ("Sessions", "6"),
             ("Mode", "At home"),
             ("Trainer", "Certified"),
         ]},
        {"title": "Cat Food (2 kg)", "type": "product",
         "price_range": (800, 2500),
         "subcategory": "pet-shops-supplies",
         "properties": [
             ("Weight", "2 kg"),
             ("Brand", "Assorted"),
             ("Life stage", "Adult"),
         ]},
        {"title": "Pet Vaccination", "type": "service",
         "price_range": (1000, 3000),
         "subcategory": "veterinary-clinics",
         "properties": [
             ("Vaccines", "Rabies, DHPP, etc."),
             ("Age", "All ages"),
             ("Certificate", "Issued"),
         ]},
        {"title": "Animal Feed (50 kg)", "type": "product",
         "price_range": (1800, 4000),
         "subcategory": "animal-feed-supplies",
         "properties": [
             ("Weight", "50 kg"),
             ("Type", "Cattle / goat"),
             ("Brand", "Assorted"),
         ]},
        {"title": "Pet Grooming (Cats)", "type": "service",
         "price_range": (1500, 4000),
         "subcategory": "pet-grooming",
         "properties": [
             ("Duration", "1 hour"),
             ("Includes", "Bath, trim, nails"),
             ("Cats", "Short / long hair"),
         ]},
        {"title": "Dog Leash & Collar", "type": "product",
         "price_range": (500, 2000),
         "subcategory": "pet-shops-supplies",
         "properties": [
             ("Material", "Nylon / leather"),
             ("Size", "Small to large"),
             ("Color", "Assorted"),
         ]},
    ],
}


# ============================================================
# FALLBACK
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
        "jpg": "image/jpeg", "jpeg": "image/jpeg",
        "png": "image/png", "webp": "image/webp",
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


def _seed_interests(users, categories, self):
    """
    Give each seeded user 1–6 random category interests.

    This is what makes the home feed ranking actually interesting:
    users who've picked categories see those categories' listings
    first, and the popularity tier has real data to sort by.
    """
    from UserInterest.models import UserInterest  # lazy import

    created = 0
    skipped = 0

    for user in users:
        # 1-6 random categories per user, weighted toward "few"
        n = random.choices(
            [1, 2, 3, 4, 5, 6],
            weights=[30, 25, 20, 12, 8, 5],
            k=1,
        )[0]
        picked = random.sample(categories, min(n, len(categories)))

        for cat in picked:
            _, is_new = UserInterest.objects.get_or_create(
                user=user,
                category=cat,
                subcategory=None,
                defaults={"weight": random.randint(1, 5)},
            )
            if is_new:
                created += 1
            else:
                skipped += 1

    self.stdout.write(
        f"  OK {created} user interests created "
        f"({skipped} already existed)"
    )


# ============================================================
# COMMAND
# ============================================================

class Command(BaseCommand):
    help = "Seed the database with users, businesses, listings, and interests."

    def add_arguments(self, parser):
        parser.add_argument("--users", type=int, default=30)
        parser.add_argument("--businesses", type=int, default=60)
        parser.add_argument("--listings", type=int, default=5000)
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

        if options["reset"]:
            self.stdout.write("Resetting sample data...")
            users_deleted, _ = Accounts.objects.filter(
                email__endswith="@example.com"
            ).delete()
            businesses_deleted, _ = Businesses.objects.filter(
                name__startswith="Seed "
            ).delete()
            self.stdout.write(
                f"  OK {users_deleted} users, "
                f"{businesses_deleted} businesses deleted"
            )

        self.stdout.write("Loading categories from the categories app...")
        categories = list(
            Category.objects
            .filter(is_active=True)
            .prefetch_related("subcategories")
        )
        if not categories:
            raise CommandError(
                "No active Category rows found. "
                "Run the categories seed migration first."
            )
        self.stdout.write(
            f"  OK {len(categories)} categories with "
            f"{sum(c.subcategories.count() for c in categories)} subcategories"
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

        # ── Users ───────────────────────────────────────────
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

        # ── Businesses ──────────────────────────────────────
        self.stdout.write(f"Creating {num_businesses} businesses...")
        businesses = []
        # Distribute businesses round-robin across categories so every
        # category has at least a couple of businesses to anchor listings.
        for i in range(num_businesses):
            category = categories[i % len(categories)]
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
                description=(
                    f"{name} - your trusted {category.name.lower()} provider "
                    f"serving {random.choice(CITIES)} and beyond."
                ),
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
                website=f"https://www.seedbiz{i}.co.ke"
                if random.random() < 0.5 else None,
                likes_count=random.randint(0, 100),
                follows_count=0,
            )
            businesses.append(business)
            if (i + 1) % 10 == 0 or (i + 1) == num_businesses:
                self.stdout.write(f"    businesses: {i + 1}/{num_businesses}")

        self.stdout.write(f"  OK {len(businesses)} businesses")

        # ── User interests ──────────────────────────────────
        self.stdout.write("Seeding user interests...")
        _seed_interests(users, categories, self)

        # ── Listings ────────────────────────────────────────
        self.stdout.write(f"Creating {num_listings} listings...")
        listing_count = 0
        image_count = 0
        property_count = 0

        # Group businesses by category for even distribution
        by_category = {}
        for b in businesses:
            by_category.setdefault(b.category_id, []).append(b)

        for i in range(num_listings):
            # Round-robin through categories so listings spread evenly
            cat = categories[i % len(categories)]
            pool = by_category.get(cat.id)
            if pool:
                business = random.choice(pool)
            else:
                business = random.choice(businesses)

            _, p, im = _create_listing(i, 0, business, image_pool)
            listing_count += 1
            property_count += p
            image_count += im
            if (i + 1) % 250 == 0 or (i + 1) == num_listings:
                self.stdout.write(f"    listings: {i + 1}/{num_listings}")

        self.stdout.write(f"  OK {listing_count} listings")
        self.stdout.write(f"  OK {property_count} properties")
        self.stdout.write(f"  OK {image_count} images")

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

        categories = list(
            Category.objects.filter(is_active=True)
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

        by_category = {}
        for b in businesses:
            by_category.setdefault(b.category_id, []).append(b)

        for i in range(num_listings):
            cat = categories[i % len(categories)]
            pool = by_category.get(cat.id)
            business = random.choice(pool) if pool else random.choice(businesses)
            _, p, im = _create_listing(i, base_offset, business, image_pool)
            listing_count += 1
            property_count += p
            image_count += im
            if (i + 1) % 250 == 0 or (i + 1) == num_listings:
                self.stdout.write(f"    listings: {i + 1}/{num_listings}")

        self.stdout.write(self.style.SUCCESS(
            f"\nAdded {listing_count} new listings "
            f"({property_count} properties, {image_count} images)."
        ))