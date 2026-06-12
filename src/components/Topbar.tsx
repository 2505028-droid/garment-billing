import { Menu, Bell, Search, HelpCircle } from "lucide-react";
import type { Page } from "../App";

const pageTitles: Record<Page, { title: string; subtitle: string }> = {
  dashboard: { title: "Dashboard", subtitle: "Overview of your billing activity" },
  billing: { title: "New Invoice", subtitle: "Create a GST invoice" },
  bills: { title: "View Bills", subtitle: "Search and manage all invoices" },
  settings: { title: "Shop Settings", subtitle: "Manage your shop profile and preferences" },
  customers: {
  title: "Customers",
  subtitle: "Manage customer database",
}
};

interface TopbarProps {
  currentPage: Page;
  onMenuToggle: () => void;
}

export default function Topbar({ currentPage, onMenuToggle }: TopbarProps) {
  const { title, subtitle } = pageTitles[currentPage];
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-10">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-slate-900 font-semibold text-base leading-tight truncate">{title}</h1>
          <p className="text-slate-400 text-xs hidden sm:block">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-slate-400 text-xs hidden md:block mr-2">{today}</span>

        <button className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors hidden sm:flex">
          <Search className="w-4 h-4" />
        </button>
        <button className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full" />
        </button>
        <button className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors hidden sm:flex">
          <HelpCircle className="w-4 h-4" />
        </button>

        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold ml-1">
          S
        </div>
      </div>
    </header>
  );
}
