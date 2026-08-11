"use client";

import {useEffect, useMemo, useRef, useState} from "react";
import dynamic from "next/dynamic";
import type {ApexOptions} from "apexcharts";

const Chart = dynamic(() => import("react-apexcharts"), {ssr: false});

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const ALL_RACKS = "__all__";

type DataMode = "temperature" | "humidity";
type ChartType = "line" | "bar";

const DATA_MODES: {label: string; value: DataMode}[] = [
  {label: "Temperature", value: "temperature"},
  {label: "Humidity", value: "humidity"},
];

const CHART_TYPES: {label: string; value: ChartType}[] = [
  {label: "Line", value: "line"},
  {label: "Bar", value: "bar"},
];

interface TemperaturePoint {
  rack: string;
  time: string;
  topTemperature: number;
  middleTemperature: number;
  bottomTemperature: number;
  topHumidity: number;
  middleHumidity: number;
  bottomHumidity: number;
}

async function fetchTrend(signal?: AbortSignal): Promise<TemperaturePoint[]> {
  const res = await fetch(`${API_URL}/dashboard/temperature-trend`, {signal});

  if (!res.ok) {
    throw new Error(`Gagal memuat data (status ${res.status})`);
  }

  const json = await res.json();
  return json.data ?? [];
}

function groupByRack(
  points: TemperaturePoint[],
): Record<string, TemperaturePoint[]> {
  return points.reduce<Record<string, TemperaturePoint[]>>((groups, point) => {
    (groups[point.rack] ??= []).push(point);
    return groups;
  }, {});
}

/** Ambil 3 seri sesuai mode data (suhu atau kelembapan) dari titik-titik yang sudah difilter. */
function buildSeries(points: TemperaturePoint[], dataMode: DataMode) {
  if (dataMode === "temperature") {
    return [
      {name: "Top Temperature", data: points.map((p) => p.topTemperature)},
      {
        name: "Middle Temperature",
        data: points.map((p) => p.middleTemperature),
      },
      {
        name: "Bottom Temperature",
        data: points.map((p) => p.bottomTemperature),
      },
    ];
  }

  return [
    {name: "Top Humidity", data: points.map((p) => p.topHumidity)},
    {name: "Middle Humidity", data: points.map((p) => p.middleHumidity)},
    {name: "Bottom Humidity", data: points.map((p) => p.bottomHumidity)},
  ];
}

function buildChartOptions(
  chartType: ChartType,
  categories: string[],
  dataMode: DataMode,
): ApexOptions {
  const unit = dataMode === "temperature" ? "°C" : "%";

  return {
    chart: {
      type: chartType,
      animations: {enabled: true},
      toolbar: {show: false},
    },
    stroke: {
      curve: "smooth",
      width: chartType === "bar" ? 0 : 2,
    },
    xaxis: {categories},
    yaxis: {
      title: {
        text: dataMode === "temperature" ? "Temperature (°C)" : "Humidity (%)",
      },
      labels: {formatter: (value) => `${value}${unit}`},
    },
    dataLabels: {enabled: false},
  };
}

/** Toggle sederhana bergaya pill, dipakai untuk pilihan mode data & tipe chart. */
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

/** Rack search + select, dengan opsi "Semua rack" selalu ada di atas. */
function RackCombobox({
  racks,
  value,
  onChange,
}: {
  racks: string[];
  value: string;
  onChange: (rack: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredRacks = useMemo(
    () =>
      racks.filter((rack) => rack.toLowerCase().includes(query.toLowerCase())),
    [racks, query],
  );

  const displayLabel =
    value === ALL_RACKS ? "Semua rack" : value || "Pilih rack";

  function handleSelect(rack: string) {
    onChange(rack);
    setQuery("");
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className="relative w-48">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-left text-sm text-gray-700"
      >
        {displayLabel}
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-sm">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari rack..."
            className="w-full border-b border-gray-100 px-3 py-1.5 text-sm outline-none"
          />

          <ul className="max-h-48 overflow-y-auto py-1 text-sm">
            {!query && (
              <li>
                <button
                  type="button"
                  onClick={() => handleSelect(ALL_RACKS)}
                  className="w-full px-3 py-1.5 text-left hover:bg-gray-50"
                >
                  Semua rack
                </button>
              </li>
            )}

            {filteredRacks.length === 0 ? (
              <li className="px-3 py-1.5 text-gray-400">
                Rack tidak ditemukan
              </li>
            ) : (
              filteredRacks.map((rack) => (
                <li key={rack}>
                  <button
                    type="button"
                    onClick={() => handleSelect(rack)}
                    className="w-full px-3 py-1.5 text-left hover:bg-gray-50"
                  >
                    {rack}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function TemperatureTrend() {
  const [data, setData] = useState<TemperaturePoint[]>([]);
  const [dataMode, setDataMode] = useState<DataMode>("temperature");
  const [chartType, setChartType] = useState<ChartType>("line");
  const [selectedRack, setSelectedRack] = useState<string>(ALL_RACKS);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetchTrend(controller.signal)
      .then(setData)
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  const dataByRack = useMemo(() => groupByRack(data), [data]);
  const rackNames = useMemo(() => Object.keys(dataByRack), [dataByRack]);
  const isAllRacks = selectedRack === ALL_RACKS;

  // Semua rack: sumbu-x jadi nama rack, bandingkan top/middle/bottom antar rack.
  // Satu rack: sumbu-x jadi waktu, tampilkan tren rack tersebut.
  const points = useMemo(
    () =>
      isAllRacks
        ? rackNames.map((rack) => dataByRack[rack][0])
        : (dataByRack[selectedRack] ?? []),
    [isAllRacks, rackNames, dataByRack, selectedRack],
  );

  const categories = isAllRacks ? rackNames : points.map((p) => p.time);
  const series = useMemo(
    () => buildSeries(points, dataMode),
    [points, dataMode],
  );
  const options = useMemo(
    () => buildChartOptions(chartType, categories, dataMode),
    [chartType, categories, dataMode],
  );

  const hasData = categories.length > 0;

  return (
    <div className="rounded-xl bg-white p-6 shadow-md">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <RackCombobox
            racks={rackNames}
            value={selectedRack}
            onChange={setSelectedRack}
          />
          <ToggleGroup
            options={DATA_MODES}
            value={dataMode}
            onChange={setDataMode}
          />
        </div>

        <ToggleGroup
          options={CHART_TYPES}
          value={chartType}
          onChange={setChartType}
        />
      </div>

      {error ? (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      ) : isLoading ? (
        <div className="h-[350px] animate-pulse rounded-lg bg-gray-100" />
      ) : !hasData ? (
        <div className="flex h-[350px] items-center justify-center text-sm text-gray-400">
          Tidak ada data untuk ditampilkan
        </div>
      ) : (
        <Chart
          options={options}
          series={series}
          type={chartType}
          height={350}
        />
      )}
    </div>
  );
}
