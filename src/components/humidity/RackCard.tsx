"use client";

import {Clock} from "lucide-react";
import {MdWaterDrop} from "react-icons/md";
import TemperatureGauge from "./HumidityGauge";
import TemperatureStatus from "./HumidityStatus";

interface RackCardProps {
  rack: string;
  top: number;
  middle: number;
  bottom: number;
  updatedAt?: string | Date | number;
  humidityStatus: HumidityStatusData;
}

interface HumidityStatusData {
  status: "Normal" | "Warning" | "Critical";
  color: "green" | "yellow" | "red";
  message: string;
}

function formatLastUpdate(date: string | Date | number): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";

  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .formatToParts(d)
    .reduce<Record<string, string>>(
      (acc, p) => ({...acc, [p.type]: p.value}),
      {},
    );

  const hour = parts.hour === "24" ? "00" : parts.hour;

  return `${parts.day} ${parts.month} ${parts.year}, ${hour}.${parts.minute} WIB`;
}

export default function RackCard({
  rack,
  top,
  middle,
  bottom,
  updatedAt,
  humidityStatus,
}: RackCardProps) {
  const average = (top + middle + bottom) / 3;

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/60">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-900 text-white">
            <MdWaterDrop className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold leading-tight text-gray-900">
              {rack}
            </h2>
            <p className="text-sm text-slate-500">Humidity Monitoring</p>
          </div>
        </div>

        <TemperatureStatus status={humidityStatus} />
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-3 gap-4 rounded-xl bg-slate-50 p-4">
        <TemperatureGauge label="Top" value={top} />
        <TemperatureGauge label="Middle" value={middle} />
        <TemperatureGauge label="Bottom" value={bottom} />
      </div>

      {/* Footer */}
      <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Average</span>
          <span className="font-semibold text-slate-900">
            {average.toFixed(1)}°C
          </span>
        </div>

        {updatedAt && (
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              Last Update
            </span>
            <span className="font-medium text-slate-700">
              {formatLastUpdate(updatedAt)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
