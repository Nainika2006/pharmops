import type {
  User, Store, Product, InventoryItem, Sale, Alert, StockTransfer,
  ForecastResult, AnomalyResult, DashboardKPIs, SalesTrend, TopProduct, StorePerformance, AuditLog
} from '@/types';

// ─── Users (4 roles) ───
export const mockUsers: User[] = [
  { id: 'u1', username: 'admin', email: 'admin@pharmaops.com', full_name: 'Dr. Sarah Chen', role: 'admin', store_id: null, is_active: true, created_at: '2024-01-01' },
  { id: 'u2', username: 'supervisor', email: 'sup@pharmaops.com', full_name: 'James Wilson', role: 'supervisor', store_id: 's1', is_active: true, created_at: '2024-01-15' },
  { id: 'u3', username: 'pharmacist', email: 'pharm@pharmaops.com', full_name: 'Dr. Priya Sharma', role: 'pharmacist', store_id: 's1', is_active: true, created_at: '2024-02-01' },
  { id: 'u4', username: 'sales', email: 'sales@pharmaops.com', full_name: 'Mike Johnson', role: 'sales_associate', store_id: 's2', is_active: true, created_at: '2024-02-15' },
];

// ─── Stores (3) ───
export const mockStores: Store[] = [
  { id: 's1', name: 'Downtown Pharmacy', address: '123 Main St', city: 'New York', phone: '555-0101', manager_id: 'u2', is_active: true },
  { id: 's2', name: 'Westside Health Hub', address: '456 Oak Ave', city: 'New York', phone: '555-0102', manager_id: 'u2', is_active: true },
  { id: 's3', name: 'Uptown Care Center', address: '789 Elm Blvd', city: 'New York', phone: '555-0103', manager_id: 'u2', is_active: true },
];

// ─── Products (50+) ───
const categories = ['Analgesics', 'Antibiotics', 'Antacids', 'Vitamins', 'Dermatology', 'Cardiovascular', 'Respiratory', 'Diabetes', 'Gastrointestinal', 'Ophthalmology'];
const manufacturers = ['PharmaCorp', 'MediLife', 'HealthGen', 'BioPharm', 'CureAll', 'VitaLabs'];

export const mockProducts: Product[] = Array.from({ length: 55 }, (_, i) => ({
  id: `p${i + 1}`,
  sku: `SKU-${String(i + 1).padStart(5, '0')}`,
  name: [
    'Paracetamol 500mg', 'Amoxicillin 250mg', 'Omeprazole 20mg', 'Vitamin D3 1000IU', 'Hydrocortisone Cream',
    'Atorvastatin 10mg', 'Salbutamol Inhaler', 'Metformin 500mg', 'Loperamide 2mg', 'Ciprofloxacin Eye Drops',
    'Ibuprofen 400mg', 'Azithromycin 500mg', 'Pantoprazole 40mg', 'Vitamin C 500mg', 'Clotrimazole Cream',
    'Losartan 50mg', 'Montelukast 10mg', 'Glimepiride 2mg', 'Ranitidine 150mg', 'Tobramycin Eye Drops',
    'Aspirin 75mg', 'Cephalexin 500mg', 'Esomeprazole 40mg', 'Calcium + D3', 'Betamethasone Cream',
    'Amlodipine 5mg', 'Cetirizine 10mg', 'Sitagliptin 100mg', 'Domperidone 10mg', 'Ofloxacin Eye Drops',
    'Diclofenac 50mg', 'Doxycycline 100mg', 'Famotidine 20mg', 'Folic Acid 5mg', 'Mupirocin Ointment',
    'Ramipril 5mg', 'Fluticasone Nasal Spray', 'Insulin Glargine', 'Ondansetron 4mg', 'Timolol Eye Drops',
    'Tramadol 50mg', 'Metronidazole 400mg', 'Sucralfate 1g', 'Iron Supplement', 'Fusidic Acid Cream',
    'Enalapril 10mg', 'Budesonide Inhaler', 'Pioglitazone 15mg', 'Lactulose Syrup', 'Artificial Tears',
    'Codeine 30mg', 'Clindamycin 300mg', 'Lansoprazole 30mg', 'Zinc Supplement', 'Ketoconazole Cream',
  ][i],
  generic_name: ['Paracetamol', 'Amoxicillin', 'Omeprazole', 'Cholecalciferol', 'Hydrocortisone',
    'Atorvastatin', 'Salbutamol', 'Metformin', 'Loperamide', 'Ciprofloxacin',
    'Ibuprofen', 'Azithromycin', 'Pantoprazole', 'Ascorbic Acid', 'Clotrimazole',
    'Losartan', 'Montelukast', 'Glimepiride', 'Ranitidine', 'Tobramycin',
    'Aspirin', 'Cephalexin', 'Esomeprazole', 'Calcium Carbonate', 'Betamethasone',
    'Amlodipine', 'Cetirizine', 'Sitagliptin', 'Domperidone', 'Ofloxacin',
    'Diclofenac', 'Doxycycline', 'Famotidine', 'Folic Acid', 'Mupirocin',
    'Ramipril', 'Fluticasone', 'Insulin Glargine', 'Ondansetron', 'Timolol',
    'Tramadol', 'Metronidazole', 'Sucralfate', 'Ferrous Sulfate', 'Fusidic Acid',
    'Enalapril', 'Budesonide', 'Pioglitazone', 'Lactulose', 'Polyvinyl Alcohol',
    'Codeine', 'Clindamycin', 'Lansoprazole', 'Zinc Gluconate', 'Ketoconazole',
  ][i],
  category: categories[i % categories.length],
  manufacturer: manufacturers[i % manufacturers.length],
  unit_price: parseFloat((Math.random() * 45 + 5).toFixed(2)),
  requires_prescription: i % 3 === 0,
  description: `Pharmaceutical product for medical use.`,
}));

