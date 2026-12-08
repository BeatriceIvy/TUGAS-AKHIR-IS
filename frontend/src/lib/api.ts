const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface MenuItem {
  id: number;
  nama_barang: string;
  kategori: string;
  stok: number;
  harga: number;
  deskripsi?: string;
  gambar_url?: string;
  is_signature?: boolean;
}

export interface OrderItemDetail {
  item_id: number;
  nama_barang: string;
  harga_satuan: number;
  jumlah: number;
  subtotal: number;
}

export interface Order {
  id: number;
  username: string;
  nama_pemesan: string;
  tipe_pesanan: "Dine-in" | "Takeaway";
  nomor_meja: string;
  catatan?: string;
  items: OrderItemDetail[];
  total_harga: number;
  status: "Menunggu" | "Diproses" | "Selesai" | "Dibatalkan";
  created_at: string;
}

export interface AdminStats {
  total_menu: number;
  total_pesanan: number;
  pesanan_aktif: number;
  total_pendapatan: number;
  menu_stok_menipis: number;
}

export function getAuth() {
  if (typeof window === "undefined") return { token: null, role: null, username: null };
  return {
    token: localStorage.getItem("token"),
    role: localStorage.getItem("role"),
    username: localStorage.getItem("username"),
  };
}

export function clearAuth() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("username");
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const { token } = getAuth();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  if (res.status === 401 && typeof window !== "undefined") {
    clearAuth();
    if (!window.location.pathname.startsWith("/login")) {
      window.location.href = "/login";
    }
  }

  return res;
}