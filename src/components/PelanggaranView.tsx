"use client";

import React, { useState, useMemo } from "react";
import { useApp, ViolationLog, ViolationCategory } from "../context/AppContext";
import {
  AlertTriangle,
  ClipboardList,
  Plus,
  Search,
  Filter,
  Trash2,
  CheckCircle,
  X,
  FileText,
  User,
  Shield,
  HelpCircle,
  ArrowRight,
  TrendingDown,
  Calendar,
} from "lucide-react";

export const PelanggaranView: React.FC = () => {
  const {
    logs,
    students,
    classes,
    categories,
    reportViolation,
    updateLogStatus,
    deleteLog,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useApp();

  // Active sub-tab
  const [subTab, setSubTab] = useState<"laporan" | "kategori">("laporan");

  // Search & Filter state for Laporan
  const [searchTerm, setSearchTerm] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modals
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Selected entities for edit
  const [selectedCategory, setSelectedCategory] = useState<ViolationCategory | null>(null);

  // Form fields for Laporan Pelanggaran
  const [reportStudentId, setReportStudentId] = useState("");
  const [reportCategoryId, setReportCategoryId] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [reportReporter, setReportReporter] = useState("");

  // Form fields for Kategori Pelanggaran
  const [categoryName, setCategoryName] = useState("");
  const [categoryPoints, setCategoryPoints] = useState(5);
  const [categorySeverity, setCategorySeverity] = useState<"Ringan" | "Sedang" | "Berat">("Ringan");

  const [reportDate, setReportDate] = useState("");

  // Open Report Modal
  const handleOpenReport = () => {
    setReportStudentId(students[0]?.id || "");
    setReportCategoryId(categories[0]?.id || "");
    setReportDescription("");
    setReportReporter("");
    setReportDate(new Date().toISOString().split("T")[0]);
    setIsReportOpen(true);
  };

  // Open Add Category Modal
  const handleOpenAddCategory = () => {
    setSelectedCategory(null);
    setCategoryName("");
    setCategoryPoints(5);
    setCategorySeverity("Ringan");
    setIsCategoryModalOpen(true);
  };

  // Open Edit Category Modal
  const handleOpenEditCategory = (cat: ViolationCategory) => {
    setSelectedCategory(cat);
    setCategoryName(cat.name);
    setCategoryPoints(cat.pointsDeduction);
    setCategorySeverity(cat.severity);
    setIsCategoryModalOpen(true);
  };

  const [isSaving, setIsSaving] = useState(false);

  // Submit Report
  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportStudentId || !reportCategoryId || !reportReporter || !reportDate) {
      alert("Siswa, Kategori, Pelapor, dan Tanggal harus diisi.");
      return;
    }
    setIsSaving(true);
    try {
      await reportViolation({
        studentId: reportStudentId,
        categoryId: reportCategoryId,
        description: reportDescription || "Tidak ada keterangan tambahan",
        reporter: reportReporter,
        date: reportDate,
        status: "Dilaporkan",
      });
      setIsReportOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Submit Category (Add/Edit)
  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName || !categoryPoints) {
      alert("Nama Kategori dan Poin harus diisi.");
      return;
    }

    if (selectedCategory) {
      // Edit
      updateCategory({
        id: selectedCategory.id,
        name: categoryName,
        pointsDeduction: Number(categoryPoints),
        severity: categorySeverity,
      });
    } else {
      // Add
      addCategory({
        name: categoryName,
        pointsDeduction: Number(categoryPoints),
        severity: categorySeverity,
      });
    }
    setIsCategoryModalOpen(false);
  };

  // Filtered Violation Logs
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const student = students.find((s) => s.id === log.studentId);
      const category = categories.find((cat) => cat.id === log.categoryId);
      
      const matchSearch =
        (student?.name.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
        (student?.nisn.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
        (category?.name.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
        (log.description.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
        (log.reporter.toLowerCase().includes(searchTerm.toLowerCase()) || false);

      const matchClass = classFilter === "all" || student?.classId === classFilter;
      const matchStatus = statusFilter === "all" || log.status === statusFilter;

      return matchSearch && matchClass && matchStatus;
    });
  }, [logs, students, categories, searchTerm, classFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Pencatatan & Master Pelanggaran</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Kelola ketertiban serta pelanggaran siswa.
          </p>
        </div>
        <div className="flex gap-2">
          {subTab === "laporan" && (
            <button
              onClick={handleOpenReport}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-650 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-650/10 hover:bg-indigo-750 transition-colors active:scale-95 text-center"
            >
              <AlertTriangle className="h-4.5 w-4.5 text-red-300" />
              Laporkan Pelanggaran
            </button>
          )}
          {subTab === "kategori" && (
            <button
              onClick={handleOpenAddCategory}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-650/10 hover:bg-indigo-750 transition-colors active:scale-95 text-center"
            >
              <Plus className="h-4.5 w-4.5" />
              Tambah Kategori
            </button>
          )}
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setSubTab("laporan")}
          className={`flex items-center gap-2 border-b-2 px-6 py-3.5 text-sm font-semibold transition-all ${
            subTab === "laporan"
              ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
              : "border-transparent text-slate-400 hover:text-slate-650 dark:hover:text-slate-250"
          }`}
        >
          <ClipboardList className="h-4.5 w-4.5" />
          Log Laporan Pelanggaran
        </button>
        <button
          onClick={() => setSubTab("kategori")}
          className={`flex items-center gap-2 border-b-2 px-6 py-3.5 text-sm font-semibold transition-all ${
            subTab === "kategori"
              ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
              : "border-transparent text-slate-400 hover:text-slate-650 dark:hover:text-slate-250"
          }`}
        >
          <Shield className="h-4.5 w-4.5" />
          Kategori & Poin Aturan
        </button>
      </div>

      {/* Tab Contents: Laporan Pelanggaran */}
      {subTab === "laporan" && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama siswa, NISN, kategori, atau pelapor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>

            {/* Class Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
              >
                <option value="all">Semua Kelas</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
            >
              <option value="all">Semua Status Log</option>
              <option value="Dilaporkan">Dilaporkan</option>
              <option value="Ditindaklanjuti">Ditindaklanjuti</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>

          {searchTerm && (
            <div className="text-xs text-indigo-650 dark:text-indigo-400 font-semibold px-2 animate-in fade-in duration-200">
              Ditemukan {filteredLogs.length} laporan pelanggaran yang cocok dengan kata kunci "{searchTerm}"
            </div>
          )}

          {/* Table list of logs */}
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                    <th className="px-6 py-4">Siswa</th>
                    <th className="px-6 py-4">Tanggal</th>
                    <th className="px-6 py-4">Pelanggaran & Keterangan</th>
                    <th className="px-6 py-4 text-center">Poin</th>
                    <th className="px-6 py-4">Pelapor</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredLogs.map((log) => {
                    const student = students.find((s) => s.id === log.studentId);
                    const studentClass = student ? classes.find((c) => c.id === student.classId) : null;
                    const category = categories.find((c) => c.id === log.categoryId);

                    // Severity styling
                    let severityBadge = "bg-slate-100 text-slate-700 dark:bg-slate-850 dark:text-slate-400";
                    if (category?.severity === "Berat") severityBadge = "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-455";
                    else if (category?.severity === "Sedang") severityBadge = "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-455";
                    else if (category?.severity === "Ringan") severityBadge = "bg-emerald-50 text-emerald-650 dark:bg-emerald-950/20 dark:text-emerald-455";

                    // Status styling
                    let statusColor = "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400";
                    if (log.status === "Ditindaklanjuti") statusColor = "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400";
                    else if (log.status === "Selesai") statusColor = "bg-emerald-50 text-emerald-605 dark:bg-emerald-950/20 dark:text-emerald-400";

                    return (
                      <tr
                        key={log.id}
                        className="transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/20"
                      >
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {student ? student.name : "Siswa Tidak Ditemukan"}
                          </div>
                          <div className="text-xs text-indigo-500 dark:text-indigo-400">
                            {studentClass ? studentClass.name : "Tanpa kelas"}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-550 dark:text-slate-400">{log.date}</td>
                        <td className="px-6 py-4 max-w-xs">
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {category ? category.name : "Kategori Dihapus"}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate" title={log.description}>
                            {log.description}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <span className="font-bold text-rose-500">-{category?.pointsDeduction || 0}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${severityBadge}`}>
                              {category?.severity}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-700 dark:text-slate-300 font-medium">
                          {log.reporter}
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={log.status}
                            onChange={(e) => updateLogStatus(log.id, e.target.value as any)}
                            className={`rounded-full px-3 py-1 text-xs font-semibold border-0 cursor-pointer outline-none ${statusColor}`}
                          >
                            <option value="Dilaporkan">Dilaporkan</option>
                            <option value="Ditindaklanjuti">Ditindaklanjuti</option>
                            <option value="Selesai">Selesai</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => {
                              if (confirm("Apakah Anda yakin ingin membatalkan laporan pelanggaran ini? Poin siswa akan dikembalikan.")) {
                                deleteLog(log.id);
                              }
                            }}
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-650 dark:text-rose-455 dark:hover:bg-rose-950/20"
                            title="Batalkan & Hapus Laporan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                        Tidak ada log laporan pelanggaran yang cocok.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Contents: Kategori & Poin Master */}
      {subTab === "kategori" && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            let cardBorder = "border-emerald-100 dark:border-emerald-950/30";
            let severityBadge = "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400";
            if (cat.severity === "Berat") {
              cardBorder = "border-rose-100 dark:border-rose-950/30";
              severityBadge = "bg-rose-50 text-rose-650 dark:bg-rose-950/20 dark:text-rose-400";
            } else if (cat.severity === "Sedang") {
              cardBorder = "border-amber-100 dark:border-amber-950/30";
              severityBadge = "bg-amber-50 text-amber-650 dark:bg-amber-950/20 dark:text-amber-400";
            }

            return (
              <div
                key={cat.id}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 shadow-sm dark:bg-slate-900 ${cardBorder}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${severityBadge}`}>
                      {cat.severity}
                    </span>
                    <span className="text-sm font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-lg dark:bg-rose-950/25">
                      -{cat.pointsDeduction} Poin
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                    {cat.name}
                  </h4>
                </div>

                <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-50 pt-4 dark:border-slate-800/60">
                  <button
                    onClick={() => handleOpenEditCategory(cat)}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  >
                    Edit
                  </button>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <button
                    onClick={() => {
                      if (confirm(`Apakah Anda yakin ingin menghapus kategori aturan "${cat.name}"?`)) {
                        deleteCategory(cat.id);
                      }
                    }}
                    className="text-xs font-semibold text-rose-555 hover:text-rose-650"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Report Violation Modal ("Laporkan Pelanggaran") */}
      {isReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 p-5">
              <h3 className="text-lg font-bold text-slate-950 dark:text-white">Laporkan Pelanggaran</h3>
              <button
                onClick={() => setIsReportOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-650 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleReportSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Pilih Siswa Pelanggar</label>
                <div className="relative">
                  <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <select
                    required
                    value={reportStudentId}
                    onChange={(e) => setReportStudentId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  >
                    {students.map((s) => {
                      const classObj = classes.find((c) => c.id === s.classId);
                      return (
                        <option key={s.id} value={s.id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                          {s.name} ({classObj ? classObj.name : "Tanpa kelas"}) - Sisa Poin: {s.points}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Kategori Pelanggaran</label>
                <div className="relative">
                  <AlertTriangle className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <select
                    required
                    value={reportCategoryId}
                    onChange={(e) => setReportCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                        {c.name} (-{c.pointsDeduction} poin &bull; {c.severity})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Tanggal Kejadian</label>
                <div className="relative">
                  <Calendar className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="date"
                    required
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Pelapor (Nama Guru / Staff)</label>
                <div className="relative">
                  <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="Nama lengkap pelapor (misal: Sri Wahyuni, S.Pd.)"
                    value={reportReporter}
                    onChange={(e) => setReportReporter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Deskripsi / Keterangan Kejadian</label>
                <div className="relative">
                  <FileText className="absolute top-3 left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                  <textarea
                    placeholder="Tuliskan keterangan detail kejadian (misal: Memakai seragam olah raga di luar jadwal, terlambat karena macet, dll.)"
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setIsReportOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 py-3 text-sm font-semibold text-white shadow-md shadow-rose-600/20 transition-all disabled:opacity-50"
                >
                  {isSaving ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    "Kirim Laporan"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal (Add / Edit Violation Rule Category) */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 p-5">
              <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                {selectedCategory ? "Ubah Kategori Pelanggaran" : "Tambah Kategori Pelanggaran"}
              </h3>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-650 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCategorySubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Nama Pelanggaran / Aturan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Merokok di area sekolah, Merusak bangku"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-850 dark:bg-slate-955 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Poin Penalti</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={100}
                    placeholder="Contoh: 15"
                    value={categoryPoints}
                    onChange={(e) => setCategoryPoints(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-850 dark:bg-slate-955 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Tingkat Keparahan</label>
                  <select
                    value={categorySeverity}
                    onChange={(e) => setCategorySeverity(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-850 dark:bg-slate-955 dark:text-white"
                  >
                    <option value="Ringan">Ringan</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Berat">Berat</option>
                  </select>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-750 shadow-md shadow-indigo-650/15"
                >
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
