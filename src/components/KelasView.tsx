"use client";

import React, { useState, useMemo } from "react";
import { useApp, ClassRoom } from "../context/AppContext";
import {
  School,
  Plus,
  User,
  Users,
  Award,
  ChevronRight,
  X,
  Edit2,
  Trash2,
  BookOpen,
  RefreshCw,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  BookmarkCheck,
  Mail,
} from "lucide-react";

export const KelasView: React.FC = () => {
  const {
    classes,
    students,
    addClass,
    updateClass,
    deleteClass,
    refreshData,
  } = useApp();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [majorFilter, setMajorFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Selected Class
  const [selectedClass, setSelectedClass] = useState<ClassRoom | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [homeroomTeacher, setHomeroomTeacher] = useState("");
  const [major, setMajor] = useState("IPA");
  const [isSaving, setIsSaving] = useState(false);

  // Handle Refresh Data from Supabase DB
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
    } catch (err) {
      console.error("Error refreshing data:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setName("");
    setHomeroomTeacher("");
    setMajor("IPA");
    setIsAddOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (classRoom: ClassRoom) => {
    setSelectedClass(classRoom);
    setName(classRoom.name);
    setHomeroomTeacher(classRoom.homeroomTeacher);
    setMajor(classRoom.major);
    setIsEditOpen(true);
  };

  // Open Detail
  const handleOpenDetail = (classRoom: ClassRoom) => {
    setSelectedClass(classRoom);
    setIsDetailOpen(true);
  };

  // Handle Add Class
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !homeroomTeacher) {
      alert("Nama kelas dan Wali Kelas harus diisi.");
      return;
    }
    setIsSaving(true);
    try {
      await addClass({
        name,
        homeroomTeacher,
        major,
      });
      setIsAddOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Edit Class
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass) return;
    if (!name || !homeroomTeacher) {
      alert("Nama kelas dan Wali Kelas harus diisi.");
      return;
    }
    setIsSaving(true);
    try {
      await updateClass({
        ...selectedClass,
        name,
        homeroomTeacher,
        major,
      });
      setIsEditOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Delete Class
  const handleDelete = (id: string, className: string) => {
    if (
      confirm(
        `Apakah Anda yakin ingin menghapus kelas ${className}? Siswa di kelas ini tidak akan dihapus, tetapi status kelas mereka akan disetel kosong.`
      )
    ) {
      deleteClass(id);
      if (selectedClass?.id === id) {
        setIsDetailOpen(false);
      }
    }
  };

  // Class stats calculations (student count, average points)
  const computedClasses = useMemo(() => {
    return classes.map((c) => {
      const classStudents = students.filter((s) => s.classId === c.id);
      const totalPoints = classStudents.reduce((acc, curr) => acc + curr.points, 0);
      const averagePoints =
        classStudents.length > 0 ? Math.round(totalPoints / classStudents.length) : 100;
      return {
        ...c,
        studentCount: classStudents.length,
        averagePoints,
      };
    });
  }, [classes, students]);

  // Filtered Classes List
  const filteredClasses = useMemo(() => {
    return computedClasses.filter((c) => {
      const classStudents = students.filter((s) => s.classId === c.id);
      const hasMatchingStudent = classStudents.some(
        (s) =>
          s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.nisn.toLowerCase().includes(searchTerm.toLowerCase())
      );

      const matchSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.homeroomTeacher.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hasMatchingStudent;
      const matchMajor = majorFilter === "all" || c.major === majorFilter;
      return matchSearch && matchMajor;
    });
  }, [computedClasses, searchTerm, majorFilter, students]);

  // Highest & Lowest discipline classes for stats summary
  const bestClass = useMemo(() => {
    if (computedClasses.length === 0) return null;
    return [...computedClasses].sort((a, b) => b.averagePoints - a.averagePoints)[0];
  }, [computedClasses]);

  const worstClass = useMemo(() => {
    if (computedClasses.length === 0) return null;
    return [...computedClasses].sort((a, b) => a.averagePoints - b.averagePoints)[0];
  }, [computedClasses]);

  // Selected Class Students (For Modal Detail)
  const selectedClassStudents = useMemo(() => {
    if (!selectedClass) return [];
    return students.filter((s) => s.classId === selectedClass.id);
  }, [selectedClass, students]);

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Data Rombongan Belajar (Kelas)
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Kelola data kelas, wali kelas pendamping, dan pantau statistik kedisiplinan langsung dari Supabase DB.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Synchronize / Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-850 transition-colors active:scale-95 disabled:opacity-50"
            title="Sinkronisasi Data dengan Supabase Database"
          >
            <RefreshCw className={`h-4 w-4 text-indigo-500 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>{isRefreshing ? "Memuat Data..." : "Sinkronisasi Data"}</span>
          </button>

          {/* Add Class Button */}
          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/15 hover:bg-indigo-700 transition-colors active:scale-95"
          >
            <Plus className="h-4.5 w-4.5" />
            Tambah Kelas
          </button>
        </div>
      </div>

      {/* Summary Stats Cards Bar */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Rombel */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Rombel</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400">
              <School className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{classes.length}</span>
            <span className="ml-1.5 text-xs text-slate-500 dark:text-slate-400">Kelas Terdaftar</span>
          </div>
        </div>

        {/* Total Siswa */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Siswa</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{students.length}</span>
            <span className="ml-1.5 text-xs text-slate-500 dark:text-slate-400">Siswa Aktif</span>
          </div>
        </div>

        {/* Rombel Terbaik */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Kedisiplinan Tertinggi</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 truncate block">
              {bestClass ? `${bestClass.name} (${bestClass.averagePoints} Poin)` : "-"}
            </span>
            <span className="text-[11px] text-slate-400">Rata-rata tertinggi</span>
          </div>
        </div>

        {/* Perlu Perhatian */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Perlu Perhatian</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-lg font-bold text-rose-600 dark:text-rose-400 truncate block">
              {worstClass ? `${worstClass.name} (${worstClass.averagePoints} Poin)` : "-"}
            </span>
            <span className="text-[11px] text-slate-400">Rata-rata terendah</span>
          </div>
        </div>
      </div>

      {/* Toolbar: Search & Major Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari kelas, wali kelas, nama siswa, atau NISN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:border-indigo-500"
          />
        </div>

        {/* Major Filter */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400 shrink-0" />
          <select
            value={majorFilter}
            onChange={(e) => setMajorFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900 dark:focus:border-indigo-500"
          >
            <option value="all" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Semua Jurusan</option>
            <option value="IPA" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Jurusan IPA</option>
            <option value="IPS" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Jurusan IPS</option>
            <option value="Sastra" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Jurusan Sastra</option>
            <option value="Umum" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Umum / Lainnya</option>
          </select>
        </div>
      </div>

      {searchTerm && (
        <div className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold px-2 animate-in fade-in duration-200">
          Ditemukan {filteredClasses.length} kelas yang cocok dengan kata kunci "{searchTerm}"
        </div>
      )}

      {/* Grid Classes Cards */}
      {filteredClasses.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <School className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Tidak ada data kelas ditemukan</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Silakan coba kata kunci pencarian lain atau tambahkan kelas baru ke database.
          </p>
          <button
            onClick={handleOpenAdd}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Tambah Kelas Baru
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredClasses.map((item) => {
            let badgeColor = "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400";
            if (item.major === "IPA") badgeColor = "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400";
            else if (item.major === "IPS") badgeColor = "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400";
            else if (item.major === "Sastra") badgeColor = "bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400";

            let scoreColor = "text-emerald-500 font-bold";
            let scoreBadge = "Aman";
            if (item.averagePoints < 50) {
              scoreColor = "text-rose-500 font-bold";
              scoreBadge = "Perlu Tindakan";
            } else if (item.averagePoints < 80) {
              scoreColor = "text-amber-500 font-bold";
              scoreBadge = "Peringatan";
            }

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Card Body */}
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeColor}`}>
                        Jurusan {item.major}
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{item.name}</h3>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                      <School className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="mt-6 space-y-3.5 text-sm text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2.5">
                      <User className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                      <span className="truncate">Wali Kelas: <strong className="text-slate-900 dark:text-white">{item.homeroomTeacher}</strong></span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Users className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                      <span>Jumlah Siswa: <strong className="text-slate-900 dark:text-white">{item.studentCount} Siswa</strong></span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2.5">
                        <Award className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                        <span>Rata-Rata Poin: <strong className={scoreColor}>{item.averagePoints} / 100</strong></span>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {scoreBadge}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center justify-between border-t border-slate-50 bg-slate-50/40 p-4 px-6 dark:border-slate-800/60 dark:bg-slate-950/20">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                      title="Ubah Kelas"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.name)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-600 dark:text-rose-400 dark:hover:bg-rose-950/20 transition-colors"
                      title="Hapus Kelas"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleOpenDetail(item)}
                    className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                  >
                    Lihat Siswa
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Class Modal */}
      {(isAddOpen || isEditOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 p-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {isAddOpen ? "Tambah Kelas Baru" : "Edit Info Kelas"}
              </h3>
              <button
                onClick={() => {
                  setIsAddOpen(false);
                  setIsEditOpen(false);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={isAddOpen ? handleAddSubmit : handleEditSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Nama Rombel / Kelas</label>
                <div className="relative">
                  <School className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="Contoh: XII IPA 3, X IPS 1"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Nama Wali Kelas (Guru)</label>
                <div className="relative">
                  <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="Nama lengkap Wali Kelas beserta gelar"
                    value={homeroomTeacher}
                    onChange={(e) => setHomeroomTeacher(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Kelompok Jurusan</label>
                <div className="relative">
                  <BookOpen className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <select
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  >
                    <option value="IPA" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">IPA</option>
                    <option value="IPS" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">IPS</option>
                    <option value="Sastra" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Sastra</option>
                    <option value="Umum" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Umum / Lainnya</option>
                  </select>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    setIsAddOpen(false);
                    setIsEditOpen(false);
                  }}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all disabled:opacity-50"
                >
                  {isSaving ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    "Simpan"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Class Detail Modal (Students list in this class) */}
      {isDetailOpen && selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 p-5">
              <div>
                <span className="text-xs font-semibold text-indigo-500 dark:text-indigo-400">
                  Detail Rombongan Belajar
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedClass.name}</h3>
              </div>
              <button
                onClick={() => setIsDetailOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* Info Cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Wali Kelas</span>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                    {selectedClass.homeroomTeacher}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Jurusan</span>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedClass.major}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Total Siswa</span>
                  <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {selectedClassStudents.length} Siswa
                  </p>
                </div>
              </div>

              {/* Student List Table */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Daftar Siswa di Kelas Ini</h4>
                {selectedClassStudents.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center">
                    <p className="text-xs text-slate-400">Belum ada siswa yang terdaftar di kelas ini.</p>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-slate-100 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                          <th className="px-4 py-3">Nama Siswa</th>
                          <th className="px-4 py-3">NISN</th>
                          <th className="px-4 py-3">Jenis Kelamin</th>
                          <th className="px-4 py-3 text-right">Poin Disiplin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {selectedClassStudents.map((student) => {
                          let statusBadge = "text-emerald-600 dark:text-emerald-400";
                          if (student.points < 50) statusBadge = "text-rose-600 dark:text-rose-500 font-bold";
                          else if (student.points < 80) statusBadge = "text-amber-600 dark:text-amber-400";

                          return (
                            <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                                {student.name}
                              </td>
                              <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{student.nisn}</td>
                              <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{student.gender}</td>
                              <td className={`px-4 py-3 text-right font-semibold ${statusBadge}`}>
                                {student.points} Poin
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
