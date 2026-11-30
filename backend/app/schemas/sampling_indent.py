from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import Optional, List

class SamplingIndentItemBase(BaseModel):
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

class SamplingIndentItemCreate(SamplingIndentItemBase):
    pass

class SamplingIndentItemUpdate(BaseModel):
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

class SamplingIndentItemResponse(SamplingIndentItemBase):
    id: int
    indent_id: int
    merchant_name: Optional[str] = None
    buyer_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class SamplingIndentBase(BaseModel):
    indent_date: date
    general_remarks: Optional[str] = None
    status: str = Field(default="draft", pattern="^(draft|submitted|approved|rejected)$")

class SamplingIndentCreate(SamplingIndentBase):
    items: List[SamplingIndentItemCreate]

class SamplingIndentUpdate(BaseModel):
    indent_date: Optional[date] = None
    general_remarks: Optional[str] = None
    status: Optional[str] = Field(None, pattern="^(draft|submitted|approved|rejected)$")
    items: Optional[List[SamplingIndentItemUpdate]] = None

class SamplingIndentResponse(SamplingIndentBase):
    id: int
    indent_number: str
    created_by: int
    created_at: datetime
    updated_at: datetime
    items: List[SamplingIndentItemResponse] = []
    creator_name: Optional[str] = None
    item_count: int = 0

    class Config:
        from_attributes = True

class SamplingIndentListResponse(BaseModel):
    id: int
    indent_number: str
    indent_date: date
    created_by: int
    creator_name: Optional[str] = None
    general_remarks: Optional[str] = None
    status: str
    item_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True

class SamplingIndentPaginatedResponse(BaseModel):
    data: List[SamplingIndentListResponse]
    total: int
