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
  sku?: string;
  unit?: string;
}

interface StockTableProps {
  apiUrl?: string;
}

const DEFAULT_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const TOKEN_STORAGE_KEYS = [
  "access_token",
  "token",
  "jwt",
  "jwtToken",
  "jwt_token",
  "auth_token",
];

function getToken(manualToken = ""): string | null {
  if (manualToken.trim()) {
    return manualToken.replace(/^Bearer\s+/i, "").trim();
  }
  if (typeof window === "undefined") return null;

  for (const key of TOKEN_STORAGE_KEYS) {
    const val = window.localStorage.getItem(key);
    if (val && val.trim()) {
      return val.replace(/^Bearer\s+/i, "").trim();
    }
  }
  return null;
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
        badgeClass:
          "bg-red-100 text-red-800 border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
        dotClass: "bg-red-500",
      };
    case "menipis":
      return {
        label: "Menipis",
        badgeClass:
          "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
        dotClass: "bg-amber-500",
      };
    default:
      return {
        label: "Aman",
        badgeClass:
          "bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
        dotClass: "bg-emerald-500",
      };
  }
}

function normalizeItems(payload: unknown): StockItem[] {
  let rawList: unknown[] = [];

  if (Array.isArray(payload)) {
    rawList = payload;
  } else if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.items)) rawList = obj.items;
    else if (Array.isArray(obj.data)) rawList = obj.data;
    else if (Array.isArray(obj.stocks)) rawList = obj.stocks;
    else if (Array.isArray(obj.results)) rawList = obj.results;
  }

  return rawList.map((entry, idx) => {
    const item =
      entry && typeof entry === "object"
        ? (entry as Record<string, unknown>)
        : {};

    const rawMinStock = item.min_stock ?? item.minStock ?? item.batas_minimum;
    const parsedMinStock =
      rawMinStock !== undefined && rawMinStock !== null
        ? Number(rawMinStock)
        : 10;

    return {
      id: (item.id as string | number) ?? idx + 1,
      name: String(
        item.name ?? item.nama_barang ?? item.nama ?? item.title ?? `Barang #${idx + 1}`
      ),
      nama_barang: String(
        item.nama_barang ?? item.name ?? item.nama ?? item.title ?? `Barang #${idx + 1}`
      ),
      category: String(item.category ?? item.kategori ?? "Umum"),
      kategori: String(item.kategori ?? item.category ?? "Umum"),
      stock: 0,
      stok: 0,
      min_stock: Number.isNaN(parsedMinStock) ? 10 : parsedMinStock,
      batas_minimum: Number.isNaN(parsedMinStock) ? 10 : parsedMinStock,
      status: item.status ? String(item.status) : "habis",
      sku: item.sku
        ? String(item.sku)
        : item.kode
          ? String(item.kode)
          : undefined,
      unit: item.unit
        ? String(item.unit)
        : item.satuan
          ? String(item.satuan)
          : "pcs",
    };
  });
}

