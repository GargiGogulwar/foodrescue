from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends

from ..auth.security import require_role
from ..database import claims_collection, foods_collection, users_collection
from ..models.food import FoodStatus
from ..models.user import UserOut, UserRole
from .foods import serialize_food

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats")
async def get_stats(current_user: dict = Depends(require_role(UserRole.ADMIN))):
    total_users = await users_collection.count_documents({})
    total_donors = await users_collection.count_documents({"role": UserRole.DONOR.value})
    total_ngos = await users_collection.count_documents({"role": UserRole.NGO.value})

    total_listings = await foods_collection.count_documents({})
    available = await foods_collection.count_documents({"status": FoodStatus.AVAILABLE.value})
    claimed = await foods_collection.count_documents({"status": FoodStatus.CLAIMED.value})
    picked_up = await foods_collection.count_documents({"status": FoodStatus.PICKED_UP.value})
    distributed = await foods_collection.count_documents({"status": FoodStatus.DISTRIBUTED.value})
    expired = await foods_collection.count_documents({"status": FoodStatus.EXPIRED.value})

    total_claims = await claims_collection.count_documents({})

    # Total quantity of food distributed (approximate, summed across distributed listings)
    distributed_docs = await foods_collection.find({"status": FoodStatus.DISTRIBUTED.value}).to_list(length=1000)
    total_quantity_distributed = sum(d.get("quantity", 0) for d in distributed_docs)

    return {
        "totalUsers": total_users,
        "totalDonors": total_donors,
        "totalNgos": total_ngos,
        "totalListings": total_listings,
        "available": available,
        "claimed": claimed,
        "pickedUp": picked_up,
        "distributed": distributed,
        "expired": expired,
        "totalClaims": total_claims,
        "totalQuantityDistributed": total_quantity_distributed,
    }


@router.get("/users", response_model=List[UserOut])
async def list_all_users(current_user: dict = Depends(require_role(UserRole.ADMIN))):
    users = await users_collection.find({}).sort("createdAt", -1).to_list(length=1000)
    return [
        UserOut(
            id=str(u["_id"]),
            name=u["name"],
            email=u["email"],
            role=u["role"],
            phone=u["phone"],
            area=u["area"],
            createdAt=u["createdAt"],
        )
        for u in users
    ]


@router.get("/foods")
async def list_all_foods(current_user: dict = Depends(require_role(UserRole.ADMIN))):
    foods = await foods_collection.find({}).sort("createdAt", -1).to_list(length=1000)
    return [await serialize_food(f) for f in foods]


@router.get("/claims")
async def list_all_claims(current_user: dict = Depends(require_role(UserRole.ADMIN))):
    from .claims import serialize_claim

    claims = await claims_collection.find({}).sort("claimedAt", -1).to_list(length=1000)
    return [await serialize_claim(c) for c in claims]
