from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from typing import Optional
from uuid import UUID
from datetime import datetime, timedelta
from app.db.session import get_db
from app.db import models
from app.core.security import require_roles

router = APIRouter()

@router.get("/dashboard-kpis")
async def dashboard_kpis(
    store_id: Optional[UUID] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_roles("admin", "supervisor")),
):
    today = datetime.utcnow().date()
    week_ago = today - timedelta(days=7)
    month_ago = today - timedelta(days=30)

    def sales_sum(since):
        q = db.query(func.coalesce(func.sum(models.Sale.total), 0))
        if store_id:
            q = q.filter(models.Sale.store_id == store_id)
        return float(q.filter(cast(models.Sale.created_at, Date) >= since).scalar())

    inv_q = db.query(models.InventoryItem)
    if store_id:
        inv_q = inv_q.filter(models.InventoryItem.store_id == store_id)

    return {
        "total_sales_today": sales_sum(today),
        "total_sales_week": sales_sum(week_ago),
        "total_sales_month": sales_sum(month_ago),
        "low_stock_count": inv_q.filter(models.InventoryItem.quantity <= models.InventoryItem.reorder_level).count(),
        "expiring_soon_count": inv_q.filter(models.InventoryItem.expiry_date <= datetime.utcnow() + timedelta(days=90)).count(),
        "active_stores": db.query(models.Store).filter(models.Store.is_active == True).count(),
        "total_products": db.query(models.Product).count(),
        "total_transactions_today": db.query(models.Sale).filter(cast(models.Sale.created_at, Date) >= today).count(),
    }

@router.get("/sales-trend")
async def sales_trend(
    period: str = Query("daily", enum=["daily", "weekly", "monthly"]),
    store_id: Optional[UUID] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_roles("admin", "supervisor")),
):
    days = {"daily": 30, "weekly": 90, "monthly": 365}[period]
    since = datetime.utcnow() - timedelta(days=days)
    q = db.query(
        cast(models.Sale.created_at, Date).label("date"),
        func.sum(models.Sale.total).label("revenue"),
        func.count(models.Sale.id).label("transactions"),
    ).filter(models.Sale.created_at >= since)
    if store_id:
        q = q.filter(models.Sale.store_id == store_id)
    rows = q.group_by(cast(models.Sale.created_at, Date)).order_by("date").all()
    return [{"date": str(r.date), "revenue": float(r.revenue), "transactions": r.transactions} for r in rows]

@router.get("/top-products")
async def top_products(
    store_id: Optional[UUID] = None, limit: int = 10,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_roles("admin", "supervisor")),
):
    q = db.query(
        models.SaleItem.product_id,
        models.SaleItem.product_name,
        func.sum(models.SaleItem.quantity).label("total_quantity"),
        func.sum(models.SaleItem.total).label("total_revenue"),
    )
    if store_id:
        q = q.join(models.Sale).filter(models.Sale.store_id == store_id)
    rows = q.group_by(models.SaleItem.product_id, models.SaleItem.product_name).order_by(func.sum(models.SaleItem.total).desc()).limit(limit).all()
    return [{"product_id": str(r.product_id), "product_name": r.product_name, "total_quantity": r.total_quantity, "total_revenue": float(r.total_revenue)} for r in rows]

@router.get("/store-performance")
async def store_performance(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_roles("admin", "supervisor")),
):
    rows = db.query(
        models.Sale.store_id,
        models.Store.name.label("store_name"),
        func.sum(models.Sale.total).label("revenue"),
        func.count(models.Sale.id).label("transactions"),
        func.avg(models.Sale.total).label("avg_order_value"),
    ).join(models.Store, models.Sale.store_id == models.Store.id).group_by(models.Sale.store_id, models.Store.name).all()
    return [{"store_id": str(r.store_id), "store_name": r.store_name, "revenue": float(r.revenue), "transactions": r.transactions, "avg_order_value": round(float(r.avg_order_value), 2)} for r in rows]
