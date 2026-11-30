from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.schemas.sampling_record_new import (
    SamplingRecordNewCreate, SamplingRecordNewUpdate, SamplingRecordNewResponse,
    SamplingRecordNewListResponse, SamplingRecordNewPaginatedResponse,
    SamplingRecordItemNewCreate, SamplingRecordItemNewUpdate, SamplingRecordItemNewResponse
)
from app.repositories.sampling_record_new_repository import SamplingRecordNewRepository
from app.auth.dependencies import get_current_active_user, require_manager
from app.models.user import User
from datetime import date

router = APIRouter(prefix="/sampling-records-new", tags=["Sampling Records"])

@router.post("/", response_model=SamplingRecordNewResponse, status_code=201)
def create_sampling_record(
    record: SamplingRecordNewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRecordNewRepository(db)
    return repo.create(record, created_by=current_user.id)

@router.get("/", response_model=SamplingRecordNewPaginatedResponse)
def get_sampling_records(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    status: Optional[str] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    indent_id: Optional[int] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRecordNewRepository(db)
    records, total = repo.get_all(
        skip=skip,
        limit=limit,
        status=status,
        date_from=date_from,
        date_to=date_to,
        indent_id=indent_id,
        search=search
    )
    
    # Format for list response
    result = []
    for record in records:
        result.append(SamplingRecordNewListResponse(
            id=record.id,
            record_number=record.record_number,
            indent_id=record.indent_id,
            indent_number=record.indent.indent_number if record.indent else None,
            record_date=record.record_date,
            merchant_id=record.merchant_id,
            merchant_name=record.merchant.merchant_name if record.merchant else None,
            buyer_id=record.buyer_id,
            buyer_name=record.buyer.buyer_name if record.buyer else None,
            general_remarks=record.general_remarks,
            status=record.status,
            item_count=len(record.items),
            created_at=record.created_at
        ))
    return SamplingRecordNewPaginatedResponse(data=result, total=total)

@router.get("/{record_id}", response_model=SamplingRecordNewResponse)
def get_sampling_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRecordNewRepository(db)
    record = repo.get_by_id(record_id)
    if not record:
        raise HTTPException(status_code=404, detail="Sampling record not found")
    
    # Format response with merchant and buyer names
    items_response = []
    for item in record.items:
        items_response.append(SamplingRecordItemNewResponse(
            id=item.id,
            record_id=item.record_id,
            indent_item_id=item.indent_item_id,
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
            tracking_notes=item.tracking_notes,
            merchant_name=item.merchant.merchant_name if item.merchant else None,
            buyer_name=item.buyer.buyer_name if item.buyer else None,
            created_at=item.created_at,
            updated_at=item.updated_at
        ))
    
    return SamplingRecordNewResponse(
        id=record.id,
        record_number=record.record_number,
        indent_id=record.indent_id,
        record_date=record.record_date,
        merchant_id=record.merchant_id,
        buyer_id=record.buyer_id,
        general_remarks=record.general_remarks,
        status=record.status,
        created_by=record.created_by,
        updated_by=record.updated_by,
        created_at=record.created_at,
        updated_at=record.updated_at,
        items=items_response,
        creator_name=record.creator.username if record.creator else None,
        indent_number=record.indent.indent_number if record.indent else None,
        item_count=len(record.items)
    )

@router.put("/{record_id}", response_model=SamplingRecordNewResponse)
def update_sampling_record(
    record_id: int,
    record_update: SamplingRecordNewUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRecordNewRepository(db)
    record = repo.update(record_id, record_update, updated_by=current_user.id)
    if not record:
        raise HTTPException(status_code=404, detail="Sampling record not found")
    return record

@router.delete("/{record_id}")
def delete_sampling_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    repo = SamplingRecordNewRepository(db)
    success = repo.delete(record_id)
    if not success:
        raise HTTPException(status_code=404, detail="Sampling record not found")
    return {"message": "Sampling record deleted successfully"}

@router.post("/{record_id}/load-items/{indent_id}", response_model=SamplingRecordNewResponse)
def load_items_from_indent(
    record_id: int,
    indent_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRecordNewRepository(db)
    try:
        return repo.load_items_from_indent(record_id, indent_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

# Item endpoints
@router.post("/{record_id}/items", response_model=SamplingRecordItemNewResponse, status_code=201)
def add_record_item(
    record_id: int,
    item: SamplingRecordItemNewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRecordNewRepository(db)
    try:
        return repo.add_item(record_id, item)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.put("/items/{item_id}", response_model=SamplingRecordItemNewResponse)
def update_record_item(
    item_id: int,
    item_update: SamplingRecordItemNewUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRecordNewRepository(db)
    item = repo.update_item(item_id, item_update)
    if not item:
        raise HTTPException(status_code=404, detail="Record item not found")
    return item

@router.delete("/items/{item_id}")
def delete_record_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    repo = SamplingRecordNewRepository(db)
    success = repo.delete_item(item_id)
    if not success:
        raise HTTPException(status_code=404, detail="Record item not found")
    return {"message": "Record item deleted successfully"}
