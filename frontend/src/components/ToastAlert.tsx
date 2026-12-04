"use client";

import React, { useEffect } from "react";

export type ToastType = "success" | "error" | "warning";

export interface ToastData {
  id?: string | number;
  type: ToastType;
  title?: string;
  message: string;
}

interface ToastAlertProps {
  toast: ToastData | null;
  onClose: () => void;
  duration?: number; // otomatis tertutup dalam milidetik (default 4000ms)
}

export default function ToastAlert({
  toast,
  onClose,
  duration = 4000,
}: ToastAlertProps) {
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [toast, duration, onClose]);

  if (!toast) return null;

  const styleConfig = {
    success: {
      container: "bg-white border-emerald-200 shadow-xl",
      iconWrap: "bg-emerald-100 text-emerald-700 border border-emerald-200",
      badgeText: "Berhasil",
      titleColor: "text-slate-800",
      icon: (
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2.2"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m4.5 12.75 6 6 9-13.5"
          />
        </svg>
      ),
    },
    error: {
      container: "bg-white border-rose-200 shadow-xl",
      iconWrap: "bg-rose-100 text-rose-700 border border-rose-200",
      badgeText: "Gagal",
      titleColor: "text-slate-800",
      icon: (
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2.2"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18 18 6M6 6l12 12"
          />
        </svg>
      ),
    },
    warning: {
      container: "bg-white border-amber-200 shadow-xl",
      iconWrap: "bg-amber-100 text-amber-700 border border-amber-200",
      badgeText: "Perhatian",
      titleColor: "text-slate-800",
      icon: (
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2.2"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
          />
        </svg>
      ),
    },
  };

  const currentStyle = styleConfig[toast.type];

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full animate-in slide-in-from-bottom-4 fade-in duration-200">
      <div
        role="alert"
        className={`flex items-start gap-3 p-4 rounded-xl border ${currentStyle.container}`}
      >
        {/* Ikon Status */}
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${currentStyle.iconWrap}`}
        >
          {currentStyle.icon}
        </div>

        {/* Konten Pesan */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${currentStyle.titleColor}`}>
            {toast.title || currentStyle.badgeText}
          </p>
          <p className="mt-0.5 text-sm text-slate-500 break-words">
            {toast.message}
          </p>
        </div>

        {/* Tombol Tutup Manual */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="shrink-0 rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18 18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}