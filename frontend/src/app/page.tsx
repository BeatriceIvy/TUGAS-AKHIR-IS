"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { KalaLogo } from "@/components/KalaLogo";
import { apiFetch, getAuth, MenuItem } from "@/lib/api";
import { KawiOrnament } from "@/components/KawiOrnament";

export default function HomePage() {
  const [signatures, setSignatures] = useState<MenuItem[]>([]);
  const [authRole, setAuthRole] = useState<string | null>(null);

  useEffect(() => {
    const { role } = getAuth();
    setAuthRole(role);

    apiFetch("/items")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: MenuItem[]) => {
        const featured = data.filter((item) => item.is_signature);
        setSignatures((featured.length > 0 ? featured : data).slice(0, 3));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#F3EBDD] text-[#211C19] flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-20 bg-[#F3EBDD]/90 backdrop-blur border-b border-[#C9B79F]/70">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <KalaLogo variant="secondary" />
          </Link>

          <nav className="flex items-center gap-6 text-sm font-medium text-[#30221D]">
            <Link href="/menu" className="hover:text-[#A47755] transition">
              Menu
            </Link>
            <a href="#story" className="hidden sm:inline hover:text-[#A47755] transition">
              Our Story
            </a>
            {authRole ? (
              <Link
                href={authRole === "admin" ? "/admin" : "/menu"}
                className="px-5 py-2 rounded-full bg-[#30221D] hover:bg-[#A47755] text-[#F3EBDD] transition"
              >
                {authRole === "admin" ? "Dashboard Admin" : "Pesan Sekarang"}
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-5 py-2 rounded-full bg-[#30221D] hover:bg-[#A47755] text-[#F3EBDD] transition"
              >
                Masuk
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 md:py-28 text-center">
        <KawiOrnament variant="seal" className="mb-5" />
        <p className="text-xs uppercase tracking-[0.3em] text-[#68705A] font-semibold mb-4">
          Every Moment Matters
        </p>
        <h1 className="font-editorial text-5xl md:text-7xl font-semibold text-[#30221D] leading-tight max-w-3xl mx-auto">
          Make Time for Good Coffee.
        </h1>
        <p className="text-base md:text-lg text-[#211C19]/75 max-w-xl mx-auto mt-6 leading-relaxed">
          A little pause, a good cup of coffee, and moments worth remembering.
          Welcome to KALA.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/menu"
            className="px-8 py-3.5 rounded-full bg-[#30221D] hover:bg-[#A47755] text-[#F3EBDD] text-sm font-semibold tracking-wide transition"
          >
            Explore Our Menu
          </Link>
          <a
            href="#story"
            className="px-8 py-3.5 rounded-full border border-[#30221D] text-[#30221D] hover:bg-[#30221D] hover:text-[#F3EBDD] text-sm font-semibold tracking-wide transition"
          >
            Discover KALA
          </a>
        </div>
      </section>

      <KawiOrnament variant="divider" />

      {/* Signature Menu Preview */}
      {signatures.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 pb-20 w-full">
          <div className="flex items-end justify-between border-b border-[#C9B79F] pb-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#A47755] font-semibold">
                Curated Selection
              </p>
              <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-[#30221D] mt-1">
                Signature Moments
              </h2>
            </div>
            <Link
              href="/menu"
              className="text-sm font-semibold text-[#30221D] hover:text-[#A47755] underline underline-offset-4"
            >
              Lihat Semua →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {signatures.map((item) => (
              <div
                key={item.id}
                className="bg-[#FBF7F0] border border-[#C9B79F]/80 rounded-2xl overflow-hidden flex flex-col hover:border-[#A47755] transition"
              >
                {item.gambar_url && (
                  <img
                    src={item.gambar_url}
                    alt={item.nama_barang}
                    className="h-52 w-full object-cover"
                  />
                )}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider font-semibold text-[#68705A]">
                      {item.kategori}
                    </span>
                    <h3 className="font-editorial text-2xl font-semibold text-[#30221D] mt-1">
                      {item.nama_barang}
                    </h3>
                    <p className="text-sm text-[#211C19]/70 mt-2 line-clamp-2">
                      {item.deskripsi}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#C9B79F]/50 flex items-center justify-between">
                    <span className="font-semibold text-[#30221D]">
                      Rp {item.harga.toLocaleString("id-ID")}
                    </span>
                    <Link
                      href="/menu"
                      className="text-xs font-semibold uppercase tracking-wider text-[#A47755] hover:text-[#30221D]"
                    >
                      Pesan →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <KawiOrnament variant="divider" />

      {/* Our Story */}
      <section id="story" className="bg-[#C9B79F]/30 border-y border-[#C9B79F]/70 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#68705A] font-semibold">
            Our Philosophy
          </p>
          <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-[#30221D] mt-2">
            Coffee is more than a drink. It&apos;s a moment worth remembering.
          </h2>
          <p className="text-sm md:text-base text-[#211C19]/80 mt-5 leading-relaxed">
            Terinspirasi dari kata Sanskerta <em>Kāla</em> yang bermakna waktu,
            KALA hadir sebagai ruang hangat untuk memperlambat ritme sejenak—baik
            untuk bekerja, berbincang, maupun menikmati kesendirian bersama
            secangkir kopi berkualitas.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#211C19] text-[#F3EBDD]/80 py-10 px-6 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div>
            <p className="font-editorial text-xl tracking-[0.18em] text-[#F3EBDD]">KALA</p>
            <p className="text-xs text-[#C9B79F] mt-0.5">Coffee &amp; Moments — Every Moment Matters.</p>
          </div>
          <p className="text-xs text-[#F3EBDD]/50">
            © 2026 KALA Coffee Shop. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}