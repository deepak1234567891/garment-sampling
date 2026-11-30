from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Text, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
import enum

class IndentStatus(enum.Enum):
    DRAFT = "draft"
    SUBMITTED = "submitted"
    APPROVED = "approved"
    REJECTED = "rejected"

class SamplingIndent(Base):
    __tablename__ = "sampling_indents"

    id = Column(Integer, primary_key=True, index=True)
    indent_number = Column(String(20), unique=True, index=True, nullable=False)
    indent_date = Column(Date, nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    general_remarks = Column(Text)
    status = Column(String(20), default="draft", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    creator = relationship("User", backref="created_indents")
    items = relationship("SamplingIndentItem", back_populates="indent", cascade="all, delete-orphan")

class SamplingIndentItem(Base):
    __tablename__ = "sampling_indent_items"

    id = Column(Integer, primary_key=True, index=True)
    indent_id = Column(Integer, ForeignKey("sampling_indents.id"), nullable=False)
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
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    indent = relationship("SamplingIndent", back_populates="items")
    merchant = relationship("Merchant")
    buyer = relationship("Buyer")
