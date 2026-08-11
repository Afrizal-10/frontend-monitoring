import {toast} from "sonner";
import type {Rack} from "@/types";

export function showRackAlert(rack: Rack) {
  const temperatureStatus = rack.temperatureStatus.status;
  const humidityStatus = rack.humidityStatus.status;

  const content = (
    <div className="space-y-3 text-sm w-64">
      {/* Rack */}
      <div className="flex items-center gap-2 text-base font-semibold">
        <span>{rack.rack}</span>
      </div>

      {/* Temperature */}
      <div className="rounded-lg border border-slate-200 p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 font-semibold">
            <span>Temperature</span>
          </div>

          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium">
            {temperatureStatus}
          </span>
        </div>

        <div className="space-y-1 text-slate-700">
          <div className="flex justify-between">
            <span>Top</span>
            <span>{rack.topTemperature.toFixed(1)}°C</span>
          </div>

          <div className="flex justify-between">
            <span>Middle</span>
            <span>{rack.middleTemperature.toFixed(1)}°C</span>
          </div>

          <div className="flex justify-between">
            <span>Bottom</span>
            <span>{rack.bottomTemperature.toFixed(1)}°C</span>
          </div>
        </div>
      </div>

      {/* Humidity */}
      <div className="rounded-lg border border-slate-200 p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 font-semibold">
            <span>Humidity</span>
          </div>

          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium">
            {humidityStatus}
          </span>
        </div>

        <div className="space-y-1 text-slate-700">
          <div className="flex justify-between">
            <span>Top</span>
            <span>{rack.topHumidity.toFixed(1)}%</span>
          </div>

          <div className="flex justify-between">
            <span>Middle</span>
            <span>{rack.middleHumidity.toFixed(1)}%</span>
          </div>

          <div className="flex justify-between">
            <span>Bottom</span>
            <span>{rack.bottomHumidity.toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
  if (temperatureStatus === "Critical" || humidityStatus === "Critical") {
    toast.error("Critical Alert", {
      description: content,
      duration: 10000,
    });

    return;
  }

  if (temperatureStatus === "Warning" || humidityStatus === "Warning") {
    toast.warning("Warning Alert", {
      description: content,
      duration: 8000,
    });
  }
}
