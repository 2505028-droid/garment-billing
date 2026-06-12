// src/types/customer.ts
// Add these to your existing types file or create new

export interface Customer {
  id: string;
  customer_name: string;
  mobile: string;
  address: string | null;
  gstin: string | null;
  total_orders: number;
  total_spent: number;
  created_at: string;
}

export interface CustomerInvoice {
  id: string;
  invoice_number: string;
  date: string;
  total_amount: number;
  customer_name: string;
  mobile: string;
  address: string | null;
  gstin: string | null;
  payment_method: string | null;
  status: string | null;
}

export interface UpsertCustomerParams {
  mobile: string;
  customer_name: string;
  address: string;
  gstin: string;
  invoice_total: number;
}