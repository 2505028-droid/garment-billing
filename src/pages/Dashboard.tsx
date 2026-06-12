import { useState, useEffect } from "react";
import {
  TrendingUp,
  FileText,
  IndianRupee,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  FilePlus2,
  Eye,
  Scissors,
} from "lucide-react";
import { supabase } from "../supabase";
import type { Page } from "../App";

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

interface Bill {
  id: string;
  invoice_number: string;
  customer_name: string;
  grand_total: number;
  created_at: string;
  gst_amount?: number;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const { data } = await supabase
        .from("invoices")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      setBills(data || []);
      console.log("Invoices:", data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = bills.reduce((s, b) => s + (b.grand_total || 0), 0);
  const totalGst = bills.reduce((s, b) => s + (b.gst_amount || 0), 0);
  const thisMonth = new Date().getMonth();
  const thisYear = new Date().getFullYear();
  const monthBills = bills.filter((b) => {
    const d = new Date(b.created_at);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  });
  const monthRevenue = monthBills.reduce((s, b) => s + (b.grand_total || 0), 0);

  const stats = [   
    {
      label: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      trend: "+12.5%",
      up: true,
      color: "indigo",
      bg: "bg-indigo-50",
      iconBg: "bg-indigo-600",
    },
    {
      label: "Total Invoices",
      value: bills.length.toString(),
      icon: FileText,
      trend: "+8.2%",
      up: true,
      color: "emerald",
      bg: "bg-emerald-50",
      iconBg: "bg-emerald-600",
    },
    {
      label: "This Month",
      value: `₹${monthRevenue.toLocaleString("en-IN")}`,
      icon: TrendingUp,
      trend: `${monthBills.length} bills`,
      up: true,
      color: "amber",
      bg: "bg-amber-50",
      iconBg: "bg-amber-500",
    },
    {
      label: "GST Collected",
      value: `₹${totalGst.toLocaleString("en-IN")}`,
      icon: Users,
      trend: "Lifetime",
      up: null,
      color: "purple",
      bg: "bg-purple-50",
      iconBg: "bg-purple-600",
    },
  ];

  const recent = bills.slice(0, 8);

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-[#0F172A] to-indigo-900 rounded-2xl p-5 sm:p-6 flex items-center justify-between overflow-hidden relative">
        <div className="relative z-10">
          <p className="text-indigo-300 text-sm font-medium mb-1">Good day 👋</p>
          <h2 className="text-white text-xl sm:text-2xl font-bold mb-1">Welcome back!</h2>
          <p className="text-slate-400 text-sm">Here's your billing snapshot for today.</p>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => onNavigate("billing")}
              className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              New Invoice
            </button>
            <button
              onClick={() => onNavigate("bills")}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <Eye className="w-4 h-4" />
              View Bills
            </button>
          </div>
        </div>
        {/* Decorative */}
        <div className="hidden sm:flex items-center justify-center w-24 h-24 relative z-10 opacity-20">
          <Scissors className="w-20 h-20 text-indigo-300" />
        </div>
        {/* Background circles */}
        <div className="absolute right-0 top-0 w-48 h-48 bg-indigo-600/20 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute right-16 bottom-0 w-32 h-32 bg-purple-600/20 rounded-full translate-y-1/2" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 ${s.iconBg} rounded-lg flex items-center justify-center`}>
                <s.icon className="w-4.5 h-4.5 text-white" />
              </div>
              {s.up !== null && (
                <span className={`flex items-center gap-0.5 text-xs font-medium ${s.up ? "text-emerald-600" : "text-red-500"}`}>
                  {s.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {s.trend}
                </span>
              )}
              {s.up === null && (
                <span className="text-xs text-slate-400">{s.trend}</span>
              )}
            </div>
            <p className="text-slate-500 text-xs mb-1">{s.label}</p>
            <p className="text-slate-900 text-lg sm:text-xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Bills */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-slate-900 font-semibold text-sm">Recent Invoices</h3>
          <button
            onClick={() => onNavigate("bills")}
            className="text-indigo-600 text-xs font-medium hover:underline"
          >
            View all →
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-400 text-sm mt-2">Loading invoices…</p>
          </div>
        ) : recent.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="w-10 h-10 text-slate-200 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No invoices yet.</p>
            <button
              onClick={() => onNavigate("billing")}
              className="mt-3 text-indigo-600 text-sm font-medium hover:underline"
            >
              Create your first invoice →
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="text-left text-slate-500 font-medium text-xs px-5 py-3">Invoice #</th>
                  <th className="text-left text-slate-500 font-medium text-xs px-5 py-3">Customer</th>
                  <th className="text-left text-slate-500 font-medium text-xs px-5 py-3 hidden sm:table-cell">Date</th>
                  <th className="text-right text-slate-500 font-medium text-xs px-5 py-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((bill) => (
                  <tr key={bill.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-indigo-600 font-medium text-xs bg-indigo-50 px-2 py-0.5 rounded">
                        {bill.invoice_number}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-900 font-medium">{bill.customer_name}</td>
                    <td className="px-5 py-3.5 text-slate-400 text-xs hidden sm:table-cell">
                      {new Date(bill.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="text-slate-900 font-semibold">
                        ₹{Number(bill.grand_total).toLocaleString("en-IN")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
