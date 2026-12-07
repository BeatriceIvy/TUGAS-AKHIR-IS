"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

export interface StockItem {
  id?: number | string;
  name?: string;
  nama_barang?: string;
  category?: string;
  kategori?: string;
  stock?: number;
  stok?: number;
  min_stock?: number;
  batas_minimum?: number;
  status?: string;
}

interface StockTableProps {
  apiUrl?: string;
}

const DEFAULT_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("jwt")
  );
}

function resolveStatus(item: StockItem): "habis" | "menipis" | "aman" {
  const rawStatus = (item.status || "").toLowerCase();
  if (
    rawStatus.includes("habis") ||
    rawStatus.includes("empty") ||
    rawStatus.includes("out")
  ) {
    return "habis";
  }
  if (rawStatus.includes("menipis") || rawStatus.includes("low")) {
    return "menipis";
  }

  const qty = Number(item.stok ?? item.stock ?? 0);
  const threshold = Number(item.batas_minimum ?? item.min_stock ?? 5);

  if (qty <= 0) return "habis";
  if (qty <= threshold) return "menipis";
  return "aman";
}

function getStatusBadge(status: "habis" | "menipis" | "aman") {
  switch (status) {
    case "habis":
      return {
        label: "Habis",
        className: "bg-red-100 text-red-800 border border-red-300",
      };
    case "menipis":
      return {
        label: "Menipis",
        className: "bg-amber-100 text-amber-800 border border-amber-300",
      };
    default:
      return {
        label: "Aman",
        className: "bg-emerald-100 text-emerald-800 border border-emerald-300",
      };
  }
}

export default function StockTable({ apiUrl = DEFAULT_API_URL }: StockTableProps) {
  const [items, setItems] = useState<StockItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStocks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = getToken();
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const endpoints = [
        `${apiUrl}/stocks`,
        `${apiUrl}/items`,
        `${apiUrl}/products`,
      ];
      let response: Response | null = null;

      for (const url of endpoints) {
        const res = await fetch(url, { headers, cache: "no-store" });
        if (res.status !== 404) {
          response = res;
          break;
        }
      }

      if (!response) {
        throw new Error("Endpoint stok tidak ditemukan di backend.");
      }

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(
            "Token JWT tidak valid atau belum tersedia (401 Unauthorized)."
          );
        }
        throw new Error(`Gagal memuat data stok (HTTP ${response.status}).`);
      }

      const data = await response.json();
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.items)
        ? data.items
        : [];

      setItems(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memuat data."
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    fetchStocks();
  }, [fetchStocks]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      const cat = (item.kategori || item.category || "").trim();
      if (cat) set.add(cat);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return items.filter((item) => {
      const name = (item.nama_barang || item.name || "").toLowerCase();
      const category = (item.kategori || item.category || "").trim();

      const matchesSearch = !keyword || name.includes(keyword);
      const matchesCategory =
        selectedCategory === "ALL" ||
        category.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [items, search, selectedCategory]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Daftar Stok Barang
          </h2>
          <p className="text-xs text-slate-500">
            Menampilkan {filteredItems.length} dari {items.length} data
          </p>
        </div>

        <button
          type="button"
          onClick={fetchStocks}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Memuat..." : "Muat Ulang"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="stock-search"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Cari Nama Barang
          </label>
          <input
            id="stock-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ketik nama barang..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor="stock-category"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Filter Kategori
          </label>
          <select
            id="stock-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500"
          >
            <option value="ALL">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Nama Barang</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {loading && items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  Sedang mengambil data stok...
                </td>
              </tr>
            ) : filteredItems.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  Tidak ada data barang yang cocok.
                </td>
              </tr>
            ) : (
              filteredItems.map((item, index) => {
                const status = resolveStatus(item);
                const badge = getStatusBadge(status);
                const name = item.nama_barang || item.name || "-";
                const category = item.kategori || item.category || "-";
                const qty = item.stok ?? item.stock ?? 0;

                return (
                  <tr
                    key={item.id ?? `${name}-${index}`}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{category}</td>
                    <td className="px-4 py-3 text-slate-800">{qty}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}