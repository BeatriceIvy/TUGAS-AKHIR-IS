
"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener("storage", callback);
  };
}

function getStorageValue(key: string, fallback = "Belum tersedia") {
  return localStorage.getItem(key) ?? fallback;
}

type Activity = {
  title?: string;
  description?: string;
  date?: string;
};

function formatDate(value: string) {
  if (!value || value === "Belum tersedia") {
    return "Belum tersedia";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ProfilePage() {
  const router = useRouter();

  const username = useSyncExternalStore(
    subscribeToStorage,
    () => getStorageValue("stockarchive_username", "Pengguna"),
    () => "Pengguna"
  );

  const role = useSyncExternalStore(
    subscribeToStorage,
    () => getStorageValue("stockarchive_role"),
    () => "Belum tersedia"
  );

  const status = useSyncExternalStore(
    subscribeToStorage,
    () => getStorageValue("stockarchive_status"),
    () => "Belum tersedia"
  );

  const createdAt = useSyncExternalStore(
    subscribeToStorage,
    () => getStorageValue("stockarchive_created_at"),
    () => "Belum tersedia"
  );

  const activityData = useSyncExternalStore(
    subscribeToStorage,
    () => getStorageValue("stockarchive_activity", "[]"),
    () => "[]"
  );

  const initial = username.trim().charAt(0).toUpperCase() || "P";

  let activities: Activity[] = [];

  try {
    const parsed = JSON.parse(activityData);
    if (Array.isArray(parsed)) {
      activities = parsed;
    }
  } catch {
    activities = [];
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-8 text-slate-800 sm:px-8">
      <div className="mx-auto max-w-3xl">

        {/* Navigasi */}
        <div className="mb-7 flex items-center gap-2 text-sm">
          <button
            onClick={() => router.push("/")}
            className="font-medium text-slate-500 transition hover:text-indigo-600"
          >
            Dashboard
          </button>
          <span className="text-slate-300">/</span>
          <span className="font-semibold text-indigo-700">Profil</span>
        </div>

        {/* Judul */}
        <div className="mb-7">
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Profil Pengguna
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola dan lihat informasi akun StockArchive Anda.
          </p>
        </div>

        {/* Kartu Profil */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Identitas Pengguna */}
          <div className="border-b border-slate-100 px-6 py-7 sm:px-8">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-3xl font-bold text-white shadow-sm">
                {initial}
              </div>

              <div className="min-w-0">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Akun Pengguna
                </p>
                <h2 className="truncate text-xl font-bold text-slate-800">
                  {username}
                </h2>
                <span className="mt-2 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {role}
                </span>
              </div>
            </div>
          </div>

          {/* Informasi Akun */}
          <div className="px-6 py-7 sm:px-8">
            <div className="mb-5">
              <h3 className="text-base font-bold text-slate-800">
                Informasi Akun
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Informasi identitas dan status akun yang sedang digunakan.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">

              {/* Nama Pengguna */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <p className="text-xs font-medium text-slate-500">
                  Nama Pengguna
                </p>
                <p className="mt-2 break-words text-sm font-semibold text-slate-800">
                  {username}
                </p>
              </div>

              {/* Role */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <p className="text-xs font-medium text-slate-500">
                  Role Pengguna
                </p>
                <p className="mt-2 break-words text-sm font-semibold text-slate-800">
                  {role}
                </p>
              </div>

              {/* Status Akun */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <p className="text-xs font-medium text-slate-500">
                  Status Akun
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  {status}
                </p>
              </div>

              {/* Tanggal Dibuat */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <p className="text-xs font-medium text-slate-500">
                  Tanggal Akun Dibuat
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  {formatDate(createdAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Keamanan Akun */}
          <div className="border-t border-slate-100 px-6 py-7 sm:px-8">
            <h3 className="text-base font-bold text-slate-800">
              Keamanan Akun
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Informasi untuk menjaga keamanan akun StockArchive Anda.
            </p>

            <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/60 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="4" y="10" width="16" height="11" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    <path d="M12 14v3" />
                  </svg>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-800">
                    Lindungi Akun Anda
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    Jangan membagikan kata sandi atau informasi login kepada
                    orang lain. Pastikan Anda selalu keluar dari akun setelah
                    menggunakan perangkat bersama.
                  </p>
                  <p className="mt-3 text-xs font-medium text-indigo-700">
                    Pengaturan perubahan kata sandi belum tersedia di halaman ini.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Aktivitas Pengguna */}
          <div className="border-t border-slate-100 px-6 py-7 sm:px-8">
            <h3 className="text-base font-bold text-slate-800">
              Aktivitas Pengguna
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Riwayat aktivitas akun StockArchive.
            </p>

            <div className="mt-5 space-y-3">
              {activities.length > 0 ? (
                activities.map((activity, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <h4 className="text-sm font-semibold text-slate-800">
                      {activity.title ?? "Aktivitas pengguna"}
                    </h4>

                    {activity.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {activity.description}
                      </p>
                    )}

                    {activity.date && (
                      <p className="mt-2 text-xs text-slate-400">
                        {formatDate(activity.date)}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    Belum ada aktivitas yang tercatat.
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Riwayat aktivitas akan ditampilkan jika datanya tersedia.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        
        {/* Tombol Kembali ke Dashboard */}
        <div className="mt-7 flex justify-start">
          <button
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Kembali ke Dashboard
          </button>
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-xs text-slate-400">
          STOCKARCHIVE · BAKERY STOCK MANAGEMENT · 2026
        </footer>

      </div>
    </main>
  );
}
