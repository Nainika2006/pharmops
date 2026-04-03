import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getDashboardKPIs, getSalesTrends, getTopProducts, getStorePerformance, mockAlerts } from '@/data/mockData';
import { DollarSign, Package, AlertTriangle, Store, ShoppingCart, TrendingUp } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AppLayout } from '@/components/AppLayout';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--destructive))', 'hsl(var(--accent-foreground))', '#10b981', '#f59e0b', '#6366f1'];

const Dashboard = () => {
  const kpis = getDashboardKPIs();
  const trends = getSalesTrends(30);
  const topProducts = getTopProducts(8);
  const storePerf = getStorePerformance();
  const recentAlerts = mockAlerts.filter(a => !a.is_read).slice(0, 5);

  const kpiCards = [
    { title: 'Today\'s Sales', value: `$${kpis.total_sales_today.toLocaleString()}`, icon: DollarSign, sub: `${kpis.total_transactions_today} transactions` },
    { title: 'Weekly Sales', value: `$${kpis.total_sales_week.toLocaleString()}`, icon: TrendingUp, sub: 'Last 7 days' },
    { title: 'Low Stock Items', value: kpis.low_stock_count, icon: Package, sub: 'Need attention', alert: kpis.low_stock_count > 10 },
    { title: 'Expiring Soon', value: kpis.expiring_soon_count, icon: AlertTriangle, sub: 'Within 30 days', alert: kpis.expiring_soon_count > 5 },
    { title: 'Active Stores', value: kpis.active_stores, icon: Store, sub: `${kpis.total_products} products` },
    { title: 'Monthly Sales', value: `$${kpis.total_sales_month.toLocaleString()}`, icon: ShoppingCart, sub: 'Last 30 days' },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Overview of pharmacy operations</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {kpiCards.map((kpi, i) => (
            <Card key={i} className={kpi.alert ? 'border-destructive/50' : ''}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <kpi.icon className={`h-4 w-4 ${kpi.alert ? 'text-destructive' : 'text-muted-foreground'}`} />
                </div>
                <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
                <p className="text-xs text-muted-foreground">{kpi.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{kpi.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Trend */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sales Trend (30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top Selling Products</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={topProducts} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis dataKey="product_name" type="category" width={120} tick={{ fontSize: 9 }} />
                  <Tooltip />
                  <Bar dataKey="total_revenue" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Store Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Store Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={storePerf}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="store_name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="transactions" fill="hsl(var(--accent-foreground))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentAlerts.map(alert => (
                  <div key={alert.id} className="flex items-start gap-3 p-2 rounded-md bg-muted/50">
                    <AlertTriangle className={`h-4 w-4 mt-0.5 shrink-0 ${
                      alert.severity === 'critical' ? 'text-destructive' :
                      alert.severity === 'high' ? 'text-destructive' :
                      'text-muted-foreground'
                    }`} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">{alert.title}</p>
                        <Badge variant={alert.severity === 'critical' || alert.severity === 'high' ? 'destructive' : 'secondary'} className="text-xs shrink-0">
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                    </div>
                  </div>
                ))}
                {recentAlerts.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No unread alerts</p>}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
