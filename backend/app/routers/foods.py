from datetime import datetime, timezone
from typing import List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, status

from ..auth.security import get_current_user, get_current_user_optional, require_role
from ..database import foods_collection, users_collection
from ..models.food import FoodCreate, FoodOut, FoodStatus, FoodUpdate
from ..models.user import UserRole

router = APIRouter(prefix="/api/foods", tags=["foods"])


async def serialize_food(food: dict) -> FoodOut:
    donor = await users_collection.find_one({"_id": ObjectId(food["donorId"])})
    return FoodOut(
        id=str(food["_id"]),
        title=food["title"],
        foodType=food["foodType"],
        quantity=food["quantity"],
        unit=food["unit"],
        area=food["area"],
        pickupAddress=food["pickupAddress"],
        pickupBefore=food["pickupBefore"],
        description=food["description"],
        foodPreference=food["foodPreference"],
        donorId=food["donorId"],
        donorName=donor["name"] if donor else "Unknown",
        status=food["status"],
        createdAt=food["createdAt"],
        updatedAt=food["updatedAt"],
    )


async def expire_stale_listings():
    now = datetime.now(timezone.utc)
    await foods_collection.update_many(
        {"status": FoodStatus.AVAILABLE.value, "pickupBefore": {"$lt": now}},
        {"$set": {"status": FoodStatus.EXPIRED.value, "updatedAt": now}},
    )


@router.post("", response_model=FoodOut, status_code=status.HTTP_201_CREATED)
async def create_food(
    payload: FoodCreate,
    current_user: dict = Depends(require_role(UserRole.DONOR)),
):
    now = datetime.now(timezone.utc)
    doc = payload.model_dump()
    doc["foodType"] = payload.foodType.value
    doc["foodPreference"] = payload.foodPreference.value
    doc["donorId"] = current_user["id"]
    doc["status"] = FoodStatus.AVAILABLE.value
    doc["createdAt"] = now
    doc["updatedAt"] = now
    result = await foods_collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    return await serialize_food(doc)


@router.get("", response_model=List[FoodOut])
async def list_foods(
    status_filter: Optional[str] = Query(None, alias="status"),
    area: Optional[str] = None,
    foodType: Optional[str] = None,
    foodPreference: Optional[str] = None,
    minQuantity: Optional[float] = None,
    search: Optional[str] = None,
    mine: bool = False,
    current_user: Optional[dict] = Depends(get_current_user_optional),
):
    await expire_stale_listings()

    query: dict = {}
    if mine:
        if not current_user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Login required")
        query["donorId"] = current_user["id"]
    if status_filter:
        query["status"] = status_filter
    if area:
        query["area"] = {"$regex": f"^{area}$", "$options": "i"}
    if foodType:
        query["foodType"] = foodType
    if foodPreference:
        query["foodPreference"] = foodPreference
    if minQuantity is not None:
        query["quantity"] = {"$gte": minQuantity}
    if search:
        query["title"] = {"$regex": search, "$options": "i"}

    cursor = foods_collection.find(query).sort("createdAt", -1)
    foods = await cursor.to_list(length=500)
    return [await serialize_food(f) for f in foods]


@router.get("/{food_id}", response_model=FoodOut)
async def get_food(food_id: str):
    if not ObjectId.is_valid(food_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid food id")
    food = await foods_collection.find_one({"_id": ObjectId(food_id)})
    if not food:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Food listing not found")
    return await serialize_food(food)


@router.put("/{food_id}", response_model=FoodOut)
async def update_food(
    food_id: str,
    payload: FoodUpdate,
    current_user: dict = Depends(require_role(UserRole.DONOR)),
):
    if not ObjectId.is_valid(food_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid food id")
    food = await foods_collection.find_one({"_id": ObjectId(food_id)})
    if not food:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Food listing not found")
    if food["donorId"] != current_user["id"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only edit your own listings")
    if food["status"] != FoodStatus.AVAILABLE.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only listings that are still Available can be edited",
        )

    update_data = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    for enum_field in ("foodType", "foodPreference"):
        if enum_field in update_data and hasattr(update_data[enum_field], "value"):
            update_data[enum_field] = update_data[enum_field].value
    update_data["updatedAt"] = datetime.now(timezone.utc)

    await foods_collection.update_one({"_id": ObjectId(food_id)}, {"$set": update_data})
    updated = await foods_collection.find_one({"_id": ObjectId(food_id)})
    return await serialize_food(updated)


@router.delete("/{food_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_food(
    food_id: str,
    current_user: dict = Depends(require_role(UserRole.DONOR)),
):
    if not ObjectId.is_valid(food_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid food id")
    food = await foods_collection.find_one({"_id": ObjectId(food_id)})
    if not food:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Food listing not found")
    if food["donorId"] != current_user["id"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only delete your own listings")
    if food["status"] not in (FoodStatus.AVAILABLE.value, FoodStatus.EXPIRED.value):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete a listing that has already been claimed",
        )
    await foods_collection.delete_one({"_id": ObjectId(food_id)})
    return None
