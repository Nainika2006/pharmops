import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { getSalesTrends, getTopProducts, getStorePerformance, mockSales, mockInventory, mockProducts } from '@/data/mockData';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, Calendar } from 'lucide-react';

const COLORS = ['hsl(222, 47%, 11%)', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899'];

const Reports = () => {
  const [period, setPeriod] = useState('30');
  const trends = getSalesTrends(Number(period));
  const topProducts = getTopProducts(10);
  const storePerf = getStorePerformance();

  const totalRevenue = trends.reduce((s, t) => s + t.revenue, 0);
  const totalTx = trends.reduce((s, t) => s + t.transactions, 0);
  const avgOrder = totalTx > 0 ? totalRevenue / totalTx : 0;

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    mockSales.forEach(sale => {
      sale.items.forEach(item => {
        const prod = mockProducts.find(p => p.id === item.product_id);
        if (prod) {
          map.set(prod.category, (map.get(prod.category) || 0) + item.total);
        }
      });
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) })).sort((a, b) => b.value - a.value);
  }, []);

  // Compliance metrics
  const expiringItems = mockInventory.filter(i => {
    const days = (new Date(i.expiry_date).getTime() - Date.now()) / 86400000;
    return days > 0 && days < 30;
  }).length;
  const expiredItems = mockInventory.filter(i => new Date(i.expiry_date).getTime() < Date.now()).length;
  const prescriptionProducts = mockProducts.filter(p => p.requires_prescription).length;

  const exportCSV = () => {
    const headers = 'Date,Revenue,Transactions\n';
    const rows = trends.map(t => `${t.date},${t.revenue},${t.transactions}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales_report_${period}days.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
            <p className="text-muted-foreground">Business intelligence and compliance metrics</p>
          </div>
          <div className="flex gap-2">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={exportCSV}>
              <Download className="h-4 w-4 mr-1" /> Export CSV
            </Button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card><CardContent className="p-4"><p className="text-2xl font-bold text-foreground">${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p><p className="text-xs text-muted-foreground">Total Revenue</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-2xl font-bold text-foreground">{totalTx.toLocaleString()}</p><p className="text-xs text-muted-foreground">Transactions</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-2xl font-bold text-foreground">${avgOrder.toFixed(2)}</p><p className="text-xs text-muted-foreground">Avg Order Value</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-2xl font-bold text-foreground">{topProducts[0]?.product_name}</p><p className="text-xs text-muted-foreground">Top Product</p></CardContent></Card>
        </div>

        <Tabs defaultValue="sales">
          <TabsList>
            <TabsTrigger value="sales">Sales</TabsTrigger>
            <TabsTrigger value="stores">Store Performance</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="compliance">Compliance</TabsTrigger>
          </TabsList>

          <TabsContent value="sales" className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Revenue Trend</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Top Selling Products</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Qty Sold</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topProducts.map((p, i) => (
                      <TableRow key={p.product_id}>
                        <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                        <TableCell className="font-medium text-foreground">{p.product_name}</TableCell>
                        <TableCell className="text-right text-foreground">{p.total_quantity}</TableCell>
                        <TableCell className="text-right text-foreground">${p.total_revenue.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stores" className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Store-wise Performance</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={storePerf}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="store_name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {storePerf.map(s => (
                <Card key={s.store_id}>
                  <CardContent className="p-4 space-y-2">
                    <p className="font-medium text-foreground">{s.store_name}</p>
                    <div className="grid grid-cols-3 gap-2 text-center text-sm">
                      <div><p className="font-bold text-foreground">${(s.revenue / 1000).toFixed(1)}K</p><p className="text-xs text-muted-foreground">Revenue</p></div>
                      <div><p className="font-bold text-foreground">{s.transactions}</p><p className="text-xs text-muted-foreground">Orders</p></div>
                      <div><p className="font-bold text-foreground">${s.avg_order_value}</p><p className="text-xs text-muted-foreground">AOV</p></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="categories">
            <Card>
              <CardHeader><CardTitle className="text-base">Sales by Category</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie data={categoryBreakdown.slice(0, 6)} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {categoryBreakdown.slice(0, 6).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2">
                    {categoryBreakdown.map((cat, i) => (
                      <div key={cat.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="text-foreground">{cat.name}</span>
                        </div>
                        <span className="font-medium text-foreground">${cat.value.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="compliance" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card><CardContent className="p-4"><p className="text-2xl font-bold text-destructive">{expiredItems}</p><p className="text-xs text-muted-foreground">Expired Items</p></CardContent></Card>
              <Card className="border-destructive/30"><CardContent className="p-4"><p className="text-2xl font-bold text-destructive">{expiringItems}</p><p className="text-xs text-muted-foreground">Expiring (30d)</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-2xl font-bold text-foreground">{prescriptionProducts}</p><p className="text-xs text-muted-foreground">Rx Products</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-2xl font-bold text-foreground">100%</p><p className="text-xs text-muted-foreground">Audit Coverage</p></CardContent></Card>
            </div>
            <Card>
              <CardHeader><CardTitle className="text-base">Compliance Summary</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Controlled Substance Tracking', status: 'Active', ok: true },
                  { label: 'Batch Traceability', status: 'Active', ok: true },
                  { label: 'Expired Product Segregation', status: `${expiredItems} items need action`, ok: expiredItems === 0 },
                  { label: 'Prescription Verification', status: 'Enforced', ok: true },
                  { label: 'Transaction Audit Trail', status: 'Complete', ok: true },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded bg-muted/50">
                    <span className="text-sm text-foreground">{item.label}</span>
                    <Badge variant={item.ok ? 'secondary' : 'destructive'}>{item.status}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

export default Reports;
