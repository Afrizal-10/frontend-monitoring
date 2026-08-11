"use client";

import {useEffect, useMemo, useState} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  AlertTriangle,
  Search,
} from "lucide-react";
import {formatIndonesianDateTime} from "@/lib/date";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_LIMIT = 30;

interface Reading {
  top: number;
  middle: number;
  bottom: number;
}

type DataMode = "temperature" | "humidity";

interface StatusInfo {
  status: string;
  color: "green" | "yellow" | "red";
  message: string;
}

interface ActivityItem {
  id: string;
  packet: number;
  rack: string;
  message: string;
  temperature: Reading;
  humidity: Reading;
  temperatureStatus: StatusInfo;
  humidityStatus: StatusInfo;
  time: string;
}

interface PaginationState {
  page: number;
  totalPages: number;
}

interface FetchActivityResult {
  activities: ActivityItem[];
  pagination: PaginationState;
}

const DATA_MODES: {label: string; value: DataMode}[] = [
  {label: "Temperature", value: "temperature"},
  {label: "Humidity", value: "humidity"},
];

const STATUS_CONFIG = {
  green: {dot: "bg-green-500", className: "bg-green-100 text-green-700"},
  yellow: {dot: "bg-yellow-500", className: "bg-yellow-100 text-yellow-700"},
  red: {dot: "bg-red-500", className: "bg-red-100 text-red-700"},
};

const HEADER_CELL_CLASS =
  "whitespace-nowrap border-b border-slate-100 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400";

const TABLE_COLUMNS = [
  {key: "packet", label: "Packet", align: "text-left"},
  {key: "rack", label: "Rack", align: "text-left"},
  {key: "top", label: "Top", align: "text-center"},
  {key: "middle", label: "Middle", align: "text-center"},
  {key: "bottom", label: "Bottom", align: "text-center"},
  {key: "status", label: "Status", align: "text-left"},
  {key: "updated", label: "Updated", align: "text-left"},
] as const;

async function fetchActivity(
  page: number,
  signal?: AbortSignal,
): Promise<FetchActivityResult> {
  const res = await fetch(
    `${API_URL}/dashboard/recent-activity?page=${page}&limit=${PAGE_LIMIT}`,
    {cache: "no-store", signal},
  );

  if (!res.ok) {
    throw new Error(`Gagal memuat data (status ${res.status})`);
  }

  const json = await res.json();

  return {
    activities: json.data ?? [],
    pagination: {
      page: json.pagination?.page ?? 1,
      totalPages: json.pagination?.totalPages ?? 1,
    },
  };
}

/** Ambil reading + status sesuai mode data yang aktif, supaya tidak ada percabangan berulang di tempat lain. */
function pickMetric(item: ActivityItem, dataMode: DataMode) {
  return dataMode === "temperature"
    ? {reading: item.temperature, status: item.temperatureStatus, unit: "°C"}
    : {reading: item.humidity, status: item.humidityStatus, unit: "%"};
}

function matchesSearch(item: ActivityItem, keyword: string): boolean {
  const query = keyword.toLowerCase();
  return (
    item.rack.toLowerCase().includes(query) ||
    item.packet.toString().includes(query)
  );
}

