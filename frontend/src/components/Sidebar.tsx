
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type SidebarProps = {
  activeItem?: string;
  username?: string;
  role?: string;
};



function ArchiveLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      {/* Kotak penyimpanan */}
      <path d="M3.5 8 12 3.5 20.5 8 12 12.5 3.5 8Z" />
      <path d="M3.5 12 12 16.5 20.5 12" />
      <path d="M3.5 16 12 20.5 20.5 16" />

      {/* Tangkai gandum */}
      <path d="M12 5.5v5" />
      <path d="M12 7.5 9.5 6" />
      <path d="M12 9 14.5 7.5" />
      <path d="M12 6 13.5 4.5" />
    </svg>
  );
}

function DashboardIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function StockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
    </svg>
  );
}

export default function Sidebar({
  activeItem = "Ringkasan",
  username = "Pengguna",
  role = "Akun pengguna",
}: SidebarProps) {
  const router = useRouter();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("stockarchive_token");
    localStorage.removeItem("stockarchive_username");
    localStorage.removeItem("stockarchive_role");

    router.push("/login");
  };

  const initial = username.trim().charAt(0).toUpperCase() || "P";

  const menuItems = [
    {
      label: "Ringkasan",
      title: "Dashboard",
      href: "/",
      icon: <DashboardIcon />,
    },
    {
      label: "Data Stok",
      title: "Data Stok",
      href: "/data-stok",
      icon: <StockIcon />,
    },
  ];

  return (
    <aside className="relative flex w-full shrink-0 flex-col overflow-hidden border-b border-slate-200 bg-white px-5 py-6 md:min-h-screen md:w-[260px] md:border-b-0 md:border-r md:px-6 md:py-8">

      {/* Logo */}
      <div className="relative flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
          <ArchiveLogo />
        </div>

        <div>
          <p className="text-[15px] font-black tracking-[-0.7px] text-slate-800">
            STOCK<span className="text-indigo-600">ARCHIVE</span>
          </p>
          <p className="mt-1 text-[9px] font-bold tracking-[2px] text-slate-400">
            BAKERY STOCK MANAGEMENT
          </p>
        </div>
      </div>

      {/* Navigasi */}
      <nav className="relative mt-10 md:mt-16" aria-label="Menu utama">
        <div className="mb-4 px-3">
          <p className="text-[10px] font-extrabold tracking-[2px] text-slate-400">
            MENU UTAMA
          </p>
        </div>

        <div className="space-y-2">
          {menuItems.map((item) => {
            const isActive = activeItem === item.label;

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                    isActive
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-indigo-700"
                  }`}
                >
                  {item.icon}
                </span>

                <span className="flex-1 text-[13px] font-semibold">
                  {item.title}
                </span>

                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </Link>
            );
          })}
        </div>
                </nav>
{/* Profil pengguna */}
<div className="relative mt-8 border-t border-slate-200 pt-5 md:mt-auto">
  <p className="mb-4 px-1 text-[10px] font-extrabold tracking-[1.8px] text-slate-400">
    AKUN
  </p>

  <Link
    href="/profile"
    className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-indigo-50"
    title="Lihat profil pengguna"
  >
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
      {initial}
    </div>

    <div className="min-w-0 flex-1">
      <p className="truncate text-xs font-bold text-slate-800 group-hover:text-indigo-700">
        {username}
      </p>
      <p className="mt-1 truncate text-[10px] text-slate-500">
        {role}
      </p>
    </div>
  </Link>

  {/* Tombol Logout */}
  <button
    type="button"
    onClick={() => setShowLogoutModal(true)}
    className="mt-5 flex w-full items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 px-3 py-3 text-sm font-semibold text-rose-600 transition-all duration-200 hover:bg-rose-100 hover:text-rose-700"
  >
    <LogoutIcon />
    <span>Logout</span>
  </button>

  {/* Footer */}
  <p className="mt-5 text-[9px] font-semibold tracking-[1.5px] text-slate-300">
    STOCKARCHIVE · 2026
  </p>
</div>
          {/* Modal Konfirmasi Logout */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">

            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <LogoutIcon />
              </div>
            </div>

            <div className="mt-4 text-center">
              <h2 className="text-lg font-bold text-slate-800">
                Konfirmasi Logout
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Apakah Anda yakin ingin keluar dari akun StockArchive?
              </p>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 rounded-lg bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                Ya, Logout
              </button>
            </div>

          </div>
        </div>
      )}

    </aside>
  );
}
