"use client";

import {Eye} from "lucide-react";
import {formatIndonesianDateTime} from "@/lib/date";

export interface HistoryItem {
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

interface HistoryTableProps {
  data: HistoryItem[];
  metric: "temperature" | "humidity";
  onDetail?: (item: HistoryItem) => void;
}

type TempStatus = "normal" | "warning" | "critical";

const STATUS_CONFIG: Record<
  TempStatus,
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

const TABLE_COLUMNS = [
  "Packet",
  "Rack",
  "Top",
  "Middle",
  "Bottom",
  "Average",
  "Status",
  "Time",
  "Action",
] as const;

function formatTemp(value: number): string {
  return `${Number(value).toFixed(1)}°C`;
}

function StatusBadge({status}: {status: TempStatus}) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function HistoryRow({
  item,
  metric,
  onDetail,
}: {
  item: HistoryItem;
  metric: "temperature" | "humidity";
  onDetail?: (item: HistoryItem) => void;
}) {
  const value = metric === "temperature" ? item.temperature : item.humidity;

  const unit = metric === "temperature" ? "°C" : "%";

  const formatValue = (v: number) => `${v.toFixed(1)}${unit}`;

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50">
      <td className="px-5 py-4 font-semibold text-slate-700">#{item.packet}</td>

      <td className="px-5 py-4 font-medium text-slate-900">{item.rack}</td>

      <td className="px-5 py-4 text-center">{formatValue(value.top)}</td>

      <td className="px-5 py-4 text-center">{formatValue(value.middle)}</td>

      <td className="px-5 py-4 text-center">{formatValue(value.bottom)}</td>

      <td className="px-5 py-4 text-center font-semibold">
        {formatValue(item.average)}
      </td>

      <td className="px-5 py-4 text-center">
        <StatusBadge status={item.status} />
      </td>

      <td className="px-5 py-4 text-center text-slate-500">
        {formatIndonesianDateTime(item.createdAt)}
      </td>

      <td className="px-5 py-4 text-center">
        <button
          onClick={() => onDetail?.(item)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-700"
        >
          <Eye size={16} />
          Detail
        </button>
      </td>
    </tr>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
      Belum ada data history.
    </div>
  );
}

export default function HistoryTable({
  data,
  metric,
  onDetail,
}: HistoryTableProps) {
  if (data.length === 0) return <EmptyState />;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-slate-100">
            <tr className="border-b border-slate-200">
              {TABLE_COLUMNS.map((column) => (
                <th
                  key={column}
                  className={`px-5 py-4 text-sm font-semibold ${
                    column === "Packet" || column === "Rack"
                      ? "text-left"
                      : "text-center"
                  }`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.map((item) => (
              <HistoryRow
                key={item.id}
                item={item}
                metric={metric}
                onDetail={onDetail}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
