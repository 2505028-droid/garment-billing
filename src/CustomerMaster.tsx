// src/pages/CustomerMaster.tsx
// Full Customer Master module — search, stats cards, customer list, invoice history drawer

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  fetchAllCustomers,
  searchCustomers,
  fetchCustomerInvoices,
  fetchCustomerStats,
} from "./services/customerService";

import type {
  Customer,
  CustomerInvoice,
} from "./types/customer";

// ─── Utility helpers ─────────────────────────────────────────────────────────
const fmt = (n: number) =>
  '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('');

const AVATAR_COLORS = [
  'bg-indigo-100 text-indigo-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-sky-100 text-sky-700',
  'bg-purple-100 text-purple-700',
];
const avatarColor = (name: string) =>
  AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

// ─── Sub-components ──────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  accent: string;
}
const StatCard: React.FC<StatCardProps> = ({ label, value, sub, icon, accent }) => (
  <div className={`rounded-2xl p-5 ${accent} flex items-start gap-4`}>
    <div className="flex-shrink-0 w-10 h-10 bg-white/60 rounded-xl flex items-center justify-center text-lg">
      {icon}
    </div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{label}</p>
      <p className="text-2xl font-bold mt-0.5">{value}</p>
      {sub && <p className="text-xs opacity-60 mt-0.5">{sub}</p>}
    </div>
  </div>
);

interface CustomerRowProps {
  customer: Customer;
  isSelected: boolean;
  onClick: () => void;
}
const CustomerRow: React.FC<CustomerRowProps> = ({ customer, isSelected, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full text-left flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
      isSelected
        ? 'bg-indigo-50 border border-indigo-200 shadow-sm'
        : 'hover:bg-gray-50 border border-transparent'
    }`}
  >
    <div
      className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${avatarColor(
        customer.customer_name
      )}`}
    >
      {initials(customer.customer_name)}
    </div>
    <div className="flex-1 min-w-0">
      <p className="font-semibold text-gray-900 text-sm truncate">{customer.customer_name}</p>
      <p className="text-xs text-gray-400 truncate">{customer.mobile}</p>
    </div>
    <div className="text-right flex-shrink-0">
      <p className="text-sm font-semibold text-gray-800">{fmt(customer.total_spent)}</p>
      <p className="text-xs text-gray-400">{customer.total_orders} order{customer.total_orders !== 1 ? 's' : ''}</p>
    </div>
  </button>
);