function StatusBadge({status}: {status: StatusInfo}) {
  const config = STATUS_CONFIG[status.color];

  return (
    <span
      title={status.message}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${config.className}`}
    >
      <span className={`h-2 w-2 rounded-full ${config.dot}`} />
      {status.status}
    </span>
  );
}

function ValueCell({value, unit}: {value: number; unit: string}) {
  return (
    <span className="font-mono text-[13px] tabular-nums text-slate-700">
      {value.toFixed(1)}
      <span className="ml-0.5 text-slate-400">{unit}</span>
    </span>
  );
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
    <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`rounded-md px-3 py-1 text-sm font-medium transition-colors ${
            value === option.value
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function SearchField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <Search
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Cari rack / packet..."
        className="rounded-lg bg-slate-100 py-1.5 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400"
      />
    </div>
  );
}

function ActivityRow({
  item,
  dataMode,
}: {
  item: ActivityItem;
  dataMode: DataMode;
}) {
  const {reading, status, unit} = pickMetric(item, dataMode);

  return (
    <tr className="group border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50/80">
      <td className="whitespace-nowrap px-4 py-3.5">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
          #{item.packet}
        </span>
      </td>

      <td className="whitespace-nowrap px-4 py-3.5 text-sm font-medium text-slate-900">
        {item.rack}
      </td>

      <td className="whitespace-nowrap px-4 py-3.5 text-center">
        <ValueCell value={reading.top} unit={unit} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-center">
        <ValueCell value={reading.middle} unit={unit} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-center">
        <ValueCell value={reading.bottom} unit={unit} />
      </td>

      <td className="whitespace-nowrap px-4 py-3.5">
        <StatusBadge status={status} />
      </td>

      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">
        {formatIndonesianDateTime(item.time)}
      </td>
    </tr>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-2 px-4 py-4">
      {Array.from({length: 6}).map((_, index) => (
        <div key={index} className="flex items-center gap-3">
          <div className="h-4 w-12 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-10 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-10 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-10 animate-pulse rounded bg-slate-100" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
          <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

function StateMessage({
  icon: Icon,
  children,
  tone = "default",
}: {
  icon: typeof Inbox;
  children: React.ReactNode;
  tone?: "default" | "error";
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <Icon
        className={`h-8 w-8 ${tone === "error" ? "text-red-300" : "text-slate-300"}`}
        strokeWidth={1.5}
      />
      <p
        className={`text-sm ${tone === "error" ? "text-red-500" : "text-slate-400"}`}
      >
        {children}
      </p>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5">
      <button
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
      >
        <ChevronLeft className="h-4 w-4" />
        Previous
      </button>

      <span className="text-xs font-medium text-slate-400">
        Page <span className="text-slate-600">{page}</span> of {totalPages}
      </span>

      <button
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function RecentActivity() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    totalPages: 1,
  });
  const [dataMode, setDataMode] = useState<DataMode>("temperature");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchActivity(pagination.page, controller.signal)
      .then((result) => {
        setActivities(result.activities);
        setPagination(result.pagination);
      })
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setError("Gagal mengambil recent activity");
        }
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [pagination.page]);

  const filteredActivities = useMemo(
    () => activities.filter((item) => matchesSearch(item, search)),
    [activities, search],
  );

  function goToPage(page: number) {
    setIsLoading(true);
    setError(null);
    setPagination((prev) => ({...prev, page}));
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recent Activity
          </h2>
          <p className="text-xs text-slate-400">
            Pembacaan {dataMode === "temperature" ? "suhu" : "kelembapan"}{" "}
            terbaru per rak
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchField value={search} onChange={setSearch} />
          <ToggleGroup
            options={DATA_MODES}
            value={dataMode}
            onChange={setDataMode}
          />

          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500 ring-1 ring-inset ring-slate-200">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Live
          </span>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : error ? (
        <StateMessage icon={AlertTriangle} tone="error">
          {error}
        </StateMessage>
      ) : filteredActivities.length === 0 ? (
        <StateMessage icon={Inbox}>
          {search ? "Rack / packet tidak ditemukan." : "Belum ada aktivitas."}
        </StateMessage>
      ) : (
        <>
          <div className="overflow-x-auto border-t border-slate-100">
            <table className="min-w-full">
              <thead>
                <tr className="bg-slate-50/60">
                  {TABLE_COLUMNS.map((column) => (
                    <th
                      key={column.key}
                      className={`${HEADER_CELL_CLASS} ${column.align}`}
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredActivities.map((item) => (
                  <ActivityRow key={item.id} item={item} dataMode={dataMode} />
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onChange={goToPage}
          />
        </>
      )}
    </div>
  );
}
