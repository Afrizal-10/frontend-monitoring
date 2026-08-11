"use client";

import {useEffect, useState} from "react";
import Papa from "papaparse";

import HistoryHeader from "@/components/history/HistoryHeader";
import HistorySummaryCards from "@/components/history/HistorySummaryCards";
import HistoryFilter from "@/components/history/HistoryFilter";
import HistoryTable from "@/components/history/HistoryTable";
import HistoryPagination from "@/components/history/HistoryPagination";
import HistoryDetailModal from "@/components/history/HistoryDetailModal";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Metric = "temperature" | "humidity";

export interface HistoryItem {
  id: string;
  packet: number;
  rack: string;

  temperature: {
    top: number;
    middle: number;
    bottom: number;
  };

  humidity: {
    top: number;
    middle: number;
    bottom: number;
  };

  average: number;
  status: "normal" | "warning" | "critical";
  createdAt: string;
}

interface RackItem {
  rack: string;
}

interface SummaryData {
  totalHistory: number;
  totalRack: number;
  average: number;
}

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [summary, setSummary] = useState<SummaryData>({
    totalHistory: 0,
    totalRack: 0,
    average: 0,
  });

  const [metric, setMetric] = useState<Metric>("temperature");

  const [racks, setRacks] = useState<RackItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [rack, setRack] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<HistoryItem | null>(
    null,
  );

  const [detailLoading] = useState(false);

  async function fetchHistory(currentPage = 1) {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      params.append("metric", metric);

      if (search) params.append("search", search);
      if (rack) params.append("rack", rack);
      if (status) params.append("status", status);
      if (date) params.append("date", date);

      params.append("page", currentPage.toString());

      const res = await fetch(`${API_URL}/histories?${params.toString()}`, {
        cache: "no-store",
      });

      const json = await res.json();

      setHistory(json.data ?? []);
      setPage(json.pagination?.page ?? 1);
      setTotalPages(json.pagination?.totalPages ?? 1);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchSummary() {
    try {
      const res = await fetch(`${API_URL}/histories/summary?metric=${metric}`, {
        cache: "no-store",
      });

      const json = await res.json();

      setSummary(json.data);
    } catch (error) {
      console.error(error);
    }
  }

  async function fetchRacks() {
    try {
      const res = await fetch(`${API_URL}/histories/racks`);

      const json = await res.json();

      setRacks(json.data ?? []);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    fetchRacks();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchHistory(1);
      fetchSummary();
    }, 300);

    return () => clearTimeout(timeout);
  }, [metric, search, rack, status, date]);

  function handleDetail(item: HistoryItem) {
    setSelectedHistory(item);
    setDetailOpen(true);
  }

  function handleExport() {
    if (!history.length) {
      alert("Tidak ada data.");
      return;
    }

    const csvData = history.map((item) => ({
      Packet: item.packet,
      Rack: item.rack,

      Top:
        metric === "temperature"
          ? `${item.temperature.top.toFixed(1)}°C`
          : `${item.humidity.top.toFixed(1)}%`,

      Middle:
        metric === "temperature"
          ? `${item.temperature.middle.toFixed(1)}°C`
          : `${item.humidity.middle.toFixed(1)}%`,

      Bottom:
        metric === "temperature"
          ? `${item.temperature.bottom.toFixed(1)}°C`
          : `${item.humidity.bottom.toFixed(1)}%`,

      Average:
        metric === "temperature"
          ? `${item.average.toFixed(1)}°C`
          : `${item.average.toFixed(1)}%`,

      Status: item.status,

      Time: new Date(item.createdAt).toLocaleString("id-ID"),
    }));

    const csv = Papa.unparse(csvData);

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `${metric}-history.csv`;

    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <HistoryHeader metric={metric} />

      <HistorySummaryCards data={summary} metric={metric} />

      <HistoryFilter
        metric={metric}
        setMetric={setMetric}
        racks={racks}
        search={search}
        setSearch={setSearch}
        rack={rack}
        setRack={setRack}
        status={status}
        setStatus={setStatus}
        date={date}
        setDate={setDate}
        onExport={handleExport}
      />

      {loading ? (
        <div className="rounded-xl bg-white p-10 text-center">Loading...</div>
      ) : (
        <>
          <HistoryTable
            data={history}
            metric={metric}
            onDetail={handleDetail}
          />

          <HistoryPagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(newPage) => fetchHistory(newPage)}
          />
        </>
      )}

      <HistoryDetailModal
        open={detailOpen}
        loading={detailLoading}
        metric={metric}
        data={selectedHistory}
        onClose={() => {
          setDetailOpen(false);
          setSelectedHistory(null);
        }}
      />
    </div>
  );
}
