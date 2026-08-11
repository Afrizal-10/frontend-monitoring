import {TemperatureStatus} from "../types";

export function tempToStatus(t: number | null | undefined): TemperatureStatus {
  if (t === null || t === undefined || Number.isNaN(t)) return "offline";
  if (t >= 35) return "critical";
  if (t >= 27) return "warning";
  return "normal";
}

export function humidityToStatus(
  h: number | null | undefined,
): TemperatureStatus {
  if (h === null || h === undefined || Number.isNaN(h)) return "offline";
  if (h >= 80 || h < 30) return "critical";
  if ((h >= 70 && h < 80) || (h >= 30 && h < 40)) return "warning";
  return "normal";
}

export function hexColor(num: number): string {
  return "#" + num.toString(16).padStart(6, "0");
}
