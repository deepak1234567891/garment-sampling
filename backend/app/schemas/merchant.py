from pydantic import BaseModel, Field
from datetime import datetime

class MerchantBase(BaseModel):
    merchant_name: str = Field(..., min_length=1, max_length=100)

class MerchantCreate(MerchantBase):
    pass

class MerchantUpdate(BaseModel):
    merchant_name: str = Field(None, min_length=1, max_length=100)
    is_active: bool = None

class MerchantResponse(BaseModel):
    id: int
    merchant_name: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
