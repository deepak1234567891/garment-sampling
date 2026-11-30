from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.buyer import BuyerCreate, BuyerUpdate, BuyerResponse
from app.repositories.buyer_repository import BuyerRepository
from app.auth.dependencies import require_manager
from app.models.user import User

router = APIRouter(prefix="/buyers", tags=["Buyers"])

@router.post("/", response_model=BuyerResponse, status_code=201)
def create_buyer(
    buyer: BuyerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    repo = BuyerRepository(db)
    return repo.create(buyer)

@router.get("/", response_model=list[BuyerResponse])
def get_buyers(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    merchant_id: int = None,
    db: Session = Depends(get_db)
):
    repo = BuyerRepository(db)
    if merchant_id:
        return repo.get_by_merchant(merchant_id)
    return repo.get_all(skip=skip, limit=limit)

@router.get("/{buyer_id}", response_model=BuyerResponse)
def get_buyer(
    buyer_id: int,
    db: Session = Depends(get_db)
):
    repo = BuyerRepository(db)
    buyer = repo.get_by_id(buyer_id)
    if not buyer:
        raise HTTPException(status_code=404, detail="Buyer not found")
    return buyer

@router.put("/{buyer_id}", response_model=BuyerResponse)
def update_buyer(
    buyer_id: int,
    buyer_update: BuyerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    repo = BuyerRepository(db)
    buyer = repo.update(buyer_id, buyer_update)
    if not buyer:
        raise HTTPException(status_code=404, detail="Buyer not found")
    return buyer

@router.delete("/{buyer_id}")
def delete_buyer(
    buyer_id: int,
    db: Session = Depends(get_db)
):
    repo = BuyerRepository(db)
    success = repo.delete(buyer_id)
    if not success:
        raise HTTPException(status_code=404, detail="Buyer not found")
    return {"message": "Buyer deleted successfully"}
