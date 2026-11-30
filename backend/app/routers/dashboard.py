from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from app.database import get_db
from app.schemas.dashboard import DashboardSummary, MonthlyData, MerchantWiseData, BuyerWiseData, StatusWiseData
from app.models.sampling_record import SamplingRecord
from app.models.merchant import Merchant
from app.models.buyer import Buyer
from app.auth.dependencies import get_current_active_user
from app.models.user import User
from datetime import date, datetime

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    today = date.today()
    
    total_requests = db.query(func.count(SamplingRecord.id)).scalar()
    today_requests = db.query(func.count(SamplingRecord.id)).filter(
        func.date(SamplingRecord.request_received) == today
    ).scalar()
    pending_samples = db.query(func.count(SamplingRecord.id)).filter(
        SamplingRecord.status == "pending"
    ).scalar()
    in_progress_samples = db.query(func.count(SamplingRecord.id)).filter(
        SamplingRecord.status == "in_progress"
    ).scalar()
    completed_samples = db.query(func.count(SamplingRecord.id)).filter(
        SamplingRecord.status == "completed"
    ).scalar()
    overdue_samples = db.query(func.count(SamplingRecord.id)).filter(
        SamplingRecord.status == "overdue"
    ).scalar()
    
    return DashboardSummary(
        total_requests=total_requests or 0,
        today_requests=today_requests or 0,
        pending_samples=pending_samples or 0,
        in_progress_samples=in_progress_samples or 0,
        completed_samples=completed_samples or 0,
        overdue_samples=overdue_samples or 0
    )

@router.get("/monthly", response_model=list[MonthlyData])
def get_monthly_data(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    results = db.query(
        extract('year', SamplingRecord.request_received).label('year'),
        extract('month', SamplingRecord.request_received).label('month'),
        func.count(SamplingRecord.id).label('count')
    ).group_by(
        extract('year', SamplingRecord.request_received),
        extract('month', SamplingRecord.request_received)
    ).order_by(
        extract('year', SamplingRecord.request_received),
        extract('month', SamplingRecord.request_received)
    ).all()
    
    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    data = []
    for r in results:
        month_label = f"{month_names[int(r.month)-1]} {int(r.year)}"
        data.append(MonthlyData(month=month_label, count=r.count))
    return data

@router.get("/merchant-wise", response_model=list[MerchantWiseData])
def get_merchant_wise_data(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    results = db.query(
        SamplingRecord.merchant_id,
        func.count(SamplingRecord.id).label('count')
    ).group_by(SamplingRecord.merchant_id).all()
    
    data = []
    for r in results:
        merchant = db.query(Merchant).filter(
            Merchant.id == r.merchant_id
        ).first()
        if merchant:
            data.append(MerchantWiseData(merchant_name=merchant.merchant_name, count=r.count))
    return data

@router.get("/buyer-wise", response_model=list[BuyerWiseData])
def get_buyer_wise_data(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    results = db.query(
        SamplingRecord.buyer_id,
        func.count(SamplingRecord.id).label('count')
    ).group_by(SamplingRecord.buyer_id).all()
    
    data = []
    for r in results:
        buyer = db.query(Buyer).filter(
            Buyer.id == r.buyer_id
        ).first()
        if buyer:
            data.append(BuyerWiseData(buyer_name=buyer.buyer_name, count=r.count))
    return data

@router.get("/status-wise", response_model=list[StatusWiseData])
def get_status_wise_data(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    results = db.query(
        SamplingRecord.status,
        func.count(SamplingRecord.id).label('count')
    ).group_by(SamplingRecord.status).all()
    
    data = []
    for r in results:
        data.append(StatusWiseData(status=r.status, count=r.count))
    return data
