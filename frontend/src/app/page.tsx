
"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import ServerStatus from "@/components/ServerStatus";

type Barang = {
  id: number;
  nama_barang: string;
  kategori: string;
  stok: number;
  harga: number;
  deskripsi: string;
};

type ServerStatus = "checking" | "connected" | "disconnected";

const statistik = [
  {
    id: "jenis",
    title: "Total Jenis Bahan & Produk",
    value: "—",
    description: "Jumlah bahan baku dan produk roti",
    icon: "boxes" as const,
    color: "indigo" as const,
  },
  {
    id: "stok",
    title: "Total Stok Tersedia",
    value: "—",
    description: "Akumulasi seluruh stok toko roti",
    icon: "package" as const,
    color: "emerald" as const,
  },
  {
    id: "menipis",
    title: "Stok Menipis / Habis",
    value: "—",
    description: "Bahan dan produk yang perlu diisi ulang",
    icon: "alert" as const,
    color: "amber" as const,
  },
  {
    id: "server",
    title: "Koneksi Backend",
    value: "—",
    description: "Status koneksi ke server aplikasi",
    icon: "server" as const,
    color: "slate" as const,
  },
];

// Memantau perubahan localStorage
function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener("storage", callback);
  };
}

export default function Home() {
  const pathname = usePathname();

  // Profil pengguna dari localStorage
  const username = useSyncExternalStore(
    subscribeToStorage,
    () => localStorage.getItem("stockarchive_username") ?? "Pengguna",
    () => "Pengguna"
  );

  const role = useSyncExternalStore(
    subscribeToStorage,
    () => localStorage.getItem("stockarchive_role") ?? "Admin",
    () => "Admin"
  );

  // Status koneksi server
  const [serverStatus, setServerStatus] =
    useState<ServerStatus>("checking");

  const [selectedStat, setSelectedStat] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Data stok akan diambil dari API backend.
  const [barang] = useState<Barang[]>([]);

  // Pencarian data stok
  const filteredBarang = useMemo(() => {
    const keyword = searchTerm.toLowerCase().trim();

    if (!keyword) return barang;

    return barang.filter(
      (item) =>
        item.nama_barang.toLowerCase().includes(keyword) ||
        item.kategori.toLowerCase().includes(keyword) ||
        item.deskripsi.toLowerCase().includes(keyword)
    );
  }, [barang, searchTerm]);

  const selectedTitle =
    statistik.find((item) => item.id === selectedStat)?.title ??
    "Daftar Stok Toko Roti";

  // Informasi status server
  const serverStatusText =
    serverStatus === "checking"
      ? "Memeriksa koneksi..."
      : serverStatus === "connected"
        ? "Server terhubung"
        : "Gagal terhubung";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 md:flex-row">
      <Sidebar
        activeItem={pathname === "/" ? "Ringkasan" : ""}
        username={username}
        role={role}
      />

      <main className="min-w-0 flex-1">
        <Navbar
          username={username}
          role={role}
          onSearch={setSearchTerm}
        />

        <div className="px-5 py-7 md:px-8 md:py-9 lg:px-10">
          {/* Header halaman */}
          <section className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-800 md:text-3xl">
                Stok Toko Roti
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Pantau persediaan bahan baku, produk roti, dan perlengkapan toko.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Indikator koneksi server */}
              <ServerStatus onStatusChange={setServerStatus} />

              <a
                href="#daftar-barang"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-indigo-700"
              >
                Lihat daftar stok

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M7 17 17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </a>
            </div>
          </section>

          {/* Kartu statistik */}
          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-slate-800">
                Ringkasan Stok
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Informasi persediaan bahan dan produk toko roti.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statistik.map((item) => (
                <StatsCard
                  key={item.id}
                  title={item.title}
                  value={
                    item.id === "server"
                      ? serverStatusText
                      : item.value
                  }
                  description={item.description}
                  icon={item.icon}
                  color={item.color}
                  selected={selectedStat === item.id}
                  onClick={() => setSelectedStat(item.id)}
                  status={
                    item.id === "server"
                      ? serverStatus
                      : undefined
                  }
                />
              ))}
            </div>
          </section>

          {/* Daftar stok toko roti */}
          <section
            id="daftar-barang"
            className="mt-9 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center md:px-6">
              <div>
                <p className="text-[10px] font-bold tracking-[1.5px] text-indigo-700">
                  BAKERY INVENTORY
                </p>

                <h2 className="mt-1 text-lg font-bold text-slate-800">
                  Daftar Stok Toko Roti
                </h2>
              </div>

              <span className="w-fit rounded-lg bg-indigo-50 px-3 py-2 text-[11px] font-semibold text-indigo-700">
                {filteredBarang.length} Item
              </span>
            </div>

            {/* Informasi statistik terpilih */}
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 md:px-6">
              <p className="text-xs text-slate-500">
                Statistik dipilih:{" "}
                <span className="font-semibold text-indigo-700">
                  {selectedTitle}
                </span>
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Nama Bahan / Produk</th>
                    <th className="px-6 py-4">Kategori</th>
                    <th className="px-6 py-4">Stok</th>
                    <th className="px-6 py-4">Harga</th>
                    <th className="px-6 py-4">Deskripsi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBarang.length > 0 ? (
                    filteredBarang.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t border-slate-200 text-xs text-slate-600 transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-4 font-semibold text-slate-800">
                          {item.nama_barang}
                        </td>

                        <td className="px-6 py-4">
                          {item.kategori}
                        </td>

                        <td className="px-6 py-4">
                          {item.stok}
                        </td>

                        <td className="px-6 py-4">
                          Rp {item.harga.toLocaleString("id-ID")}
                        </td>

                        <td className="px-6 py-4">
                          {item.deskripsi}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            className="h-6 w-6"
                            aria-hidden="true"
                          >
                            <rect
                              x="3"
                              y="4"
                              width="18"
                              height="16"
                              rx="2"
                            />
                            <path d="M8 4v16M3 10h18" />
                          </svg>
                        </div>

                        <p className="mt-4 text-sm font-semibold text-slate-800">
                          {searchTerm
                            ? "Stok tidak ditemukan"
                            : "Belum ada data stok"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {searchTerm
                            ? "Coba gunakan kata kunci pencarian lain."
                            : "Data stok akan ditampilkan setelah API backend terhubung."}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-200 px-5 py-3 md:px-6">
              <p className="text-[10px] text-slate-500">
                STOCKARCHIVE · BAKERY STOCK MANAGEMENT
              </p>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 py-5 text-[10px] text-slate-500 sm:flex-row">
            <p>© 2026 StockArchive.</p>
            <p>Manajemen stok bahan dan produk toko roti.</p>
          </footer>
        </div>
      </main>
    </div>
  );
}