interface InvoiceRowProps {
  invoice: CustomerInvoice;
}
const InvoiceRow: React.FC<InvoiceRowProps> = ({ invoice }) => {
  const statusColors: Record<string, string> = {
    paid: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    cancelled: 'bg-red-100 text-red-600',
  };
  const badge = statusColors[invoice.status ?? ''] ?? 'bg-gray-100 text-gray-600';

  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm font-semibold text-gray-800">{invoice.invoice_number}</p>
        <p className="text-xs text-gray-400 mt-0.5">{fmtDate(invoice.date)}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${badge}`}>
          {invoice.status ?? 'unknown'}
        </span>
        <span className="text-sm font-bold text-gray-900">{fmt(invoice.total_amount)}</span>
      </div>
    </div>
  );
};

// ─── Customer Detail Panel ────────────────────────────────────────────────────
interface DetailPanelProps {
  customer: Customer;
  onClose: () => void;
}
const DetailPanel: React.FC<DetailPanelProps> = ({ customer, onClose }) => {
  const [invoices, setInvoices] = useState<CustomerInvoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchCustomerInvoices(customer.mobile).then(data => {
      setInvoices(data);
      setLoading(false);
    });
  }, [customer.mobile]);

  const invoiceTotal = invoices.reduce((s, i) => s + Number(i.total_amount), 0);

  return (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      <div className="flex items-start justify-between p-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center text-base font-bold ${avatarColor(
              customer.customer_name
            )}`}
          >
            {initials(customer.customer_name)}
          </div>
          <div>
            <h2 className="font-bold text-gray-900 text-base leading-tight">
              {customer.customer_name}
            </h2>
            <p className="text-sm text-gray-500">{customer.mobile}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 p-5">
        <div className="bg-indigo-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-indigo-700">{customer.total_orders}</p>
          <p className="text-xs text-indigo-500 font-medium mt-0.5">Total Orders</p>
        </div>
        <div className="bg-emerald-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-emerald-700">{fmt(customer.total_spent)}</p>
          <p className="text-xs text-emerald-500 font-medium mt-0.5">Total Spent</p>
        </div>
      </div>

      {/* Contact info */}
      <div className="px-5 pb-4 space-y-2">
        {customer.address && (
          <div className="flex gap-2 text-sm text-gray-600">
            <span className="text-gray-400 flex-shrink-0">📍</span>
            <span>{customer.address}</span>
          </div>
        )}
        {customer.gstin && (
          <div className="flex gap-2 text-sm text-gray-600">
            <span className="text-gray-400 flex-shrink-0">🏷️</span>
            <span className="font-mono text-xs">{customer.gstin}</span>
          </div>
        )}
        <div className="flex gap-2 text-sm text-gray-600">
          <span className="text-gray-400 flex-shrink-0">📅</span>
          <span>Customer since {fmtDate(customer.created_at)}</span>
        </div>
      </div>

      {/* Invoice history */}
      <div className="flex-1 overflow-y-auto border-t border-gray-100">
        <div className="px-5 py-3 flex items-center justify-between sticky top-0 bg-white z-10">
          <h3 className="text-sm font-semibold text-gray-700">Invoice History</h3>
          {!loading && invoices.length > 0 && (
            <span className="text-xs text-gray-400">{invoices.length} invoices · {fmt(invoiceTotal)}</span>
          )}
        </div>
        <div className="px-5">
          {loading ? (
            <div className="space-y-3 py-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : invoices.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-3xl mb-2">🧾</p>
              <p className="text-sm text-gray-500">No invoices found for this customer.</p>
            </div>
          ) : (
            <div>
              {invoices.map(inv => (
                <InvoiceRow key={inv.id} invoice={inv} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const CustomerMaster: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalRevenue: 0,
    totalOrders: 0,
    topCustomer: null as Customer | null,
  });
  const [showMobilePanel, setShowMobilePanel] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Load stats once ──
  useEffect(() => {
    fetchCustomerStats().then(setStats);
  }, []);

  // ── Initial load ──
  useEffect(() => {
    setLoading(true);
    fetchAllCustomers().then(data => {
      setCustomers(data);
      setLoading(false);
    });
  }, []);

  // ── Debounced search ──
  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setLoading(true);
      searchCustomers(searchQuery).then(data => {
        setCustomers(data);
        setLoading(false);
      });
    }, 300);
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchQuery]);

  const handleSelectCustomer = useCallback((c: Customer) => {
    setSelectedCustomer(c);
    setShowMobilePanel(true);
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedCustomer(null);
    setShowMobilePanel(false);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-4 md:px-8 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {stats.totalCustomers} customer{stats.totalCustomers !== 1 ? 's' : ''} registered
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-6">
        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Customers"
            value={stats.totalCustomers.toString()}
            icon="👥"
            accent="bg-indigo-50 text-indigo-900"
          />
          <StatCard
            label="Total Revenue"
            value={fmt(stats.totalRevenue)}
            icon="💰"
            accent="bg-emerald-50 text-emerald-900"
          />
          <StatCard
            label="Total Orders"
            value={stats.totalOrders.toString()}
            icon="📦"
            accent="bg-amber-50 text-amber-900"
          />
          <StatCard
            label="Top Customer"
            value={stats.topCustomer?.customer_name?.split(' ')[0] ?? '—'}
            sub={stats.topCustomer ? fmt(stats.topCustomer.total_spent) : undefined}
            icon="⭐"
            accent="bg-rose-50 text-rose-900"
          />
        </div>

        {/* Search */}
        <div className="relative">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by name or mobile…"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>

        {/* Main content: list + detail panel */}
        <div className="flex gap-6">
          {/* Customer list */}
          <div
            className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex-shrink-0 transition-all ${
              selectedCustomer ? 'w-full lg:w-96' : 'w-full'
            }`}
          >
            {/* List header */}
            <div className="grid grid-cols-3 px-4 py-2.5 border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-400">
              <div className="col-span-2">Customer</div>
              <div className="text-right">Spend / Orders</div>
            </div>

            {/* List body */}
            <div className="divide-y divide-gray-50">
              {loading ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-100 animate-pulse" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4" />
                        <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : customers.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-4xl mb-3">🔍</p>
                  <p className="text-sm font-medium text-gray-600">No customers found</p>
                  {searchQuery && (
                    <p className="text-xs text-gray-400 mt-1">
                      Try a different name or mobile number
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-2">
                  {customers.map(c => (
                    <CustomerRow
                      key={c.id}
                      customer={c}
                      isSelected={selectedCustomer?.id === c.id}
                      onClick={() => handleSelectCustomer(c)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Detail panel — desktop (inline) */}
          {selectedCustomer && (
            <div className="hidden lg:flex flex-col flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <DetailPanel customer={selectedCustomer} onClose={handleClosePanel} />
            </div>
          )}
        </div>
      </div>

      {/* Detail panel — mobile (slide-over) */}
      {showMobilePanel && selectedCustomer && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={handleClosePanel}
          />
          {/* Panel */}
          <div className="relative ml-auto w-full max-w-sm bg-white h-full overflow-y-auto shadow-2xl">
            <DetailPanel customer={selectedCustomer} onClose={handleClosePanel} />
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerMaster;