"use client";

import {useEffect, useRef, useState} from "react";
import {
  Search,
  CalendarDays,
  Download,
  Circle,
  ChevronDown,
} from "lucide-react";

type MetricValue = "temperature" | "humidity";
type StatusValue = "" | "normal" | "warning" | "critical";

interface StatusOption {
  value: StatusValue;
  label: string;
  dotClassName: string;
}

const STATUS_OPTIONS: StatusOption[] = [
  {value: "", label: "All status", dotClassName: "text-slate-300"},
  {value: "normal", label: "Normal", dotClassName: "text-green-500"},
  {value: "warning", label: "Warning", dotClassName: "text-yellow-500"},
  {value: "critical", label: "Critical", dotClassName: "text-red-500"},
];

const FIELD_CLASS =
  "w-full rounded-lg border border-slate-200 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

interface HistoryFilterProps {
  racks: {rack: string}[];

  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;

  rack: string;
  setRack: React.Dispatch<React.SetStateAction<string>>;

  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;

  date: string;
  setDate: React.Dispatch<React.SetStateAction<string>>;

  metric: MetricValue;
  setMetric: React.Dispatch<React.SetStateAction<MetricValue>>;

  onExport: () => void;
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
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search rack / packet..."
        className={`${FIELD_CLASS} pl-10 pr-4`}
      />
    </div>
  );
}

function MetricField({
  value,
  onChange,
}: {
  value: MetricValue;
  onChange: (v: MetricValue) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as MetricValue)}
      className={`${FIELD_CLASS} px-3`}
    >
      <option value="temperature">Temperature</option>
      <option value="humidity">Humidity</option>
    </select>
  );
}

function RackField({
  racks,
  value,
  onChange,
}: {
  racks: {rack: string}[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${FIELD_CLASS} px-3`}
    >
      <option value="">All rack</option>

      {racks.map((item) => (
        <option key={item.rack} value={item.rack}>
          {item.rack}
        </option>
      ))}
    </select>
  );
}

function DateField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <CalendarDays
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${FIELD_CLASS} pl-10 pr-4`}
      />
    </div>
  );
}

function StatusField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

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

  const selected =
    STATUS_OPTIONS.find((item) => item.value === value) ?? STATUS_OPTIONS[0];

  function handleSelect(option: StatusOption) {
    onChange(option.value);
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`${FIELD_CLASS} flex items-center justify-between gap-2 px-3 text-left`}
      >
        <span className="flex items-center gap-2">
          <Circle
            size={10}
            className={`fill-current ${selected.dotClassName}`}
          />
          {selected.label}
        </span>

        <ChevronDown size={16} className="text-slate-400" />
      </button>

      {isOpen && (
        <ul className="absolute z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-md">
          {STATUS_OPTIONS.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                onClick={() => handleSelect(option)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-slate-50"
              >
                <Circle
                  size={10}
                  className={`fill-current ${option.dotClassName}`}
                />

                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function HistoryFilter({
  racks,
  search,
  setSearch,
  rack,
  setRack,
  status,
  setStatus,
  date,
  setDate,
  metric,
  setMetric,
  onExport,
}: HistoryFilterProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid gap-4 xl:grid-cols-6">
        <SearchField value={search} onChange={setSearch} />

        <MetricField value={metric} onChange={setMetric} />

        <RackField racks={racks} value={rack} onChange={setRack} />

        <DateField value={date} onChange={setDate} />

        <StatusField value={status} onChange={setStatus} />

        <button
          type="button"
          onClick={onExport}
          className="flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 font-medium text-white transition hover:bg-slate-800"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>
    </div>
  );
}
