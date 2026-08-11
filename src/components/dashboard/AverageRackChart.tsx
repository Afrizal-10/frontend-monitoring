"use client";

import {useEffect, useMemo, useState} from "react";
import dynamic from "next/dynamic";
import type {ApexOptions} from "apexcharts";
import {Search} from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), {ssr: false});

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type DataMode = "temperature" | "humidity";

const DATA_MODES: {label: string; value: DataMode}[] = [
  {label: "Temperature", value: "temperature"},
  {label: "Humidity", value: "humidity"},
];

/** Bentuk ini mengikuti persis response dari GET /dashboard/average-rack. */
interface RackAverage {
  rack: string;
  averageTemperature: number;
  averageHumidity: number;
  temperature: {top: number; middle: number; bottom: number};
  humidity: {top: number; middle: number; bottom: number};
}

async function fetchAverageRack(signal?: AbortSignal): Promise<RackAverage[]> {
  const res = await fetch(`${API_URL}/dashboard/average-rack`, {signal});

  if (!res.ok) {
    throw new Error(`Gagal memuat data (status ${res.status})`);
  }

  const json = await res.json();
  return json.data ?? [];
}

/** Ambil average + detail top/middle/bottom sesuai mode data yang aktif. */
function pickReadings(rack: RackAverage, dataMode: DataMode) {
  return dataMode === "temperature"
    ? {average: rack.averageTemperature, ...rack.temperature}
    : {average: rack.averageHumidity, ...rack.humidity};
}

/** Isi tooltip per-batang, disesuaikan dengan mode data yang sedang aktif. */
function buildTooltipHtml(rack: RackAverage, dataMode: DataMode): string {
  const unit = dataMode === "temperature" ? "°C" : "%";
  const {average, top, middle, bottom} = pickReadings(rack, dataMode);

  return `
    <div style="padding:10px">
      <div style="font-weight:600;margin-bottom:6px">${rack.rack}</div>
      <div>Average : <b>${average.toFixed(2)}${unit}</b></div>
      <div>Top : ${top.toFixed(1)}${unit}</div>
      <div>Middle : ${middle.toFixed(1)}${unit}</div>
      <div>Bottom : ${bottom.toFixed(1)}${unit}</div>
    </div>
  `;
}

function buildChartOptions(
  racks: RackAverage[],
  dataMode: DataMode,
): ApexOptions {
  return {
    chart: {
      toolbar: {show: false},
    },
    colors: [dataMode === "temperature" ? "#111827" : "#0369a1"],
    plotOptions: {
      bar: {horizontal: true, borderRadius: 6},
    },
    xaxis: {
      categories: racks.map((item) => item.rack),
      title: {
        text:
          dataMode === "temperature"
            ? "Average Temperature (°C)"
            : "Average Humidity (%)",
      },
    },
    tooltip: {
      custom: ({dataPointIndex}) => {
        const rack = racks[dataPointIndex];
        return rack ? buildTooltipHtml(rack, dataMode) : "";
      },
    },
    dataLabels: {enabled: false},
  };
}

function buildSeries(racks: RackAverage[], dataMode: DataMode) {
  const name = dataMode === "temperature" ? "Temperature" : "Humidity";
  const data = racks.map((item) => pickReadings(item, dataMode).average);

  return [{name, data}];
}

/** Toggle sederhana bergaya pill, dipakai untuk pilihan mode data. */
function ToggleGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: {label: string; value: T}[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`rounded-md px-3 py-1 text-sm transition-colors ${
            value === option.value
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default function AverageRackChart() {
  const [racks, setRacks] = useState<RackAverage[]>([]);
  const [dataMode, setDataMode] = useState<DataMode>("temperature");
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetchAverageRack(controller.signal)
      .then(setRacks)
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  const filteredRacks = useMemo(
    () =>
      racks.filter((item) =>
        item.rack.toLowerCase().includes(search.toLowerCase()),
      ),
    [racks, search],
  );

  const options = useMemo(
    () => buildChartOptions(filteredRacks, dataMode),
    [filteredRacks, dataMode],
  );
  const series = useMemo(
    () => buildSeries(filteredRacks, dataMode),
    [filteredRacks, dataMode],
  );

  return (
    <div className="rounded-xl bg-white p-6 shadow-md">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">
          Average {dataMode === "temperature" ? "Temperature" : "Humidity"} per
          Rack
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <ToggleGroup
            options={DATA_MODES}
            value={dataMode}
            onChange={setDataMode}
          />

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari rack..."
              className="rounded-md bg-gray-100 py-1.5 pl-9 pr-3 text-sm outline-none placeholder:text-gray-400"
            />
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      ) : isLoading ? (
        <div className="h-[350px] animate-pulse rounded-lg bg-gray-100" />
      ) : filteredRacks.length === 0 ? (
        <div className="flex h-[350px] items-center justify-center text-sm text-gray-400">
          {search ? "Rack tidak ditemukan" : "Belum ada data rack"}
        </div>
      ) : (
        <Chart type="bar" height={350} options={options} series={series} />
      )}
    </div>
  );
}
