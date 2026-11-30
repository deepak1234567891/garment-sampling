from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.schemas.sampling_indent import (
    SamplingIndentCreate, SamplingIndentUpdate, SamplingIndentResponse,
    SamplingIndentListResponse, SamplingIndentPaginatedResponse,
    SamplingIndentItemCreate, SamplingIndentItemUpdate, SamplingIndentItemResponse
)
from app.repositories.sampling_indent_repository import SamplingIndentRepository
from app.auth.dependencies import get_current_active_user, require_manager
from app.models.user import User
from datetime import date

router = APIRouter(prefix="/sampling-indents", tags=["Sampling Indents"])

@router.post("/", response_model=SamplingIndentResponse, status_code=201)
def create_sampling_indent(
    indent: SamplingIndentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingIndentRepository(db)
    return repo.create(indent, created_by=current_user.id)

@router.get("/", response_model=SamplingIndentPaginatedResponse)
def get_sampling_indents(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    status: Optional[str] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingIndentRepository(db)
    records, total = repo.get_all(
        skip=skip,
        limit=limit,
        status=status,
        date_from=date_from,
        date_to=date_to,
        search=search
    )
    
    # Format for list response
    result = []
    for record in records:
        result.append(SamplingIndentListResponse(
            id=record.id,
            indent_number=record.indent_number,
            indent_date=record.indent_date,
            created_by=record.created_by,
            creator_name=record.creator.username if record.creator else None,
            general_remarks=record.general_remarks,
            status=record.status,
            item_count=len(record.items),
            created_at=record.created_at
        ))
    return SamplingIndentPaginatedResponse(data=result, total=total)

@router.get("/{indent_id}", response_model=SamplingIndentResponse)
def get_sampling_indent(
    indent_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingIndentRepository(db)
    record = repo.get_by_id(indent_id)
    if not record:
        raise HTTPException(status_code=404, detail="Sampling indent not found")
    
    # Format response with merchant and buyer names
    items_response = []
    for item in record.items:
        items_response.append(SamplingIndentItemResponse(
            id=item.id,
            indent_id=item.indent_id,
            serial_number=item.serial_number,
            request_received=item.request_received,
            merchant_id=item.merchant_id,
            buyer_id=item.buyer_id,
            sample_purpose=item.sample_purpose,
            style_number=item.style_number,
            order_number=item.order_number,
            product_number=item.product_number,
            season=item.season,
            material_details=item.material_details,
            division_description=item.division_description,
            sample_size=item.sample_size,
            sample_quantity=item.sample_quantity,
            sample_consumed=item.sample_consumed,
            completion_date=item.completion_date,
            remarks=item.remarks,
            status=item.status,
            merchant_name=item.merchant.merchant_name if item.merchant else None,
            buyer_name=item.buyer.buyer_name if item.buyer else None,
            created_at=item.created_at,
            updated_at=item.updated_at
        ))
    
    return SamplingIndentResponse(
        id=record.id,
        indent_number=record.indent_number,
        indent_date=record.indent_date,
        created_by=record.created_by,
        general_remarks=record.general_remarks,
        status=record.status,
        created_at=record.created_at,
        updated_at=record.updated_at,
        items=items_response,
        creator_name=record.creator.username if record.creator else None,
        item_count=len(record.items)
    )

@router.put("/{indent_id}", response_model=SamplingIndentResponse)
def update_sampling_indent(
    indent_id: int,
    indent_update: SamplingIndentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingIndentRepository(db)
    record = repo.update(indent_id, indent_update, updated_by=current_user.id)
    if not record:
        raise HTTPException(status_code=404, detail="Sampling indent not found")
    return record

@router.delete("/{indent_id}")
def delete_sampling_indent(
    indent_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    repo = SamplingIndentRepository(db)
    success = repo.delete(indent_id)
    if not success:
        raise HTTPException(status_code=404, detail="Sampling indent not found")
    return {"message": "Sampling indent deleted successfully"}

# Item endpoints
@router.post("/{indent_id}/items", response_model=SamplingIndentItemResponse, status_code=201)
def add_indent_item(
    indent_id: int,
    item: SamplingIndentItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingIndentRepository(db)
    try:
        return repo.add_item(indent_id, item)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.put("/items/{item_id}", response_model=SamplingIndentItemResponse)
def update_indent_item(
    item_id: int,
    item_update: SamplingIndentItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingIndentRepository(db)
    item = repo.update_item(item_id, item_update)
    if not item:
        raise HTTPException(status_code=404, detail="Indent item not found")
    return item

@router.delete("/items/{item_id}")
def delete_indent_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    repo = SamplingIndentRepository(db)
    success = repo.delete_item(item_id)
    if not success:
        raise HTTPException(status_code=404, detail="Indent item not found")
    return {"message": "Indent item deleted successfully"}
