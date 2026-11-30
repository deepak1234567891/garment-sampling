from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import Optional

class SamplingRecordBase(BaseModel):
    request_received: date
    merchant_id: int
    buyer_id: int
    sample_purpose: str = Field(..., pattern="^(P\\.P\\.|C\\.S\\.)$")
    style_number: str = Field(..., min_length=1, max_length=50)
    order_number: str = Field(None, max_length=50)
    product_number: str = Field(None, max_length=50)
    season: str = Field(None, max_length=50)
    material_details: str = None
    division_description: str = None
    sample_size: str = Field(None, max_length=50)
    sample_quantity: int = Field(None, ge=0)
    sample_consumed: int = Field(default=0, ge=0)
    completion_date: date = None
    remarks: str = None
    status: str = Field(default="pending", pattern="^(pending|in_progress|completed|on_hold|overdue)$")

class SamplingRecordCreate(SamplingRecordBase):
    pass

class SamplingRecordUpdate(BaseModel):
    request_received: date = None
    merchant_id: int = None
    buyer_id: int = None
    sample_purpose: str = Field(None, pattern="^(P\\.P\\.|C\\.S\\.)$")
    style_number: str = Field(None, min_length=1, max_length=50)
    order_number: str = Field(None, max_length=50)
    product_number: str = Field(None, max_length=50)
    season: str = Field(None, max_length=50)
    material_details: str = None
    division_description: str = None
    sample_size: str = Field(None, max_length=50)
    sample_quantity: int = Field(None, ge=0)
    sample_consumed: int = Field(None, ge=0)
    completion_date: date = None
    remarks: str = None
    status: str = Field(None, pattern="^(pending|in_progress|completed|on_hold|overdue)$")

class SamplingRecordResponse(BaseModel):
    id: int
    serial_number: int
    request_received: date
    merchant_id: int
    buyer_id: int
    sample_purpose: str
    style_number: str
    order_number: Optional[str] = None
    product_number: Optional[str] = None
    season: Optional[str] = None
    material_details: Optional[str] = None
    division_description: Optional[str] = None
    sample_size: Optional[str] = None
    sample_quantity: Optional[int] = None
    sample_consumed: int
    completion_date: Optional[date] = None
    remarks: Optional[str] = None
    status: str
    created_by: int
    updated_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SamplingRecordListResponse(BaseModel):
    id: int
    serial_number: int
    request_received: date
    merchant_name: str
    buyer_name: str
    sample_purpose: str
    style_number: str
    order_number: Optional[str] = None
    product_number: Optional[str] = None
    season: Optional[str] = None
    material_details: Optional[str] = None
    division_description: Optional[str] = None
    sample_size: Optional[str] = None
    sample_quantity: Optional[int] = None
    sample_consumed: int
    completion_date: Optional[date] = None
    remarks: Optional[str] = None
    status: str

    class Config:
        from_attributes = True

class SamplingRecordPaginatedResponse(BaseModel):
    data: list[SamplingRecordListResponse]
    total: int
