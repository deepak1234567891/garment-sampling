from sqlalchemy.orm import Session
from app.models.merchant import Merchant
from app.schemas.merchant import MerchantCreate, MerchantUpdate

class MerchantRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, merchant_id: int) -> Merchant:
        return self.db.query(Merchant).filter(Merchant.id == merchant_id).first()

    def get_all(self, skip: int = 0, limit: int = 100) -> list[Merchant]:
        return self.db.query(Merchant).filter(Merchant.is_active == True).offset(skip).limit(limit).all()

    def create(self, merchant: MerchantCreate) -> Merchant:
        db_merchant = Merchant(**merchant.model_dump())
        self.db.add(db_merchant)
        self.db.commit()
        self.db.refresh(db_merchant)
        return db_merchant

    def update(self, merchant_id: int, merchant_update: MerchantUpdate) -> Merchant:
        db_merchant = self.get_by_id(merchant_id)
        if db_merchant:
            update_data = merchant_update.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(db_merchant, key, value)
            self.db.commit()
            self.db.refresh(db_merchant)
        return db_merchant

    def delete(self, merchant_id: int) -> bool:
        db_merchant = self.get_by_id(merchant_id)
        if db_merchant:
            db_merchant.is_active = False
            self.db.commit()
            self.db.refresh(db_merchant)
            return True
        return False
