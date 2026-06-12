// src/services/customerService.ts
import { supabase } from '../lib/supabase';
import type {
  Customer,
  CustomerInvoice,
  UpsertCustomerParams
} from '../types/customer';

// ─── Upsert customer via DB function ────────────────────────────────────────
export async function upsertCustomer(params: UpsertCustomerParams): Promise<string | null> {
  const { data, error } = await supabase.rpc('upsert_customer_stats', {
    p_mobile:        params.mobile,
    p_customer_name: params.customer_name,
    p_address:       params.address,
    p_gstin:         params.gstin,
    p_invoice_total: params.invoice_total,
  });

  if (error) {
    console.error('upsertCustomer error:', error);
    return null;
  }
  return data as string;
}

// ─── Fetch all customers (sorted by total_spent desc) ────────────────────────
export async function fetchAllCustomers(): Promise<Customer[]> {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('total_spent', { ascending: false });

  if (error) {
    console.error('fetchAllCustomers error:', error);
    return [];
  }
  return data as Customer[];
}

// ─── Search customers by name or mobile ─────────────────────────────────────
export async function searchCustomers(query: string): Promise<Customer[]> {
  if (!query.trim()) return fetchAllCustomers();

  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .or(`customer_name.ilike.%${query}%,mobile.ilike.%${query}%`)
    .order('total_spent', { ascending: false })
    .limit(50);

  if (error) {
    console.error('searchCustomers error:', error);
    return [];
  }
  return data as Customer[];
}

// ─── Fetch single customer by ID ─────────────────────────────────────────────
export async function fetchCustomerById(id: string): Promise<Customer | null> {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('fetchCustomerById error:', error);
    return null;
  }
  return data as Customer;
}

// ─── Fetch invoices for a customer by mobile number ──────────────────────────
export async function fetchCustomerInvoices(mobile: string): Promise<CustomerInvoice[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select(`
      id,
      invoice_number,
      date,
      total_amount,
      customer_name,
      mobile,
      address,
      gstin,
      payment_method,
      status
    `)
    .eq('mobile', mobile)
    .order('date', { ascending: false });

  if (error) {
    console.error('fetchCustomerInvoices error:', error);
    return [];
  }
  return data as CustomerInvoice[];
}

// ─── Aggregate stats for summary cards ───────────────────────────────────────
export async function fetchCustomerStats(): Promise<{
  totalCustomers: number;
  totalRevenue: number;
  totalOrders: number;
  topCustomer: Customer | null;
}> {
  const { data, error } = await supabase
    .from('customers')
    .select('total_orders, total_spent, customer_name, mobile, id, address, gstin, created_at');

  if (error || !data) {
    return { totalCustomers: 0, totalRevenue: 0, totalOrders: 0, topCustomer: null };
  }

  const customers = data as Customer[];
  const totalCustomers = customers.length;
  const totalRevenue = customers.reduce((sum, c) => sum + Number(c.total_spent), 0);
  const totalOrders = customers.reduce((sum, c) => sum + c.total_orders, 0);
  const topCustomer = customers.length > 0
    ? customers.reduce((top, c) => Number(c.total_spent) > Number(top.total_spent) ? c : top, customers[0])
    : null;

  return { totalCustomers, totalRevenue, totalOrders, topCustomer };
}