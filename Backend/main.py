"""
PharmaOps - Omnichannel Pharmacy Operations Backend
Main FastAPI application entry point.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api import auth, inventory, billing, reports, ai, alerts, stores, users
from app.db.session import engine
from app.db import models as db_models

# Create all tables (use Alembic in production)
db_models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PharmaOps API",
    description="Omnichannel Pharmacy Operations Backend",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/v1/users", tags=["Users"])
app.include_router(stores.router, prefix="/api/v1/stores", tags=["Stores"])
app.include_router(inventory.router, prefix="/api/v1/inventory", tags=["Inventory"])
app.include_router(billing.router, prefix="/api/v1/billing", tags=["Billing"])
app.include_router(reports.router, prefix="/api/v1/reports", tags=["Reports"])
app.include_router(ai.router, prefix="/api/v1/ai", tags=["AI Services"])
app.include_router(alerts.router, prefix="/api/v1/alerts", tags=["Alerts"])

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "PharmaOps API"}
