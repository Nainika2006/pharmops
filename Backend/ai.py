from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from uuid import UUID

class ForecastRequest(BaseModel):
    product_id: UUID
    store_id: Optional[UUID] = None
    periods: int = 30

class ForecastDataPoint(BaseModel):
    date: str
    quantity: float

class ForecastResponse(BaseModel):
    product_id: UUID
    product_name: str
    historical: List[ForecastDataPoint]
    predicted: List[ForecastDataPoint]
    confidence: float
    recommendation: str

class AnomalyResponse(BaseModel):
    id: str
    type: str
    severity: str
    description: str
    details: Dict[str, Any]
    detected_at: str
    status: str
    reviewed_by: Optional[str] = None

class AnomalyReviewRequest(BaseModel):
    status: str  # approved or dismissed

class QueryRequest(BaseModel):
    query: str

class QueryResponse(BaseModel):
    query: str
    sql_generated: str
    results: List[Dict[str, Any]]
    columns: List[str]
    explanation: str
