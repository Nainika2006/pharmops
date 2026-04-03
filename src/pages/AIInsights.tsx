import React, { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getForecastData, mockAnomalies, mockProducts, mockInventory } from '@/data/mockData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Brain, TrendingUp, AlertTriangle, MessageSquare, Shield, CheckCircle, XCircle, Clock, Send } from 'lucide-react';
import type { AnomalyResult, ForecastResult, QueryResult } from '@/types';

// Mock NL query processor
function processQuery(query: string): QueryResult {
  const q = query.toLowerCase();
  if (q.includes('low stock') || q.includes('stock low')) {
    const items = mockInventory.filter(i => i.quantity <= i.reorder_level).slice(0, 10);
    return {
      query, sql_generated: 'SELECT p.name, i.quantity, i.reorder_level, s.name FROM inventory i JOIN products p ON i.product_id=p.id JOIN stores s ON i.store_id=s.id WHERE i.quantity <= i.reorder_level',
      columns: ['Product', 'Quantity', 'Reorder Level', 'Store'],
      results: items.map(i => ({ Product: i.product?.name, Quantity: i.quantity, 'Reorder Level': i.reorder_level, Store: i.store?.name })),
      explanation: `Found ${items.length} items below their reorder levels.`,
    };
  }
  if (q.includes('expir')) {
    const items = mockInventory.filter(i => (new Date(i.expiry_date).getTime() - Date.now()) < 30 * 86400000).slice(0, 10);
    return {
      query, sql_generated: 'SELECT p.name, i.batch_number, i.expiry_date, s.name FROM inventory i JOIN products p ON i.product_id=p.id JOIN stores s ON i.store_id=s.id WHERE i.expiry_date < NOW() + INTERVAL \'30 days\'',
      columns: ['Product', 'Batch', 'Expiry Date', 'Store'],
      results: items.map(i => ({ Product: i.product?.name, Batch: i.batch_number, 'Expiry Date': i.expiry_date, Store: i.store?.name })),
      explanation: `Found ${items.length} items expiring within 30 days.`,
    };
  }
  if (q.includes('top') || q.includes('best sell')) {
    const { getTopProducts } = require('@/data/mockData');
    const top = getTopProducts(10);
    return {
      query, sql_generated: 'SELECT p.name, SUM(si.quantity) as total_qty, SUM(si.total) as revenue FROM sale_items si JOIN products p ON si.product_id=p.id GROUP BY p.id ORDER BY revenue DESC LIMIT 10',
      columns: ['Product', 'Quantity Sold', 'Revenue'],
      results: top.map((t: any) => ({ Product: t.product_name, 'Quantity Sold': t.total_quantity, Revenue: `$${t.total_revenue}` })),
      explanation: 'Top 10 products by revenue.',
    };
  }
  return {
    query, sql_generated: '-- Unable to parse query', columns: ['Message'],
    results: [{ Message: 'Try queries like "show low stock items", "expiring products", or "top selling products"' }],
    explanation: 'I couldn\'t understand that query. Try using simpler phrases.',
  };
}

