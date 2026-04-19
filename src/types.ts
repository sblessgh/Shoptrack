/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  uid: string;
  email: string;
  displayName?: string;
  role: 'owner' | 'manager' | 'cashier' | 'accountant';
  shopName: string;
  shopId: string;
  createdAt: number;
  updatedAt: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  unit: string;
  stockLevel: number;
  lowStockThreshold: number;
  createdAt: number;
  updatedAt: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  location: string;
  notes: string;
  balance: number; // Positive means they owe the shop
  createdAt: number;
  updatedAt: number;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  company: string;
  balance: number; // Positive means the shop owes the supplier
  createdAt: number;
  updatedAt: number;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'partially_paid' | 'overdue';

export interface InvoiceLineItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  date: number;
  customerId: string;
  customerName: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: InvoiceStatus;
  amountPaid: number;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Expense {
  id: string;
  amount: number;
  category: string;
  date: number;
  description: string;
  receiptPhoto?: string;
  createdAt: number;
  updatedAt: number;
}

export type StockTransactionType = 'in' | 'out' | 'adjustment';

export interface StockTransaction {
  id: string;
  productId: string;
  type: StockTransactionType;
  quantity: number;
  note: string;
  date: number;
  createdAt: number;
}
