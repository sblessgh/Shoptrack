import React, { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { Login } from './components/auth/Login';
import { Onboarding } from './components/auth/Onboarding';
import { Sidebar } from './components/layout/Sidebar';
import { BottomNav } from './components/layout/BottomNav';
import { Skeleton } from '@/components/ui/skeleton';

import { Dashboard } from './components/dashboard/Dashboard';
import { InventoryList } from './components/inventory/InventoryList';
import { InvoiceList } from './components/sales/InvoiceList';
import { CreateInvoice } from './components/sales/CreateInvoice';

const Expenses = () => <div className="p-8"><h2 className="text-3xl font-bold">Expenses</h2><p className="text-muted-foreground mt-2 italic">Expense tracking module coming soon in the next update.</p></div>;
const Customers = () => <div className="p-8"><h2 className="text-3xl font-bold">Customers</h2><p className="text-muted-foreground mt-2 italic">Customer management module coming soon.</p></div>;
const Suppliers = () => <div className="p-8"><h2 className="text-3xl font-bold">Suppliers</h2><p className="text-muted-foreground mt-2 italic">Supplier tracking module coming soon.</p></div>;

export default function App() {
  const { user, profile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 bg-primary/20 rounded-2xl animate-pulse" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
    );
  }

  if (!user) return <Login />;
  if (!profile) return <Onboarding />;

  if (isCreatingInvoice) {
    return <CreateInvoice onBack={() => setIsCreatingInvoice(false)} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'sales': return <InvoiceList onNewInvoice={() => setIsCreatingInvoice(true)} />;
      case 'inventory': return <InventoryList />;
      case 'expenses': return <Expenses />;
      case 'customers': return <Customers />;
      case 'suppliers': return <Suppliers />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="flex-1 pb-20 md:pb-0 h-screen overflow-y-auto">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-6 py-4 md:hidden">
          <h1 className="font-bold text-lg text-slate-900 tracking-tight">ShopTrack GH</h1>
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-xs font-bold text-primary">{user.displayName?.[0]}</span>
          </div>
        </header>
        
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
