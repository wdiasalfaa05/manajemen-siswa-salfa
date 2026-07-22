"use client";

import React from "react";
import { AppProvider, useApp } from "../context/AppContext";
import { Sidebar } from "../components/Sidebar";
import { DashboardView } from "../components/DashboardView";
import { SiswaView } from "../components/SiswaView";
import { KelasView } from "../components/KelasView";
import { PelanggaranView } from "../components/PelanggaranView";
import { LoginView } from "../components/LoginView";
import { RefreshCw, Calendar, ShieldAlert } from "lucide-react";

const MainContent: React.FC = () => {
  const { user, authLoading, activeTab, resetData } = useApp();

  const handleReset = () => {
    if (
      confirm(
        "Apakah Anda yakin ingin menyetel ulang semua data? Perubahan lokal Anda akan hilang."
      )
    ) {
      resetData();
      alert("Data berhasil disetel ulang ke kondisi bawaan.");
    }
  };

  const formattedDate = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Display initial loading screen while checking authentication session
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25 animate-pulse mb-4">
          <ShieldAlert className="h-6 w-6 text-white" />
        </div>
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent mb-2" />
        <p className="text-xs font-medium text-slate-400">Memeriksa Sesi Autentikasi...</p>
      </div>
    );
  }

  // If user is not authenticated, render Login Page
  if (!user) {
    return <LoginView />;
  }

  // Authenticated Dashboard Layout
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pl-72 text-slate-800 dark:text-slate-200">
      {/* Sidebar */}
      <Sidebar />

      {/* Top Header */}
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-8 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {formattedDate}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Quick reset database button */}
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-900 active:scale-95"
            title="Setel Ulang Data Demo"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Setel Ulang Data
          </button>
        </div>
      </header>

      {/* Main Body View */}
      <main className="p-8 max-w-7xl mx-auto">
        <div className="animate-in fade-in duration-300">
          {activeTab === "dashboard" && <DashboardView />}
          {activeTab === "siswa" && <SiswaView />}
          {activeTab === "kelas" && <KelasView />}
          {activeTab === "pelanggaran" && <PelanggaranView />}
        </div>
      </main>
    </div>
  );
};

export default function Home() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
