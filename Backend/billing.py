from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime

class SaleItemCreate(BaseModel):
    product_id: UUID
    quantity: int
    unit_price: float
    discount: float = 0

class SaleCreate(BaseModel):
    store_id: UUID
    items: List[SaleItemCreate]
    payment_method: str = "cash"
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    discount: float = 0

class SaleItemResponse(BaseModel):
    product_id: UUID
    product_name: Optional[str]
    sku: Optional[str]
    quantity: int
    unit_price: float
    discount: float
    total: float
    class Config:
        from_attributes = True

class SaleResponse(BaseModel):
    id: UUID
    invoice_number: str
    store_id: UUID
    cashier_id: UUID
    items: List[SaleItemResponse]
    subtotal: float
    tax: float
    discount: float
    total: float
    payment_method: str
    customer_name: Optional[str]
    customer_phone: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True
