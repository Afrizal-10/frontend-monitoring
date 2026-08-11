import {useEffect, useState} from "react";
import type {TemperatureTrendPoint} from "@/components/temperature/TemperatureTrendChart";
import {formatIndonesianDateTime} from "@/lib/date";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
interface TemperatureHistoryRecord {
  topTemperature: number;
  middleTemperature: number;
  bottomTemperature: number;
  createdAt: string;
}

interface UseTemperatureHistoryResult {
  data: TemperatureTrendPoint[];
  isLoading: boolean;
  error: string | null;
}

export function useTemperatureHistory(
  rack: string | undefined,
  maxPoints = 20,
): UseTemperatureHistoryResult {
  const [data, setData] = useState<TemperatureTrendPoint[]>([]);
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
        const res = await fetch(`${API_BASE_URL}/temperatures/rack/${rack}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("Gagal mengambil riwayat suhu");
        }

        const json: {
          data: TemperatureTrendPoint[];
        } = await res.json();

        console.log("API Response:", json.data);

        const trimmed = json.data.slice(-maxPoints);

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

  return {data, isLoading, error};
}
