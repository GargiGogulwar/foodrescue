from datetime import datetime, timezone
from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field, field_validator


class FoodType(str, Enum):
    COOKED_MEALS = "Cooked Meals"
    BAKERY = "Bakery"
    FRUITS = "Fruits"
    VEGETABLES = "Vegetables"
    PACKAGED_FOOD = "Packaged Food"
    BEVERAGES = "Beverages"
    OTHER = "Other"


class FoodPreference(str, Enum):
    VEG = "Vegetarian"
    NON_VEG = "Non Vegetarian"


class FoodStatus(str, Enum):
    AVAILABLE = "Available"
    CLAIMED = "Claimed"
    PICKED_UP = "Picked Up"
    DISTRIBUTED = "Distributed"
    EXPIRED = "Expired"


class FoodCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    foodType: FoodType
    quantity: float = Field(..., gt=0)
    unit: str = Field(..., min_length=1, max_length=30)
    area: str = Field(..., min_length=2, max_length=100)
    pickupAddress: str = Field(..., min_length=5, max_length=300)
    pickupBefore: datetime
    description: str = Field(..., min_length=5, max_length=1000)
    foodPreference: FoodPreference

    @field_validator("pickupBefore")
    @classmethod
    def validate_pickup_before(cls, v: datetime) -> datetime:
        now = datetime.now(timezone.utc)
        check = v if v.tzinfo else v.replace(tzinfo=timezone.utc)
        if check <= now:
            raise ValueError("Pickup deadline must be in the future")
        return v


class FoodUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=150)
    foodType: Optional[FoodType] = None
    quantity: Optional[float] = Field(None, gt=0)
    unit: Optional[str] = Field(None, min_length=1, max_length=30)
    area: Optional[str] = Field(None, min_length=2, max_length=100)
    pickupAddress: Optional[str] = Field(None, min_length=5, max_length=300)
    pickupBefore: Optional[datetime] = None
    description: Optional[str] = Field(None, min_length=5, max_length=1000)
    foodPreference: Optional[FoodPreference] = None


class FoodOut(BaseModel):
    id: str
    title: str
    foodType: FoodType
    quantity: float
    unit: str
    area: str
    pickupAddress: str
    pickupBefore: datetime
    description: str
    foodPreference: FoodPreference
    donorId: str
    donorName: Optional[str] = None
    status: FoodStatus
    createdAt: datetime
    updatedAt: datetime
