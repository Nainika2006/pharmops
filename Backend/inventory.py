from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime

class ProductCreate(BaseModel):
    sku: str
    name: str
    generic_name: Optional[str] = None
    category: str
    manufacturer: Optional[str] = None
    unit_price: float
    requires_prescription: bool = False
    description: Optional[str] = None

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    generic_name: Optional[str] = None
    category: Optional[str] = None
    manufacturer: Optional[str] = None
    unit_price: Optional[float] = None
    requires_prescription: Optional[bool] = None
    description: Optional[str] = None

class ProductResponse(BaseModel):
    id: UUID
    sku: str
    name: str
    generic_name: Optional[str]
    category: str
    manufacturer: Optional[str]
    unit_price: float
    requires_prescription: bool
    description: Optional[str]
    class Config:
        from_attributes = True

class InventoryItemCreate(BaseModel):
    product_id: UUID
    store_id: UUID
    batch_number: str
    quantity: int
    reorder_level: int = 10
    expiry_date: datetime
    manufactured_date: Optional[datetime] = None
    cost_price: float
    selling_price: float

class InventoryItemUpdate(BaseModel):
    quantity: Optional[int] = None
    reorder_level: Optional[int] = None
    cost_price: Optional[float] = None
    selling_price: Optional[float] = None

class InventoryItemResponse(BaseModel):
    id: UUID
    product_id: UUID
    store_id: UUID
    batch_number: str
    quantity: int
    reorder_level: int
    expiry_date: datetime
    manufactured_date: Optional[datetime]
    cost_price: float
    selling_price: float
    product: Optional[ProductResponse] = None
    class Config:
        from_attributes = True

class StockTransferCreate(BaseModel):
    from_store_id: UUID
    to_store_id: UUID
    product_id: UUID
    quantity: int

class StockTransferResponse(BaseModel):
    id: UUID
    from_store_id: UUID
    to_store_id: UUID
    product_id: UUID
    quantity: int
    status: str
    initiated_by: Optional[UUID]
    created_at: datetime
    completed_at: Optional[datetime]
    class Config:
        from_attributes = True
