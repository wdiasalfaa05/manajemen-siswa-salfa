"use client";

import React from "react";
import { useApp } from "../context/AppContext";
import {
  LayoutDashboard,
  Users,
  School,
  AlertTriangle,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, user, profile, logout } = useApp();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "siswa", label: "Data Siswa", icon: Users },
    { id: "kelas", label: "Data Kelas", icon: School },
    { id: "pelanggaran", label: "Pelanggaran", icon: AlertTriangle },
  ];

  const displayName = profile?.name || user?.user_metadata?.name || "Admin Sekolah";
  const displayEmail = user?.email || profile?.email || "admin@sekolah.sch.id";
  const roleName = (profile?.role || "admin").toUpperCase();

  // Get initials (e.g. "Admin Sekolah" -> "AD")
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar dari sistem?")) {
      logout();
    }
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-72 flex-col border-r border-slate-200 bg-slate-900 text-slate-100 dark:border-slate-800">
      {/* Brand Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-slate-800 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/20">
          <ShieldAlert className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white">SMKN 2 Malang / Salfa</h1>
          <p className="text-[10px] text-slate-400">Sistem Manajemen Ketertiban</p>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 space-y-1.5 px-4 py-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
              }`}
            >
              <Icon className={`h-5 w-5 transition-transform duration-200 ${isActive ? "scale-110" : ""}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile Info */}
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-800/50 p-3 border border-slate-800">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-bold text-sm shadow-sm">
            {initials}
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="flex items-center gap-1.5">
              <h4 className="truncate text-xs font-semibold text-white">{displayName}</h4>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-bold text-indigo-300">
                <ShieldCheck className="h-2.5 w-2.5" />
                {roleName}
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-400 mt-0.5">{displayEmail}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 py-2.5 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/10 hover:border-rose-500/20 hover:text-rose-300 active:scale-95"
        >
          <LogOut className="h-4 w-4" />
          Keluar Sistem
        </button>
      </div>
    </aside>
  );
};
