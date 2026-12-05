from datetime import datetime
from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field, ConfigDict
from sqlalchemy.orm import Session, joinedload
from app.db.session import get_db
from app.db import models
from app.core.security import get_current_user, require_roles

router = APIRouter()

class ProductCreate(BaseModel):
    sku: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=1, max_length=255)
    generic_name: Optional[str] = None
    category: Optional[str] = None
    manufacturer: Optional[str] = None
    unit_price: float = Field(ge=0)
    requires_prescription: bool = False
    description: Optional[str] = None

class InventoryCreate(BaseModel):
    product_id: UUID
    store_id: UUID
    batch_number: str = Field(min_length=1, max_length=50)
    quantity: int = Field(ge=0)
    reorder_level: int = Field(default=10, ge=0)
    expiry_date: datetime
    manufactured_date: Optional[datetime] = None
    cost_price: float = Field(ge=0)
    selling_price: float = Field(ge=0)

class InventoryUpdate(BaseModel):
    quantity: Optional[int] = Field(default=None, ge=0)
    reorder_level: Optional[int] = Field(default=None, ge=0)
    cost_price: Optional[float] = Field(default=None, ge=0)
    selling_price: Optional[float] = Field(default=None, ge=0)

class InventoryOut(BaseModel):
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
    product: Optional[dict] = None
    model_config = ConfigDict(from_attributes=True)

def _serialize(item):
    return {
        "id": item.id, "product_id": item.product_id, "store_id": item.store_id,
        "batch_number": item.batch_number, "quantity": item.quantity,
        "reorder_level": item.reorder_level, "expiry_date": item.expiry_date,
        "manufactured_date": item.manufactured_date, "cost_price": float(item.cost_price or 0),
        "selling_price": float(item.selling_price or 0),
        "product": ({
            "id": item.product.id, "sku": item.product.sku, "name": item.product.name,
            "generic_name": item.product.generic_name, "category": item.product.category,
            "manufacturer": item.product.manufacturer, "unit_price": float(item.product.unit_price),
            "requires_prescription": item.product.requires_prescription,
            "description": item.product.description,
        } if item.product else None),
    }

@router.get("/")
def list_inventory(store_id: Optional[UUID] = None, search: Optional[str] = None,
                   low_stock: bool = False, db: Session = Depends(get_db),
                   current_user: models.User = Depends(get_current_user)):
    query = db.query(models.InventoryItem).join(models.Product).options(joinedload(models.InventoryItem.product))
    # Store-scoped users must never be able to query another store by changing the URL.
    if current_user.store_id:
        query = query.filter(models.InventoryItem.store_id == current_user.store_id)
    elif store_id:
        query = query.filter(models.InventoryItem.store_id == store_id)
    if search:
        term = f"%{search.strip()}%"
        query = query.join(models.Product).filter(
            (models.Product.name.ilike(term)) | (models.Product.sku.ilike(term)) |
            (models.InventoryItem.batch_number.ilike(term))
        )
    if low_stock:
        query = query.filter(models.InventoryItem.quantity <= models.InventoryItem.reorder_level)
    return [_serialize(item) for item in query.order_by(models.Product.name if not search else models.InventoryItem.created_at.desc()).all()]

@router.post("/products", status_code=201)
def create_product(payload: ProductCreate, db: Session = Depends(get_db),
                   _: models.User = Depends(require_roles("admin", "supervisor", "pharmacist"))):
    if db.query(models.Product).filter(models.Product.sku == payload.sku).first():
        raise HTTPException(status_code=409, detail="SKU already exists")
    product = models.Product(**payload.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product

@router.post("/", status_code=201)
def add_inventory(payload: InventoryCreate, db: Session = Depends(get_db),
                  _: models.User = Depends(require_roles("admin", "supervisor", "pharmacist"))):
    if not db.query(models.Product).filter(models.Product.id == payload.product_id).first():
        raise HTTPException(status_code=404, detail="Product not found")
    if not db.query(models.Store).filter(models.Store.id == payload.store_id).first():
        raise HTTPException(status_code=404, detail="Store not found")
    item = models.InventoryItem(**payload.model_dump())
    db.add(item)
    db.flush()
    if item.quantity <= item.reorder_level:
        db.add(models.Alert(type=models.AlertType.low_stock, severity=models.AlertSeverity.high,
            title=f"Low stock: {item.product.name if item.product else 'Inventory item'}",
            message=f"Quantity {item.quantity} is at or below reorder level {item.reorder_level}.",
            store_id=item.store_id, product_id=item.product_id))
    db.commit()
    db.refresh(item)
    return _serialize(item)

@router.patch("/{item_id}")
def update_inventory(item_id: UUID, payload: InventoryUpdate, db: Session = Depends(get_db),
                     _: models.User = Depends(require_roles("admin", "supervisor", "pharmacist"))):
    item = db.query(models.InventoryItem).options(joinedload(models.InventoryItem.product)).filter(models.InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
    if item.quantity <= item.reorder_level:
        exists = db.query(models.Alert).filter(
            models.Alert.type == models.AlertType.low_stock,
            models.Alert.store_id == item.store_id,
            models.Alert.product_id == item.product_id,
            models.Alert.is_read == False,
        ).first()
        if not exists:
            db.add(models.Alert(type=models.AlertType.low_stock, severity=models.AlertSeverity.high,
                title=f"Low stock: {item.product.name}", message=f"Quantity {item.quantity} is at or below reorder level {item.reorder_level}.",
                store_id=item.store_id, product_id=item.product_id))
    db.commit()
    db.refresh(item)
    return _serialize(item)
