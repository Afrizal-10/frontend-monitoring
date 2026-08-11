import {useEffect, useState} from "react";
import type {HumidityTrendPoint} from "@/components/humidity/HumidityTrendChart";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

interface HumidityHistoryRecord {
  time: string;
  topHumidity: number;
  middleHumidity: number;
  bottomHumidity: number;
}

interface UseHumidityHistoryResult {
  data: HumidityTrendPoint[];
  isLoading: boolean;
  error: string | null;
}

export function useHumidityHistory(
  rack: string | undefined,
  maxPoints = 20,
): UseHumidityHistoryResult {
  const [data, setData] = useState<HumidityTrendPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!rack) {
      setData([]);
      return;
    }

    const controller = new AbortController();

    async function fetchHistory() {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(`${API_BASE_URL}/humidities/rack/${rack}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("Gagal mengambil riwayat kelembapan");
        }

        const json: {
          data: HumidityHistoryRecord[];
        } = await res.json();

        const formatted: HumidityTrendPoint[] = json.data.map((item) => ({
          time: item.time,
          topHumidity: item.topHumidity,
          middleHumidity: item.middleHumidity,
          bottomHumidity: item.bottomHumidity,
        }));

        const chronological = [...formatted].reverse();

        const trimmed = chronological.slice(-maxPoints);

        setData(trimmed);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchHistory();

    return () => controller.abort();
  }, [rack, maxPoints]);

  return {
    data,
    isLoading,
    error,
  };
}
