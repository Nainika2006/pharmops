import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fetchInventory } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { mockProducts, mockStores, mockTransfers } from '@/data/mockData';
import { Plus, Search, AlertTriangle, ArrowRightLeft, Package, Edit, Trash2 } from 'lucide-react';
import type { InventoryItem, Product, StockTransfer } from '@/types';

const Inventory = () => {
  const { hasRole } = useAuth();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const loadInventory = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      setInventory(await fetchInventory());
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Unable to load inventory');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void loadInventory(); }, [loadInventory]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transfers, setTransfers] = useState<StockTransfer[]>(mockTransfers);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);

  const categories = useMemo(() => [...new Set(inventory.map(item => item.product?.category).filter((value): value is string => Boolean(value)))], [inventory]);

  const filteredInventory = useMemo(() => {
    let items = inventory;
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(i => i.product?.name.toLowerCase().includes(q) || i.product?.sku.toLowerCase().includes(q) || i.batch_number.toLowerCase().includes(q));
    }
    if (categoryFilter !== 'all') items = items.filter(i => i.product?.category === categoryFilter);
    if (statusFilter === 'low_stock') items = items.filter(i => i.quantity <= i.reorder_level);
    if (statusFilter === 'expiring') {
      const threshold = Date.now() + 30 * 86400000;
      items = items.filter(i => new Date(i.expiry_date).getTime() < threshold);
    }
    return items;
  }, [inventory, search, categoryFilter, statusFilter]);

  const lowStockCount = inventory.filter(i => i.quantity <= i.reorder_level).length;
  const expiringCount = inventory.filter(i => new Date(i.expiry_date).getTime() - Date.now() < 30 * 86400000).length;
  const skuCount = new Set(inventory.map(item => item.product_id)).size;

  const getExpiryBadge = (date: string) => {
    const days = Math.floor((new Date(date).getTime() - Date.now()) / 86400000);
    if (days < 0) return <Badge variant="destructive">Expired</Badge>;
    if (days < 30) return <Badge variant="destructive">Expires in {days}d</Badge>;
    if (days < 90) return <Badge className="bg-yellow-500/20 text-yellow-700 border-yellow-500/30">Expires in {days}d</Badge>;
    return <Badge variant="secondary">{date}</Badge>;
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Inventory Management</h1>
            <p className="text-muted-foreground">Manage products, batches, and stock levels</p>
          </div>
          {hasRole('admin', 'supervisor', 'pharmacist') && (
            <div className="flex gap-2">
              <Button onClick={() => setShowTransferModal(true)} variant="outline" size="sm">
                <ArrowRightLeft className="h-4 w-4 mr-1" /> Transfer Stock
              </Button>
              <Button onClick={() => setShowAddModal(true)} size="sm">
                <Plus className="h-4 w-4 mr-1" /> Add Product
              </Button>
            </div>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card><CardContent className="p-4"><p className="text-2xl font-bold text-foreground">{filteredInventory.length}</p><p className="text-xs text-muted-foreground">Total Items</p></CardContent></Card>
          <Card className={lowStockCount > 0 ? 'border-destructive/50' : ''}><CardContent className="p-4"><p className="text-2xl font-bold text-destructive">{lowStockCount}</p><p className="text-xs text-muted-foreground">Low Stock</p></CardContent></Card>
          <Card className={expiringCount > 0 ? 'border-destructive/50' : ''}><CardContent className="p-4"><p className="text-2xl font-bold text-destructive">{expiringCount}</p><p className="text-xs text-muted-foreground">Expiring Soon</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-2xl font-bold text-foreground">{skuCount}</p><p className="text-xs text-muted-foreground">Total SKUs</p></CardContent></Card>
        </div>

        <Tabs defaultValue="inventory">
          <TabsList>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="transfers">Stock Transfers</TabsTrigger>
            <TabsTrigger value="alerts">Stock Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by name, SKU, or batch..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px]"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="low_stock">Low Stock</SelectItem>
                  <SelectItem value="expiring">Expiring Soon</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {apiError && <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{apiError} <Button variant="outline" size="sm" className="ml-2" onClick={() => void loadInventory()}>Retry</Button></div>}
            {loading && <p className="text-sm text-muted-foreground">Loading inventory from the server...</p>}
            {/* Table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead className="hidden md:table-cell">SKU</TableHead>
                      <TableHead className="hidden lg:table-cell">Store</TableHead>
                      <TableHead>Batch</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="hidden sm:table-cell">Expiry</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="hidden md:table-cell">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {!loading && !apiError && filteredInventory.length === 0 && <TableRow><TableCell colSpan={8} className="py-8 text-center text-muted-foreground">No inventory records found in the database.</TableCell></TableRow>}
                    {filteredInventory.slice(0, 50).map(item => (
                      <TableRow key={item.id} className={item.quantity <= item.reorder_level ? 'bg-destructive/5' : ''}>
                        <TableCell className="font-medium text-foreground">{item.product?.name}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground">{item.product?.sku}</TableCell>
                        <TableCell className="hidden lg:table-cell text-muted-foreground">{item.store?.name ?? item.store_id}</TableCell>
                        <TableCell className="text-muted-foreground">{item.batch_number}</TableCell>
                        <TableCell className="text-right">
                          <span className={item.quantity <= item.reorder_level ? 'text-destructive font-medium' : 'text-foreground'}>{item.quantity}</span>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">{getExpiryBadge(item.expiry_date)}</TableCell>
                        <TableCell className="text-right text-foreground">${item.selling_price.toFixed(2)}</TableCell>
                        <TableCell className="hidden md:table-cell">
                          {item.quantity <= item.reorder_level ? (
                            <Badge variant="destructive">Low Stock</Badge>
                          ) : (
                            <Badge variant="secondary">In Stock</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredInventory.length > 50 && (
                  <p className="text-center text-sm text-muted-foreground py-3">Showing 50 of {filteredInventory.length} items</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="transfers" className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Stock Transfer History</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>From</TableHead>
                      <TableHead>To</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden sm:table-cell">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transfers.map(t => (
                      <TableRow key={t.id}>
                        <TableCell className="text-foreground">{mockProducts.find(p => p.id === t.product_id)?.name}</TableCell>
                        <TableCell className="text-muted-foreground">{mockStores.find(s => s.id === t.from_store_id)?.name}</TableCell>
                        <TableCell className="text-muted-foreground">{mockStores.find(s => s.id === t.to_store_id)?.name}</TableCell>
                        <TableCell className="text-right text-foreground">{t.quantity}</TableCell>
                        <TableCell>
                          <Badge variant={t.status === 'completed' ? 'secondary' : t.status === 'pending' ? 'outline' : 'default'}>
                            {t.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground">{new Date(t.created_at).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-4">
            <div className="space-y-3">
              {inventory.filter(i => i.quantity <= i.reorder_level).slice(0, 20).map(item => (
                <Card key={item.id} className="border-destructive/30">
                  <CardContent className="p-4 flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{item.product?.name}</p>
                      <p className="text-sm text-muted-foreground">{item.store?.name ?? item.store_id} — Batch: {item.batch_number}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-medium text-destructive">{item.quantity} remaining</p>
                      <p className="text-xs text-muted-foreground">Reorder at: {item.reorder_level}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Add Product Dialog */}
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Product Name</Label><Input placeholder="e.g. Paracetamol 500mg" /></div>
              <div className="space-y-2"><Label>SKU</Label><Input placeholder="SKU-00001" /></div>
              <div className="space-y-2"><Label>Category</Label>
                <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Manufacturer</Label><Input placeholder="PharmaCorp" /></div>
              <div className="space-y-2"><Label>Batch Number</Label><Input placeholder="BATCH-0001" /></div>
              <div className="space-y-2"><Label>Quantity</Label><Input type="number" placeholder="100" /></div>
              <div className="space-y-2"><Label>Cost Price</Label><Input type="number" step="0.01" placeholder="5.00" /></div>
              <div className="space-y-2"><Label>Selling Price</Label><Input type="number" step="0.01" placeholder="9.99" /></div>
              <div className="space-y-2"><Label>Expiry Date</Label><Input type="date" /></div>
              <div className="space-y-2"><Label>Store</Label>
                <Select><SelectTrigger><SelectValue placeholder="Select store" /></SelectTrigger>
                  <SelectContent>{mockStores.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button onClick={() => setShowAddModal(false)}>Add Product</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Stock Transfer Dialog */}
        <Dialog open={showTransferModal} onOpenChange={setShowTransferModal}>
          <DialogContent>
            <DialogHeader><DialogTitle>Transfer Stock</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Product</Label>
                <Select><SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                  <SelectContent>{mockProducts.slice(0, 20).map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>From Store</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Source" /></SelectTrigger>
                    <SelectContent>{mockStores.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>To Store</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Destination" /></SelectTrigger>
                    <SelectContent>{mockStores.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2"><Label>Quantity</Label><Input type="number" placeholder="Enter quantity" /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowTransferModal(false)}>Cancel</Button>
              <Button onClick={() => setShowTransferModal(false)}>Initiate Transfer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default Inventory;
