import LastUpdate from "@/components/temperature/LastUpdate";
import RackGrid from "@/components/temperature/RackGrid";
import TemperatureHeader from "@/components/temperature/TemperatureHeader";
import TemperatureLegend from "@/components/temperature/TemperatureLegend";

async function getOverview() {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/temperatures/overview`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    return [];
  }

  const json = await response.json();

  return json.data ?? [];
}

async function getLatestTemperature() {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/temperatures/latest`,
    {
      cache: "no-store",
    },
  );

  // Kalau backend mengembalikan 404 karena belum ada data
  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    return null;
  }

  const json = await response.json();

  return json.data ?? null;
}

export default async function TemperatureMonitoringPage() {
  const racks = await getOverview();
  const latest = await getLatestTemperature();

  return (
    <div className="space-y-2">
      <TemperatureHeader />

      {/* Last Update */}
      {latest ? (
        <LastUpdate
          updatedAt={latest.receivedAt}
          broker={latest.source?.broker ?? "-"}
          topic={latest.source?.topic ?? "-"}
        />
      ) : (
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-6">
          <p className="font-semibold text-yellow-800">
            Data temperature belum tersedia
          </p>

          <p className="mt-1 text-sm text-yellow-700">
            Dashboard sedang menunggu data dari sensor ESP32.
          </p>
        </div>
      )}

      {/* Rack Monitoring */}
      {racks.length > 0 ? (
        <RackGrid racks={racks} />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          <p className="font-medium text-slate-700">Belum ada data rack</p>

          <p className="mt-1 text-sm text-slate-500">
            Data rack akan muncul setelah sensor mengirimkan data.
          </p>
        </div>
      )}

      <TemperatureLegend />
    </div>
  );
}
