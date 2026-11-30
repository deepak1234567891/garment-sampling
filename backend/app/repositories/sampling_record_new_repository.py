from sqlalchemy.orm import Session
from typing import List, Optional, Tuple
from app.models.sampling_record_new import SamplingRecordNew, SamplingRecordItemNew
from app.models.sampling_indent import SamplingIndent, SamplingIndentItem
from app.schemas.sampling_record_new import SamplingRecordNewCreate, SamplingRecordNewUpdate, SamplingRecordItemNewCreate, SamplingRecordItemNewUpdate
from datetime import datetime

class SamplingRecordNewRepository:
    def __init__(self, db: Session):
        self.db = db

    def generate_record_number(self) -> str:
        # Generate unique record number like REC-00001
        last_record = self.db.query(SamplingRecordNew).order_by(SamplingRecordNew.id.desc()).first()
        last_id = last_record.id if last_record else 0
        new_id = last_id + 1
        return f"REC-{new_id:05d}"

    def create(self, record_data: SamplingRecordNewCreate, created_by: int) -> SamplingRecordNew:
        # Verify indent exists
        indent = self.db.query(SamplingIndent).filter(SamplingIndent.id == record_data.indent_id).first()
        if not indent:
            raise ValueError("Sampling Indent not found")

        record_number = self.generate_record_number()
        
        record = SamplingRecordNew(
            record_number=record_number,
            indent_id=record_data.indent_id,
            record_date=record_data.record_date,
            merchant_id=record_data.merchant_id,
            buyer_id=record_data.buyer_id,
            general_remarks=record_data.general_remarks,
            status=record_data.status,
            created_by=created_by
        )
        self.db.add(record)
        self.db.flush()  # Get the ID before adding items

        # Add items if provided
        if record_data.items:
            for item_data in record_data.items:
                item = SamplingRecordItemNew(
                    record_id=record.id,
                    **item_data.dict()
                )
                self.db.add(item)

        self.db.commit()
        self.db.refresh(record)
        return record

    def get_by_id(self, record_id: int) -> Optional[SamplingRecordNew]:
        return self.db.query(SamplingRecordNew).filter(SamplingRecordNew.id == record_id).first()

    def get_by_record_number(self, record_number: str) -> Optional[SamplingRecordNew]:
        return self.db.query(SamplingRecordNew).filter(SamplingRecordNew.record_number == record_number).first()

    def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        status: Optional[str] = None,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        indent_id: Optional[int] = None,
        search: Optional[str] = None
    ) -> Tuple[List[SamplingRecordNew], int]:
        query = self.db.query(SamplingRecordNew)
        
        if status:
            query = query.filter(SamplingRecordNew.status == status)
        
        if date_from:
            query = query.filter(SamplingRecordNew.record_date >= date_from)
        
        if date_to:
            query = query.filter(SamplingRecordNew.record_date <= date_to)
        
        if indent_id:
            query = query.filter(SamplingRecordNew.indent_id == indent_id)
        
        if search:
            query = query.filter(
                SamplingRecordNew.record_number.ilike(f"%{search}%")
            )

        total = query.count()
        records = query.offset(skip).limit(limit).all()
        return records, total

    def load_items_from_indent(self, record_id: int, indent_id: int) -> SamplingRecordNew:
        record = self.get_by_id(record_id)
        if not record:
            raise ValueError("Sampling Record not found")

        indent = self.db.query(SamplingIndent).filter(SamplingIndent.id == indent_id).first()
        if not indent:
            raise ValueError("Sampling Indent not found")

        # Get all items from the indent
        indent_items = self.db.query(SamplingIndentItem).filter(SamplingIndentItem.indent_id == indent_id).all()

        # Check for duplicates
        existing_indent_item_ids = [
            item.indent_item_id for item in record.items if item.indent_item_id
        ]

        # Create record items from indent items
        for indent_item in indent_items:
            if indent_item.id not in existing_indent_item_ids:
                record_item = SamplingRecordItemNew(
                    record_id=record.id,
                    indent_item_id=indent_item.id,
                    serial_number=indent_item.serial_number,
                    request_received=indent_item.request_received,
                    merchant_id=indent_item.merchant_id,
                    buyer_id=indent_item.buyer_id,
                    sample_purpose=indent_item.sample_purpose,
                    style_number=indent_item.style_number,
                    order_number=indent_item.order_number,
                    product_number=indent_item.product_number,
                    season=indent_item.season,
                    material_details=indent_item.material_details,
                    division_description=indent_item.division_description,
                    sample_size=indent_item.sample_size,
                    sample_quantity=indent_item.sample_quantity,
                    sample_consumed=indent_item.sample_consumed,
                    completion_date=indent_item.completion_date,
                    remarks=indent_item.remarks,
                    status=indent_item.status
                )
                self.db.add(record_item)

        self.db.commit()
        self.db.refresh(record)
        return record

    def update(self, record_id: int, record_data: SamplingRecordNewUpdate, updated_by: int) -> Optional[SamplingRecordNew]:
        record = self.get_by_id(record_id)
        if not record:
            return None

        update_data = record_data.dict(exclude_unset=True)
        items_data = update_data.pop('items', None)

        for field, value in update_data.items():
            setattr(record, field, value)

        record.updated_by = updated_by

        # Update items if provided
        if items_data is not None:
            # Delete existing items
            self.db.query(SamplingRecordItemNew).filter(SamplingRecordItemNew.record_id == record_id).delete()
            
            # Add new items
            for item_data in items_data:
                item = SamplingRecordItemNew(
                    record_id=record.id,
                    **item_data.dict()
                )
                self.db.add(item)

        self.db.commit()
        self.db.refresh(record)
        return record

    def delete(self, record_id: int) -> bool:
        record = self.get_by_id(record_id)
        if not record:
            return False
        
        self.db.delete(record)
        self.db.commit()
        return True

    def add_item(self, record_id: int, item_data: SamplingRecordItemNewCreate) -> SamplingRecordItemNew:
        record = self.get_by_id(record_id)
        if not record:
            raise ValueError("Record not found")

        # Get next serial number for this record
        last_item = self.db.query(SamplingRecordItemNew).filter(
            SamplingRecordItemNew.record_id == record_id
        ).order_by(SamplingRecordItemNew.serial_number.desc()).first()
        next_serial = (last_item.serial_number + 1) if last_item else 1

        item = SamplingRecordItemNew(
            record_id=record_id,
            serial_number=next_serial,
            **item_data.dict()
        )
        self.db.add(item)
        self.db.commit()
        self.db.refresh(item)
        return item

    def update_item(self, item_id: int, item_data: SamplingRecordItemNewUpdate) -> Optional[SamplingRecordItemNew]:
        item = self.db.query(SamplingRecordItemNew).filter(SamplingRecordItemNew.id == item_id).first()
        if not item:
            return None

        update_data = item_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(item, field, value)

        self.db.commit()
        self.db.refresh(item)
        return item

    def delete_item(self, item_id: int) -> bool:
        item = self.db.query(SamplingRecordItemNew).filter(SamplingRecordItemNew.id == item_id).first()
        if not item:
            return False

        self.db.delete(item)
        self.db.commit()
        return True
