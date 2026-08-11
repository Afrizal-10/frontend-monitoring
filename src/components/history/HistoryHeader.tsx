type Metric = "temperature" | "humidity";

interface HistoryHeaderProps {
  metric: Metric;
}

export default function HistoryHeader({metric}: HistoryHeaderProps) {
  const isTemperature = metric === "temperature";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {isTemperature ? "Temperature History" : "Humidity History"}
        </h1>

        <p className="text-sm text-slate-500">
          {isTemperature
            ? "Riwayat seluruh data suhu yang diterima melalui MQTT dari setiap rack server secara real-time."
            : "Riwayat seluruh data kelembapan yang diterima melalui MQTT dari setiap rack server secara real-time."}
        </p>
      </div>
    </div>
  );
}
