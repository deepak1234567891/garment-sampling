from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Text, Enum, Numeric
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
import enum

class SampleStatus(enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    ON_HOLD = "on_hold"
    OVERDUE = "overdue"

class SamplePurpose(enum.Enum):
    PP = "P.P."
    CS = "C.S."

class SamplingRecord(Base):
    __tablename__ = "sampling_records"

    id = Column(Integer, primary_key=True, index=True)
    serial_number = Column(Integer, unique=True, index=True, nullable=False)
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
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    updated_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    merchant = relationship("Merchant", backref="sampling_records")
    buyer = relationship("Buyer", backref="sampling_records")
    creator = relationship("User", foreign_keys=[created_by], backref="created_records")
    updater = relationship("User", foreign_keys=[updated_by], backref="updated_records")
