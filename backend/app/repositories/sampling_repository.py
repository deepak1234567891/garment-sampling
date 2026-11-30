from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from app.models.sampling_record import SamplingRecord
from app.schemas.sampling import SamplingRecordCreate, SamplingRecordUpdate
from app.utils.serial_number import generate_serial_number
from datetime import date

class SamplingRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, record_id: int) -> SamplingRecord:
        return self.db.query(SamplingRecord).filter(SamplingRecord.id == record_id).first()

    def get_by_serial_number(self, serial_number: int) -> SamplingRecord:
        return self.db.query(SamplingRecord).filter(SamplingRecord.serial_number == serial_number).first()

    def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        style_number: str = None,
        merchant_id: int = None,
        buyer_id: int = None,
        order_number: str = None,
        product_number: str = None,
        season: str = None,
        status: str = None,
        date_from: date = None,
        date_to: date = None
    ) -> tuple[list[SamplingRecord], int]:
        query = self.db.query(SamplingRecord)
        
        if style_number:
            query = query.filter(SamplingRecord.style_number.ilike(f"%{style_number}%"))
        if merchant_id:
            query = query.filter(SamplingRecord.merchant_id == merchant_id)
        if buyer_id:
            query = query.filter(SamplingRecord.buyer_id == buyer_id)
        if order_number:
            query = query.filter(SamplingRecord.order_number.ilike(f"%{order_number}%"))
        if product_number:
            query = query.filter(SamplingRecord.product_number.ilike(f"%{product_number}%"))
        if season:
            query = query.filter(SamplingRecord.season.ilike(f"%{season}%"))
        if status:
            query = query.filter(SamplingRecord.status == status)
        if date_from:
            query = query.filter(SamplingRecord.request_received >= date_from)
        if date_to:
            query = query.filter(SamplingRecord.request_received <= date_to)
        
        total = query.count()
        records = query.order_by(SamplingRecord.created_at.desc()).offset(skip).limit(limit).all()
        return records, total

    def create(self, record: SamplingRecordCreate, created_by: int) -> SamplingRecord:
        serial_number = generate_serial_number(self.db)
        record_dict = record.model_dump()
        
        db_record = SamplingRecord(
            serial_number=serial_number,
            created_by=created_by,
            **record_dict
        )
        self.db.add(db_record)
        self.db.commit()
        self.db.refresh(db_record)
        return db_record

    def update(self, record_id: int, record_update: SamplingRecordUpdate, updated_by: int) -> SamplingRecord:
        db_record = self.get_by_id(record_id)
        if db_record:
            update_data = record_update.model_dump(exclude_unset=True)
            for key, value in update_data.items():
                setattr(db_record, key, value)
            db_record.updated_by = updated_by
            self.db.commit()
            self.db.refresh(db_record)
        return db_record

    def delete(self, record_id: int) -> bool:
        db_record = self.get_by_id(record_id)
        if db_record:
            self.db.delete(db_record)
            self.db.commit()
            return True
        return False
