from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Text, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
import enum

class RecordStatus(enum.Enum):
    DRAFT = "draft"
    SUBMITTED = "submitted"
    APPROVED = "approved"
    REJECTED = "rejected"
    COMPLETED = "completed"

class SamplingRecordNew(Base):
    __tablename__ = "sampling_records_new"

    id = Column(Integer, primary_key=True, index=True)
    record_number = Column(String(20), unique=True, index=True, nullable=False)
    indent_id = Column(Integer, ForeignKey("sampling_indents.id"), nullable=False)
    record_date = Column(Date, nullable=False)
    merchant_id = Column(Integer, ForeignKey("merchants.id"), nullable=False)
    buyer_id = Column(Integer, ForeignKey("buyers.id"), nullable=False)
    general_remarks = Column(Text)
    status = Column(String(20), default="draft", nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    updated_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    indent = relationship("SamplingIndent", backref="sampling_records")
    merchant = relationship("Merchant")
    buyer = relationship("Buyer")
    creator = relationship("User", foreign_keys=[created_by], backref="created_records_new")
    updater = relationship("User", foreign_keys=[updated_by], backref="updated_records_new")
    items = relationship("SamplingRecordItemNew", back_populates="record", cascade="all, delete-orphan")

class SamplingRecordItemNew(Base):
    __tablename__ = "sampling_record_items_new"

    id = Column(Integer, primary_key=True, index=True)
    record_id = Column(Integer, ForeignKey("sampling_records_new.id"), nullable=False)
    indent_item_id = Column(Integer, ForeignKey("sampling_indent_items.id"), nullable=True)
    serial_number = Column(Integer, nullable=False)
    request_received = Column(Date, nullable=False)
    merchant_id = Column(Integer, ForeignKey("merchants.id"), nullable=False)
    buyer_id = Column(Integer, ForeignKey("buyers.id"), nullable=False)
    sample_purpose = Column(String(10), nullable=False)
    style_number = Column(String(50), nullable=False)
    order_number = Column(String(50))
    product_number = Column(String(50))
    season = Column(String(50))
    material_details = Column(Text)
    division_description = Column(Text)
    sample_size = Column(String(50))
    sample_quantity = Column(Integer)
    sample_consumed = Column(Integer, default=0)
    completion_date = Column(Date)
    remarks = Column(Text)
    status = Column(String(20), default="pending", nullable=False)
    tracking_notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    record = relationship("SamplingRecordNew", back_populates="items")
    indent_item = relationship("SamplingIndentItem")
    merchant = relationship("Merchant")
    buyer = relationship("Buyer")
