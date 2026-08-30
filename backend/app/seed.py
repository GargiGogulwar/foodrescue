"""
Seed the FoodRescue database with realistic demo data.

Run with:  python -m app.seed
"""
import asyncio
import random
from datetime import datetime, timedelta, timezone

from .auth.security import hash_password
from .database import claims_collection, create_indexes, foods_collection, users_collection

AREAS = ["Wakad", "Hinjewadi", "Baner", "Kothrud", "Pimpri"]

DEMO_USERS = [
    # Donors
    {"name": "Spice Route Restaurant", "email": "spiceroute@donor.com", "role": "donor", "phone": "9876500001", "area": "Baner"},
    {"name": "Sunrise Hostel", "email": "sunrisehostel@donor.com", "role": "donor", "phone": "9876500002", "area": "Kothrud"},
    {"name": "Golden Crust Bakery", "email": "goldencrust@donor.com", "role": "donor", "phone": "9876500003", "area": "Wakad"},
    {"name": "Royal Caterers", "email": "royalcaterers@donor.com", "role": "donor", "phone": "9876500004", "area": "Hinjewadi"},
    {"name": "Green Leaf Cafe", "email": "greenleaf@donor.com", "role": "donor", "phone": "9876500005", "area": "Pimpri"},
    {"name": "EventPro Organizers", "email": "eventpro@donor.com", "role": "donor", "phone": "9876500006", "area": "Baner"},
    # NGOs / Volunteers
    {"name": "Helping Hands NGO", "email": "helpinghands@ngo.com", "role": "ngo", "phone": "9876500007", "area": "Wakad"},
    {"name": "Food For All Foundation", "email": "foodforall@ngo.com", "role": "ngo", "phone": "9876500008", "area": "Kothrud"},
    {"name": "Seva Bharti Volunteers", "email": "sevabharti@ngo.com", "role": "ngo", "phone": "9876500009", "area": "Hinjewadi"},
    {"name": "Anna Daan Trust", "email": "annadaan@ngo.com", "role": "ngo", "phone": "9876500010", "area": "Baner"},
]

ADMIN_USER = {
    "name": "FoodRescue Admin",
    "email": "admin@foodrescue.com",
    "role": "admin",
    "phone": "9876500000",
    "area": "Pune",
}

FOOD_TYPES = ["Cooked Meals", "Bakery", "Fruits", "Vegetables", "Packaged Food", "Beverages", "Other"]
PREFERENCES = ["Vegetarian", "Non Vegetarian"]

FOOD_TITLES = [
    "Surplus Veg Biryani", "Leftover Wedding Feast", "Fresh Bread Loaves", "Assorted Fruits Basket",
    "Packed Sandwiches", "Vegetable Curry & Rice", "Bakery Pastries", "Chicken Curry Meal Boxes",
    "Mixed Vegetables", "Fresh Juice Bottles", "Paneer Butter Masala", "Dal & Chapati Meals",
    "Cupcakes & Cookies", "Fruit Salad Trays", "Packaged Snack Boxes", "Idli Sambar Meals",
    "Sandwich Platters", "Pulao & Raita", "Croissants & Muffins", "Soft Drinks Crates",
]

DEFAULT_PASSWORD = "password123"


async def seed():
    print("Clearing existing collections...")
    await users_collection.delete_many({})
    await foods_collection.delete_many({})
    await claims_collection.delete_many({})

    await create_indexes()

    print("Creating users...")
    now = datetime.now(timezone.utc)
    user_ids = {"donor": [], "ngo": []}

    admin_doc = {**ADMIN_USER, "passwordHash": hash_password(DEFAULT_PASSWORD), "createdAt": now}
    await users_collection.insert_one(admin_doc)

    for u in DEMO_USERS:
        doc = {**u, "passwordHash": hash_password(DEFAULT_PASSWORD), "createdAt": now}
        result = await users_collection.insert_one(doc)
        user_ids[u["role"]].append(str(result.inserted_id))

    print(f"Created {len(DEMO_USERS) + 1} users (10 demo + 1 admin)")

    print("Creating food listings...")
    statuses_cycle = ["Available", "Available", "Available", "Available", "Available",
                       "Available", "Available", "Claimed", "Claimed", "Picked Up",
                       "Picked Up", "Distributed", "Distributed", "Distributed", "Distributed",
                       "Distributed", "Available", "Available", "Claimed", "Distributed"]

    food_ids = []
    for i in range(20):
        donor_id = random.choice(user_ids["donor"])
        title = FOOD_TITLES[i % len(FOOD_TITLES)]
        food_type = random.choice(FOOD_TYPES)
        area = random.choice(AREAS)
        hours_ahead = random.randint(3, 72)
        created_offset = random.randint(1, 5)

        doc = {
            "title": title,
            "foodType": food_type,
            "quantity": round(random.uniform(2, 50), 1),
            "unit": random.choice(["kg", "plates", "boxes", "liters", "packets"]),
            "area": area,
            "pickupAddress": f"{random.randint(1, 200)}, {area} Main Road, Pune",
            "pickupBefore": now + timedelta(hours=hours_ahead),
            "description": f"Freshly prepared {title.lower()}, good for immediate consumption. Please arrange pickup on time.",
            "foodPreference": random.choice(PREFERENCES),
            "donorId": donor_id,
            "status": statuses_cycle[i],
            "createdAt": now - timedelta(days=created_offset),
            "updatedAt": now - timedelta(hours=random.randint(1, 24)),
        }
        result = await foods_collection.insert_one(doc)
        food_ids.append((str(result.inserted_id), doc))

    print("Creating claims for non-available listings...")
    for food_id, doc in food_ids:
        if doc["status"] == "Available":
            continue
        ngo_id = random.choice(user_ids["ngo"])
        claimed_at = doc["createdAt"] + timedelta(hours=random.randint(1, 12))
        claim_doc = {
            "foodId": food_id,
            "ngoId": ngo_id,
            "donorId": doc["donorId"],
            "status": doc["status"],
            "claimedAt": claimed_at,
            "pickedUpAt": claimed_at + timedelta(hours=2) if doc["status"] in ("Picked Up", "Distributed") else None,
            "distributedAt": claimed_at + timedelta(hours=5) if doc["status"] == "Distributed" else None,
        }
        await claims_collection.insert_one(claim_doc)

    print("\nSeed complete!")
    print("=" * 50)
    print("Demo credentials (password for all: password123)")
    print("=" * 50)
    print(f"Admin login   : {ADMIN_USER['email']}")
    for u in DEMO_USERS:
        print(f"{u['role'].upper():6s} login : {u['email']}")


if __name__ == "__main__":
    asyncio.run(seed())
