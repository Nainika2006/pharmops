

## Omnichannel Pharmacy Operations — Frontend Application

### Architecture
- **API Service Layer**: All backend calls go through a centralized service module (`/src/services/`) with mock implementations that mirror your planned FastAPI endpoints. Swap mock → real by changing base URL.
- **Auth Context**: JWT-based auth with role-based route guards (Admin, Supervisor, Pharmacist, Sales Associate)
- **State Management**: React Query for server state, React Context for auth/user state

### Pages & Features

**1. Authentication**
- Login page with role-based redirect
- JWT token storage and auto-refresh simulation
- Protected route wrapper checking roles

**2. Dashboard**
- KPI cards: total sales, low stock alerts, expiring items, active stores
- Sales trend chart (daily/weekly/monthly toggle)
- Top-selling products chart
- Store performance comparison
- Recent alerts feed

**3. Inventory Management**
- Product table with search, filter by store/category/status
- Add/edit product modal (SKU, batch, expiry, price, quantity)
- Batch tracking with expiry date highlighting
- Low stock alerts panel
- Stock transfer between stores (source → destination flow)
- Replenishment alerts with threshold configuration

**4. Billing / POS**
- Product search and cart builder
- Apply discounts, calculate totals with tax
- Generate invoice (printable view)
- Auto-deduct inventory on sale completion
- Transaction history with filters

**5. Reports & Business Intelligence**
- Sales summary with date range picker
- Store-wise performance breakdown
- Compliance metrics display
- Export to CSV functionality

**6. AI Features Panel**
- **Demand Forecasting**: Select product → view predicted demand chart with moving average
- **Anomaly Detection**: List of flagged transactions/stock inconsistencies with severity
- **Conversational Query**: Natural language input → displays results (e.g., "show low stock items")
- **AI Guardrails**: All AI outputs shown with "Pending Review" status, human approval buttons

### Mock Data
- 3 sample stores, 50+ sample products with SKUs, batches, expiry dates
- Sample sales transactions spanning 3 months
- Pre-generated AI forecasting and anomaly data
- 4 user accounts (one per role)

### Design
- Mobile-first responsive layout using Tailwind
- Sidebar navigation (collapsible on mobile)
- Dark/light mode support
- Optimized for low-bandwidth (lazy loading, minimal assets)

### File Structure
```
src/
  services/       → API service layer (mock + types)
  contexts/       → Auth context, store context
  components/     → Shared UI components
  pages/          → Login, Dashboard, Inventory, Billing, Reports, AI
  hooks/          → Custom hooks
  data/           → Mock data and sample datasets
  types/          → TypeScript interfaces
```

