
"use client";

type SidebarProps = {
  activeItem?: string;
  onNavigate?: (item: string) => void;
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
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Z" />
      <path d="M4 12l8 4.5 8-4.5" />
      <path d="M4 16.5 12 21l8-4.5" />
      <path d="M12 12v9" />
    </svg>
  );
}

function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round"
      className="h-[19px] w-[19px]" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export default function Sidebar({
  activeItem = "Ringkasan",
  onNavigate,
  username = "Pengguna",
  role = "Akun pengguna",
}: SidebarProps) {
  const initial = username.trim().charAt(0).toUpperCase() || "P";

  return (
    <aside className="relative flex w-full shrink-0 flex-col overflow-hidden border-b border-slate-200 bg-white px-5 py-6 md:min-h-screen md:w-[260px] md:border-b-0 md:border-r md:px-6 md:py-8">

      {/* Dekorasi latar */}
      <div className="pointer-events-none absolute -right-16 top-32 h-48 w-48 rounded-full bg-indigo-50/80 blur-3xl" />

      {/* Logo */}
      <div className="relative flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
          <ArchiveLogo />
        </div>

        <div>
          <p className="text-[15px] font-black tracking-[-0.7px] text-slate-900">
            STOCK<span className="text-indigo-600">ARCHIVE</span>
          </p>
          <p className="mt-1 text-[9px] font-bold tracking-[2.2px] text-slate-400">
            INVENTORY SYSTEM
          </p>
        </div>
      </div>

      {/* Label navigasi */}
      <nav className="relative mt-8 md:mt-16" aria-label="Menu utama">
        <div className="mb-4 flex items-center justify-between px-3">
          <p className="text-[10px] font-extrabold tracking-[2px] text-slate-400">
            WORKSPACE
          </p>
          <span className="text-[9px] font-semibold text-slate-300">
            01
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.("Ringkasan")}
          aria-current={activeItem === "Ringkasan" ? "page" : undefined}
          className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 ${
            activeItem === "Ringkasan"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
              : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${
            activeItem === "Ringkasan"
              ? "bg-white/15 text-white"
              : "bg-slate-100 text-slate-500 group-hover:bg-white"
          }`}>
            <DashboardIcon />
          </span>

          <span className="flex-1 text-[13px] font-semibold">
            Ringkasan
          </span>

          {activeItem === "Ringkasan" && (
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
          )}
        </button>
      </nav>

      {/* Kartu informasi */}
      <div className="relative mt-8 hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-4 md:mt-auto md:block">
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
          <ArchiveLogo />
        </div>

        <p className="text-[10px] font-extrabold tracking-[1.5px] text-indigo-600">
          RUANG INVENTARIS
        </p>

        <p className="mt-2 text-xs leading-5 text-slate-600">
          Kelola informasi dan pantau persediaan barang dalam satu tempat.
        </p>

        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-indigo-100">
          <div className="h-full w-2/3 rounded-full bg-indigo-500" />
        </div>

        <p className="mt-2 text-[9px] font-medium text-slate-400">
          STOCKARCHIVE WORKSPACE
        </p>
      </div>

      {/* Profil pengguna */}
      <div className="relative mt-6 border-t border-slate-100 pt-5 md:mt-6">
        <p className="mb-4 px-1 text-[10px] font-extrabold tracking-[1.8px] text-slate-400">
          ACCOUNT
        </p>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
            {initial}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-800">
              {username}
            </p>
            <p className="mt-1 truncate text-[10px] text-slate-400">
              {role}
            </p>
          </div>

          <span
            className="h-2 w-2 shrink-0 rounded-full bg-slate-300"
            title="Status akun belum diverifikasi"
          />
        </div>

        <p className="mt-5 text-[9px] font-semibold tracking-[1.5px] text-slate-300">
          STOCKARCHIVE · 2026
        </p>
      </div>
    </aside>
  );
}
