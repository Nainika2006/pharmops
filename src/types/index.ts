// ─── User & Auth ───
export type UserRole = 'admin' | 'supervisor' | 'pharmacist' | 'sales_associate';

export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  store_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

// ─── Store ───
export interface Store {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  manager_id: string;
  is_active: boolean;
}

// ─── Product / Inventory ───
export interface Product {
  id: string;
  sku: string;
  name: string;
  generic_name: string;
  category: string;
  manufacturer: string;
  unit_price: number;
  requires_prescription: boolean;
  description: string;
}

export interface InventoryItem {
  id: string;
  product_id: string;
  store_id: string;
  batch_number: string;
  quantity: number;
  reorder_level: number;
  expiry_date: string;
  manufactured_date: string;
  cost_price: number;
  selling_price: number;
  product?: Product;
  store?: Store;
}

export interface StockTransfer {
  id: string;
  from_store_id: string;
  to_store_id: string;
  product_id: string;
  quantity: number;
  status: 'pending' | 'in_transit' | 'completed' | 'cancelled';
  initiated_by: string;
  created_at: string;
  completed_at: string | null;
}

// ─── Billing / Sales ───
export interface SaleItem {
  product_id: string;
  product_name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  discount: number;
  total: number;
}

export interface Sale {
  id: string;
  invoice_number: string;
  store_id: string;
  cashier_id: string;
  items: SaleItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  payment_method: 'cash' | 'card' | 'upi' | 'insurance';
  customer_name: string;
  customer_phone: string;
  created_at: string;
}

// ─── Alerts ───
export interface Alert {
  id: string;
  type: 'low_stock' | 'expiry' | 'anomaly' | 'replenishment' | 'system';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  store_id: string | null;
  product_id: string | null;
  is_read: boolean;
  created_at: string;
}

// ─── AI ───
export interface ForecastResult {
  product_id: string;
  product_name: string;
  historical: { date: string; quantity: number }[];
  predicted: { date: string; quantity: number }[];
  confidence: number;
  recommendation: string;
}

export interface AnomalyResult {
  id: string;
  type: 'unusual_transaction' | 'stock_discrepancy' | 'price_anomaly' | 'quantity_spike';
  severity: 'low' | 'medium' | 'high';
  description: string;
  details: Record<string, any>;
  detected_at: string;
  status: 'pending_review' | 'approved' | 'dismissed';
  reviewed_by: string | null;
}

export interface QueryResult {
  query: string;
  sql_generated: string;
  results: Record<string, any>[];
  columns: string[];
  explanation: string;
}

// ─── Audit Log ───
export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: Record<string, any>;
  ip_address: string;
  created_at: string;
}

// ─── Dashboard KPIs ───
export interface DashboardKPIs {
  total_sales_today: number;
  total_sales_week: number;
  total_sales_month: number;
  low_stock_count: number;
  expiring_soon_count: number;
  active_stores: number;
  total_products: number;
  total_transactions_today: number;
}

export interface SalesTrend {
  date: string;
  revenue: number;
  transactions: number;
}

export interface TopProduct {
  product_id: string;
  product_name: string;
  total_quantity: number;
  total_revenue: number;
}

export interface StorePerformance {
  store_id: string;
  store_name: string;
  revenue: number;
  transactions: number;
  avg_order_value: number;
}
