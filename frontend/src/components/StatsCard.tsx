
type StatsCardProps = {
  title: string;
  value: string | number;
  description: string;
  icon: "boxes" | "package" | "alert" | "package-x" | "server";
  color?: "indigo" | "emerald" | "amber" | "rose" | "slate";
  onClick?: () => void;
  selected?: boolean;
  status?: "connected" | "disconnected" | "checking";
};

const colorStyles = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  slate: "bg-slate-100 text-slate-600",
};

const statusStyles = {
  connected: "bg-emerald-50 text-emerald-700",
  disconnected: "bg-rose-50 text-rose-700",
  checking: "bg-amber-50 text-amber-700",
};

const statusLabels = {
  connected: "Terhubung",
  disconnected: "Gagal terhubung",
  checking: "Sedang memeriksa",
};

function CardIcon({ name }: { name: StatsCardProps["icon"] }) {
  const icons = {
    boxes: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
    package: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="M3 8v9l9 5 9-5V8M12 13v9" />
      </>
    ),
    alert: (
      <>
        <path d="m10.3 4.3-7 12.1A2 2 0 0 0 5 19.4h14a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 16h.01" />
      </>
    ),
    "package-x": (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="M3 8v9l9 5 9-5V8M12 13v9" />
        <path d="m16 10 4 4m0-4-4 4" />
      </>
    ),
    server: (
      <>
        <rect x="3" y="4" width="18" height="7" rx="2" />
        <rect x="3" y="14" width="18" height="7" rx="2" />
        <path d="M7 7.5h.01M7 17.5h.01M11 7.5h6M11 17.5h6" />
      </>
    ),
  };

  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

export default function StatsCard({
  title,
  value,
  description,
  icon,
  color = "indigo",
  onClick,
  selected = false,
  status,
}: StatsCardProps) {
  const displayedValue = status ? statusLabels[status] : value;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-pressed={onClick ? selected : undefined}
      className={`group flex min-h-[148px] w-full flex-col justify-between rounded-xl border bg-white p-5 text-left transition duration-200 ${
        onClick
          ? "cursor-pointer hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          : "cursor-default"
      } ${
        selected
          ? "border-indigo-300 shadow-sm"
          : "border-slate-200 shadow-sm"
      } disabled:opacity-100`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorStyles[color]}`}
        >
          <CardIcon name={icon} />
        </span>
      </div>

      <div>
        {status ? (
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${statusStyles[status]}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                status === "connected"
                  ? "bg-emerald-500"
                  : status === "disconnected"
                    ? "bg-rose-500"
                    : "animate-pulse bg-amber-500"
              }`}
            />
            {displayedValue}
          </span>
        ) : (
          <p className="text-3xl font-bold leading-tight tracking-tight text-slate-800">
            {displayedValue}
          </p>
        )}

        <p className="mt-2 text-xs text-slate-400">
          {description}
        </p>
      </div>
    </button>
  );
}
