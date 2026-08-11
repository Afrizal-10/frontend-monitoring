"use client";

import {useEffect} from "react";
import {X} from "lucide-react";
import {formatIndonesianDateTime} from "@/lib/date";

type Metric = "temperature" | "humidity";

export interface HistoryDetail {
  id: string;
  packet: number;
  rack: string;

  temperature: {
    top: number;
    middle: number;
    bottom: number;
  };

  humidity: {
    top: number;
    middle: number;
    bottom: number;
  };

  average: number;
  status: "normal" | "warning" | "critical";

  createdAt: string;
}

interface HistoryDetailModalProps {
  open: boolean;
  loading: boolean;
  metric: Metric;
  data: HistoryDetail | null;
  onClose: () => void;
}

const STATUS_CONFIG: Record<
  HistoryDetail["status"],
  {label: string; dot: string; className: string}
> = {
  normal: {
    label: "Normal",
    dot: "bg-green-500",
    className: "bg-green-100 text-green-700",
  },
  warning: {
    label: "Warning",
    dot: "bg-yellow-500",
    className: "bg-yellow-100 text-yellow-700",
  },
  critical: {
    label: "Critical",
    dot: "bg-red-500",
    className: "bg-red-100 text-red-700",
  },
};

/** Use the Escape key to close the modal, matching standard dialog behavior. */
function useCloseOnEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);
}

function InfoCard({title, value}: {title: string; value: string}) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{title}</p>
      <p className="mt-0.5 font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function ValueCard({
  title,
  value,
  unit,
  status,
}: {
  title: string;
  value: number;
  unit: string;
  status: HistoryDetail["status"];
}) {
  return (
    <div className="rounded-lg bg-gray-900 p-4 text-center shadow-sm transition-transform hover:-translate-y-0.5">
      <p className="flex items-center justify-center gap-1.5 text-sm text-blue-200">
        <span
          className={`h-1.5 w-1.5 rounded-full ${STATUS_CONFIG[status].dot}`}
        />
        {title}
      </p>

      <p className="mt-2 text-2xl font-bold text-white">
        {value.toFixed(1)}
        {unit}
      </p>
    </div>
  );
}

function StatusBadge({status}: {status: HistoryDetail["status"]}) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${config.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function ModalSkeleton() {
  return (
    <div className="space-y-5 p-6">
      <div className="grid grid-cols-2 gap-3">
        <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-14 animate-pulse rounded-lg bg-slate-100" />
      </div>
    </div>
  );
}

function ModalDetail({data, metric}: {data: HistoryDetail; metric: Metric}) {
  const values = metric === "temperature" ? data.temperature : data.humidity;
  const unit = metric === "temperature" ? "°C" : "%";

  return (
    <div className="space-y-5 p-6">
      <div className="grid grid-cols-2 gap-3">
        <InfoCard title="Packet" value={`#${data.packet}`} />
        <InfoCard title="Rack" value={data.rack} />
      </div>

      <div>
        <p className="mb-2 text-xs text-slate-500">
          {metric === "temperature" ? "Temperature" : "Humidity"}
        </p>

        <div className="grid grid-cols-3 gap-4">
          <ValueCard
            title="Top"
            value={values.top}
            unit={unit}
            status={data.status}
          />
          <ValueCard
            title="Middle"
            value={values.middle}
            unit={unit}
            status={data.status}
          />
          <ValueCard
            title="Bottom"
            value={values.bottom}
            unit={unit}
            status={data.status}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <InfoCard title="Average" value={`${data.average.toFixed(1)}${unit}`} />

        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Status</p>
          <div className="mt-1">
            <StatusBadge status={data.status} />
          </div>
        </div>
      </div>

      <InfoCard
        title="Recorded at"
        value={formatIndonesianDateTime(data.createdAt)}
      />
    </div>
  );
}

export default function HistoryDetailModal({
  open,
  loading,
  metric,
  data,
  onClose,
}: HistoryDetailModalProps) {
  useCloseOnEscape(open, onClose);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl animate-in fade-in zoom-in-95 rounded-xl bg-white shadow-xl duration-150"
      >
        <div className="flex items-center justify-between px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Detail {metric === "temperature" ? "Temperature" : "Humidity"}{" "}
            History
          </h2>

          <button
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <ModalSkeleton />
        ) : data ? (
          <ModalDetail data={data} metric={metric} />
        ) : (
          <div className="p-10 text-center text-sm text-slate-400">
            Data tidak ditemukan.
          </div>
        )}

        <div className="flex justify-end px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-5 py-2 text-white hover:bg-slate-800"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
