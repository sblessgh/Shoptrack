import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, doc, runTransaction } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth, handleFirestoreError } from '../../contexts/AuthContext';
import { Product, Customer, Invoice, InvoiceLineItem } from '../../types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Search, Plus, Minus, Trash2, ArrowLeft, ShoppingCart, UserPlus, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { CurrencyDisplay } from '../shared/CurrencyDisplay';
import { Separator } from '@/components/ui/separator';

export const CreateInvoice: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { profile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<InvoiceLineItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profile?.shopId) return;
    const q = query(collection(db, `shops/${profile.shopId}/products`));
    return onSnapshot(q, (snapshot) => {
      const prods: Product[] = [];
      snapshot.forEach((doc) => {
        prods.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(prods);
    });
  }, [profile?.shopId]);

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      if (existing.quantity >= product.stockLevel) {
        toast.error('Insufficient stock');
        return;
      }
      setCart(cart.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.unitPrice }
          : item
      ));
    } else {
      if (product.stockLevel <= 0) {
        toast.error('Product is out of stock');
        return;
      }
      setCart([...cart, {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.sellingPrice,
        total: product.sellingPrice
      }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.productId === productId) {
        const product = products.find(p => p.id === productId);
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        if (product && newQty > product.stockLevel) {
          toast.error('Insufficient stock');
          return item;
        }
        return { ...item, quantity: newQty, total: newQty * item.unitPrice };
      }
      return item;
    }));
  };

  const subtotal = cart.reduce((acc, curr) => acc + curr.total, 0);
  const total = subtotal - discount;

  const handleCreateInvoice = async () => {
    if (!profile?.shopId || cart.length === 0) return;
    setLoading(true);

    try {
      await runTransaction(db, async (transaction) => {
        // 1. Double check stock for all items
        for (const item of cart) {
          const productRef = doc(db, `shops/${profile.shopId}/products`, item.productId);
          const productDoc = await transaction.get(productRef);
          if (!productDoc.exists()) throw new Error(`Product ${item.productName} not found`);
          const currentStock = productDoc.data().stockLevel;
          if (currentStock < item.quantity) throw new Error(`Insufficient stock for ${item.productName}`);
          
          // Deduct stock
          transaction.update(productRef, {
            stockLevel: currentStock - item.quantity,
            updatedAt: Date.now()
          });

          // Log transaction
          const txRef = doc(collection(db, `shops/${profile.shopId}/stock_transactions`));
          transaction.set(txRef, {
            productId: item.productId,
            type: 'out',
            quantity: item.quantity,
            note: `Sold in invoice`,
            date: Date.now(),
            createdAt: Date.now()
          });
        }

        // 2. Create invoice
        const invoiceNo = `INV-${Date.now().toString().slice(-6)}`;
        const invoiceRef = doc(collection(db, `shops/${profile.shopId}/invoices`));
        transaction.set(invoiceRef, {
          invoiceNo,
          date: Date.now(),
          customerId: 'walk-in',
          customerName,
          lineItems: cart,
          subtotal,
          discount,
          tax: 0,
          total,
          status: amountPaid >= total ? 'paid' : amountPaid > 0 ? 'partially_paid' : 'sent',
          amountPaid,
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
      });

      toast.success('Invoice created successfully!');
      onBack();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create invoice');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-screen md:h-auto md:p-8 bg-slate-50">
      <div className="p-4 flex items-center justify-between md:mb-6">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Sales
        </Button>
        <h1 className="text-xl font-bold md:text-3xl">New Sale</h1>
      </div>

      <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-3 gap-6 px-4 pb-4">
        {/* Left: Product Selection */}
        <div className="lg:col-span-2 flex flex-col gap-4 overflow-hidden">
          <Card className="flex flex-col bg-white border-slate-200 h-full">
            <CardHeader className="p-4 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Search products or scan barcode..." 
                  className="pl-10 h-12 text-lg"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  autoFocus
                />
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 p-2">
                {filteredProducts.map(product => (
                  <button
                    key={product.id}
                    disabled={product.stockLevel <= 0}
                    onClick={() => addToCart(product)}
                    className="flex flex-col items-start p-3 text-left border border-slate-100 rounded-xl bg-white hover:border-primary hover:shadow-md transition-all group disabled:opacity-50 disabled:grayscale"
                  >
                    <div className="text-xs font-bold text-slate-400 mb-1 font-mono uppercase truncate w-full">{product.sku || 'ITEM'}</div>
                    <div className="font-semibold text-slate-900 line-clamp-2 min-h-[2.5rem] mb-2">{product.name}</div>
                    <div className="mt-auto flex items-center justify-between w-full">
                      <CurrencyDisplay amount={product.sellingPrice} size="sm" className="text-primary font-bold" />
                      <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${product.stockLevel <= 5 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                        {product.stockLevel}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Cart & Summary */}
        <div className="flex flex-col gap-4 overflow-hidden h-full">
          <Card className="flex flex-col bg-white border-slate-200 h-full shadow-lg">
            <CardHeader className="p-4 bg-slate-900 text-white rounded-t-xl shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center">
                  <ShoppingCart className="mr-2 h-5 w-5" /> Current Sale
                </CardTitle>
                <div className="bg-white/20 px-2 py-1 rounded text-xs font-bold">
                  {cart.length} Items
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 flex-1 overflow-y-auto space-y-4">
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-widest text-slate-400">Customer</Label>
                <div className="flex gap-2">
                  <Input 
                    value={customerName} 
                    onChange={e => setCustomerName(e.target.value)}
                    placeholder="Customer Name"
                    className="flex-1"
                  />
                  <Button variant="outline" size="icon"><UserPlus className="h-4 w-4" /></Button>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="space-y-3">
                {cart.map(item => (
                  <div key={item.productId} className="flex justify-between items-start group">
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="text-sm font-semibold truncate text-slate-900">{item.productName}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                        <CurrencyDisplay amount={item.unitPrice} size="sm" showSymbol={false} /> × {item.quantity}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <CurrencyDisplay amount={item.total} size="sm" className="font-bold" />
                      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
                        <button onClick={() => updateQuantity(item.productId, -1)} className="p-1 hover:bg-white rounded shadow-sm"><Minus className="h-3 w-3" /></button>
                        <span className="text-xs font-bold px-1 w-4 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.productId, 1)} className="p-1 hover:bg-white rounded shadow-sm"><Plus className="h-3 w-3" /></button>
                        <button onClick={() => removeFromCart(item.productId)} className="p-1 hover:bg-white text-red-500 rounded ml-1"><Trash2 className="h-3 w-3" /></button>
                      </div>
                    </div>
                  </div>
                ))}
                {cart.length === 0 && (
                  <div className="text-center py-12 text-slate-400">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-10" />
                    <p className="text-sm">Cart is empty</p>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="p-4 bg-slate-50 border-t flex flex-col gap-4 shrink-0 rounded-b-xl">
              <div className="space-y-2 w-full">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <CurrencyDisplay amount={subtotal} size="sm" />
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Discount (₵)</span>
                  <Input 
                    type="number" 
                    value={discount} 
                    onChange={e => setDiscount(parseFloat(e.target.value) || 0)}
                    className="w-20 h-8 text-right font-mono"
                  />
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <span className="text-lg font-bold">Total</span>
                  <CurrencyDisplay amount={total} size="lg" className="text-primary font-black" />
                </div>
              </div>

              <div className="space-y-1.5 w-full">
                <Label className="text-[10px] uppercase text-slate-400 font-bold">Amount Paid (₵)</Label>
                <div className="flex gap-2">
                   <Input 
                      type="number" 
                      value={amountPaid} 
                      onChange={e => setAmountPaid(parseFloat(e.target.value) || 0)}
                      className="text-xl font-bold font-mono h-12"
                      placeholder="0.00"
                    />
                    <Button variant="outline" className="h-12" onClick={() => setAmountPaid(total)}>Full</Button>
                </div>
              </div>

              <Button 
                className="w-full h-14 text-lg font-bold shadow-xl shadow-primary/30" 
                size="lg"
                disabled={loading || cart.length === 0}
                onClick={handleCreateInvoice}
              >
                {loading ? 'Processing...' : (
                  <span className="flex items-center">
                    Complete Transaction <CheckCircle2 className="ml-2 h-5 w-5" />
                  </span>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};
