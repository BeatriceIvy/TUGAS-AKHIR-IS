"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KalaLogo } from "@/components/KalaLogo";
import { apiFetch, clearAuth, getAuth, MenuItem, Order } from "@/lib/api";

interface CartItem extends MenuItem {
  jumlah: number;
}

const CATEGORIES = ["Semua", "Signature", "Coffee", "Non-Coffee", "Pastry"];

const STATUS_STYLE: Record<string, string> = {
  Menunggu: "bg-amber-100 text-amber-900 border-amber-300",
  Diproses: "bg-[#A47755]/20 text-[#30221D] border-[#A47755]",
  Selesai: "bg-[#68705A]/20 text-[#30221D] border-[#68705A]",
  Dibatalkan: "bg-red-100 text-red-800 border-red-300",
};

export default function UserMenuPage() {
  const router = useRouter();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [showOrders, setShowOrders] = useState(false);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const [namaPemesan, setNamaPemesan] = useState("");
  const [tipePesanan, setTipePesanan] = useState<"Dine-in" | "Takeaway">("Dine-in");
  const [nomorMeja, setNomorMeja] = useState("");
  const [catatan, setCatatan] = useState("");

  const [auth, setAuth] = useState<{ token: string | null; role: string | null; username: string | null }>({
    token: null,
    role: null,
    username: null,
  });
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadMenu = useCallback(async () => {
    try {
      const res = await apiFetch("/items");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMyOrders = useCallback(async () => {
    const res = await apiFetch("/orders/me");
    if (res.ok) setMyOrders(await res.json());
  }, []);

  useEffect(() => {
    const currentAuth = getAuth();
    setAuth(currentAuth);
    if (currentAuth.username) {
      setNamaPemesan(currentAuth.username);
    }
    loadMenu();
    if (currentAuth.token) {
      loadMyOrders();
    }
  }, [loadMenu, loadMyOrders]);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const addToCart = (item: MenuItem) => {
    if (item.stok <= 0) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        if (existing.jumlah >= item.stok) {
          showToast("error", `Maksimal stok ${item.nama_barang} tersisa ${item.stok}.`);
          return prev;
        }
        return prev.map((c) => (c.id === item.id ? { ...c, jumlah: c.jumlah + 1 } : c));
      }
      return [...prev, { ...item, jumlah: 1 }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.id !== id) return c;
          const nextQty = c.jumlah + delta;
          if (nextQty > c.stok) {
            showToast("error", `Stok ${c.nama_barang} hanya tersisa ${c.stok}.`);
            return c;
          }
          return { ...c, jumlah: nextQty };
        })
        .filter((c) => c.jumlah > 0)
    );
  };

  const totalHarga = cart.reduce((sum, c) => sum + c.harga * c.jumlah, 0);
  const totalItems = cart.reduce((sum, c) => sum + c.jumlah, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.token) {
      router.push("/login");
      return;
    }
    if (cart.length === 0) return;

    setCheckingOut(true);
    try {
      const payload = {
        nama_pemesan: namaPemesan.trim() || auth.username || "Pelanggan",
        tipe_pesanan: tipePesanan,
        nomor_meja: tipePesanan === "Dine-in" ? nomorMeja.trim() || "-" : "-",
        catatan: catatan.trim(),
        items: cart.map((c) => ({ item_id: c.id, jumlah: c.jumlah })),
      };

      const res = await apiFetch("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Gagal membuat pesanan");

      showToast("success", `Pesanan #${data.order.id} berhasil dibuat! Kopimu sedang disiapkan.`);
      setCart([]);
      setCatatan("");
      setNomorMeja("");
      await Promise.all([loadMenu(), loadMyOrders()]);
      setShowOrders(true);
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Gagal membuat pesanan");
    } finally {
      setCheckingOut(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    router.push("/login");
  };

  const filteredItems = items.filter((item) => {
    const matchSearch =
      item.nama_barang.toLowerCase().includes(search.toLowerCase()) ||
      (item.deskripsi || "").toLowerCase().includes(search.toLowerCase());
    const matchCat =
      selectedCategory === "Semua" ||
      item.kategori.toLowerCase() === selectedCategory.toLowerCase();
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-screen bg-[#F3EBDD] text-[#211C19]">
      {/* Navbar */}
      <header className="sticky top-0 z-20 bg-[#F3EBDD]/95 backdrop-blur border-b border-[#C9B79F]/80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link href="/">
            <KalaLogo variant="secondary" />
          </Link>

          <div className="flex items-center gap-3">
            {auth.role === "admin" && (
              <Link
                href="/admin"
                className="px-4 py-2 rounded-full border border-[#30221D] text-xs font-semibold text-[#30221D] hover:bg-[#30221D] hover:text-[#F3EBDD] transition"
              >
                Admin Panel
              </Link>
            )}

            {auth.token ? (
              <>
                <button
                  onClick={() => setShowOrders(!showOrders)}
                  className="px-4 py-2 rounded-full bg-[#C9B79F]/50 hover:bg-[#C9B79F] text-[#30221D] text-xs font-semibold transition"
                >
                  Pesanan Saya ({myOrders.length})
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-full bg-[#30221D] hover:bg-[#A47755] text-[#F3EBDD] text-xs font-semibold transition"
                >
                  Logout ({auth.username})
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="px-5 py-2 rounded-full bg-[#30221D] hover:bg-[#A47755] text-[#F3EBDD] text-xs font-semibold transition"
              >
                Masuk
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm">
          <div
            className={`px-5 py-3.5 rounded-2xl shadow-lg border text-sm font-medium ${
              toast.type === "success"
                ? "bg-[#30221D] text-[#F3EBDD] border-[#A47755]"
                : "bg-red-50 text-red-900 border-red-300"
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      {/* Panel Riwayat Pesanan Saya */}
      {showOrders && auth.token && (
        <section className="max-w-7xl mx-auto px-6 pt-6">
          <div className="bg-[#FBF7F0] border border-[#C9B79F] rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#30221D]">
                  Riwayat Pesanan Kamu
                </h2>
                <p className="text-xs text-[#211C19]/60">
                  Pantau status penyajian kopi secara real-time.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={loadMyOrders}
                  className="text-xs font-semibold text-[#A47755] hover:underline"
                >
                  Refresh
                </button>
                <button
                  onClick={() => setShowOrders(false)}
                  className="text-xs font-semibold text-[#211C19]/60 hover:text-[#30221D]"
                >
                  Tutup ✕
                </button>
              </div>
            </div>

            {myOrders.length === 0 ? (
              <p className="text-sm text-[#211C19]/50 py-4">Belum ada pesanan yang dibuat.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {myOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F]/80 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#30221D]">
                        Order #{order.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          STATUS_STYLE[order.status] || "bg-stone-100"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#211C19]/70">
                      {order.tipe_pesanan}
                      {order.tipe_pesanan === "Dine-in" ? ` • Meja ${order.nomor_meja}` : ""} •{" "}
                      {order.created_at}
                    </p>
                    <ul className="text-xs text-[#211C19]/85 space-y-1 border-t border-[#C9B79F]/60 pt-2">
                      {order.items.map((it, idx) => (
                        <li key={idx} className="flex justify-between">
                          <span>
                            {it.jumlah}x {it.nama_barang}
                          </span>
                          <span>Rp {it.subtotal.toLocaleString("id-ID")}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex justify-between font-bold text-sm text-[#30221D] border-t border-[#C9B79F]/60 pt-2">
                      <span>Total</span>
                      <span>Rp {order.total_harga.toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Main Content: Katalog + Keranjang */}
      <main className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#68705A] font-semibold">
              Our Curated Menu
            </p>
            <h1 className="font-editorial text-4xl font-semibold text-[#30221D] mt-1">
              Slow Down. Sip. Enjoy.
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Cari kopi, matcha, atau pastry..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#FBF7F0] border border-[#C9B79F] text-sm focus:outline-none focus:border-[#A47755]"
            />
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-[#30221D] text-[#F3EBDD]"
                      : "bg-[#FBF7F0] border border-[#C9B79F] text-[#30221D] hover:border-[#A47755]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-[#211C19]/60 py-12 text-center">Memuat menu KALA...</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredItems.map((item) => {
                const habis = item.stok <= 0;
                return (
                  <div
                    key={item.id}
                    className="bg-[#FBF7F0] border border-[#C9B79F]/80 rounded-2xl overflow-hidden flex flex-col hover:border-[#A47755] transition"
                  >
                    <div className="relative h-44 bg-[#C9B79F]/30">
                      {item.gambar_url ? (
                        <img
                          src={item.gambar_url}
                          alt={item.nama_barang}
                          className={`w-full h-full object-cover ${habis ? "grayscale opacity-60" : ""}`}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-editorial text-4xl text-[#30221D]/20">
                          KALA
                        </div>
                      )}
                      {item.is_signature && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#30221D] text-[#F3EBDD] text-[10px] font-semibold uppercase tracking-wider">
                          Signature
                        </span>
                      )}
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#F3EBDD]/90 text-[#30221D] text-[10px] font-semibold">
                        Stok: {item.stok}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#68705A]">
                          {item.kategori}
                        </span>
                        <h3 className="font-editorial text-2xl font-semibold text-[#30221D] mt-0.5">
                          {item.nama_barang}
                        </h3>
                        <p className="text-xs text-[#211C19]/70 mt-1.5 leading-relaxed line-clamp-2">
                          {item.deskripsi || "Racikan spesial barista KALA."}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#C9B79F]/50 flex items-center justify-between">
                        <span className="font-bold text-[#30221D]">
                          Rp {item.harga.toLocaleString("id-ID")}
                        </span>
                        <button
                          onClick={() => addToCart(item)}
                          disabled={habis}
                          className="px-4 py-2 rounded-xl bg-[#30221D] hover:bg-[#A47755] text-[#F3EBDD] text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {habis ? "Habis" : "+ Tambah"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredItems.length === 0 && (
                <div className="sm:col-span-2 py-12 text-center text-sm text-[#211C19]/50">
                  Menu tidak ditemukan untuk pencarian tersebut.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Keranjang & Form Checkout */}
        <aside className="bg-[#FBF7F0] border border-[#C9B79F] rounded-2xl p-6 h-fit sticky top-24 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#C9B79F]/60 pb-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#30221D]">
              Keranjang Pesanan
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#30221D] text-[#F3EBDD] text-xs font-semibold">
              {totalItems}
            </span>
          </div>

          {cart.length === 0 ? (
            <p className="text-sm text-[#211C19]/50 py-10 text-center">
              Keranjang masih kosong. Pilih kopi atau pastry favoritmu di samping.
            </p>
          ) : (
            <form onSubmit={handleCheckout} className="mt-4 space-y-5">
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-sm border-b border-[#C9B79F]/40 pb-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#30221D] truncate">{item.nama_barang}</p>
                      <p className="text-xs text-[#211C19]/65">
                        Rp {(item.harga * item.jumlah).toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        className="w-7 h-7 rounded-lg bg-[#F3EBDD] border border-[#C9B79F] hover:bg-[#C9B79F]/40 font-bold"
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-semibold text-xs">{item.jumlah}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="w-7 h-7 rounded-lg bg-[#F3EBDD] border border-[#C9B79F] hover:bg-[#C9B79F]/40 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#30221D] mb-1">Nama Pemesan</label>
                  <input
                    type="text"
                    required
                    value={namaPemesan}
                    onChange={(e) => setNamaPemesan(e.target.value)}
                    placeholder="Nama kamu"
                    className="w-full px-3 py-2 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-sm focus:outline-none focus:border-[#A47755]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(["Dine-in", "Takeaway"] as const).map((tipe) => (
                    <button
                      key={tipe}
                      type="button"
                      onClick={() => setTipePesanan(tipe)}
                      className={`py-2 rounded-xl font-semibold border transition ${
                        tipePesanan === tipe
                          ? "bg-[#30221D] text-[#F3EBDD] border-[#30221D]"
                          : "bg-[#F3EBDD]/60 text-[#30221D] border-[#C9B79F]"
                      }`}
                    >
                      {tipe}
                    </button>
                  ))}
                </div>

                {tipePesanan === "Dine-in" && (
                  <div>
                    <label className="block font-semibold text-[#30221D] mb-1">Nomor Meja</label>
                    <input
                      type="text"
                      value={nomorMeja}
                      onChange={(e) => setNomorMeja(e.target.value)}
                      placeholder="Contoh: A4"
                      className="w-full px-3 py-2 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-sm focus:outline-none focus:border-[#A47755]"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-[#30221D] mb-1">
                    Catatan Barista (Opsional)
                  </label>
                  <input
                    type="text"
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Less sugar / extra ice..."
                    className="w-full px-3 py-2 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-sm focus:outline-none focus:border-[#A47755]"
                  />
                </div>
              </div>

              <div className="border-t border-[#C9B79F] pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#211C19]/75">Total Pembayaran</span>
                  <span className="font-editorial text-2xl font-bold text-[#30221D]">
                    Rp {totalHarga.toLocaleString("id-ID")}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={checkingOut}
                  className="w-full py-3 rounded-xl bg-[#30221D] hover:bg-[#A47755] text-[#F3EBDD] font-semibold text-sm tracking-wide transition disabled:opacity-50"
                >
                  {checkingOut
                    ? "Memproses Pesanan..."
                    : auth.token
                    ? "Konfirmasi Pesanan"
                    : "Masuk untuk Checkout"}
                </button>
              </div>
            </form>
          )}
        </aside>
      </main>
    </div>
  );
}