from sqlalchemy.orm import Session
from typing import List, Optional, Tuple
from app.models.sampling_indent import SamplingIndent, SamplingIndentItem
from app.schemas.sampling_indent import SamplingIndentCreate, SamplingIndentUpdate, SamplingIndentItemCreate, SamplingIndentItemUpdate
from app.utils.serial_number import generate_serial_number
from datetime import datetime

class SamplingIndentRepository:
    def __init__(self, db: Session):
        self.db = db

    def generate_indent_number(self) -> str:
        # Generate unique indent number like IND-00001
        last_indent = self.db.query(SamplingIndent).order_by(SamplingIndent.id.desc()).first()
        last_id = last_indent.id if last_indent else 0
        new_id = last_id + 1
        return f"IND-{new_id:05d}"

    def create(self, indent_data: SamplingIndentCreate, created_by: int) -> SamplingIndent:
        indent_number = self.generate_indent_number()
        
        indent = SamplingIndent(
            indent_number=indent_number,
            indent_date=indent_data.indent_date,
            created_by=created_by,
            general_remarks=indent_data.general_remarks,
            status=indent_data.status
        )
        self.db.add(indent)
        self.db.flush()  # Get the ID before adding items

        # Add items
        for item_data in indent_data.items:
            item = SamplingIndentItem(
                indent_id=indent.id,
                **item_data.dict()
            )
            self.db.add(item)

        self.db.commit()
        self.db.refresh(indent)
        return indent

    def get_by_id(self, indent_id: int) -> Optional[SamplingIndent]:
        return self.db.query(SamplingIndent).filter(SamplingIndent.id == indent_id).first()

    def get_by_indent_number(self, indent_number: str) -> Optional[SamplingIndent]:
        return self.db.query(SamplingIndent).filter(SamplingIndent.indent_number == indent_number).first()

    def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        status: Optional[str] = None,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        search: Optional[str] = None
    ) -> Tuple[List[SamplingIndent], int]:
        query = self.db.query(SamplingIndent)
        
        if status:
            query = query.filter(SamplingIndent.status == status)
        
        if date_from:
            query = query.filter(SamplingIndent.indent_date >= date_from)
        
        if date_to:
            query = query.filter(SamplingIndent.indent_date <= date_to)
        
        if search:
            query = query.filter(
                SamplingIndent.indent_number.ilike(f"%{search}%")
            )

        total = query.count()
        records = query.offset(skip).limit(limit).all()
        return records, total

    def update(self, indent_id: int, indent_data: SamplingIndentUpdate, updated_by: int) -> Optional[SamplingIndent]:
        indent = self.get_by_id(indent_id)
        if not indent:
            return None

        update_data = indent_data.dict(exclude_unset=True)
        items_data = update_data.pop('items', None)

        for field, value in update_data.items():
            setattr(indent, field, value)

        indent.updated_by = updated_by

        # Update items if provided
        if items_data is not None:
            # Delete existing items
            self.db.query(SamplingIndentItem).filter(SamplingIndentItem.indent_id == indent_id).delete()
            
            # Add new items
            for item_data in items_data:
                item = SamplingIndentItem(
                    indent_id=indent.id,
                    **item_data.dict()
                )
                self.db.add(item)

        self.db.commit()
        self.db.refresh(indent)
        return indent

    def delete(self, indent_id: int) -> bool:
        indent = self.get_by_id(indent_id)
        if not indent:
            return False
        
        self.db.delete(indent)
        self.db.commit()
        return True

    def add_item(self, indent_id: int, item_data: SamplingIndentItemCreate) -> SamplingIndentItem:
        indent = self.get_by_id(indent_id)
        if not indent:
            raise ValueError("Indent not found")

        # Get next serial number for this indent
        last_item = self.db.query(SamplingIndentItem).filter(
            SamplingIndentItem.indent_id == indent_id
        ).order_by(SamplingIndentItem.serial_number.desc()).first()
        next_serial = (last_item.serial_number + 1) if last_item else 1

        item = SamplingIndentItem(
            indent_id=indent_id,
            serial_number=next_serial,
            **item_data.dict()
        )
        self.db.add(item)
        self.db.commit()
        self.db.refresh(item)
        return item

    def update_item(self, item_id: int, item_data: SamplingIndentItemUpdate) -> Optional[SamplingIndentItem]:
        item = self.db.query(SamplingIndentItem).filter(SamplingIndentItem.id == item_id).first()
        if not item:
            return None

        update_data = item_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(item, field, value)

        self.db.commit()
        self.db.refresh(item)
        return item

    def delete_item(self, item_id: int) -> bool:
        item = self.db.query(SamplingIndentItem).filter(SamplingIndentItem.id == item_id).first()
        if not item:
            return False

        self.db.delete(item)
        self.db.commit()
        return True