const AIInsights = () => {
  const [selectedProduct, setSelectedProduct] = useState(mockProducts[0].id);
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [anomalies, setAnomalies] = useState<AnomalyResult[]>(mockAnomalies);
  const [nlQuery, setNlQuery] = useState('');
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [queryHistory, setQueryHistory] = useState<string[]>([]);

  const handleForecast = () => {
    setForecast(getForecastData(selectedProduct));
  };

  const handleQuery = () => {
    if (!nlQuery.trim()) return;
    const result = processQuery(nlQuery);
    setQueryResult(result);
    setQueryHistory(prev => [nlQuery, ...prev.slice(0, 9)]);
    setNlQuery('');
  };

  const handleAnomalyAction = (id: string, status: 'approved' | 'dismissed') => {
    setAnomalies(prev => prev.map(a => a.id === id ? { ...a, status, reviewed_by: 'u1' } : a));
  };

  const chartData = forecast ? [
    ...forecast.historical.map(d => ({ ...d, type: 'historical' })),
    ...forecast.predicted.map(d => ({ ...d, type: 'predicted' })),
  ] : [];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Brain className="h-6 w-6" /> AI Insights
          </h1>
          <p className="text-muted-foreground">AI-powered demand forecasting, anomaly detection, and natural language queries</p>
        </div>

        <Tabs defaultValue="forecast">
          <TabsList className="flex-wrap">
            <TabsTrigger value="forecast"><TrendingUp className="h-4 w-4 mr-1" /> Forecasting</TabsTrigger>
            <TabsTrigger value="anomaly"><AlertTriangle className="h-4 w-4 mr-1" /> Anomalies</TabsTrigger>
            <TabsTrigger value="query"><MessageSquare className="h-4 w-4 mr-1" /> Query</TabsTrigger>
            <TabsTrigger value="guardrails"><Shield className="h-4 w-4 mr-1" /> Guardrails</TabsTrigger>
          </TabsList>

          {/* Demand Forecasting */}
          <TabsContent value="forecast" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Demand Forecasting</CardTitle>
                <CardDescription>Moving average model with 14-day prediction window</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                    <SelectTrigger className="flex-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {mockProducts.slice(0, 20).map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button onClick={handleForecast}><TrendingUp className="h-4 w-4 mr-1" /> Generate Forecast</Button>
                </div>

                {forecast && (
                  <div className="space-y-4">
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Area type="monotone" dataKey="quantity" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.1}
                          strokeDasharray={(d: any) => d?.type === 'predicted' ? '5 5' : '0'} />
                      </AreaChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <Card className="bg-muted/50"><CardContent className="p-3"><p className="text-sm text-muted-foreground">Confidence</p><p className="text-lg font-bold text-foreground">{(forecast.confidence * 100).toFixed(0)}%</p></CardContent></Card>
                      <Card className="bg-muted/50"><CardContent className="p-3"><p className="text-sm text-muted-foreground">Avg Daily Demand</p><p className="text-lg font-bold text-foreground">{Math.round(forecast.historical.reduce((s, h) => s + h.quantity, 0) / forecast.historical.length)} units</p></CardContent></Card>
                      <Card className="bg-muted/50"><CardContent className="p-3"><p className="text-sm text-muted-foreground">Status</p><Badge>Pending Review</Badge></CardContent></Card>
                    </div>
                    <Card className="border-primary/30 bg-primary/5">
                      <CardContent className="p-4">
                        <p className="text-sm font-medium text-foreground">📊 AI Recommendation</p>
                        <p className="text-sm text-muted-foreground mt-1">{forecast.recommendation}</p>
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" variant="outline"><CheckCircle className="h-4 w-4 mr-1" /> Approve</Button>
                          <Button size="sm" variant="outline"><XCircle className="h-4 w-4 mr-1" /> Dismiss</Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Anomaly Detection */}
          <TabsContent value="anomaly" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Anomaly Detection</CardTitle>
                <CardDescription>Rule-based & statistical anomaly detection with human-in-the-loop review</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {anomalies.map(a => (
                  <div key={a.id} className={`p-4 rounded-lg border ${
                    a.status === 'approved' ? 'border-green-500/30 bg-green-500/5' :
                    a.status === 'dismissed' ? 'border-muted bg-muted/30 opacity-60' :
                    a.severity === 'high' ? 'border-destructive/30 bg-destructive/5' :
                    'border-border'
                  }`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant={a.severity === 'high' ? 'destructive' : a.severity === 'medium' ? 'default' : 'secondary'}>
                            {a.severity}
                          </Badge>
                          <Badge variant="outline">{a.type.replace('_', ' ')}</Badge>
                          <Badge variant={a.status === 'approved' ? 'default' : a.status === 'dismissed' ? 'secondary' : 'outline'}>
                            {a.status === 'pending_review' ? <><Clock className="h-3 w-3 mr-1" />Pending Review</> :
                             a.status === 'approved' ? <><CheckCircle className="h-3 w-3 mr-1" />Approved</> :
                             <><XCircle className="h-3 w-3 mr-1" />Dismissed</>}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium text-foreground mt-2">{a.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">Detected: {new Date(a.detected_at).toLocaleString()}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {Object.entries(a.details).map(([k, v]) => (
                            <Badge key={k} variant="outline" className="text-xs">{k}: {String(v)}</Badge>
                          ))}
                        </div>
                      </div>
                      {a.status === 'pending_review' && (
                        <div className="flex flex-col gap-1 shrink-0">
                          <Button size="sm" variant="outline" className="text-xs" onClick={() => handleAnomalyAction(a.id, 'approved')}>
                            <CheckCircle className="h-3 w-3 mr-1" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" className="text-xs" onClick={() => handleAnomalyAction(a.id, 'dismissed')}>
                            <XCircle className="h-3 w-3 mr-1" /> Dismiss
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* NL Query */}
          <TabsContent value="query" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Conversational Query System</CardTitle>
                <CardDescription>Ask questions in natural language — queries are mapped to SQL and executed safely</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input placeholder="e.g., show low stock items, expiring products, top selling products..." value={nlQuery} onChange={e => setNlQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleQuery()} className="flex-1" />
                  <Button onClick={handleQuery}><Send className="h-4 w-4" /></Button>
                </div>

                {queryHistory.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {queryHistory.map((q, i) => (
                      <Badge key={i} variant="outline" className="cursor-pointer text-xs" onClick={() => { setNlQuery(q); }}>
                        {q}
                      </Badge>
                    ))}
                  </div>
                )}

                {queryResult && (
                  <div className="space-y-3">
                    <div className="p-3 rounded-md bg-muted/50">
                      <p className="text-xs text-muted-foreground font-mono">{queryResult.sql_generated}</p>
                    </div>
                    <p className="text-sm text-foreground">{queryResult.explanation}</p>
                    {queryResult.results.length > 0 && (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {queryResult.columns.map(col => <TableHead key={col}>{col}</TableHead>)}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {queryResult.results.map((row, i) => (
                            <TableRow key={i}>
                              {queryResult.columns.map(col => <TableCell key={col} className="text-foreground">{String(row[col] ?? '')}</TableCell>)}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                    <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />AI Output — Pending Review</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Guardrails */}
          <TabsContent value="guardrails" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">AI Guardrails & Safety</CardTitle>
                <CardDescription>Controls to ensure safe, auditable AI operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Sensitive Data Protection', desc: 'Patient data and personal information are never exposed to AI models', status: 'Active' },
                  { label: 'AI Output Logging', desc: 'All AI-generated outputs are logged with timestamps and model info', status: 'Active' },
                  { label: 'Human-in-the-Loop', desc: 'Critical recommendations require human approval before execution', status: 'Active' },
                  { label: 'Query Sanitization', desc: 'Natural language queries are sanitized before SQL generation', status: 'Active' },
                  { label: 'Rate Limiting', desc: 'AI API calls are rate-limited to prevent abuse', status: 'Active' },
                  { label: 'Bias Monitoring', desc: 'Demand forecasting models are monitored for prediction bias', status: 'Active' },
                ].map((g, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                    <Shield className="h-5 w-5 text-primary shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{g.label}</p>
                      <p className="text-xs text-muted-foreground">{g.desc}</p>
                    </div>
                    <Badge variant="secondary" className="shrink-0">{g.status}</Badge>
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

export default AIInsights;
