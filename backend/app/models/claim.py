from datetime import datetime
from enum import Enum
from typing import Optional
from pydantic import BaseModel


class ClaimStatus(str, Enum):
    CLAIMED = "Claimed"
    PICKED_UP = "Picked Up"
    DISTRIBUTED = "Distributed"


class ClaimOut(BaseModel):
    id: str
    foodId: str
    ngoId: str
    donorId: str
    status: ClaimStatus
    claimedAt: datetime
    pickedUpAt: Optional[datetime] = None
    distributedAt: Optional[datetime] = None
    # Convenience joined fields for the frontend
    foodTitle: Optional[str] = None
    ngoName: Optional[str] = None
    donorName: Optional[str] = None
