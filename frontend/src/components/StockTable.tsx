
"use client";

import { useEffect, useState } from "react";

interface Barang {
  id: number;
  nama_barang: string;
  kategori: string;
  stok: number;
  harga: number;
  deskripsi: string;
}

interface StockTableProps {
  token: string;
}

const API_URL = "http://127.0.0.1:8000"; 

export default function StockTable({ token }: StockTableProps) {
  const [barang, setBarang] = useState<Barang[]>([]);
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Mengambil seluruh data barang
  const fetchBarang = async () => {
    if (!token) {
      setError("Token JWT belum tersedia. Silakan login.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/items`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? "Endpoint GET seluruh barang belum tersedia di backend."
            : `Gagal mengambil data (${response.status})`
        );
      }

      const data = await response.json();

      setBarang(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBarang();
  }, [token]);

  // Pilihan kategori
  const daftarKategori = [
    "Semua",
    ...new Set(barang.map((item) => item.kategori)),
  ];

  // Pencarian dan filter
  const barangTerfilter = barang.filter((item) => {
    const cocokNama = item.nama_barang
      .toLowerCase()
      .includes(search.toLowerCase());

    const cocokKategori =
      kategori === "Semua" || item.kategori === kategori;

    return cocokNama && cocokKategori;
  });

  // Status stok
  const statusStok = (stok: number) => {
    if (stok <= 0) {
      return { label: "Habis", warna: "#dc2626" };
    }

    if (stok <= 5) {
      return { label: "Menipis", warna: "#d97706" };
    }

    return { label: "Aman", warna: "#16a34a" };
  };

  return (
    <div style={{ padding: "20px", width: "100%" }}>
      <h2>Data Stok Barang</h2>

      <p>Kelola dan pantau persediaan barang.</p>

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      >
        <input
          type="text"
          placeholder="Cari nama barang..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: "10px", flex: 1, minWidth: "180px" }}
        />

        <select
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
          style={{ padding: "10px" }}
        >
          {daftarKategori.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          onClick={fetchBarang}
          disabled={loading}
          style={{ padding: "10px 16px", cursor: "pointer" }}
        >
          {loading ? "Memuat..." : "Muat Ulang"}
        </button>
      </div>

      {error && (
        <p style={{ color: "#dc2626" }}>{error}</p>
      )}

      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
          }}
        >
          <thead>
            <tr style={{ background: "#e5e7eb" }}>
              <th style={{ padding: "12px" }}>ID</th>
              <th style={{ padding: "12px" }}>Nama Barang</th>
              <th style={{ padding: "12px" }}>Kategori</th>
              <th style={{ padding: "12px" }}>Stok</th>
              <th style={{ padding: "12px" }}>Harga</th>
              <th style={{ padding: "12px" }}>Status</th>
            </tr>
          </thead>

          <tbody>
            {barangTerfilter.map((item) => {
              const status = statusStok(item.stok);

              return (
                <tr key={item.id}>
                  <td style={{ padding: "12px" }}>{item.id}</td>
                  <td style={{ padding: "12px" }}>
                    {item.nama_barang}
                  </td>
                  <td style={{ padding: "12px" }}>
                    {item.kategori}
                  </td>
                  <td style={{ padding: "12px" }}>
                    {item.stok}
                  </td>
                  <td style={{ padding: "12px" }}>
                    Rp {item.harga.toLocaleString("id-ID")}
                  </td>
                  <td style={{ padding: "12px" }}>
                    <span
                      style={{
                        color: status.warna,
                        fontWeight: "bold",
                      }}
                    >
                      {status.label}
                    </span>
                  </td>
                </tr>
              );
            })}

            {!loading && barangTerfilter.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  style={{ padding: "20px", textAlign: "center" }}
                >
                  {error ? "Data belum dapat ditampilkan." : "Tidak ada data barang."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
