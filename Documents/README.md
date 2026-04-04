# PharmaOps Backend - FastAPI

## Quick Start

### Option 1: Docker Compose (Recommended)
```bash
docker-compose up --build
```
API available at http://localhost:8000/docs

### Option 2: Manual Setup
```bash
# 1. Create PostgreSQL database
createdb pharmaops

# 2. Set up virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure environment
cp .env.example .env
# Edit .env with your database URL

# 5. Seed sample data
python -m app.scripts.seed_data

# 6. Run server
uvicorn main:app --reload
```

## API Documentation
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Demo Credentials
| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Supervisor | supervisor | super123 |
| Pharmacist | pharmacist | pharm123 |
| Sales | sales | sales123 |

## Architecture
```
app/
  api/          - Route handlers (auth, inventory, billing, reports, ai, alerts)
  core/         - Config, security (JWT, RBAC)
  db/           - SQLAlchemy models, session
  schemas/      - Pydantic request/response models
  services/     - Business logic (AI service, audit logging)
  scripts/      - Database seeding
```

## API Endpoints

### Auth
- POST /api/v1/auth/login
- POST /api/v1/auth/register
- GET  /api/v1/auth/me

### Inventory
- GET/POST       /api/v1/inventory/products
- PUT/DELETE      /api/v1/inventory/products/{id}
- GET/POST        /api/v1/inventory/items
- PATCH           /api/v1/inventory/items/{id}
- POST            /api/v1/inventory/transfers
- PATCH           /api/v1/inventory/transfers/{id}/complete

### Billing
- POST /api/v1/billing/sales
- GET  /api/v1/billing/sales
- GET  /api/v1/billing/sales/{id}

### Reports
- GET /api/v1/reports/dashboard-kpis
- GET /api/v1/reports/sales-trend
- GET /api/v1/reports/top-products
- GET /api/v1/reports/store-performance

### AI Services
- POST /api/v1/ai/forecast
- GET  /api/v1/ai/anomalies
- PATCH /api/v1/ai/anomalies/{id}/review
- POST /api/v1/ai/query

### Alerts
- GET   /api/v1/alerts
- PATCH /api/v1/alerts/{id}/read
