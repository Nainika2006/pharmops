from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from uuid import UUID
from typing import Optional
from app.db.session import get_db
from app.db import models
from app.core.security import get_current_user

router = APIRouter()

class StoreResponse(BaseModel):
    id: UUID
    name: str
    address: Optional[str]
    city: Optional[str]
    phone: Optional[str]
    manager_id: Optional[UUID]
    is_active: bool
    class Config:
        from_attributes = True

@router.get("/", response_model=List[StoreResponse])
async def list_stores(db: Session = Depends(get_db), _: models.User = Depends(get_current_user)):
    return [StoreResponse.model_validate(s) for s in db.query(models.Store).filter(models.Store.is_active == True).all()]
