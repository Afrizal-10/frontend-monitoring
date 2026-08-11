"use client";

import {useEffect, useRef} from "react";
import {showRackAlert} from "@/lib/temperature/notifier";
import type {Rack} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function TemperatureAlert() {
  const lastStatus = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    let mounted = true;

    async function checkTemperature() {
      try {
        const response = await fetch(`${API_URL}/temperatures/overview`, {
          cache: "no-store",
        });

        if (!response.ok) return;

        const json = await response.json();
        const racks: Rack[] = json.data ?? [];

        if (!mounted) return;

        racks.forEach((rack) => {
          const temperatureStatus = rack.temperatureStatus.status;
          const humidityStatus = rack.humidityStatus.status;

          // gabungkan status temperature + humidity
          const statusKey = `${temperatureStatus}-${humidityStatus}`;

          const previous = lastStatus.current.get(rack.rack);

          // pertama kali halaman dibuka
          if (!previous) {
            lastStatus.current.set(rack.rack, statusKey);

            if (temperatureStatus !== "Normal" || humidityStatus !== "Normal") {
              showRackAlert(rack);
            }

            return;
          }

          // status belum berubah
          if (previous === statusKey) {
            return;
          }

          // update status terakhir
          lastStatus.current.set(rack.rack, statusKey);

          // tampilkan alert jika bukan Normal
          if (temperatureStatus !== "Normal" || humidityStatus !== "Normal") {
            showRackAlert(rack);
          }
        });
      } catch (error) {
        console.error("Temperature Alert:", error);
      }
    }

    checkTemperature();

    const interval = setInterval(checkTemperature, 3000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return null;
}
