"use client";

import React, { useMemo } from "react";
import { useApp } from "../context/AppContext";
import {
  Users,
  School,
  AlertTriangle,
  Award,
  TrendingUp,
  Clock,
  ArrowRight,
  TrendingDown,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";

export const DashboardView: React.FC = () => {
  const { students, classes, logs, categories, setActiveTab } = useApp();

  // Statistics
  const totalStudents = students.length;
  const totalClasses = classes.length;
  const totalLogs = logs.length;

  const averagePoints = useMemo(() => {
    if (students.length === 0) return 100;
    const total = students.reduce((acc, curr) => acc + curr.points, 0);
    return Math.round(total / students.length);
  }, [students]);

  // Logs today
  const logsToday = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    return logs.filter((l) => l.date === todayStr).length;
  }, [logs]);

  // Class rankings by average points
  const classStats = useMemo(() => {
    return classes.map((c) => {
      const classStudents = students.filter((s) => s.classId === c.id);
      const totalPoints = classStudents.reduce((acc, curr) => acc + curr.points, 0);
      const avg = classStudents.length > 0 ? Math.round(totalPoints / classStudents.length) : 100;
      return {
        ...c,
        avgPoints: avg,
        studentCount: classStudents.length,
      };
    }).sort((a, b) => b.avgPoints - a.avgPoints); // high to low
  }, [classes, students]);

  // SVG Chart Data - Infractions over last 6 days
  const chartData = useMemo(() => {
    // Generate dates for the last 6 days
    const dates = Array.from({ length: 6 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (5 - i));
      return d.toISOString().split("T")[0];
    });

    const counts = dates.map((date) => {
      // Find count in logs (using mock matching or actual logs dates)
      return logs.filter((l) => l.date === date).length;
    });

    const labels = dates.map((dStr) => {
      const date = new Date(dStr);
      return date.toLocaleDateString("id-ID", { weekday: "short" });
    });

    return { labels, counts };
  }, [logs]);

  // Max value for chart scaling
  const maxChartVal = useMemo(() => {
    const maxVal = Math.max(...chartData.counts);
    return maxVal === 0 ? 5 : Math.ceil(maxVal * 1.2);
  }, [chartData]);

  // Stat Card Config
  const statsConfig = [
    {
      title: "Total Siswa",
      value: totalStudents,
      subtitle: "Terdaftar aktif",
      icon: Users,
      color: "from-blue-500 to-indigo-500",
      textColor: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
    },
    {
      title: "Total Kelas",
      value: totalClasses,
      subtitle: "Rombongan belajar",
      icon: School,
      color: "from-purple-500 to-violet-500",
      textColor: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-50 dark:bg-purple-950/30",
    },
    {
      title: "Pelanggaran Hari Ini",
      value: logsToday,
      subtitle: `${totalLogs} total kejadian`,
      icon: AlertTriangle,
      color: "from-rose-500 to-red-500",
      textColor: "text-rose-600 dark:text-rose-400",
      bgColor: "bg-rose-50 dark:bg-rose-950/30",
    },
    {
      title: "Rata-Rata Poin",
      value: `${averagePoints}/100`,
      subtitle: averagePoints > 80 ? "Sangat Baik" : averagePoints > 60 ? "Cukup Kondusif" : "Perlu Evaluasi",
      icon: Award,
      color: averagePoints > 80 ? "from-emerald-500 to-teal-500" : averagePoints > 60 ? "from-amber-500 to-orange-500" : "from-rose-500 to-red-500",
      textColor: averagePoints > 80 ? "text-emerald-600 dark:text-emerald-400" : averagePoints > 60 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400",
      bgColor: averagePoints > 80 ? "bg-emerald-50 dark:bg-emerald-950/30" : averagePoints > 60 ? "bg-amber-50 dark:bg-amber-950/30" : "bg-rose-50 dark:bg-rose-950/30",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Dashboard Ringkasan</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Statistik kepatuhan dan pencatatan poin pelanggaran siswa real-time.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsConfig.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {card.title}
                  </p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white">{card.value}</p>
                </div>
                <div className={`rounded-xl p-3 ${card.textColor} ${card.bgColor}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">{card.subtitle}</p>
            </div>
          );
        })}
      </div>

      {/* Main Content Sections */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* SVG Chart (Infraction Trend) */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-500" />
                Tren Pelanggaran Mingguan
              </h3>
              <p className="text-xs text-slate-500">Jumlah kasus yang dilaporkan 6 hari terakhir</p>
            </div>
          </div>

          {/* Custom SVG Line Chart */}
          <div className="w-full">
            <svg viewBox="0 0 500 200" className="w-full h-48 overflow-visible">
              {/* Grids and Axes */}
              <line x1="40" y1="160" x2="480" y2="160" stroke="#E2E8F0" strokeWidth="1" className="dark:stroke-slate-800" />
              <line x1="40" y1="110" x2="480" y2="110" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />
              <line x1="40" y1="60" x2="480" y2="60" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />
              <line x1="40" y1="20" x2="480" y2="20" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4 4" className="dark:stroke-slate-800/40" />

              {/* Y Axis Labels */}
              <text x="30" y="163" fontSize="10" textAnchor="end" fill="#94A3B8">0</text>
              <text x="30" y="113" fontSize="10" textAnchor="end" fill="#94A3B8">{Math.round(maxChartVal / 2)}</text>
              <text x="30" y="23" fontSize="10" textAnchor="end" fill="#94A3B8">{maxChartVal}</text>

              {/* Generate Coordinates for Points */}
              {(() => {
                const stepX = (480 - 40) / 5;
                const points = chartData.counts.map((count, i) => {
                  const x = 40 + i * stepX;
                  const ratio = count / maxChartVal;
                  const y = 160 - ratio * 140; // max height 140px
                  return { x, y, count };
                });

                const pathD = points.reduce((acc, p, i) => {
                  return acc + (i === 0 ? `M ${p.x} ${p.y}` : ` L ${p.x} ${p.y}`);
                }, "");

                const areaD = points.reduce((acc, p, i) => {
                  return acc + (i === 0 ? `M ${p.x} ${p.y}` : ` L ${p.x} ${p.y}`);
                }, "") + ` L ${points[points.length - 1].x} 160 L ${points[0].x} 160 Z`;

                return (
                  <>
                    {/* Gradient Area under line */}
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366F1" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {pathD && <path d={areaD} fill="url(#chartGradient)" />}

                    {/* Colored Line */}
                    {pathD && <path d={pathD} fill="none" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}

                    {/* Data Points / Dots & Tooltips */}
                    {points.map((p, i) => (
                      <g key={i} className="group cursor-pointer">
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="5"
                          fill="#FFFFFF"
                          stroke="#6366F1"
                          strokeWidth="3"
                          className="transition-all duration-200 group-hover:r-7"
                        />
                        {/* Tooltip background & text */}
                        <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <rect
                            x={p.x - 18}
                            y={p.y - 28}
                            width="36"
                            height="18"
                            rx="4"
                            fill="hsla(217, 36%, 46%, 1.00)"
                          />
                          <text
                            x={p.x}
                            y={p.y - 16}
                            fill="#FFFFFF"
                            fontSize="9"
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {p.count}
                          </text>
                        </g>
                      </g>
                    ))}

                    {/* X Axis Labels */}
                    {points.map((p, i) => (
                      <text
                        key={i}
                        x={p.x}
                        y="180"
                        fontSize="10"
                        fill="#94A3B8"
                        textAnchor="middle"
                      >
                        {chartData.labels[i]}
                      </text>
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>
        </div>

        {/* Peringkat Kelas (Class Leaderboard) */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-500" />
              Peringkat Kedisiplinan Kelas
            </h3>
            <p className="text-xs text-slate-500 mb-6">Diurutkan berdasarkan poin rata-rata siswa</p>
          </div>

          <div className="space-y-4">
            {classStats.map((item, idx) => {
              const isBest = idx === 0;
              const isWorst = idx === classStats.length - 1;
              const barColor = item.avgPoints > 80 ? "bg-emerald-500" : item.avgPoints > 60 ? "bg-amber-500" : "bg-rose-500";
              const textColor = item.avgPoints > 80 ? "text-emerald-600 dark:text-emerald-400" : item.avgPoints > 60 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400";
              const bgColor = item.avgPoints > 80 ? "bg-emerald-50 dark:bg-emerald-950/20" : item.avgPoints > 60 ? "bg-amber-50 dark:bg-amber-950/20" : "bg-rose-50 dark:bg-rose-950/20";

              return (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      {isBest && <ShieldCheck className="h-4 w-4 text-emerald-500" />}
                      {isWorst && <ShieldAlert className="h-4 w-4 text-rose-500" />}
                      {item.name}
                      <span className="font-normal text-slate-400">({item.studentCount} siswa)</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded-full ${textColor} ${bgColor}`}>
                      Poin: {item.avgPoints}
                    </span>
                  </div>
                  {/* Progress Bar Container */}
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${item.avgPoints}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Violations and Quick Action */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Recent Violations */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-indigo-500" />
              Laporan Pelanggaran Terbaru
            </h3>
            <button
              onClick={() => setActiveTab("pelanggaran")}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-0.5"
            >
              Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.slice(0, 4).map((log) => {
              const student = students.find((s) => s.id === log.studentId);
              const studentClass = classes.find((c) => c.id === student?.classId);
              const category = categories.find((c) => c.id === log.categoryId);
              
              let statusColor = "text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-950/20";
              if (log.status === "Ditindaklanjuti") {
                statusColor = "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/20";
              } else if (log.status === "Selesai") {
                statusColor = "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20";
              }

              return (
                <div key={log.id} className="py-3 flex items-start justify-between text-sm">
                  <div className="space-y-0.5 pr-4">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {student ? student.name : "Siswa Tidak Ditemukan"}
                      <span className="ml-2 font-normal text-xs text-slate-400">({studentClass?.name})</span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {category ? category.name : "Pelanggaran Dihapus"} &bull; {log.description}
                    </p>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1">
                      <span>Dilaporkan oleh: <strong>{log.reporter}</strong></span>
                      <span>&bull;</span>
                      <span>{log.date}</span>
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className="text-xs font-bold text-rose-500">
                      -{category?.pointsDeduction || 0} Poin
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColor}`}>
                      {log.status}
                    </span>
                  </div>
                </div>
              );
            })}
            {logs.length === 0 && (
              <div className="py-8 text-center text-slate-400 text-sm">
                Belum ada laporan pelanggaran yang dicatat.
              </div>
            )}
          </div>
        </div>

        {/* Quick Action & Info Card */}
        <div className="rounded-2xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-6 text-white shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Aksi Cepat Admin</h3>
            <p className="text-xs text-indigo-200 leading-relaxed">
              Gunakan panel ini untuk mempercepat navigasi dan pelaporan pelanggaran siswa secara langsung.
            </p>
          </div>

          <div className="space-y-3 mt-6">
            <button
              onClick={() => setActiveTab("pelanggaran")}
              className="flex w-full items-center justify-between rounded-xl bg-white px-4 py-3 text-sm font-semibold text-indigo-950 shadow-sm transition-all duration-200 hover:bg-slate-50 active:scale-95"
            >
              <span>Laporkan Pelanggaran</span>
              <AlertTriangle className="h-4.5 w-4.5 text-rose-500" />
            </button>
            <button
              onClick={() => setActiveTab("siswa")}
              className="flex w-full items-center justify-between rounded-xl bg-indigo-850 px-4 py-3 text-sm font-semibold text-white border border-indigo-700 transition-all duration-200 hover:bg-indigo-800 active:scale-95"
            >
              <span>Tambah Siswa Baru</span>
              <Users className="h-4.5 w-4.5 text-indigo-300" />
            </button>
          </div>

          <div className="mt-6 border-t border-indigo-800/60 pt-4 text-center">
            <p className="text-[10px] text-indigo-300">
              SMKN 2 Malang / Salfa v1.0.0 &bull; Dibuat dengan &hearts;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
