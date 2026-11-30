from pydantic import BaseModel, Field
from datetime import datetime

class BuyerBase(BaseModel):
    buyer_name: str = Field(..., min_length=1, max_length=100)
    merchant_id: int

class BuyerCreate(BuyerBase):
    pass

class BuyerUpdate(BaseModel):
    buyer_name: str = Field(None, min_length=1, max_length=100)
    merchant_id: int = None
    is_active: bool = None

class BuyerResponse(BaseModel):
    id: int
    buyer_name: str
    merchant_id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
