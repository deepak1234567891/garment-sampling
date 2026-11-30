from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import Optional, List

class SamplingRecordItemNewBase(BaseModel):
    serial_number: int
    request_received: date
    merchant_id: int
    buyer_id: int
    sample_purpose: str = Field(..., pattern="^(P\\.P\\.|C\\.S\\.)$")
    style_number: str = Field(..., min_length=1, max_length=50)
    order_number: Optional[str] = Field(None, max_length=50)
    product_number: Optional[str] = Field(None, max_length=50)
    season: Optional[str] = Field(None, max_length=50)
    material_details: Optional[str] = None
    division_description: Optional[str] = None
    sample_size: Optional[str] = Field(None, max_length=50)
    sample_quantity: Optional[int] = Field(None, ge=0)
    sample_consumed: int = Field(default=0, ge=0)
    completion_date: Optional[date] = None
    remarks: Optional[str] = None
    status: str = Field(default="pending", pattern="^(pending|in_progress|completed|on_hold|overdue)$")
    tracking_notes: Optional[str] = None

class SamplingRecordItemNewCreate(SamplingRecordItemNewBase):
    indent_item_id: Optional[int] = None

class SamplingRecordItemNewUpdate(BaseModel):
    serial_number: Optional[int] = None
    request_received: Optional[date] = None
    merchant_id: Optional[int] = None
    buyer_id: Optional[int] = None
    sample_purpose: Optional[str] = Field(None, pattern="^(P\\.P\\.|C\\.S\\.)$")
    style_number: Optional[str] = Field(None, min_length=1, max_length=50)
    order_number: Optional[str] = Field(None, max_length=50)
    product_number: Optional[str] = Field(None, max_length=50)
    season: Optional[str] = Field(None, max_length=50)
    material_details: Optional[str] = None
    division_description: Optional[str] = None
    sample_size: Optional[str] = Field(None, max_length=50)
    sample_quantity: Optional[int] = Field(None, ge=0)
    sample_consumed: Optional[int] = Field(None, ge=0)
    completion_date: Optional[date] = None
    remarks: Optional[str] = None
    status: Optional[str] = Field(None, pattern="^(pending|in_progress|completed|on_hold|overdue)$")
    tracking_notes: Optional[str] = None

class SamplingRecordItemNewResponse(SamplingRecordItemNewBase):
    id: int
    record_id: int
    indent_item_id: Optional[int] = None
    merchant_name: Optional[str] = None
    buyer_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SamplingRecordNewBase(BaseModel):
    indent_id: int
    record_date: date
    merchant_id: int
    buyer_id: int
    general_remarks: Optional[str] = None
    status: str = Field(default="draft", pattern="^(draft|submitted|approved|rejected|completed)$")

class SamplingRecordNewCreate(SamplingRecordNewBase):
    items: Optional[List[SamplingRecordItemNewCreate]] = None

class SamplingRecordNewUpdate(BaseModel):
    indent_id: Optional[int] = None
    record_date: Optional[date] = None
    merchant_id: Optional[int] = None
    buyer_id: Optional[int] = None
    general_remarks: Optional[str] = None
    status: Optional[str] = Field(None, pattern="^(draft|submitted|approved|rejected|completed)$")
    items: Optional[List[SamplingRecordItemNewUpdate]] = None

class SamplingRecordNewResponse(SamplingRecordNewBase):
    id: int
    record_number: str
    created_by: int
    updated_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    items: List[SamplingRecordItemNewResponse] = []
    creator_name: Optional[str] = None
    indent_number: Optional[str] = None
    item_count: int = 0

    class Config:
        from_attributes = True

class SamplingRecordNewListResponse(BaseModel):
    id: int
    record_number: str
    indent_id: int
    indent_number: Optional[str] = None
    record_date: date
    merchant_id: int
    merchant_name: Optional[str] = None
    buyer_id: int
    buyer_name: Optional[str] = None
    general_remarks: Optional[str] = None
    status: str
    item_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True

class SamplingRecordNewPaginatedResponse(BaseModel):
    data: List[SamplingRecordNewListResponse]
    total: int
