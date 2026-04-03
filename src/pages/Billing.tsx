import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mockProducts, mockSales } from '@/data/mockData';
import { Search, ShoppingCart, Plus, Minus, Trash2, Printer, Receipt } from 'lucide-react';
import type { SaleItem, Sale } from '@/types';

const Billing = () => {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<Sale['payment_method']>('cash');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discount, setDiscount] = useState(0);
  const [showInvoice, setShowInvoice] = useState(false);
  const [lastInvoice, setLastInvoice] = useState<Sale | null>(null);

  const filteredProducts = useMemo(() => {
    if (!search) return mockProducts.slice(0, 20);
    const q = search.toLowerCase();
    return mockProducts.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)).slice(0, 20);
  }, [search]);

  const subtotal = cart.reduce((s, item) => s + item.total, 0);
  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const total = parseFloat((subtotal + tax - discount).toFixed(2));

  const addToCart = (product: typeof mockProducts[0]) => {
    setCart(prev => {
      const existing = prev.find(i => i.product_id === product.id);
      if (existing) {
        return prev.map(i => i.product_id === product.id
          ? { ...i, quantity: i.quantity + 1, total: parseFloat(((i.quantity + 1) * i.unit_price).toFixed(2)) }
          : i
        );
      }
      return [...prev, {
        product_id: product.id, product_name: product.name, sku: product.sku,
        quantity: 1, unit_price: product.unit_price, discount: 0,
        total: product.unit_price,
      }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.product_id !== productId) return i;
      const newQty = Math.max(0, i.quantity + delta);
      return newQty === 0 ? null! : { ...i, quantity: newQty, total: parseFloat((newQty * i.unit_price).toFixed(2)) };
    }).filter(Boolean));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(i => i.product_id !== productId));
  };

  const completeSale = () => {
    if (cart.length === 0) return;
    const sale: Sale = {
      id: `sale-new-${Date.now()}`,
      invoice_number: `INV-${String(mockSales.length + 1).padStart(6, '0')}`,
      store_id: 's1',
      cashier_id: 'u3',
      items: cart,
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax,
      discount,
      total,
      payment_method: paymentMethod,
      customer_name: customerName || 'Walk-in Customer',
      customer_phone: customerPhone,
      created_at: new Date().toISOString(),
    };
    setLastInvoice(sale);
    setShowInvoice(true);
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setDiscount(0);
  };

  const recentSales = mockSales.slice(0, 20);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Billing / POS</h1>
          <p className="text-muted-foreground">Create sales and manage transactions</p>
        </div>

        <Tabs defaultValue="pos">
          <TabsList>
            <TabsTrigger value="pos">Point of Sale</TabsTrigger>
            <TabsTrigger value="history">Transaction History</TabsTrigger>
          </TabsList>

          <TabsContent value="pos">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Product Search */}
              <div className="lg:col-span-3 space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search products by name or SKU..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {filteredProducts.map(product => (
                    <Card key={product.id} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => addToCart(product)}>
                      <CardContent className="p-3">
                        <p className="text-sm font-medium text-foreground truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sku}</p>
                        <p className="text-sm font-bold text-primary mt-1">${product.unit_price.toFixed(2)}</p>
                        {product.requires_prescription && <Badge variant="outline" className="text-xs mt-1">Rx</Badge>}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Cart */}
              <div className="lg:col-span-2">
                <Card className="sticky top-4">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4" /> Cart ({cart.length} items)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {cart.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">Add products to cart</p>
                    ) : (
                      <div className="space-y-2 max-h-[300px] overflow-auto">
                        {cart.map(item => (
                          <div key={item.product_id} className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{item.product_name}</p>
                              <p className="text-xs text-muted-foreground">${item.unit_price.toFixed(2)} each</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateQty(item.product_id, -1)}>
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="text-sm font-medium w-6 text-center text-foreground">{item.quantity}</span>
                              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateQty(item.product_id, 1)}>
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <p className="text-sm font-medium w-16 text-right text-foreground">${item.total.toFixed(2)}</p>
                            <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => removeFromCart(item.product_id)}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}

                    <Separator />

                    <div className="space-y-2">
                      <Input placeholder="Customer Name" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                      <Input placeholder="Phone Number" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
                      <Select value={paymentMethod} onValueChange={(v: any) => setPaymentMethod(v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="card">Card</SelectItem>
                          <SelectItem value="upi">UPI</SelectItem>
                          <SelectItem value="insurance">Insurance</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="flex items-center gap-2">
                        <Input type="number" placeholder="Discount" value={discount || ''} onChange={e => setDiscount(Number(e.target.value))} className="flex-1" />
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                      <div className="flex justify-between text-muted-foreground"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
                      {discount > 0 && <div className="flex justify-between text-destructive"><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
                      <Separator />
                      <div className="flex justify-between font-bold text-lg text-foreground"><span>Total</span><span>${total.toFixed(2)}</span></div>
                    </div>

                    <Button className="w-full" onClick={completeSale} disabled={cart.length === 0}>
                      <Receipt className="h-4 w-4 mr-2" /> Complete Sale
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader><CardTitle className="text-base">Recent Transactions</CardTitle></CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice</TableHead>
                      <TableHead className="hidden sm:table-cell">Customer</TableHead>
                      <TableHead className="hidden md:table-cell">Items</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="hidden sm:table-cell">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentSales.map(sale => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-medium text-foreground">{sale.invoice_number}</TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground">{sale.customer_name}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground">{sale.items.length} items</TableCell>
                        <TableCell><Badge variant="outline" className="capitalize">{sale.payment_method}</Badge></TableCell>
                        <TableCell className="text-right font-medium text-foreground">${sale.total.toFixed(2)}</TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground">{new Date(sale.created_at).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Invoice Dialog */}
        <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Invoice Generated</DialogTitle></DialogHeader>
            {lastInvoice && (
              <div className="space-y-4">
                <div className="text-center border-b border-border pb-3">
                  <h3 className="text-lg font-bold text-foreground">💊 PharmaOps</h3>
                  <p className="text-xs text-muted-foreground">{lastInvoice.invoice_number}</p>
                  <p className="text-xs text-muted-foreground">{new Date(lastInvoice.created_at).toLocaleString()}</p>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="text-foreground"><span className="text-muted-foreground">Customer:</span> {lastInvoice.customer_name}</p>
                  <p className="text-foreground"><span className="text-muted-foreground">Payment:</span> {lastInvoice.payment_method.toUpperCase()}</p>
                </div>
                <Separator />
                <div className="space-y-1">
                  {lastInvoice.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-foreground">{item.product_name} × {item.quantity}</span>
                      <span className="text-foreground">${item.total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <Separator />
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>${lastInvoice.subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between text-muted-foreground"><span>Tax</span><span>${lastInvoice.tax.toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold text-foreground"><span>Total</span><span>${lastInvoice.total.toFixed(2)}</span></div>
                </div>
                <Button className="w-full" variant="outline" onClick={() => window.print()}>
                  <Printer className="h-4 w-4 mr-2" /> Print Invoice
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default Billing;
