from pymongo import AsyncMongoClient
from .config import settings

client = AsyncMongoClient(settings.mongodb_url)
database = client.get_default_database()

users_collection = database["users"]
foods_collection = database["foodListings"]
claims_collection = database["claims"]


async def create_indexes():
    await users_collection.create_index("email", unique=True)
    await foods_collection.create_index("status")
    await foods_collection.create_index("area")
    await foods_collection.create_index("foodType")
    await foods_collection.create_index("donorId")
    await claims_collection.create_index("foodId")
    await claims_collection.create_index("ngoId")
    await claims_collection.create_index("donorId")
