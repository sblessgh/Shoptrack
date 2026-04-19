import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where, Timestamp, limit, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Invoice, Product, Expense } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyDisplay } from '../shared/CurrencyDisplay';
import { TrendingUp, TrendingDown, Package, AlertCircle, ShoppingBag, Receipt } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    todaySales: 0,
    outstandingInvoices: 0,
    outstandingValue: 0,
    lowStockCount: 0,
    totalStockValue: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [recentSales, setRecentSales] = useState<Invoice[]>([]);

  useEffect(() => {
    if (!profile?.shopId) return;

    // Fetch products for stock info
    const pSub = onSnapshot(query(collection(db, `shops/${profile.shopId}/products`)), (snap) => {
      let low = 0;
      let value = 0;
      snap.forEach(d => {
        const p = d.data() as Product;
        if (p.stockLevel <= p.lowStockThreshold) low++;
        value += p.stockLevel * p.costPrice;
      });
      setStats(prev => ({ ...prev, lowStockCount: low, totalStockValue: value }));
    });

    // Fetch invoices for sales stats
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const iSub = onSnapshot(query(collection(db, `shops/${profile.shopId}/invoices`), orderBy('date', 'desc'), limit(50)), (snap) => {
      let todayS = 0;
      let unpaidCount = 0;
      let unpaidVal = 0;
      const recent: Invoice[] = [];
      const dailyMap: any = {};

      snap.forEach(d => {
        const invoice = { id: d.id, ...d.data() } as Invoice;
        if (invoice.date >= startOfDay.getTime()) {
          todayS += invoice.total;
        }
        if (invoice.status !== 'paid') {
          unpaidCount++;
          unpaidVal += (invoice.total - invoice.amountPaid);
        }
        if (recent.length < 5) recent.push(invoice);

        // Chart data grouping (last 7 days)
        const dateKey = new Date(invoice.date).toLocaleDateString('en-US', { weekday: 'short' });
        dailyMap[dateKey] = (dailyMap[dateKey] || 0) + invoice.total;
      });

      setStats(prev => ({ 
        ...prev, 
        todaySales: todayS, 
        outstandingInvoices: unpaidCount, 
        outstandingValue: unpaidVal 
      }));
      setRecentSales(recent);

      // Convert map to chart-friendly array
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toLocaleDateString('en-US', { weekday: 'short' });
        last7Days.push({ name: key, sales: dailyMap[key] || 0 });
      }
      setChartData(last7Days);
    });

    return () => {
      pSub();
      iSub();
    };
  }, [profile?.shopId]);

  return (
    <div className="p-4 md:p-8 space-y-8 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Real-time overview of {profile?.shopName}.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm flex items-center gap-3">
           <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
           <span className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-none">Live Syncing</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-none text-white shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-widest flex items-center justify-between">
              Today's Sales <TrendingUp className="h-4 w-4 text-emerald-400" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CurrencyDisplay amount={stats.todaySales} size="xl" className="text-white" />
            <div className="text-[10px] text-slate-400 mt-2 font-medium uppercase tracking-tight">Updated seconds ago</div>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-widest flex items-center justify-between">
              Outstanding Credit <Receipt className="h-4 w-4 text-red-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CurrencyDisplay amount={stats.outstandingValue} size="xl" />
            <div className="text-[10px] text-slate-500 mt-2 font-medium uppercase tracking-tight">From {stats.outstandingInvoices} unpaid invoices</div>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-widest flex items-center justify-between">
              Low Stock Items <AlertCircle className={`h-4 w-4 ${stats.lowStockCount > 0 ? 'text-amber-500' : 'text-slate-200'}`} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{stats.lowStockCount}</div>
            <div className="text-[10px] text-slate-500 mt-2 font-medium uppercase tracking-tight">Need urgent attention</div>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-widest flex items-center justify-between">
              Stock Valuation <Package className="h-4 w-4 text-primary" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CurrencyDisplay amount={stats.totalStockValue} size="xl" />
            <div className="text-[10px] text-slate-500 mt-2 font-medium uppercase tracking-tight">Total value at cost</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Chart */}
        <Card className="lg:col-span-2 bg-white border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Sales Performance (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val) => `₵${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`₵${value.toLocaleString()}`, 'Sales']}
                />
                <Area type="monotone" dataKey="sales" stroke="#0f172a" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-white border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Recent Sales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentSales.map((sale) => (
              <div key={sale.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-primary/5 transition-colors">
                    <ShoppingBag className="h-5 w-5 text-slate-400 group-hover:text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{sale.customerName}</div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-tighter">{new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {sale.invoiceNo}</div>
                  </div>
                </div>
                <CurrencyDisplay amount={sale.total} size="sm" className="font-bold" />
              </div>
            ))}
            {recentSales.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <p className="text-sm">No sales recorded today.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
