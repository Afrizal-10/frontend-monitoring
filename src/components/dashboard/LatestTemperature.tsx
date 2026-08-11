"use client";

import {useEffect, useMemo, useState} from "react";
import {Search} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const PAGE_LIMIT = 10;

interface RackTemperature {
  rack: string;

  topTemperature: number;
  middleTemperature: number;
  bottomTemperature: number;

  topHumidity: number;
  middleHumidity: number;
  bottomHumidity: number;

  temperatureStatus: {
    status: "Normal" | "Warning" | "Critical";
    color: "green" | "yellow" | "red";
    message: string;
  };

  humidityStatus: {
    status: "Normal" | "Warning" | "Critical";
    color: "green" | "yellow" | "red";
    message: string;
  };
}

interface PaginationState {
  page: number;
  totalPages: number;
}

interface FetchLatestTemperatureResult {
  racks: RackTemperature[];
  pagination: PaginationState;
}

const STATUS_CONFIG = {
  green: {
    dot: "bg-green-500",
    badgeClassName: "bg-green-100 text-green-700",
  },
  yellow: {
    dot: "bg-amber-500",
    badgeClassName: "bg-amber-100 text-amber-700",
  },
  red: {
    dot: "bg-red-500",
    badgeClassName: "bg-red-100 text-red-700",
  },
};

async function fetchLatestTemperature(
  page: number,
  signal?: AbortSignal,
): Promise<FetchLatestTemperatureResult> {
  const res = await fetch(
    `${API_URL}/dashboard/latest-temperature?page=${page}&limit=${PAGE_LIMIT}`,
    {
      signal,
    },
  );

  if (!res.ok) {
    throw new Error(`Gagal memuat data (${res.status})`);
  }

  const json = await res.json();

  return {
    racks: json.data ?? [],
    pagination: {
      page: json.pagination?.page ?? 1,
      totalPages: json.pagination?.totalPages ?? 1,
    },
  };
}

function StatusBadge({
  label,
  status,
}: {
  label: string;
  status: RackTemperature["temperatureStatus"];
}) {
  const config = STATUS_CONFIG[status.color];

  return (
    <span
      title={status.message}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${config.badgeClassName}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {label}: {status.status}
    </span>
  );
}

function TemperatureReadout({
  label,
  temperature = 0,
  humidity = 0,
  temperatureStatus,
  humidityStatus,
}: {
  label: string;
  temperature?: number;
  humidity?: number;

  temperatureStatus: RackTemperature["temperatureStatus"];
  humidityStatus: RackTemperature["humidityStatus"];
}) {
  return (
    <div className="flex-1 rounded-lg bg-slate-50 py-3 text-center">
      <p className="text-xs font-semibold text-slate-600">{label}</p>

      <div className="mt-2">
        <p className="flex items-center justify-center gap-1.5 text-lg font-semibold text-slate-900">
          <span
            className={`h-2 w-2 rounded-full ${
              STATUS_CONFIG[temperatureStatus.color].dot
            }`}
          />
          {temperature.toFixed(1)}°C
        </p>

        <p className="text-[11px] text-slate-400">Temperature</p>
      </div>

      <div className="mt-2">
        <p className="flex items-center justify-center gap-1.5 text-sm font-medium text-slate-900">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              STATUS_CONFIG[humidityStatus.color].dot
            }`}
          />
          {humidity.toFixed(1)}%
        </p>

        <p className="text-[11px] text-slate-400">Humidity</p>
      </div>
    </div>
  );
}

function RackCard(rack: RackTemperature) {
  const {
    rack: rackName,
    topTemperature,
    middleTemperature,
    bottomTemperature,
    topHumidity,
    middleHumidity,
    bottomHumidity,
    temperatureStatus,
    humidityStatus,
  } = rack;

  return (
    <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-900">{rackName}</h3>
        <div className="flex gap-2">
          <StatusBadge label="Temperature" status={temperatureStatus} />
          <StatusBadge label="Humidity" status={humidityStatus} />
        </div>
      </div>

      <div className="flex gap-2">
        <TemperatureReadout
          label="Top"
          temperature={topTemperature}
          humidity={topHumidity}
          temperatureStatus={temperatureStatus}
          humidityStatus={humidityStatus}
        />
        <TemperatureReadout
          label="Middle"
          temperature={middleTemperature}
          humidity={middleHumidity}
          temperatureStatus={temperatureStatus}
          humidityStatus={humidityStatus}
        />
        <TemperatureReadout
          label="Bottom"
          temperature={bottomTemperature}
          humidity={bottomHumidity}
          temperatureStatus={temperatureStatus}
          humidityStatus={humidityStatus}
        />
      </div>
    </div>
  );
}

function RackCardSkeleton() {
  return <div className="h-32 animate-pulse rounded-xl bg-slate-100" />;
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
    <div className="mt-5 flex items-center justify-between">
      <button
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Previous
      </button>

      <span className="text-sm text-slate-500">
        Halaman {page} dari {totalPages}
      </span>

      <button
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

export default function LatestTemperature() {
  const [racks, setRacks] = useState<RackTemperature[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    totalPages: 1,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchLatestTemperature(pagination.page, controller.signal)
      .then((result) => {
        setRacks(result.racks);
        setPagination(result.pagination);
      })
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [pagination.page]);

  const filteredRacks = useMemo(
    () =>
      racks.filter((rack) =>
        rack.rack.toLowerCase().includes(search.toLowerCase()),
      ),
    [racks, search],
  );

  function goToPage(page: number) {
    setIsLoading(true);
    setPagination((prev) => ({...prev, page}));
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-md">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">Latest Rack Monitoring</h2>

        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari rack..."
            className="rounded-md bg-slate-100 py-1.5 pl-9 pr-3 text-sm outline-none"
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      ) : isLoading ? (
        <div className="grid gap-3">
          <RackCardSkeleton />
          <RackCardSkeleton />
          <RackCardSkeleton />
        </div>
      ) : filteredRacks.length === 0 ? (
        <p className="text-sm text-slate-400">Tidak ada rack.</p>
      ) : (
        <>
          <div className="grid gap-3">
            {filteredRacks.map((rack) => (
              <RackCard key={rack.rack} {...rack} />
            ))}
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
