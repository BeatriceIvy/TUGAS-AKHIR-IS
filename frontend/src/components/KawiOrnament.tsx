interface KawiOrnamentProps {
  variant?: "divider" | "seal" | "kawung-strip";
  className?: string;
}

export function KawiOrnament({
  variant = "divider",
  className = "",
}: KawiOrnamentProps) {
  // 1. Pembatas Section ala Ukiran Kawi / Padma Minimalis
  if (variant === "divider") {
    return (
      <div
        className={`flex items-center justify-center gap-4 my-6 select-none ${className}`}
        aria-hidden="true"
      >
        <span className="h-[1px] flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-[#A47755]/60" />
        <svg
          viewBox="0 0 80 24"
          className="w-16 h-5 stroke-[#A47755] fill-none"
          strokeWidth="1.2"
        >
          {/* Motif Wajik & Kelopak Padma Tengah */}
          <path d="M40 2 L48 12 L40 22 L32 12 Z" />
          <circle cx="40" cy="12" r="2.2" className="fill-[#A47755]" />
          {/* Sulur Kiri & Kanan */}
          <path d="M28 12 C23 6, 17 6, 13 12 C17 18, 23 18, 28 12 Z" />
          <path d="M52 12 C57 6, 63 6, 67 12 C63 18, 57 18, 52 12 Z" />
          <circle cx="6" cy="12" r="1.5" className="fill-[#A47755]/70" />
          <circle cx="74" cy="12" r="1.5" className="fill-[#A47755]/70" />
        </svg>
        <span className="h-[1px] flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-[#A47755]/60" />
      </div>
    );
  }

  // 2. Stempel / Watermark Filosofi "KALA" (Aksara Kawi / Jawa)
  if (variant === "seal") {
    return (
      <div
        className={`inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-[#A47755]/40 bg-[#FBF7F0]/70 text-[#30221D] select-none ${className}`}
      >
        <span className="text-base leading-none text-[#A47755]" aria-hidden="true">
          ꦏꦭ
        </span>
        <span className="h-3 w-[1px] bg-[#C9B79F]" />
        <span className="text-[11px] uppercase tracking-[0.22em] font-medium text-[#30221D]/80">
          Kāla • Ruang &amp; Waktu
        </span>
      </div>
    );
  }

  // 3. Deret Motif Kawung Geometris Halus (Untuk pemisah section / footer)
  return (
    <div
      className={`w-full overflow-hidden flex justify-center py-2 opacity-35 select-none ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 240 20" className="w-60 h-5 stroke-[#A47755] fill-none" strokeWidth="1">
        {[20, 60, 100, 140, 180, 220].map((cx) => (
          <g key={cx} transform={`translate(${cx}, 10)`}>
            <ellipse cx="0" cy="-4" rx="2.5" ry="4" />
            <ellipse cx="0" cy="4" rx="2.5" ry="4" />
            <ellipse cx="-4" cy="0" rx="4" ry="2.5" />
            <ellipse cx="4" cy="0" rx="4" ry="2.5" />
            <circle cx="0" cy="0" r="1" className="fill-[#A47755]" />
          </g>
        ))}
      </svg>
    </div>
  );
}