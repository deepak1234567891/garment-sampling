from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.schemas.sampling import SamplingRecordCreate, SamplingRecordUpdate, SamplingRecordResponse, SamplingRecordListResponse, SamplingRecordPaginatedResponse
from app.repositories.sampling_repository import SamplingRepository
from app.auth.dependencies import get_current_active_user, require_manager
from app.models.user import User
from datetime import date

router = APIRouter(prefix="/sampling", tags=["Sampling Records"])

@router.post("/", response_model=SamplingRecordResponse, status_code=201)
def create_sampling_record(
    record: SamplingRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRepository(db)
    return repo.create(record, created_by=current_user.id)

@router.get("/", response_model=SamplingRecordPaginatedResponse)
def get_sampling_records(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    style_number: Optional[str] = None,
    merchant_id: Optional[int] = None,
    buyer_id: Optional[int] = None,
    order_number: Optional[str] = None,
    product_number: Optional[str] = None,
    season: Optional[str] = None,
    status: Optional[str] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRepository(db)
    records, total = repo.get_all(
        skip=skip,
        limit=limit,
        style_number=style_number,
        merchant_id=merchant_id,
        buyer_id=buyer_id,
        order_number=order_number,
        product_number=product_number,
        season=season,
        status=status,
        date_from=date_from,
        date_to=date_to
    )
    
    # Format for list response
    result = []
    for record in records:
        result.append(SamplingRecordListResponse(
            id=record.id,
            serial_number=record.serial_number,
            request_received=record.request_received,
            merchant_name=record.merchant.merchant_name,
            buyer_name=record.buyer.buyer_name,
            sample_purpose=record.sample_purpose,
            style_number=record.style_number,
            order_number=record.order_number,
            product_number=record.product_number,
            season=record.season,
            material_details=record.material_details,
            division_description=record.division_description,
            sample_size=record.sample_size,
            sample_quantity=record.sample_quantity,
            sample_consumed=record.sample_consumed,
            completion_date=record.completion_date,
            remarks=record.remarks,
            status=record.status
        ))
    return SamplingRecordPaginatedResponse(data=result, total=total)

@router.get("/{record_id}", response_model=SamplingRecordResponse)
def get_sampling_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRepository(db)
    record = repo.get_by_id(record_id)
    if not record:
        raise HTTPException(status_code=404, detail="Sampling record not found")
    return record

@router.put("/{record_id}", response_model=SamplingRecordResponse)
def update_sampling_record(
    record_id: int,
    record_update: SamplingRecordUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    repo = SamplingRepository(db)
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
    repo = SamplingRepository(db)
    success = repo.delete(record_id)
    if not success:
        raise HTTPException(status_code=404, detail="Sampling record not found")
    return {"message": "Sampling record deleted successfully"}
