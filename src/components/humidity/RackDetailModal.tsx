"use client";

import {X} from "lucide-react";
import {formatIndonesianDateTime} from "@/lib/date";
import DetailInfoRow from "./DetailInfoRow";
import TemperatureTrendChart, {
  HumidityTrendPoint,
  type HumidityTrendPoint as TemperatureTrendPoint,
} from "./HumidityTrendChart";
import type {Rack} from "@/types";
import HumidityStatCard from "./HumidityStatCard";
import HumidityTrendChart from "./HumidityTrendChart";

interface Props {
  open: boolean;
  rack: Rack | null;
  onClose: () => void;
  history?: HumidityTrendPoint[];
}

export default function RackDetailModal({open, rack, onClose, history}: Props) {
  if (!open || !rack) return null;

  const average =
    (rack.topHumidity + rack.middleHumidity + rack.bottomHumidity) / 3;
  const highest = Math.max(
    rack.topHumidity,
    rack.middleHumidity,
    rack.bottomHumidity,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <ModalHeader title={rack.rack} onClose={onClose} />

        <div className="flex-1 space-y-8 overflow-y-auto p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <HumidityStatCard
              title="Top"
              value={rack.topHumidity}
              status={rack.topHumidityStatus}
            />
            <HumidityStatCard
              title="Middle"
              value={rack.middleHumidity}
              status={rack.middleHumidityStatus}
            />
            <HumidityStatCard
              title="Bottom"
              value={rack.bottomHumidity}
              status={rack.bottomHumidityStatus}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <DetailInfoRow label="Average" value={`${average.toFixed(2)} %`} />
            <DetailInfoRow label="Highest" value={`${highest.toFixed(2)} %`} />
            <DetailInfoRow label="Packet" value={rack.packet} />
            <DetailInfoRow
              label="Last Update"
              value={formatIndonesianDateTime(rack.updatedAt)}
            />
          </div>

          <HumidityTrendChart data={history} />
        </div>
      </div>
    </div>
  );
}

function ModalHeader({title, onClose}: {title: string; onClose: () => void}) {
  return (
    <div className="flex items-center justify-between border-b border-slate-200 p-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <p className="text-slate-500">Humidity Monitoring</p>
      </div>

      <button
        onClick={onClose}
        aria-label="Tutup"
        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
      >
        <X />
      </button>
    </div>
  );
}
