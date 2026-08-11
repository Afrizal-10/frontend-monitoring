"use client";

import {MdStorage, MdDns, MdThermostat, MdWaterDrop} from "react-icons/md";

type Metric = "temperature" | "humidity";

export interface SummaryData {
  totalHistory: number;
  totalRack: number;
  average: number;
}

interface HistorySummaryCardsProps {
  data: SummaryData;
  metric: Metric;
}

function Card({
  title,
  value,
  icon,
  iconClassName,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconClassName: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>

        <div className={`rounded-lg p-2 ${iconClassName}`}>{icon}</div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-slate-900">{value}</h2>
    </div>
  );
}

export default function HistorySummaryCards({
  data,
  metric,
}: HistorySummaryCardsProps) {
  const isTemperature = metric === "temperature";

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      <Card
        title="Total History"
        value={data.totalHistory.toLocaleString()}
        icon={<MdStorage size={24} />}
        iconClassName="bg-slate-100 text-slate-600"
      />

      <Card
        title="Total Rack"
        value={data.totalRack}
        icon={<MdDns size={24} />}
        iconClassName="bg-blue-100 text-blue-600"
      />

      <Card
        title={isTemperature ? "Average Temperature" : "Average Humidity"}
        value={`${data.average.toFixed(1)}${isTemperature ? "°C" : "%"}`}
        icon={
          isTemperature ? <MdThermostat size={24} /> : <MdWaterDrop size={24} />
        }
        iconClassName={
          isTemperature
            ? "bg-red-100 text-red-600"
            : "bg-cyan-100 text-cyan-600"
        }
      />

      <Card
        title="Current Metric"
        value={isTemperature ? "Temperature" : "Humidity"}
        icon={
          isTemperature ? <MdThermostat size={24} /> : <MdWaterDrop size={24} />
        }
        iconClassName={
          isTemperature
            ? "bg-orange-100 text-orange-600"
            : "bg-sky-100 text-sky-600"
        }
      />
    </div>
  );
}
