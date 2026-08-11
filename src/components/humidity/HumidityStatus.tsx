interface Props {
  status?: {
    status: "Normal" | "Warning" | "Critical";
    color: "green" | "yellow" | "red";
    message: string;
  };
}

const STATUS_STYLE = {
  green: {
    badge: "bg-green-50 text-green-700 ring-green-600/20",
    dot: "bg-green-500",
  },
  yellow: {
    badge: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
    dot: "bg-yellow-500",
  },
  red: {
    badge: "bg-red-50 text-red-700 ring-red-600/20",
    dot: "bg-red-500",
  },
} as const;

export default function HumidityStatus({status}: Props) {
  // Jika belum ada data humidity
  if (!status) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500 ring-1 ring-inset ring-slate-600/20">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
        NO DATA
      </span>
    );
  }

  const style = STATUS_STYLE[status.color];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${style.badge}`}
      title={status.message}
    >
      <span className="relative flex h-1.5 w-1.5">
        {status.color === "red" && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${style.dot}`}
          />
        )}

        <span
          className={`relative inline-flex h-1.5 w-1.5 rounded-full ${style.dot}`}
        />
      </span>

      {status.status}
    </span>
  );
}
