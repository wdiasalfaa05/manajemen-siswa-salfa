"use client";

import React, { useState, useMemo } from "react";
import { useApp, Student } from "../context/AppContext";
import {
  Search,
  UserPlus,
  Filter,
  Eye,
  Edit2,
  Trash2,
  X,
  AlertTriangle,
  Mail,
  User,
  Phone,
  BookmarkCheck,
  RefreshCw,
} from "lucide-react";

export const SiswaView: React.FC = () => {
  const {
    students,
    classes,
    logs,
    categories,
    addStudent,
    updateStudent,
    deleteStudent,
  } = useApp();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Selected Student for Edit/Detail
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [nisn, setNisn] = useState("");
  const [classId, setClassId] = useState("");
  const [gender, setGender] = useState<"Laki-laki" | "Perempuan">("Laki-laki");
  const [email, setEmail] = useState("");

  // Open Add Modal
  const handleOpenAdd = () => {
    setName("");
    setNisn("");
    setClassId(classes[0]?.id || "");
    setGender("Laki-laki");
    setEmail("");
    setIsAddOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (student: Student) => {
    setSelectedStudent(student);
    setName(student.name);
    setNisn(student.nisn);
    setClassId(student.classId);
    setGender(student.gender);
    setEmail(student.email || "");
    setIsEditOpen(true);
  };

  // Open Detail
  const handleOpenDetail = (student: Student) => {
    setSelectedStudent(student);
    setIsDetailOpen(true);
  };

  const [isSaving, setIsSaving] = useState(false);

  // Handle Add Student
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !nisn || !classId) {
      alert("Nama, NISN, dan Kelas harus diisi.");
      return;
    }
    setIsSaving(true);
    try {
      await addStudent({
        name,
        nisn,
        classId,
        gender,
        email: email || undefined,
      });
      setIsAddOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Edit Student
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    if (!name || !nisn || !classId) {
      alert("Nama, NISN, dan Kelas harus diisi.");
      return;
    }
    setIsSaving(true);
    try {
      await updateStudent({
        ...selectedStudent,
        name,
        nisn,
        classId,
        gender,
        email: email || undefined,
      });
      setIsEditOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Delete
  const handleDelete = (id: string, studentName: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data siswa ${studentName}? Semua riwayat pelanggaran juga akan dihapus.`)) {
      deleteStudent(id);
      if (selectedStudent?.id === id) {
        setIsDetailOpen(false);
      }
    }
  };

  // Filtered Students List
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.nisn.toLowerCase().includes(searchTerm.toLowerCase());
      const matchClass = classFilter === "all" || s.classId === classFilter;
      
      let matchStatus = true;
      if (statusFilter === "aman") matchStatus = s.points >= 80;
      else if (statusFilter === "peringatan") matchStatus = s.points >= 50 && s.points < 80;
      else if (statusFilter === "bahaya") matchStatus = s.points < 50;

      return matchSearch && matchClass && matchStatus;
    });
  }, [students, searchTerm, classFilter, statusFilter]);

  // Selected Student Infractions (For Detail View)
  const studentLogs = useMemo(() => {
    if (!selectedStudent) return [];
    return logs.filter((l) => l.studentId === selectedStudent.id);
  }, [selectedStudent, logs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Data Siswa</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Kelola data profil, tingkat pelanggaran, dan catatan kedisiplinan siswa.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/10 hover:bg-indigo-750 transition-colors active:scale-95 text-center"
        >
          <UserPlus className="h-4.5 w-4.5" />
          Tambah Siswa
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama siswa atau NISN..."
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
          <option value="all">Semua Status Poin</option>
          <option value="aman">Aman (&ge; 80 Poin)</option>
          <option value="peringatan">Peringatan (50 - 79 Poin)</option>
          <option value="bahaya">Perlu Tindakan (&lt; 50 Poin)</option>
        </select>
      </div>

      {searchTerm && (
        <div className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold px-2 animate-in fade-in duration-200">
          Ditemukan {filteredStudents.length} siswa yang cocok dengan kata kunci "{searchTerm}"
        </div>
      )}

      {/* Student List (Table) */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                <th className="px-6 py-4">Nama Siswa</th>
                <th className="px-6 py-4">NISN</th>
                <th className="px-6 py-4">Kelas</th>
                <th className="px-6 py-4">Jenis Kelamin</th>
                <th className="px-6 py-4 text-center">Poin Disiplin</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredStudents.map((student) => {
                const classObj = classes.find((c) => c.id === student.classId);
                
                // Color formatting
                let statusText = "Aman";
                let statusBadge = "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400";
                let pointsColor = "text-emerald-600 dark:text-emerald-400";
                
                if (student.points < 50) {
                  statusText = "Bahaya / Skorsing";
                  statusBadge = "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400";
                  pointsColor = "text-rose-600 dark:text-rose-500 font-bold";
                } else if (student.points < 80) {
                  statusText = "Peringatan";
                  statusBadge = "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400";
                  pointsColor = "text-amber-600 dark:text-amber-500";
                }

                return (
                  <tr
                    key={student.id}
                    className="transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/20"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{student.name}</div>
                      <div className="text-xs text-slate-400">{student.email || "-"}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-350">{student.nisn}</td>
                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-300">
                      {classObj ? classObj.name : "Belum diatur"}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{student.gender}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-base font-bold ${pointsColor}`}>{student.points}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge}`}>
                        {statusText}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenDetail(student)}
                          className="rounded-lg p-1.5 text-slate-550 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                          title="Lihat Detail"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(student)}
                          className="rounded-lg p-1.5 text-slate-550 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                          title="Ubah Data"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(student.id, student.name)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-650 dark:text-rose-450 dark:hover:bg-rose-950/20"
                          title="Hapus Data"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    Tidak ada data siswa yang cocok dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      {(isAddOpen || isEditOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 p-5">
              <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                {isAddOpen ? "Tambah Siswa Baru" : "Edit Data Siswa"}
              </h3>
              <button
                onClick={() => {
                  setIsAddOpen(false);
                  setIsEditOpen(false);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-650 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={isAddOpen ? handleAddSubmit : handleEditSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="Nama Lengkap Siswa"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">NISN</label>
                <div className="relative">
                  <BookmarkCheck className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    maxLength={10}
                    placeholder="NISN (10 digit angka)"
                    value={nisn}
                    onChange={(e) => setNisn(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Kelas</label>
                  <select
                    required
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  >
                    <option value="" disabled className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Pilih Kelas</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Jenis Kelamin</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  >
                    <option value="Laki-laki" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Laki-laki</option>
                    <option value="Perempuan" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">Perempuan</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Email Siswa (Opsional)</label>
                <div className="relative">
                  <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="email"
                    placeholder="nama@sekolah.sch.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:border-indigo-500"
                  />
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

      {/* Student Detail Modal Drawer */}
      {isDetailOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-md bg-white p-6 shadow-2xl dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800 flex flex-col justify-between animate-in slide-in-from-right duration-250">
            {/* Header */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Profil & Riwayat Siswa</h3>
                <button
                  onClick={() => setIsDetailOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Profile Card */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 p-4 border border-slate-100 dark:border-slate-850 flex items-center gap-4 mb-6">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-750 font-extrabold text-xl dark:bg-indigo-950/50 dark:text-indigo-400">
                  {selectedStudent.name.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-bold text-slate-950 dark:text-white text-base truncate">{selectedStudent.name}</h4>
                  <p className="text-xs text-slate-400">NISN: {selectedStudent.nisn}</p>
                  <p className="text-xs text-slate-400">
                    Kelas: <strong className="text-indigo-600 dark:text-indigo-400">
                      {classes.find((c) => c.id === selectedStudent.classId)?.name || "-"}
                    </strong>
                  </p>
                </div>
              </div>

              {/* Bio Grid */}
              <div className="space-y-3.5 mb-6 text-sm">
                <div className="flex items-center gap-3 text-slate-650 dark:text-slate-350">
                  <User className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                  <span>Gender: {selectedStudent.gender}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-650 dark:text-slate-350">
                  <Mail className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                  <span>Email: {selectedStudent.email || "Tidak ada email"}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-650 dark:text-slate-350">
                  <AlertTriangle className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                  <span>Poin Kedisiplinan: <strong className={selectedStudent.points < 50 ? "text-rose-500" : selectedStudent.points < 80 ? "text-amber-500" : "text-emerald-500"}>{selectedStudent.points} / 100</strong></span>
                </div>
              </div>

              {/* Violation Log History */}
              <div>
                <h5 className="font-bold text-sm text-slate-800 dark:text-slate-300 mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">
                  Riwayat Laporan Pelanggaran ({studentLogs.length})
                </h5>
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {studentLogs.map((log) => {
                    const category = categories.find((c) => c.id === log.categoryId);
                    return (
                      <div
                        key={log.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-950/20 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span className="text-slate-800 dark:text-slate-200">
                            {category ? category.name : "Pelanggaran Dihapus"}
                          </span>
                          <span className="text-rose-500">-{category?.pointsDeduction || 0} Poin</span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                          {log.description}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                          <span>Oleh: <strong>{log.reporter}</strong></span>
                          <span>{log.date}</span>
                        </div>
                      </div>
                    );
                  })}
                  {studentLogs.length === 0 && (
                    <div className="py-6 text-center text-xs text-slate-400">
                      Siswa ini memiliki kepatuhan 100%, belum pernah melanggar.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions at bottom of drawer */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex gap-3.5">
              <button
                onClick={() => handleOpenEdit(selectedStudent)}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5"
              >
                <Edit2 className="h-4 w-4" />
                Ubah Info
              </button>
              <button
                onClick={() => handleDelete(selectedStudent.id, selectedStudent.name)}
                className="rounded-xl bg-rose-50 dark:bg-rose-950/20 px-3.5 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950/40"
                title="Hapus Siswa"
              >
                <Trash2 className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
