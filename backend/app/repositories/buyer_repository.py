from sqlalchemy.orm import Session
from app.models.buyer import Buyer
from app.schemas.buyer import BuyerCreate, BuyerUpdate

class BuyerRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, buyer_id: int) -> Buyer:
        return self.db.query(Buyer).filter(Buyer.id == buyer_id).first()

    def get_all(self, skip: int = 0, limit: int = 100) -> list[Buyer]:
        return self.db.query(Buyer).filter(Buyer.is_active == True).offset(skip).limit(limit).all()

    def get_by_merchant(self, merchant_id: int) -> list[Buyer]:
        return self.db.query(Buyer).filter(Buyer.merchant_id == merchant_id, Buyer.is_active == True).all()

    def create(self, buyer: BuyerCreate) -> Buyer:
        db_buyer = Buyer(**buyer.model_dump())
        self.db.add(db_buyer)
        self.db.commit()
        self.db.refresh(db_buyer)
        return db_buyer

    def update(self, buyer_id: int, buyer_update: BuyerUpdate) -> Buyer:
        db_buyer = self.get_by_id(buyer_id)
        if db_buyer:
            update_data = buyer_update.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(db_buyer, key, value)
            self.db.commit()
            self.db.refresh(db_buyer)
        return db_buyer

    def delete(self, buyer_id: int) -> bool:
        db_buyer = self.get_by_id(buyer_id)
        if db_buyer:
            db_buyer.is_active = False
            self.db.commit()
            self.db.refresh(db_buyer)
            return True
        return False
