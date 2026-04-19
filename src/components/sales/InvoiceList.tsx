import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth, handleFirestoreError } from '../../contexts/AuthContext';
import { Invoice } from '../../types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, FileText, Calendar, User, ArrowRight } from 'lucide-react';
import { CurrencyDisplay } from '../shared/CurrencyDisplay';
import { format } from 'date-fns';

export const InvoiceList: React.FC<{ onNewInvoice: () => void }> = ({ onNewInvoice }) => {
  const { profile } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.shopId) return;

    const q = query(
      collection(db, `shops/${profile.shopId}/invoices`),
      orderBy('date', 'desc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const invs: Invoice[] = [];
      snapshot.forEach((doc) => {
        invs.push({ id: doc.id, ...doc.data() } as Invoice);
      });
      setInvoices(invs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, 'list', `shops/${profile.shopId}/invoices`);
    });

    return unsubscribe;
  }, [profile?.shopId]);

  const filteredInvoices = invoices.filter(inv => 
    inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: Invoice['status']) => {
    switch (status) {
      case 'paid': return <Badge className="bg-emerald-500">Paid</Badge>;
      case 'partially_paid': return <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">Partial</Badge>;
      case 'overdue': return <Badge variant="destructive">Overdue</Badge>;
      default: return <Badge variant="secondary">Draft</Badge>;
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Sales & Invoices</h1>
          <p className="text-slate-500 mt-1">Manage transactions and customer payments.</p>
        </div>
        
        <Button size="lg" className="shadow-lg shadow-primary/20" onClick={onNewInvoice}>
          <Plus className="mr-2 h-5 w-5" /> New Invoice
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white border-slate-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <CurrencyDisplay amount={invoices.reduce((acc, curr) => acc + curr.total, 0)} size="lg" />
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Payments Received</CardTitle>
          </CardHeader>
          <CardContent>
            <CurrencyDisplay amount={invoices.reduce((acc, curr) => acc + curr.amountPaid, 0)} size="lg" className="text-emerald-600" />
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Owed (Credit)</CardTitle>
          </CardHeader>
          <CardContent>
            <CurrencyDisplay amount={invoices.reduce((acc, curr) => acc + (curr.total - curr.amountPaid), 0)} size="lg" className="text-red-500" />
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search invoices..." 
              className="pl-10"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Invoice #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInvoices.map((inv) => (
              <TableRow key={inv.id} className="hover:bg-slate-50/50">
                <TableCell className="font-mono text-xs font-bold">{inv.invoiceNo}</TableCell>
                <TableCell>
                  <div className="flex items-center">
                    <User className="h-3 w-3 mr-2 text-slate-400" />
                    {inv.customerName}
                  </div>
                </TableCell>
                <TableCell className="text-slate-500 text-sm">
                  {format(inv.date, 'dd MMM, yyyy')}
                </TableCell>
                <TableCell>
                  <CurrencyDisplay amount={inv.total} size="sm" />
                </TableCell>
                <TableCell>
                  <CurrencyDisplay amount={inv.amountPaid} size="sm" className="text-slate-500" />
                </TableCell>
                <TableCell>{getStatusBadge(inv.status)}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/5">
                    View <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {!loading && filteredInvoices.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="h-64 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <FileText className="h-12 w-12 mb-2 opacity-20" />
                    <p>No invoices found.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
};
