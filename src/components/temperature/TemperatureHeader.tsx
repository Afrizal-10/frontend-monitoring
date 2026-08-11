interface TemperatureHeaderProps {
  title?: string;
  description?: string;
}

export default function TemperatureHeader({
  title = "Temperature Monitoring",
  description = "Realtime monitoring suhu setiap rack data center.",
}: TemperatureHeaderProps) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <div className="rounded-xl bg-blue-50 px-4 py-2">
        <p className="text-xs text-slate-500">Monitoring</p>
        <p className="font-semibold text-blue-600">Realtime</p>
      </div>
    </div>
  );
}
