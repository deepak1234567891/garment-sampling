from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from typing import Optional
from datetime import date, datetime, timedelta
from app.database import get_db
from app.models.sampling_record import SamplingRecord
from app.auth.dependencies import get_current_active_user
from app.models.user import User

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/daily")
def get_daily_report(
    report_date: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    target_date = report_date or date.today()
    
    records = db.query(SamplingRecord).filter(
        func.date(SamplingRecord.request_received) == target_date
    ).all()
    
    return {
        "date": target_date,
        "total_records": len(records),
        "records": records
    }

@router.get("/weekly")
def get_weekly_report(
    start_date: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if not start_date:
        start_date = date.today() - timedelta(days=date.today().weekday())
    end_date = start_date + timedelta(days=6)
    
    records = db.query(SamplingRecord).filter(
        SamplingRecord.request_received >= start_date,
        SamplingRecord.request_received <= end_date
    ).all()
    
    return {
        "start_date": start_date,
        "end_date": end_date,
        "total_records": len(records),
        "records": records
    }

@router.get("/monthly")
def get_monthly_report(
    year: Optional[int] = None,
    month: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if not year:
        year = date.today().year
    if not month:
        month = date.today().month
    
    records = db.query(SamplingRecord).filter(
        extract('year', SamplingRecord.request_received) == year,
        extract('month', SamplingRecord.request_received) == month
    ).all()
    
    return {
        "year": year,
        "month": month,
        "total_records": len(records),
        "records": records
    }

@router.get("/pending")
def get_pending_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    records = db.query(SamplingRecord).filter(
        SamplingRecord.status == "pending"
    ).all()
    
    return {
        "total_records": len(records),
        "records": records
    }

@router.get("/completed")
def get_completed_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    records = db.query(SamplingRecord).filter(
        SamplingRecord.status == "completed"
    ).all()
    
    return {
        "total_records": len(records),
        "records": records
    }

@router.get("/merchant-wise")
def get_merchant_report(
    merchant_id: int,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(SamplingRecord).filter(SamplingRecord.merchant_id == merchant_id)
    
    if start_date:
        query = query.filter(SamplingRecord.request_received >= start_date)
    if end_date:
        query = query.filter(SamplingRecord.request_received <= end_date)
    
    records = query.all()
    
    return {
        "merchant_id": merchant_id,
        "total_records": len(records),
        "records": records
    }

@router.get("/buyer-wise")
def get_buyer_report(
    buyer_id: int,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(SamplingRecord).filter(SamplingRecord.buyer_id == buyer_id)
    
    if start_date:
        query = query.filter(SamplingRecord.request_received >= start_date)
    if end_date:
        query = query.filter(SamplingRecord.request_received <= end_date)
    
    records = query.all()
    
    return {
        "buyer_id": buyer_id,
        "total_records": len(records),
        "records": records
    }

@router.get("/style-wise")
def get_style_report(
    style_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    records = db.query(SamplingRecord).filter(
        SamplingRecord.style_number.ilike(f"%{style_number}%")
    ).all()
    
    return {
        "style_number": style_number,
        "total_records": len(records),
        "records": records
    }
