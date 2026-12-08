
"use client";

import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

export default function DataStokPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      {/* SIDEBAR */}
      <Sidebar
  activeItem="Data Stok"
  username="Pengguna"
  role="Admin"
/>

      {/* KONTEN UTAMA */}
      <main className="min-w-0 flex-1">
        <Navbar
          username="Pengguna"
          role="Admin"
        />

        <div className="p-5 sm:p-8">
          {/* HEADER HALAMAN */}
          <div className="mb-7">

            <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
              Data Stok Barang
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Kelola data bahan baku, produk roti, dan perlengkapan toko.
            </p>
          </div>

          {/* FORM TAMBAH BARANG */}
          <section
            id="form-tambah-barang"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 border-b border-slate-100 pb-5">
              <h2 className="text-lg font-semibold text-slate-800">
                Tambah Barang Baru
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Masukkan informasi barang yang ingin ditambahkan ke inventaris.
              </p>
            </div>

            <div className="space-y-5">
              {/* NAMA BARANG */}
              <div>
                <label
                  htmlFor="nama_barang"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Nama Barang
                </label>

                <input
                  type="text"
                  id="nama_barang"
                  name="nama_barang"
                  placeholder="Contoh: Tepung Terigu"
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* KATEGORI */}
              <div>
                <label
                  htmlFor="kategori"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Kategori
                </label>

                <select
                  id="kategori"
                  name="kategori"
                  defaultValue=""
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="" disabled>
                    Pilih kategori barang
                  </option>
                  <option value="Bahan Baku">Bahan Baku</option>
                  <option value="Produk Jadi">Produk Jadi</option>
                  <option value="Perlengkapan">Perlengkapan</option>
                </select>
              </div>

              {/* JUMLAH STOK DAN HARGA */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="stok"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Jumlah Stok
                  </label>

                  <input
                    type="number"
                    id="stok"
                    name="stok"
                    min="0"
                    placeholder="Masukkan jumlah stok"
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="harga"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Harga (Rp)
                  </label>

                  <input
                    type="number"
                    id="harga"
                    name="harga"
                    min="0"
                    placeholder="Contoh: 15000"
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              {/* DESKRIPSI */}
              <div>
                <label
                  htmlFor="deskripsi"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Deskripsi
                  <span className="ml-1 font-normal text-slate-400">
                    (Opsional)
                  </span>
                </label>

                <textarea
                  id="deskripsi"
                  name="deskripsi"
                  rows={4}
                  placeholder="Tambahkan keterangan barang..."
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              {/* TOMBOL */}
              <div className="flex justify-end border-t border-slate-100 pt-5">
                <button
                  type="button"
                  disabled
                  title="Menunggu integrasi fitur POST dari Anggota 4"
                  className="flex cursor-not-allowed items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white opacity-60"
                >
                  <span className="text-lg leading-none">+</span>
                  Tambah Barang
                </button>
              </div>
            </div>
          </section>

          {/* AREA DAFTAR INVENTARIS */}
          <section className="mt-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-800">
                Daftar Inventaris
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Daftar seluruh barang yang tersimpan dalam sistem.
              </p>
            </div>

            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 7h18" />
                  <path d="M5 3h14v18H5z" />
                  <path d="M9 11h6" />
                  <path d="M9 15h6" />
                </svg>
              </div>

              <p className="text-sm font-medium text-slate-700">
                Tabel inventaris akan ditampilkan di sini
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Menunggu integrasi komponen StockTable dari Anggota 3.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
