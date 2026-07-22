"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

export interface Student {
  id: string;
  nisn: string;
  name: string;
  classId: string;
  points: number; // starts at 100
  email?: string;
  phone?: string;
  gender: "Laki-laki" | "Perempuan";
}

export interface ClassRoom {
  id: string;
  name: string;
  homeroomTeacher: string;
  major: string; // IPA, IPS, Bahasa, Umum
}

export interface ViolationCategory {
  id: string;
  name: string;
  pointsDeduction: number;
  severity: "Ringan" | "Sedang" | "Berat";
}

export interface ViolationLog {
  id: string;
  studentId: string;
  categoryId: string;
  date: string;
  description: string;
  reporter: string; // Guru, Wali Kelas, Kesiswaan
  status: "Dilaporkan" | "Ditindaklanjuti" | "Selesai";
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AppContextType {
  user: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  students: Student[];
  classes: ClassRoom[];
  categories: ViolationCategory[];
  logs: ViolationLog[];
  addStudent: (student: Omit<Student, "id" | "points">) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  addClass: (classRoom: Omit<ClassRoom, "id">) => void;
  updateClass: (classRoom: ClassRoom) => void;
  deleteClass: (id: string) => void;
  addCategory: (category: Omit<ViolationCategory, "id">) => void;
  updateCategory: (category: ViolationCategory) => void;
  deleteCategory: (id: string) => void;
  reportViolation: (log: Omit<ViolationLog, "id">) => void;
  updateLogStatus: (id: string, status: ViolationLog["status"]) => void;
  deleteLog: (id: string) => void;
  resetData: () => void;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial Mock Data (used for seeding Supabase if tables are empty)
const initialClasses: ClassRoom[] = [
  { id: "c-1", name: "X IPA 1", homeroomTeacher: "Drs. H. Ahmad Dahlan", major: "IPA" },
  { id: "c-2", name: "XI IPA 2", homeroomTeacher: "Sri Wahyuni, S.Pd.", major: "IPA" },
  { id: "c-3", name: "XI IPS 1", homeroomTeacher: "Budi Santoso, M.Pd.", major: "IPS" },
  { id: "c-4", name: "XII IPS 2", homeroomTeacher: "Rini Astuti, S.Pd.", major: "IPS" },
  { id: "c-5", name: "XII Bahasa", homeroomTeacher: "Made Suarta, S.S.", major: "Bahasa" },
  { id: "c-6", name: "X IPS 2", homeroomTeacher: "Dra. Hj. Siti Aminah", major: "IPS" },
  { id: "c-7", name: "XI Sastra", homeroomTeacher: "Arion Prabowo, S.S.", major: "Sastra" },
  { id: "c-8", name: "XII IPA 1", homeroomTeacher: "Bambang Yudhoyono, S.T.", major: "IPA" },
];

const initialCategories: ViolationCategory[] = [
  { id: "cat-1", name: "Terlambat Masuk Sekolah", pointsDeduction: 5, severity: "Ringan" },
  { id: "cat-2", name: "Atribut Seragam Tidak Lengkap", pointsDeduction: 5, severity: "Ringan" },
  { id: "cat-3", name: "Rambut Gondrong / Tidak Rapi (Laki-laki)", pointsDeduction: 10, severity: "Ringan" },
  { id: "cat-4", name: "Membawa HP / Main HP Saat KBM", pointsDeduction: 15, severity: "Sedang" },
  { id: "cat-5", name: "Membolos Pelajaran / Keluar Tanpa Izin", pointsDeduction: 20, severity: "Sedang" },
  { id: "cat-6", name: "Merokok di Lingkungan Sekolah", pointsDeduction: 50, severity: "Berat" },
  { id: "cat-7", name: "Merusak Fasilitas Sekolah (Vandalisme)", pointsDeduction: 40, severity: "Berat" },
  { id: "cat-8", name: "Terlibat Perkelahian / Tawuran", pointsDeduction: 75, severity: "Berat" },
];

const initialStudents: Student[] = [
  { id: "s-1", nisn: "0081234561", name: "Aditya Pratama", classId: "c-1", points: 95, gender: "Laki-laki", email: "aditya@sekolah.sch.id" },
  { id: "s-2", nisn: "0081234562", name: "Amelia Putri", classId: "c-1", points: 100, gender: "Perempuan", email: "amelia@sekolah.sch.id" },
  { id: "s-3", nisn: "0071234563", name: "Bagus Setiawan", classId: "c-2", points: 80, gender: "Laki-laki", email: "bagus@sekolah.sch.id" },
  { id: "s-4", nisn: "0071234564", name: "Citra Lestari", classId: "c-2", points: 100, gender: "Perempuan", email: "citra@sekolah.sch.id" },
  { id: "s-5", nisn: "0071234565", name: "Dimas Anggara", classId: "c-3", points: 45, gender: "Laki-laki", email: "dimas@sekolah.sch.id" },
  { id: "s-6", nisn: "0071234566", name: "Eka Wijaya", classId: "c-3", points: 70, gender: "Laki-laki", email: "eka@sekolah.sch.id" },
  { id: "s-7", nisn: "0061234567", name: "Fanya Olivia", classId: "c-4", points: 90, gender: "Perempuan", email: "fanya@sekolah.sch.id" },
  { id: "s-8", nisn: "0061234568", name: "Gilang Ramadhan", classId: "c-4", points: 30, gender: "Laki-laki", email: "gilang@sekolah.sch.id" },
  { id: "s-9", nisn: "0061234569", name: "Hana Nurhaliza", classId: "c-5", points: 100, gender: "Perempuan", email: "hana@sekolah.sch.id" },
  { id: "s-10", nisn: "0061234570", name: "Irfan Hakim", classId: "c-5", points: 85, gender: "Laki-laki", email: "irfan@sekolah.sch.id" },
];

const initialLogs: ViolationLog[] = [
  { id: "log-1", studentId: "s-1", categoryId: "cat-1", date: "2026-07-15", description: "Terlambat 15 menit tanpa alasan jelas", reporter: "Sri Wahyuni, S.Pd.", status: "Selesai" },
  { id: "log-2", studentId: "s-3", categoryId: "cat-4", date: "2026-07-16", description: "Bermain game di kelas saat pelajaran Matematika", reporter: "Budi Santoso, M.Pd.", status: "Ditindaklanjuti" },
  { id: "log-3", studentId: "s-5", categoryId: "cat-6", date: "2026-07-17", description: "Ketahuan merokok di belakang kantin sekolah", reporter: "Drs. H. Ahmad Dahlan", status: "Ditindaklanjuti" },
  { id: "log-4", studentId: "s-8", categoryId: "cat-8", date: "2026-07-18", description: "Terlibat perkelahian fisik di luar gerbang sekolah", reporter: "Kesiswaan", status: "Dilaporkan" },
  { id: "log-5", studentId: "s-6", categoryId: "cat-5", date: "2026-07-19", description: "Membolos pada jam pelajaran ke 5-6", reporter: "Sri Wahyuni, S.Pd.", status: "Selesai" },
  { id: "log-6", studentId: "s-8", categoryId: "cat-7", date: "2026-07-19", description: "Mencoret-coret meja perpustakaan", reporter: "Sri Wahyuni, S.Pd.", status: "Dilaporkan" },
];

// Mapping helper functions
const mapClassFromDb = (dbClass: any): ClassRoom => ({
  id: dbClass.id,
  name: dbClass.name,
  homeroomTeacher: dbClass.homeroom_teacher || "",
  major: dbClass.major || "",
});

const mapClassToDb = (cls: Partial<ClassRoom>) => ({
  id: cls.id,
  name: cls.name,
  homeroom_teacher: cls.homeroomTeacher || null,
  major: cls.major || null,
});

const mapStudentFromDb = (dbSiswa: any): Student => ({
  id: dbSiswa.id,
  nisn: dbSiswa.nisn,
  name: dbSiswa.name,
  classId: dbSiswa.class_id || "",
  points: dbSiswa.points,
  email: dbSiswa.email || undefined,
  phone: dbSiswa.phone || undefined,
  gender: dbSiswa.gender as "Laki-laki" | "Perempuan",
});

const mapStudentToDb = (std: Partial<Student>) => ({
  id: std.id,
  nisn: std.nisn,
  name: std.name,
  class_id: std.classId || null,
  points: std.points,
  email: std.email || null,
  phone: std.phone || null,
  gender: std.gender,
});

const mapCategoryFromDb = (dbCat: any): ViolationCategory => ({
  id: dbCat.id,
  name: dbCat.name,
  pointsDeduction: dbCat.points_deduction,
  severity: dbCat.severity as "Ringan" | "Sedang" | "Berat",
});

const mapCategoryToDb = (cat: Partial<ViolationCategory>) => ({
  id: cat.id,
  name: cat.name,
  points_deduction: cat.pointsDeduction,
  severity: cat.severity,
});

const mapLogFromDb = (dbLog: any): ViolationLog => ({
  id: dbLog.id,
  studentId: dbLog.siswa_id,
  categoryId: dbLog.kategori_id || "",
  date: dbLog.date,
  description: dbLog.description,
  reporter: dbLog.reporter,
  status: dbLog.status as "Dilaporkan" | "Ditindaklanjuti" | "Selesai",
});

const mapLogToDb = (log: Partial<ViolationLog>) => ({
  id: log.id,
  siswa_id: log.studentId,
  kategori_id: log.categoryId || null,
  date: log.date,
  description: log.description,
  reporter: log.reporter,
  status: log.status,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [categories, setCategories] = useState<ViolationCategory[]>([]);
  const [logs, setLogs] = useState<ViolationLog[]>([]);

  // Fetch profile from public.users table
  const fetchUserProfile = async (userId: string, userEmail?: string) => {
    try {
      const { data } = await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (data) {
        setProfile({
          id: data.id,
          email: data.email || userEmail || "",
          name: data.name || "Admin Sekolah",
          role: data.role || "admin",
        });
      } else {
        setProfile({
          id: userId,
          email: userEmail || "",
          name: "Admin Sekolah",
          role: "admin",
        });
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
    }
  };

  // Load app data from Supabase
  const fetchData = async () => {
    try {
      let { data: dbClasses, error: classesErr } = await supabase
        .from("kelas")
        .select("*");

      if (!classesErr && (!dbClasses || dbClasses.length === 0)) {
        await supabase.from("kelas").insert(initialClasses.map(mapClassToDb));
        await supabase.from("kategori_pelanggaran").insert(initialCategories.map(mapCategoryToDb));
        await supabase.from("siswa").insert(initialStudents.map(mapStudentToDb));
        await supabase.from("pelanggaran").insert(initialLogs.map(mapLogToDb));

        const { data: refetchClasses } = await supabase.from("kelas").select("*");
        dbClasses = refetchClasses || [];
      }

      const { data: dbStudents } = await supabase.from("siswa").select("*");
      const { data: dbCategories } = await supabase.from("kategori_pelanggaran").select("*");
      const { data: dbLogs } = await supabase.from("pelanggaran").select("*");

      setClasses((dbClasses || []).map(mapClassFromDb));
      setStudents((dbStudents || []).map(mapStudentFromDb));
      setCategories((dbCategories || []).map(mapCategoryFromDb));

      const mappedLogs = (dbLogs || []).map(mapLogFromDb);
      mappedLogs.sort((a, b) => b.id.localeCompare(a.id));
      setLogs(mappedLogs);
    } catch (err) {
      console.error("Error fetching data from Supabase:", err);
    }
  };

  // Supabase auth state initialization & listener
  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          await fetchUserProfile(session.user.id, session.user.email);
          await fetchData();
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error("Auth init error:", err);
      } finally {
        setAuthLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser(session.user);
        await fetchUserProfile(session.user.id, session.user.email);
        await fetchData();
      } else {
        setUser(null);
        setProfile(null);
        setStudents([]);
        setClasses([]);
        setCategories([]);
        setLogs([]);
      }
      setAuthLoading(false);
    });

    if (typeof window !== "undefined") {
      const storedTab = localStorage.getItem("pd_active_tab");
      if (storedTab) setActiveTab(storedTab);
    }

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        let msg = error.message;
        if (msg.includes("Invalid login credentials")) {
          msg = "Email atau kata sandi tidak valid. Silakan coba lagi.";
        }
        return { success: false, error: msg };
      }
      if (data.user) {
        setUser(data.user);
        await fetchUserProfile(data.user.id, data.user.email);
        await fetchData();
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Terjadi kesalahan saat login." };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    setAuthLoading(true);
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Error signing out:", err);
    } finally {
      setUser(null);
      setProfile(null);
      setStudents([]);
      setClasses([]);
      setCategories([]);
      setLogs([]);
      setAuthLoading(false);
    }
  };

  const handleSetActiveTab = (tab: string) => {
    setActiveTab(tab);
    localStorage.setItem("pd_active_tab", tab);
  };

  // Student Actions
  const addStudent = async (studentData: Omit<Student, "id" | "points">) => {
    const newStudent: Student = {
      ...studentData,
      id: `s-${Date.now()}`,
      points: 100,
    };
    try {
      const { error } = await supabase
        .from("siswa")
        .insert(mapStudentToDb(newStudent));
      if (error) throw error;
      setStudents((prev) => [...prev, newStudent]);
    } catch (err) {
      console.error("Failed to add student to Supabase:", err);
      alert("Gagal menambahkan siswa ke database.");
    }
  };

  const updateStudent = async (updatedStudent: Student) => {
    try {
      const { error } = await supabase
        .from("siswa")
        .update(mapStudentToDb(updatedStudent))
        .eq("id", updatedStudent.id);
      if (error) throw error;
      setStudents((prev) =>
        prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
      );
    } catch (err) {
      console.error("Failed to update student in Supabase:", err);
      alert("Gagal memperbarui data siswa di database.");
    }
  };

  const deleteStudent = async (id: string) => {
    try {
      const { error } = await supabase
        .from("siswa")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setStudents((prev) => prev.filter((s) => s.id !== id));
      setLogs((prev) => prev.filter((l) => l.studentId !== id));
    } catch (err) {
      console.error("Failed to delete student from Supabase:", err);
      alert("Gagal menghapus siswa dari database.");
    }
  };

  // Class Actions
  const addClass = async (classData: Omit<ClassRoom, "id">) => {
    const newClass: ClassRoom = {
      ...classData,
      id: `c-${Date.now()}`,
    };
    try {
      const { error } = await supabase
        .from("kelas")
        .insert(mapClassToDb(newClass));
      if (error) throw error;
      setClasses((prev) => [...prev, newClass]);
    } catch (err) {
      console.error("Failed to add class to Supabase:", err);
      alert("Gagal menambahkan kelas ke database.");
    }
  };

  const updateClass = async (updatedClass: ClassRoom) => {
    try {
      const { error } = await supabase
        .from("kelas")
        .update(mapClassToDb(updatedClass))
        .eq("id", updatedClass.id);
      if (error) throw error;
      setClasses((prev) =>
        prev.map((c) => (c.id === updatedClass.id ? updatedClass : c))
      );
    } catch (err) {
      console.error("Failed to update class in Supabase:", err);
      alert("Gagal memperbarui data kelas di database.");
    }
  };

  const deleteClass = async (id: string) => {
    try {
      const { error } = await supabase
        .from("kelas")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setClasses((prev) => prev.filter((c) => c.id !== id));
      setStudents((prev) =>
        prev.map((s) => (s.classId === id ? { ...s, classId: "" } : s))
      );
    } catch (err) {
      console.error("Failed to delete class from Supabase:", err);
      alert("Gagal menghapus kelas dari database.");
    }
  };

  // Category Actions
  const addCategory = async (categoryData: Omit<ViolationCategory, "id">) => {
    const newCategory: ViolationCategory = {
      ...categoryData,
      id: `cat-${Date.now()}`,
    };
    try {
      const { error } = await supabase
        .from("kategori_pelanggaran")
        .insert(mapCategoryToDb(newCategory));
      if (error) throw error;
      setCategories((prev) => [...prev, newCategory]);
    } catch (err) {
      console.error("Failed to add category to Supabase:", err);
      alert("Gagal menambahkan kategori pelanggaran ke database.");
    }
  };

  const updateCategory = async (updatedCategory: ViolationCategory) => {
    try {
      const { error } = await supabase
        .from("kategori_pelanggaran")
        .update(mapCategoryToDb(updatedCategory))
        .eq("id", updatedCategory.id);
      if (error) throw error;
      setCategories((prev) =>
        prev.map((cat) => (cat.id === updatedCategory.id ? updatedCategory : cat))
      );
    } catch (err) {
      console.error("Failed to update category in Supabase:", err);
      alert("Gagal memperbarui kategori pelanggaran di database.");
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const { error } = await supabase
        .from("kategori_pelanggaran")
        .delete()
        .eq("id", id);
      if (error) throw error;
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
    } catch (err) {
      console.error("Failed to delete category from Supabase:", err);
      alert("Gagal menghapus kategori pelanggaran dari database.");
    }
  };

  // Report Violation
  const reportViolation = async (logData: Omit<ViolationLog, "id">) => {
    const category = categories.find((c) => c.id === logData.categoryId);
    const deduction = category ? category.pointsDeduction : 0;

    const newLog: ViolationLog = {
      ...logData,
      id: `log-${Date.now()}`,
    };

    try {
      const { error: logErr } = await supabase
        .from("pelanggaran")
        .insert(mapLogToDb(newLog));
      if (logErr) throw logErr;

      const student = students.find((s) => s.id === logData.studentId);
      if (student) {
        const newPoints = Math.max(0, student.points - deduction);
        const { error: stdErr } = await supabase
          .from("siswa")
          .update({ points: newPoints })
          .eq("id", logData.studentId);
        if (stdErr) throw stdErr;

        setStudents((prev) =>
          prev.map((s) => {
            if (s.id === logData.studentId) {
              return { ...s, points: newPoints };
            }
            return s;
          })
        );
      }

      setLogs((prev) => [newLog, ...prev]);
    } catch (err) {
      console.error("Failed to report violation in Supabase:", err);
      alert("Gagal melaporkan pelanggaran ke database.");
    }
  };

  const updateLogStatus = async (id: string, status: ViolationLog["status"]) => {
    try {
      const { error } = await supabase
        .from("pelanggaran")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
      setLogs((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status } : l))
      );
    } catch (err) {
      console.error("Failed to update log status in Supabase:", err);
      alert("Gagal memperbarui status laporan di database.");
    }
  };

  const deleteLog = async (id: string) => {
    const log = logs.find((l) => l.id === id);
    if (log) {
      const category = categories.find((c) => c.id === log.categoryId);
      const refund = category ? category.pointsDeduction : 0;

      try {
        const { error: logErr } = await supabase
          .from("pelanggaran")
          .delete()
          .eq("id", id);
        if (logErr) throw logErr;

        const student = students.find((s) => s.id === log.studentId);
        if (student) {
          const newPoints = Math.min(100, student.points + refund);
          const { error: stdErr } = await supabase
            .from("siswa")
            .update({ points: newPoints })
            .eq("id", log.studentId);
          if (stdErr) throw stdErr;

          setStudents((prev) =>
            prev.map((s) => {
              if (s.id === log.studentId) {
                return { ...s, points: newPoints };
              }
              return s;
            })
          );
        }

        setLogs((prev) => prev.filter((l) => l.id !== id));
      } catch (err) {
        console.error("Failed to delete log in Supabase:", err);
        alert("Gagal menghapus laporan dari database.");
      }
    }
  };

  const resetData = async () => {
    try {
      await supabase.from("pelanggaran").delete().neq("id", "");
      await supabase.from("siswa").delete().neq("id", "");
      await supabase.from("kategori_pelanggaran").delete().neq("id", "");
      await supabase.from("kelas").delete().neq("id", "");

      await supabase.from("kelas").insert(initialClasses.map(mapClassToDb));
      await supabase.from("kategori_pelanggaran").insert(initialCategories.map(mapCategoryToDb));
      await supabase.from("siswa").insert(initialStudents.map(mapStudentToDb));
      await supabase.from("pelanggaran").insert(initialLogs.map(mapLogToDb));

      setStudents(initialStudents);
      setClasses(initialClasses);
      setCategories(initialCategories);
      setLogs(initialLogs);
    } catch (err) {
      console.error("Failed to reset data in Supabase:", err);
      alert("Gagal menyetel ulang data.");
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        profile,
        authLoading,
        login,
        logout,
        activeTab,
        setActiveTab: handleSetActiveTab,
        students,
        classes,
        categories,
        logs,
        addStudent,
        updateStudent,
        deleteStudent,
        addClass,
        updateClass,
        deleteClass,
        addCategory,
        updateCategory,
        deleteCategory,
        reportViolation,
        updateLogStatus,
        deleteLog,
        resetData,
        refreshData: fetchData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
