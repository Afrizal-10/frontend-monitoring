import {MdWaterDrop} from "react-icons/md";
import type {HumidityStatus} from "@/types";

interface Props {
  title: string;
  value?: number | null;
  status: HumidityStatus;
}

const ICON_COLOR = {
  green: "text-green-500",
  yellow: "text-yellow-500",
  red: "text-red-500",
} as const;

export default function HumidityStatCard({title, value, status}: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <MdWaterDrop className={`mb-3 h-7 w-7 ${ICON_COLOR[status.color]}`} />

      <p className="text-sm text-slate-500">{title}</p>

      <h2 className="text-3xl font-bold text-slate-900">
        {value != null ? `${value.toFixed(2)}%` : "Data belum ada"}
      </h2>

      <p className="mt-2 text-xs text-slate-500">{status.status}</p>
    </div>
  );
}
