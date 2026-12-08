"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KalaLogo } from "@/components/KalaLogo";
import { getAuth } from "@/lib/api";
import { KawiOrnament } from "@/components/KawiOrnament";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { token, role } = getAuth();
    if (token && role) {
      router.replace(role === "admin" ? "/admin" : "/menu");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);

    try {
      if (isRegister) {
        const res = await fetch(`${API_URL}/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Registrasi gagal");

        setIsRegister(false);
        setPassword("");
        setFeedback({ type: "success", text: "Akun berhasil dibuat. Silakan masuk." });
        return;
      }

      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Username atau password salah");

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("username", data.username);

      router.push(data.role === "admin" ? "/admin" : "/menu");
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal terhubung ke server",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EBDD] flex flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="mb-8 hover:opacity-85 transition">
        <KalaLogo variant="primary" />
      </Link>

      <div className="w-full max-w-md bg-[#FBF7F0] border border-[#C9B79F] rounded-2xl p-8 shadow-sm">
        <div className="text-center mb-6">
          <KalaLogo variant="monogram-circle" className="mb-3" />
          <h1 className="font-editorial text-3xl font-semibold text-[#30221D]">
            {isRegister ? "Bergabung dengan KALA" : "Selamat Datang Kembali"}
          </h1>
          <p className="text-sm text-[#211C19]/70 mt-1">
            {isRegister
              ? "Buat akun pelanggan untuk memesan kopi favoritmu."
              : "Every Moment Matters. Masuk untuk melanjutkan."}
          </p>
          <KawiOrnament className="my-4" variant="divider"/>
        </div>

        {feedback && (
          <div
            className={`mb-5 px-4 py-3 rounded-xl text-sm border ${
              feedback.type === "error"
                ? "bg-red-50 border-red-200 text-red-800"
                : "bg-[#68705A]/15 border-[#68705A]/40 text-[#30221D]"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#30221D] mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin / pelanggan"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-[#211C19] placeholder:text-[#211C19]/40 focus:outline-none focus:border-[#A47755] focus:ring-1 focus:ring-[#A47755]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#30221D] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={4}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F3EBDD]/60 border border-[#C9B79F] text-[#211C19] placeholder:text-[#211C19]/40 focus:outline-none focus:border-[#A47755] focus:ring-1 focus:ring-[#A47755]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#30221D] hover:bg-[#A47755] text-[#F3EBDD] font-medium tracking-wide transition disabled:opacity-50"
          >
            {loading ? "Memproses..." : isRegister ? "Daftar Akun" : "Masuk"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#C9B79F]/60 text-center text-sm text-[#211C19]/75">
          {isRegister ? "Sudah punya akun?" : "Baru pertama kali ke KALA?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setFeedback(null);
            }}
            className="font-semibold text-[#30221D] hover:text-[#A47755] underline underline-offset-4"
          >
            {isRegister ? "Masuk di sini" : "Buat akun"}
          </button>
        </div>
      </div>

      <p className="mt-6 text-xs text-[#211C19]/50">
        Akun demo: <span className="font-medium">admin / agung123</span> atau{" "}
        <span className="font-medium">pelanggan / agung123</span>
      </p>
    </div>
  );
}