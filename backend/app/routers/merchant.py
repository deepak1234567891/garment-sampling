from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.merchant import MerchantCreate, MerchantUpdate, MerchantResponse
from app.repositories.merchant_repository import MerchantRepository
from app.auth.dependencies import require_manager
from app.models.user import User

router = APIRouter(prefix="/merchants", tags=["Merchants"])

@router.post("/", response_model=MerchantResponse, status_code=201)
def create_merchant(
    merchant: MerchantCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    repo = MerchantRepository(db)
    return repo.create(merchant)

@router.get("/", response_model=list[MerchantResponse])
def get_merchants(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db)
):
    repo = MerchantRepository(db)
    return repo.get_all(skip=skip, limit=limit)

@router.get("/{merchant_id}", response_model=MerchantResponse)
def get_merchant(
    merchant_id: int,
    db: Session = Depends(get_db)
):
    repo = MerchantRepository(db)
    merchant = repo.get_by_id(merchant_id)
    if not merchant:
        raise HTTPException(status_code=404, detail="Merchant not found")
    return merchant

@router.put("/{merchant_id}", response_model=MerchantResponse)
def update_merchant(
    merchant_id: int,
    merchant_update: MerchantUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    repo = MerchantRepository(db)
    merchant = repo.update(merchant_id, merchant_update)
    if not merchant:
        raise HTTPException(status_code=404, detail="Merchant not found")
    return merchant

@router.delete("/{merchant_id}")
def delete_merchant(
    merchant_id: int,
    db: Session = Depends(get_db)
):
    repo = MerchantRepository(db)
    success = repo.delete(merchant_id)
    if not success:
        raise HTTPException(status_code=404, detail="Merchant not found")
    return {"message": "Merchant deleted successfully"}