// ─── Inventory (across 3 stores) ───
export const mockInventory: InventoryItem[] = mockProducts.flatMap((p, i) =>
  mockStores.map((s, si) => {
    const qty = Math.floor(Math.random() * 500) + 10;
    const reorder = Math.floor(qty * 0.2) + 5;
    const daysUntilExpiry = Math.floor(Math.random() * 365) + 30;
    const expiry = new Date(Date.now() + daysUntilExpiry * 86400000).toISOString().split('T')[0];
    return {
      id: `inv-${p.id}-${s.id}`,
      product_id: p.id,
      store_id: s.id,
      batch_number: `BATCH-${String(i * 3 + si + 1).padStart(4, '0')}`,
      quantity: qty,
      reorder_level: reorder,
      expiry_date: expiry,
      manufactured_date: new Date(Date.now() - 180 * 86400000).toISOString().split('T')[0],
      cost_price: parseFloat((p.unit_price * 0.65).toFixed(2)),
      selling_price: p.unit_price,
      product: p,
      store: s,
    };
  })
);

// ─── Sales (sample transactions, 3 months) ───
function generateSales(): Sale[] {
  const sales: Sale[] = [];
  for (let d = 0; d < 90; d++) {
    const txPerDay = Math.floor(Math.random() * 8) + 3;
    for (let t = 0; t < txPerDay; t++) {
      const store = mockStores[Math.floor(Math.random() * 3)];
      const itemCount = Math.floor(Math.random() * 4) + 1;
      const items: import('@/types').SaleItem[] = [];
      let subtotal = 0;
      for (let it = 0; it < itemCount; it++) {
        const prod = mockProducts[Math.floor(Math.random() * mockProducts.length)];
        const qty = Math.floor(Math.random() * 5) + 1;
        const disc = Math.random() > 0.8 ? parseFloat((prod.unit_price * 0.1).toFixed(2)) : 0;
        const total = parseFloat(((prod.unit_price - disc) * qty).toFixed(2));
        subtotal += total;
        items.push({ product_id: prod.id, product_name: prod.name, sku: prod.sku, quantity: qty, unit_price: prod.unit_price, discount: disc, total });
      }
      const tax = parseFloat((subtotal * 0.08).toFixed(2));
      const date = new Date(Date.now() - d * 86400000);
      sales.push({
        id: `sale-${d}-${t}`,
        invoice_number: `INV-${String(sales.length + 1).padStart(6, '0')}`,
        store_id: store.id,
        cashier_id: ['u3', 'u4'][Math.floor(Math.random() * 2)],
        items,
        subtotal: parseFloat(subtotal.toFixed(2)),
        tax,
        discount: 0,
        total: parseFloat((subtotal + tax).toFixed(2)),
        payment_method: (['cash', 'card', 'upi', 'insurance'] as const)[Math.floor(Math.random() * 4)],
        customer_name: `Customer ${sales.length + 1}`,
        customer_phone: `555-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        created_at: date.toISOString(),
      });
    }
  }
  return sales;
}
export const mockSales: Sale[] = generateSales();

// ─── Alerts ───
export const mockAlerts: Alert[] = [
  { id: 'a1', type: 'low_stock', severity: 'high', title: 'Low Stock: Paracetamol 500mg', message: 'Stock at Downtown Pharmacy is below reorder level (15 remaining)', store_id: 's1', product_id: 'p1', is_read: false, created_at: new Date().toISOString() },
  { id: 'a2', type: 'expiry', severity: 'critical', title: 'Expiring: Amoxicillin 250mg', message: 'Batch BATCH-0002 expires in 15 days at Westside Health Hub', store_id: 's2', product_id: 'p2', is_read: false, created_at: new Date().toISOString() },
  { id: 'a3', type: 'anomaly', severity: 'medium', title: 'Unusual Transaction Detected', message: 'Large quantity sale of Tramadol 50mg flagged for review', store_id: 's1', product_id: 'p41', is_read: false, created_at: new Date().toISOString() },
  { id: 'a4', type: 'replenishment', severity: 'medium', title: 'Replenishment Needed', message: 'Vitamin D3 stock at Uptown Care Center needs replenishment', store_id: 's3', product_id: 'p4', is_read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 'a5', type: 'low_stock', severity: 'high', title: 'Low Stock: Metformin 500mg', message: 'Stock critically low at all stores', store_id: null, product_id: 'p8', is_read: false, created_at: new Date().toISOString() },
  { id: 'a6', type: 'system', severity: 'low', title: 'Scheduled Maintenance', message: 'System maintenance scheduled for Sunday 2 AM', store_id: null, product_id: null, is_read: true, created_at: new Date(Date.now() - 172800000).toISOString() },
];

// ─── Stock Transfers ───
export const mockTransfers: StockTransfer[] = [
  { id: 'st1', from_store_id: 's1', to_store_id: 's2', product_id: 'p1', quantity: 50, status: 'completed', initiated_by: 'u2', created_at: new Date(Date.now() - 86400000 * 5).toISOString(), completed_at: new Date(Date.now() - 86400000 * 4).toISOString() },
  { id: 'st2', from_store_id: 's2', to_store_id: 's3', product_id: 'p5', quantity: 30, status: 'in_transit', initiated_by: 'u2', created_at: new Date(Date.now() - 86400000).toISOString(), completed_at: null },
  { id: 'st3', from_store_id: 's3', to_store_id: 's1', product_id: 'p10', quantity: 20, status: 'pending', initiated_by: 'u2', created_at: new Date().toISOString(), completed_at: null },
];

// ─── Dashboard KPIs ───
export function getDashboardKPIs(): DashboardKPIs {
  const today = new Date().toISOString().split('T')[0];
  const todaySales = mockSales.filter(s => s.created_at.startsWith(today));
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const weekSales = mockSales.filter(s => new Date(s.created_at) >= weekAgo);
  const monthAgo = new Date(Date.now() - 30 * 86400000);
  const monthSales = mockSales.filter(s => new Date(s.created_at) >= monthAgo);
  const lowStock = mockInventory.filter(i => i.quantity <= i.reorder_level).length;
  const expSoon = mockInventory.filter(i => {
    const d = new Date(i.expiry_date);
    return d.getTime() - Date.now() < 30 * 86400000;
  }).length;

  return {
    total_sales_today: parseFloat(todaySales.reduce((s, x) => s + x.total, 0).toFixed(2)),
    total_sales_week: parseFloat(weekSales.reduce((s, x) => s + x.total, 0).toFixed(2)),
    total_sales_month: parseFloat(monthSales.reduce((s, x) => s + x.total, 0).toFixed(2)),
    low_stock_count: lowStock,
    expiring_soon_count: expSoon,
    active_stores: mockStores.filter(s => s.is_active).length,
    total_products: mockProducts.length,
    total_transactions_today: todaySales.length,
  };
}

// ─── Sales Trends ───
export function getSalesTrends(days: number = 30): SalesTrend[] {
  const trends: SalesTrend[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const date = new Date(Date.now() - d * 86400000).toISOString().split('T')[0];
    const daySales = mockSales.filter(s => s.created_at.startsWith(date));
    trends.push({
      date,
      revenue: parseFloat(daySales.reduce((s, x) => s + x.total, 0).toFixed(2)),
      transactions: daySales.length,
    });
  }
  return trends;
}

// ─── Top Products ───
export function getTopProducts(limit: number = 10): TopProduct[] {
  const map = new Map<string, { name: string; qty: number; rev: number }>();
  mockSales.forEach(sale => {
    sale.items.forEach(item => {
      const existing = map.get(item.product_id) || { name: item.product_name, qty: 0, rev: 0 };
      existing.qty += item.quantity;
      existing.rev += item.total;
      map.set(item.product_id, existing);
    });
  });
  return Array.from(map.entries())
    .map(([id, d]) => ({ product_id: id, product_name: d.name, total_quantity: d.qty, total_revenue: parseFloat(d.rev.toFixed(2)) }))
    .sort((a, b) => b.total_revenue - a.total_revenue)
    .slice(0, limit);
}

// ─── Store Performance ───
export function getStorePerformance(): StorePerformance[] {
  return mockStores.map(store => {
    const storeSales = mockSales.filter(s => s.store_id === store.id);
    const revenue = storeSales.reduce((s, x) => s + x.total, 0);
    return {
      store_id: store.id,
      store_name: store.name,
      revenue: parseFloat(revenue.toFixed(2)),
      transactions: storeSales.length,
      avg_order_value: storeSales.length ? parseFloat((revenue / storeSales.length).toFixed(2)) : 0,
    };
  });
}

// ─── AI Forecast Data ───
export function getForecastData(productId: string): ForecastResult {
  const prod = mockProducts.find(p => p.id === productId) || mockProducts[0];
  const historical: { date: string; quantity: number }[] = [];
  for (let d = 30; d >= 1; d--) {
    historical.push({
      date: new Date(Date.now() - d * 86400000).toISOString().split('T')[0],
      quantity: Math.floor(Math.random() * 20) + 5 + Math.floor(Math.sin(d / 5) * 5),
    });
  }
  const avg = historical.reduce((s, x) => s + x.quantity, 0) / historical.length;
  const predicted: { date: string; quantity: number }[] = [];
  for (let d = 1; d <= 14; d++) {
    predicted.push({
      date: new Date(Date.now() + d * 86400000).toISOString().split('T')[0],
      quantity: Math.floor(avg + (Math.random() - 0.5) * 6),
    });
  }
  return {
    product_id: prod.id,
    product_name: prod.name,
    historical,
    predicted,
    confidence: parseFloat((0.75 + Math.random() * 0.2).toFixed(2)),
    recommendation: avg > 15
      ? `High demand expected. Recommend increasing stock by ${Math.floor(avg * 0.3)} units.`
      : `Stable demand. Current stock levels appear adequate.`,
  };
}

// ─── AI Anomaly Data ───
export const mockAnomalies: AnomalyResult[] = [
  { id: 'an1', type: 'unusual_transaction', severity: 'high', description: 'Unusually large sale of controlled substance (Tramadol 50mg × 200 units)', details: { product: 'Tramadol 50mg', quantity: 200, avg_quantity: 5, store: 'Downtown Pharmacy' }, detected_at: new Date().toISOString(), status: 'pending_review', reviewed_by: null },
  { id: 'an2', type: 'stock_discrepancy', severity: 'medium', description: 'Inventory count mismatch for Amoxicillin 250mg at Westside Health Hub', details: { expected: 340, actual: 298, difference: 42, store: 'Westside Health Hub' }, detected_at: new Date(Date.now() - 86400000).toISOString(), status: 'pending_review', reviewed_by: null },
  { id: 'an3', type: 'price_anomaly', severity: 'low', description: 'Selling price below cost detected for Vitamin C 500mg', details: { cost_price: 8.50, selling_price: 6.99, store: 'Uptown Care Center' }, detected_at: new Date(Date.now() - 172800000).toISOString(), status: 'approved', reviewed_by: 'u1' },
  { id: 'an4', type: 'quantity_spike', severity: 'high', description: 'Sudden demand spike for Paracetamol 500mg across all stores', details: { normal_daily: 45, current_daily: 180, increase_pct: 300 }, detected_at: new Date().toISOString(), status: 'pending_review', reviewed_by: null },
  { id: 'an5', type: 'stock_discrepancy', severity: 'medium', description: 'Missing batch records for Insulin Glargine', details: { batch: 'BATCH-0114', expected_records: 5, found_records: 2, store: 'Downtown Pharmacy' }, detected_at: new Date(Date.now() - 86400000 * 3).toISOString(), status: 'dismissed', reviewed_by: 'u1' },
];

// ─── Audit Logs ───
export const mockAuditLogs: AuditLog[] = [
  { id: 'log1', user_id: 'u1', action: 'LOGIN', entity_type: 'auth', entity_id: 'u1', details: { method: 'password' }, ip_address: '192.168.1.1', created_at: new Date().toISOString() },
  { id: 'log2', user_id: 'u3', action: 'CREATE_SALE', entity_type: 'sale', entity_id: 'sale-0-0', details: { total: 125.50 }, ip_address: '192.168.1.5', created_at: new Date().toISOString() },
  { id: 'log3', user_id: 'u2', action: 'STOCK_TRANSFER', entity_type: 'transfer', entity_id: 'st1', details: { product: 'Paracetamol', quantity: 50 }, ip_address: '192.168.1.3', created_at: new Date(Date.now() - 86400000).toISOString() },
];

// Password map for mock auth
export const mockPasswords: Record<string, string> = {
  admin: 'admin123',
  supervisor: 'super123',
  pharmacist: 'pharm123',
  sales: 'sales123',
};
