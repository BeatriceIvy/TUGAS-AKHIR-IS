
"use client";

type NavbarProps = {
  username?: string;
  role?: string;
  onSearch?: (value: string) => void;
};

export default function Navbar({
  username = "Pengguna",
  role = "Pengguna sistem",
  onSearch,
}: NavbarProps) {
  const initial = username.trim().charAt(0).toUpperCase() || "P";

  return (
    <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-8">
      <div>
        <p className="text-[10px] font-bold tracking-[2px] text-indigo-600">
          STOCKARCHIVE
          <span className="mx-2 text-slate-300">·</span>
          BAKERY
        </p>

        <h1 className="mt-1 text-lg font-bold text-slate-800">
          Manajemen Stok Toko Roti
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            type="search"
            placeholder="Cari bahan atau produk..."
            aria-label="Cari bahan atau produk"
            onChange={(event) => onSearch?.(event.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-700">
            {initial}
          </div>

          <div className="hidden sm:block">
            <p className="text-xs font-bold text-slate-800">
              {username}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
