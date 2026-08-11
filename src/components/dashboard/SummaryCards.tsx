"use client";

import {useEffect, useState} from "react";
import SummaryCard from "./SummaryCard";
import {
  MdDns,
  MdThermostat,
  MdTrendingUp,
  MdTrendingDown,
  MdWaterDrop,
} from "react-icons/md";
import {FaTemperatureHigh} from "react-icons/fa";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Summary {
  totalRack: number;

  minimumTemperature: number;
  maximumTemperature: number;
  averageTemperature: number;

  minimumHumidity: number;
  maximumHumidity: number;
  averageHumidity: number;

  topSensor: "ONLINE" | "OFFLINE";
  middleSensor: "ONLINE" | "OFFLINE";
  bottomSensor: "ONLINE" | "OFFLINE";
}

function formatTemperature(value: number) {
  return `${value.toFixed(1)}°C`;
}

function renderStatus(status: "ONLINE" | "OFFLINE") {
  return status === "ONLINE" ? "Online" : "Offline";
}

function formatHumidity(value: number) {
  return `${value.toFixed(1)}%`;
}

export default function SummaryCards() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchSummary() {
      try {
        const res = await fetch(`${API_URL}/dashboard/summary`);

        if (!res.ok) {
          throw new Error("Gagal mengambil summary");
        }

        const json = await res.json();
        setSummary(json.data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchSummary();

    const interval = setInterval(fetchSummary, 3000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({length: 7}).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200" />
        ))}
      </div>
    );
  }

  if (error || !summary) {
    return <div className="rounded-xl bg-red-50 p-5 text-red-600">{error}</div>;
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
      <SummaryCard
        title="Total Rack"
        value={summary.totalRack}
        icon={<MdDns />}
      />

      <SummaryCard
        title="Minimum Temperature"
        value={formatTemperature(summary.minimumTemperature)}
        icon={<MdTrendingDown />}
      />

      <SummaryCard
        title="Maximum Temperature"
        value={formatTemperature(summary.maximumTemperature)}
        icon={<MdTrendingUp />}
      />

      <SummaryCard
        title="Average Temperature"
        value={formatTemperature(summary.averageTemperature)}
        icon={<FaTemperatureHigh />}
      />

      <SummaryCard
        title="Minimum Humidity"
        value={formatHumidity(summary.minimumHumidity)}
        icon={<MdTrendingDown />}
      />

      <SummaryCard
        title="Maximum Humidity"
        value={formatHumidity(summary.maximumHumidity)}
        icon={<MdTrendingUp />}
      />

      <SummaryCard
        title="Average Humidity"
        value={formatHumidity(summary.averageHumidity)}
        icon={<MdWaterDrop />}
      />

      <SummaryCard
        title="Sensor Top"
        value={renderStatus(summary.topSensor)}
        icon={<MdThermostat />}
      />

      <SummaryCard
        title="Sensor Middle"
        value={renderStatus(summary.middleSensor)}
        icon={<MdThermostat />}
      />

      <SummaryCard
        title="Sensor Bottom"
        value={renderStatus(summary.bottomSensor)}
        icon={<MdThermostat />}
      />
    </div>
  );
}
