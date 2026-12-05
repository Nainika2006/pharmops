from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db import models
from app.core.security import get_current_user

router = APIRouter()

@router.get("/")
def list_sales(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    query = db.query(models.Sale).order_by(models.Sale.created_at.desc())
    if current_user.store_id:
        query = query.filter(models.Sale.store_id == current_user.store_id)
    return query.limit(100).all()
