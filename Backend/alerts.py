from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from app.db.session import get_db
from app.db import models
from app.core.security import get_current_user
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

class AlertResponse(BaseModel):
    id: UUID
    type: str
    severity: str
    title: str
    message: Optional[str]
    store_id: Optional[UUID]
    product_id: Optional[UUID]
    is_read: bool
    created_at: datetime
    class Config:
        from_attributes = True

@router.get("/", response_model=List[AlertResponse])
async def list_alerts(
    store_id: Optional[UUID] = None, unread_only: bool = False,
    db: Session = Depends(get_db), _: models.User = Depends(get_current_user),
):
    q = db.query(models.Alert)
    if store_id:
        q = q.filter(models.Alert.store_id == store_id)
    if unread_only:
        q = q.filter(models.Alert.is_read == False)
    return [AlertResponse.model_validate(a) for a in q.order_by(models.Alert.created_at.desc()).limit(100).all()]

@router.patch("/{alert_id}/read")
async def mark_read(alert_id: UUID, db: Session = Depends(get_db), _: models.User = Depends(get_current_user)):
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_read = True
    db.commit()
    return {"message": "Alert marked as read"}
