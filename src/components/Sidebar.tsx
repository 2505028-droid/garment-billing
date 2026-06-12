import {
  LayoutDashboard,
  FilePlus2,
  FileText,
  Settings,
  Users,
  BarChart3,
  Scissors,
  X,
  ChevronRight,
} from "lucide-react";

import type { Page } from "../App";

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  {
    id: "dashboard" as Page,
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "billing" as Page,
    label: "New Invoice",
    icon: FilePlus2,
  },
  {
    id: "bills" as Page,
    label: "View Bills",
    icon: FileText,
  },
  {
    id: "customers" as Page,
    label: "Customers",
    icon: Users,
  },
  {
    id: "reports" as Page,
    label: "Reports",
    icon: BarChart3,
  },
  {
    id: "settings" as Page,
    label: "Shop Settings",
    icon: Settings,
  },
];

export default function Sidebar({
  currentPage,
  onNavigate,
  isOpen,
  onClose,
}: SidebarProps) {
  return (
    <aside
      className={`
        fixed top-0 left-0 h-full w-60 bg-[#0F172A] flex flex-col z-30
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0
      `}
    >
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-500 rounded-lg flex items-center justify-center">
            <Scissors className="w-5 h-5 text-white" />
          </div>

          <div>
            <p className="text-white font-bold text-sm">
              DARZEE
            </p>
            <p className="text-slate-400 text-xs">
              Billing Suite
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="lg:hidden text-slate-400"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(
          ({ id, label, icon: Icon }) => {
            const active =
              currentPage === id;

            return (
              <button
                key={id}
                onClick={() =>
                  onNavigate(id)
                }
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg
                ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:bg-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />

                <span className="flex-1 text-left">
                  {label}
                </span>

                {active && (
                  <ChevronRight className="w-3 h-3" />
                )}
              </button>
            );
          }
        )}
      </nav>
    </aside>
  );
}