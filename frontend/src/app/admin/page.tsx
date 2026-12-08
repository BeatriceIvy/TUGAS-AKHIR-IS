"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KalaLogo } from "@/components/KalaLogo";
import { AdminStats, apiFetch, clearAuth, getAuth, MenuItem, Order } from "@/lib/api";

const ORDER_STATUSES: Order["status"][] = ["Menunggu", "Diproses", "Selesai", "Dibatalkan"];

const EMPTY_FORM = {
  nama_barang: "",
  kategori: "Coffee",
  stok: "20",
  harga: "",
  deskripsi: "",
  gambar_url: "",
  is_signature: false,
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"menu" | "orders">("menu");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [resItems, resOrders, resStats] = await Promise.all([
      apiFetch("/items"),
      apiFetch("/orders"),
      apiFetch("/admin/stats"),
    ]);
    if (resItems.ok) setItems(await resItems.json());
    if (resOrders.ok) setOrders(await resOrders.json());
    if (resStats.ok) setStats(await resStats.json());
  }, []);

  useEffect(() => {
    const { token, role } = getAuth();
    if (!token || role !== "admin") {
      router.replace("/login");
      return;
    }
    loadAll();
  }, [router, loadAll]);

  const flashMessage = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 3500);
  };

  const handleSubmitMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        nama_barang: form.nama_barang.trim(),
        kategori: form.kategori,
        stok: Number(form.stok),
        harga: Number(form.harga),
        deskripsi: form.deskripsi.trim(),
        gambar_url: form.gambar_url.trim() || null,
        is_signature: form.is_signature,
      };

      const endpoint = editingId ? `/items/${editingId}` : "/items";
      const method = editingId ? "PUT" : "POST";

      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Gagal menyimpan menu");

      flashMessage(editingId ? "Menu berhasil diperbarui." : "Menu baru berhasil ditambahkan.");
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadAll();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal menyimpan menu");
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (item: MenuItem) => {
    setEditingId(item.id);
    setForm({
      nama_barang: item.nama_barang,
      kategori: item.kategori,
      stok: String(item.stok),
      harga: String(item.harga),
      deskripsi: item.deskripsi || "",
      gambar_url: item.gambar_url || "",
      is_signature: Boolean(item.is_signature),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteMenu = async (id: number, nama: string) => {
    if (!confirm(`Hapus menu "${nama}" dari katalog KALA?`)) return;
    const res = await apiFetch(`/items/${id}`, { method: "DELETE" });
    if (res.ok) {
      flashMessage(`Menu "${nama}" dihapus.`);
      await loadAll();
    }
  };

  const handleStatusChange = async (orderId: number, status: Order["status"]) => {
    const res = await apiFetch(`/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      flashMessage(`Status Order #${orderId} diubah menjadi ${status}.`);
      await loadAll();
    } else {
      const err = await res.json();
      alert(err.detail || "Gagal mengubah status pesanan");
    }
  };

  const handleLogout = () => {
    clearAuth();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#F3EBDD] text-[#211C19]">
      {/* Header Admin */}
      <header className="bg-[#30221D] text-[#F3EBDD] border-b border-[#A47755]/30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <KalaLogo variant="monogram-circle" />
            <div>
              <h1 className="font-editorial text-2xl tracking-wider leading-none">
                KALA Admin Panel
              </h1>
              <p className="text-[11px] text-[#C9B79F] mt-1 tracking-wide">
                Coffee &amp; Moments — Manajemen Inventaris Menu &amp; Pesanan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/menu"
              className="px-4 py-2 rounded-full border border-[#C9B79F]/60 text-xs font-medium hover:bg-[#A47755] hover:border-[#A47755] transition"
            >
              Lihat Katalog
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-full bg-[#A47755] hover:bg-[#C9B79F] hover:text-[#30221D] text-xs font-semibold transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {message && (
          <div className="px-4 py-3 rounded-xl bg-[#68705A]/20 border border-[#68705A] text-sm font-medium text-[#30221D]">
            {message}
          </div>
        )}

        {/* Statistik Real-Time */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FBF7F0] p-5 rounded-2xl border border-[#C9B79F]">
            <p className="text-xs uppercase tracking-wider text-[#211C19]/60 font-semibold">
              Total Varian Menu
            </p>
            <p className="font-editorial text-3xl font-bold text-[#30221D] mt-1">
              {stats?.total_menu ?? items.length}
            </p>
            <p className="text-[11px] text-[#68705A] mt-1">
              {stats?.menu_stok_menipis ?? 0} menu stok menipis (≤ 5)
            </p>
          </div>

          <div className="bg-[#FBF7F0] p-5 rounded-2xl border border-[#C9B79F]">
            <p className="text-xs uppercase tracking-wider text-[#211C19]/60 font-semibold">
              Pesanan Aktif
            </p>
            <p className="font-editorial text-3xl font-bold text-[#A47755] mt-1">
              {stats?.pesanan_aktif ?? 0}
            </p>
            <p className="text-[11px] text-[#211C19]/60 mt-1">Menunggu &amp; Diproses</p>
          </div>

          <div className="bg-[#FBF7F0] p-5 rounded-2xl border border-[#C9B79F]">
            <p className="text-xs uppercase tracking-wider text-[#211C19]/60 font-semibold">
              Total Transaksi
            </p>
            <p className="font-editorial text-3xl font-bold text-[#30221D] mt-1">
              {stats?.total_pesanan ?? orders.length}
            </p>
            <p className="text-[11px] text-[#211C19]/60 mt-1">Tercatat di SQLite</p>
          </div>

          <div className="bg-[#30221D] text-[#F3EBDD] p-5 rounded-2xl border border-[#30221D]">
            <p className="text-xs uppercase tracking-wider text-[#C9B79F] font-semibold">
              Total Pendapatan
            </p>
            <p className="font-editorial text-3xl font-bold mt-1">
              Rp {(stats?.total_pendapatan ?? 0).toLocaleString("id-ID")}
            </p>
            <p className="text-[11px] text-[#C9B79F]/80 mt-1">Tidak termasuk dibatalkan</p>
          </div>
        </div>

        {/* Tab Navigasi */}
        <div className="flex items-center justify-between border-b border-[#C9B79F] pb-3">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("menu")}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === "menu"
                  ? "bg-[#30221D] text-[#F3EBDD]"
                  : "bg-[#FBF7F0] border border-[#C9B79F] text-[#30221D] hover:border-[#A47755]"
              }`}
            >
              Manajemen Menu ({items.length})
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === "orders"
                  ? "bg-[#30221D] text-[#F3EBDD]"
                  : "bg-[#FBF7F0] border border-[#C9B79F] text-[#30221D] hover:border-[#A47755]"
              }`}
            >
              Antrean Pesanan ({orders.length})
            </button>
          </div>

          <button
            onClick={loadAll}
            className="text-xs font-semibold text-[#A47755] hover:text-[#30221D] underline underline-offset-4"
          >
            Refresh Data
          </button>
        </div>

        {/* TAB 1: CRUD MENU */}
        {activeTab === "menu" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleSubmitMenu}
              className="bg-[#FBF7F0] p-6 rounded-2xl border border-[#C9B79F] space-y-4 h-fit"
            >
              <h2 className="font-editorial text-2xl font-semibold text-[#30221D]">
                {editingId ? `Edit Menu #${editingId}` : "Tambah Menu Baru"}
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#30221D] mb-1">
                  Nama Menu
                </label>
                <input
                  type="text"
                  required
                  value={form.nama_barang}
                  onChange={(e) => setForm({ ...form, nama_barang: e.target.value })}
                  placeholder="Contoh: Kala Signature Aren"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-sm focus:outline-none focus:border-[#A47755]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#30221D] mb-1">
                    Kategori
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-sm focus:outline-none"
                  >
                    <option value="Signature">Signature</option>
                    <option value="Coffee">Coffee</option>
                    <option value="Non-Coffee">Non-Coffee</option>
                    <option value="Pastry">Pastry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#30221D] mb-1">
                    Stok
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stok}
                    onChange={(e) => setForm({ ...form, stok: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-sm focus:outline-none focus:border-[#A47755]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30221D] mb-1">
                  Harga (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.harga}
                  onChange={(e) => setForm({ ...form, harga: e.target.value })}
                  placeholder="28000"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-sm focus:outline-none focus:border-[#A47755]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30221D] mb-1">
                  URL Gambar (Opsional)
                </label>
                <input
                  type="url"
                  value={form.gambar_url}
                  onChange={(e) => setForm({ ...form, gambar_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-sm focus:outline-none focus:border-[#A47755]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30221D] mb-1">
                  Deskripsi
                </label>
                <textarea
                  rows={2}
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  placeholder="Catatan rasa & komposisi..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-sm focus:outline-none focus:border-[#A47755]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#30221D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_signature}
                  onChange={(e) => setForm({ ...form, is_signature: e.target.checked })}
                  className="accent-[#30221D] w-4 h-4"
                />
                Tampilkan sebagai Signature Menu di Landing Page
              </label>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-[#30221D] hover:bg-[#A47755] text-[#F3EBDD] text-sm font-semibold transition disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "+ Tambah Menu"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm(EMPTY_FORM);
                    }}
                    className="px-4 py-2.5 rounded-xl border border-[#C9B79F] text-sm font-medium hover:bg-[#C9B79F]/30"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            {/* Tabel Inventaris Menu */}
            <div className="lg:col-span-2 bg-[#FBF7F0] rounded-2xl border border-[#C9B79F] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#C9B79F]/30 border-b border-[#C9B79F] text-[11px] uppercase tracking-wider text-[#30221D]">
                  <tr>
                    <th className="p-4">Menu</th>
                    <th className="p-4">Kategori</th>
                    <th className="p-4">Stok</th>
                    <th className="p-4">Harga</th>
                    <th className="p-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9B79F]/50 text-sm">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F3EBDD]/60 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {item.gambar_url && (
                            <img
                              src={item.gambar_url}
                              alt={item.nama_barang}
                              className="w-10 h-10 rounded-lg object-cover shrink-0 border border-[#C9B79F]"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-[#30221D]">
                              {item.nama_barang}{" "}
                              {item.is_signature && (
                                <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-[#A47755]/20 text-[#30221D]">
                                  ★
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-[#211C19]/60 line-clamp-1">
                              {item.deskripsi || "-"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#68705A]/15 text-[#30221D]">
                          {item.kategori}
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`font-semibold ${
                            item.stok <= 5 ? "text-red-700" : "text-[#30221D]"
                          }`}
                        >
                          {item.stok}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-[#30221D] whitespace-nowrap">
                        Rp {item.harga.toLocaleString("id-ID")}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => handleEditClick(item)}
                          className="px-3 py-1 rounded-lg bg-[#C9B79F]/40 hover:bg-[#C9B79F] text-[#30221D] text-xs font-semibold transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteMenu(item.id, item.nama_barang)}
                          className="px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-[#211C19]/50">
                        Belum ada menu terdaftar.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* TAB 2: ANTREAN PESANAN */
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-[#FBF7F0] border border-[#C9B79F] rounded-2xl p-10 text-center text-sm text-[#211C19]/50">
                Belum ada pesanan masuk dari pelanggan.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-[#FBF7F0] border border-[#C9B79F] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-editorial text-xl font-bold text-[#30221D]">
                        Order #{order.id}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#C9B79F]/40 text-[#30221D] font-semibold">
                        {order.tipe_pesanan}
                        {order.tipe_pesanan === "Dine-in" ? ` • Meja ${order.nomor_meja}` : ""}
                      </span>
                      <span className="text-xs text-[#211C19]/60">
                        {order.nama_pemesan} (@{order.username}) • {order.created_at}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs text-[#211C19]/85 pt-1">
                      {order.items.map((it, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-[#F3EBDD] border border-[#C9B79F]/60"
                        >
                          {it.jumlah}x {it.nama_barang}
                        </span>
                      ))}
                    </div>

                    {order.catatan && (
                      <p className="text-xs italic text-[#A47755]">
                        Catatan: &ldquo;{order.catatan}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 border-t md:border-t-0 border-[#C9B79F]/50 pt-3 md:pt-0">
                    <div className="text-right">
                      <p className="text-[11px] text-[#211C19]/60">Total</p>
                      <p className="font-bold text-[#30221D]">
                        Rp {order.total_harga.toLocaleString("id-ID")}
                      </p>
                    </div>

                    <select
                      value={order.status}
                      disabled={order.status === "Dibatalkan"}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as Order["status"])
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#30221D] text-[#F3EBDD] text-xs font-semibold focus:outline-none disabled:opacity-50 cursor-pointer"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}