export default function StockTable({
  apiUrl = DEFAULT_API_URL,
}: StockTableProps) {
  const [items, setItems] = useState<StockItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [manualToken, setManualToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState("");

  const fetchStocks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = getToken(manualToken);
      const baseUrl = apiUrl.replace(/\/+$/, "");
      const headers: HeadersInit = {
        Accept: "application/json",
        "Content-Type": "application/json",
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const endpoints = [
        `${baseUrl}/stocks`,
        `${baseUrl}/items`,
        `${baseUrl}/products`,
      ];

      let response: Response | null = null;
      for (const url of endpoints) {
        const res = await fetch(url, { headers, cache: "no-store" });
        if (res.status !== 404) {
          response = res;
          break;
        }
      }

      if (!response || !response.ok) {
        // Jika endpoint belum ada / belum tersedia, tetap tampilkan data kosong dengan stok 0
        setItems([]);
        setLastUpdated(
          new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
        return;
      }

      const data = await response.json();
      setItems(normalizeItems(data));
      setLastUpdated(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } catch {
      setItems([]);
      setError(null);
      setLastUpdated(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, manualToken]);

  useEffect(() => {
    fetchStocks();
  }, [fetchStocks]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      const cat = (item.kategori || item.category || "").trim();
      if (cat) set.add(cat);
    });
    return ["ALL", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return items.filter((item) => {
      const status = resolveStatus(item);
      const name = (item.nama_barang || item.name || "").toLowerCase();
      const category = (item.kategori || item.category || "").trim();
      const sku = (item.sku || "").toLowerCase();
      const idStr = String(item.id ?? "").toLowerCase();

      const matchesSearch =
        !keyword ||
        name.includes(keyword) ||
        category.toLowerCase().includes(keyword) ||
        sku.includes(keyword) ||
        idStr.includes(keyword);

      const matchesCategory =
        selectedCategory === "ALL" ||
        category.toLowerCase() === selectedCategory.toLowerCase();

      const matchesStatus = statusFilter === "ALL" || status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, search, selectedCategory, statusFilter]);

  const summary = useMemo(() => {
    let aman = 0;
    let menipis = 0;
    let habis = 0;

    items.forEach((item) => {
      const st = resolveStatus(item);
      if (st === "aman") aman += 1;
      else if (st === "menipis") menipis += 1;
      else habis += 1;
    });

    return { total: items.length, aman, menipis, habis };
  }, [items]);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Daftar Stok Barang
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sumber API: <code className="text-xs">{apiUrl}/items</code>
            {lastUpdated ? ` • Diperbarui pukul ${lastUpdated}` : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchStocks}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 transition cursor-pointer"
        >
          <span className={loading ? "animate-spin inline-block" : "inline-block"}>
            ↻
          </span>
          {loading ? "Memuat..." : "Muat Ulang Data"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Barang
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {summary.total}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/20 p-4">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            Stok Aman
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-800 dark:text-emerald-200">
            {summary.aman}
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 p-4">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
            Stok Menipis
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-800 dark:text-amber-200">
            {summary.menipis}
          </p>
        </div>

        <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/60 dark:bg-red-950/20 p-4">
          <p className="text-xs font-medium text-red-700 dark:text-red-300">
            Stok Habis
          </p>
          <p className="mt-1 text-2xl font-bold text-red-800 dark:text-red-200">
            {summary.habis}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="stock-search"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Pencarian Cepat (Live Search)
            </label>
            <input
              id="stock-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama barang, kategori, atau SKU..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none dark:focus:border-slate-300"
            />
          </div>

          <div>
            <label
              htmlFor="stock-category"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Filter Kategori
            </label>
            <select
              id="stock-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-slate-900 focus:outline-none dark:focus:border-slate-300"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "ALL" ? "Semua Kategori" : cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="status-filter"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Filter Status Stok
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-slate-900 focus:outline-none dark:focus:border-slate-300"
            >
              <option value="ALL">Semua Status</option>
              <option value="aman">Aman</option>
              <option value="menipis">Menipis</option>
              <option value="habis">Habis</option>
            </select>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-2">
          <label
            htmlFor="jwt-override"
            className="text-xs text-slate-500 dark:text-slate-400 shrink-0"
          >
            Token JWT (opsional, jika tidak memakai localStorage):
          </label>
          <input
            id="jwt-override"
            type="password"
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            placeholder="Tempel Bearer token di sini jika perlu..."
            className="w-full sm:flex-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:border-slate-400 focus:outline-none"
          />
          {(search || selectedCategory !== "ALL" || statusFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("ALL");
                setStatusFilter("ALL");
              }}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 underline shrink-0 cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-300 flex items-center justify-between gap-4">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchStocks}
            className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 shrink-0 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-sm">
          <thead className="bg-slate-50 dark:bg-slate-950/60 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3.5">ID / SKU</th>
              <th className="px-4 py-3.5">Nama Barang</th>
              <th className="px-4 py-3.5">Kategori</th>
              <th className="px-4 py-3.5 text-right">Jumlah Stok</th>
              <th className="px-4 py-3.5">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                >
                  Mengambil data stok dari server...
                </td>
              </tr>
            ) : filteredItems.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                >
                  Belum ada data stok (0).
                </td>
              </tr>
            ) : (
              filteredItems.map((item, index) => {
                const status = resolveStatus(item);
                const badge = getStatusBadge(status);
                const name = item.nama_barang || item.name || "-";
                const category = item.kategori || item.category || "-";
                const unit = item.unit || "pcs";

                return (
                  <tr
                    key={item.id ?? `${name}-${index}`}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                      {item.sku || item.id || index + 1}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                      {name}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      0{" "}
                      <span className="text-xs font-normal text-slate-500">
                        {unit}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badge.badgeClass}`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${badge.dotClass}`}
                        />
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