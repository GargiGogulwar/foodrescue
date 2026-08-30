from datetime import datetime, timezone
from typing import List

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status

from ..auth.security import require_role
from ..database import claims_collection, foods_collection, users_collection
from ..models.claim import ClaimOut, ClaimStatus
from ..models.food import FoodStatus
from ..models.user import UserRole

router = APIRouter(prefix="/api/claims", tags=["claims"])


async def serialize_claim(claim: dict) -> ClaimOut:
    food = await foods_collection.find_one({"_id": ObjectId(claim["foodId"])})
    ngo = await users_collection.find_one({"_id": ObjectId(claim["ngoId"])})
    donor = await users_collection.find_one({"_id": ObjectId(claim["donorId"])})
    return ClaimOut(
        id=str(claim["_id"]),
        foodId=claim["foodId"],
        ngoId=claim["ngoId"],
        donorId=claim["donorId"],
        status=claim["status"],
        claimedAt=claim["claimedAt"],
        pickedUpAt=claim.get("pickedUpAt"),
        distributedAt=claim.get("distributedAt"),
        foodTitle=food["title"] if food else "Unknown",
        ngoName=ngo["name"] if ngo else "Unknown",
        donorName=donor["name"] if donor else "Unknown",
    )


@router.post("/{food_id}", response_model=ClaimOut, status_code=status.HTTP_201_CREATED)
async def claim_food(food_id: str, current_user: dict = Depends(require_role(UserRole.NGO))):
    if not ObjectId.is_valid(food_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid food id")

    food = await foods_collection.find_one({"_id": ObjectId(food_id)})
    if not food:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Food listing not found")
    if food["status"] != FoodStatus.AVAILABLE.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot claim a listing with status '{food['status']}'. Only Available listings can be claimed.",
        )

    now = datetime.now(timezone.utc)
    claim_doc = {
        "foodId": food_id,
        "ngoId": current_user["id"],
        "donorId": food["donorId"],
        "status": ClaimStatus.CLAIMED.value,
        "claimedAt": now,
        "pickedUpAt": None,
        "distributedAt": None,
    }
    result = await claims_collection.insert_one(claim_doc)
    claim_doc["_id"] = result.inserted_id

    await foods_collection.update_one(
        {"_id": ObjectId(food_id)},
        {"$set": {"status": FoodStatus.CLAIMED.value, "updatedAt": now}},
    )

    return await serialize_claim(claim_doc)


@router.get("/my", response_model=List[ClaimOut])
async def my_claims(current_user: dict = Depends(require_role(UserRole.NGO, UserRole.DONOR))):
    field = "ngoId" if current_user["role"] == UserRole.NGO.value else "donorId"
    cursor = claims_collection.find({field: current_user["id"]}).sort("claimedAt", -1)
    claims = await cursor.to_list(length=500)
    return [await serialize_claim(c) for c in claims]


async def _get_owned_claim(claim_id: str, current_user: dict) -> dict:
    if not ObjectId.is_valid(claim_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid claim id")
    claim = await claims_collection.find_one({"_id": ObjectId(claim_id)})
    if not claim:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found")
    if claim["ngoId"] != current_user["id"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only update your own claims")
    return claim


@router.put("/{claim_id}/pickup", response_model=ClaimOut)
async def mark_picked_up(claim_id: str, current_user: dict = Depends(require_role(UserRole.NGO))):
    claim = await _get_owned_claim(claim_id, current_user)
    if claim["status"] != ClaimStatus.CLAIMED.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status transition: cannot move from '{claim['status']}' to 'Picked Up'",
        )

    now = datetime.now(timezone.utc)
    await claims_collection.update_one(
        {"_id": claim["_id"]},
        {"$set": {"status": ClaimStatus.PICKED_UP.value, "pickedUpAt": now}},
    )
    await foods_collection.update_one(
        {"_id": ObjectId(claim["foodId"])},
        {"$set": {"status": FoodStatus.PICKED_UP.value, "updatedAt": now}},
    )
    updated = await claims_collection.find_one({"_id": claim["_id"]})
    return await serialize_claim(updated)


@router.put("/{claim_id}/distribute", response_model=ClaimOut)
async def mark_distributed(claim_id: str, current_user: dict = Depends(require_role(UserRole.NGO))):
    claim = await _get_owned_claim(claim_id, current_user)
    if claim["status"] != ClaimStatus.PICKED_UP.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status transition: cannot move from '{claim['status']}' to 'Distributed'",
        )

    now = datetime.now(timezone.utc)
    await claims_collection.update_one(
        {"_id": claim["_id"]},
        {"$set": {"status": ClaimStatus.DISTRIBUTED.value, "distributedAt": now}},
    )
    await foods_collection.update_one(
        {"_id": ObjectId(claim["foodId"])},
        {"$set": {"status": FoodStatus.DISTRIBUTED.value, "updatedAt": now}},
    )
    updated = await claims_collection.find_one({"_id": claim["_id"]})
    return await serialize_claim(updated)


@router.get("/food/{food_id}", response_model=ClaimOut)
async def get_claim_for_food(food_id: str, current_user: dict = Depends(require_role(UserRole.NGO, UserRole.DONOR))):
    claim = await claims_collection.find_one({"foodId": food_id})
    if not claim:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No claim found for this listing")
    if current_user["id"] not in (claim["ngoId"], claim["donorId"]):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this claim")
    return await serialize_claim(claim)
