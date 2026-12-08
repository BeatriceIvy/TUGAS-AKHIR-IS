
"use client";

import { useEffect, useState } from "react";

type ServerStatusType = "checking" | "connected" | "disconnected";

type ServerStatusProps = {
  onStatusChange: (status: ServerStatusType) => void;
};

export default function ServerStatus({
  onStatusChange,
}: ServerStatusProps) {
  const [status, setStatus] = useState<ServerStatusType>("checking");

  useEffect(() => {
    let isMounted = true;

    async function checkServer() {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch("http://127.0.0.1:8000/", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const nextStatus = response.ok ? "connected" : "disconnected";

        if (isMounted) {
          setStatus(nextStatus);
          onStatusChange(nextStatus);
        }
      } catch {
        if (isMounted) {
          setStatus("disconnected");
          onStatusChange("disconnected");
        }
      } finally {
        clearTimeout(timeout);
      }
    }

    checkServer();
    const interval = setInterval(checkServer, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [onStatusChange]);

  const statusInfo = {
    checking: {
      label: "Memeriksa koneksi...",
      color: "bg-slate-400",
      textColor: "text-slate-600",
      background: "bg-slate-100",
    },
    connected: {
      label: "Server terhubung",
      color: "bg-emerald-500",
      textColor: "text-emerald-700",
      background: "bg-emerald-50",
    },
    disconnected: {
      label: "Gagal terhubung",
      color: "bg-rose-500",
      textColor: "text-rose-700",
      background: "bg-rose-50",
    },
  };

  const currentStatus = statusInfo[status];

  return (
    <div
      className={`flex items-center gap-2 rounded-lg border border-transparent px-3 py-2 ${currentStatus.background}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${currentStatus.color}`}
      />
      <span className={`text-xs font-medium ${currentStatus.textColor}`}>
        {currentStatus.label}
      </span>
    </div>
  );
}
