"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

export interface HumidityTrendPoint {
  time: string;
  topHumidity: number;
  middleHumidity: number;
  bottomHumidity: number;
}

interface Props {
  data?: HumidityTrendPoint[];
  error?: string | null;
}

const LINES = [
  {
    key: "topHumidity",
    label: "Top",
    color: "#ef4444",
  },
  {
    key: "middleHumidity",
    label: "Middle",
    color: "#f59e0b",
  },
  {
    key: "bottomHumidity",
    label: "Bottom",
    color: "#22c55e",
  },
] as const;

function EmptyState({error}: {error?: string | null}) {
  return (
    <div className="flex h-56 flex-col items-center justify-center gap-1 rounded-lg bg-slate-50 text-sm text-slate-400">
      <span>
        {error
          ? "Gagal memuat riwayat kelembapan"
          : "Belum ada data riwayat kelembapan"}
      </span>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}

export default function HumidityTrendChart({data, error}: Props) {
  const hasData = data && data.length > 0;

  return (
    <div className="rounded-xl border border-slate-200 p-5">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">
        Humidity Trend
      </h3>

      {!hasData ? (
        <EmptyState error={error} />
      ) : (
        <ResponsiveContainer width="100%" height={224}>
          <LineChart
            data={data}
            margin={{top: 4, right: 12, left: -12, bottom: 0}}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

            <XAxis
              dataKey="time"
              tick={{fontSize: 12, fill: "#64748b"}}
              axisLine={{stroke: "#e2e8f0"}}
              tickLine={false}
            />

            <YAxis
              tick={{fontSize: 12, fill: "#64748b"}}
              axisLine={false}
              tickLine={false}
              unit="%"
              width={48}
            />

            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                fontSize: 13,
              }}
            />

            <Legend wrapperStyle={{fontSize: 13}} />

            {LINES.map((line) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                name={line.label}
                stroke={line.color}
                strokeWidth={2}
                dot={false}
                activeDot={{r: 4}}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
