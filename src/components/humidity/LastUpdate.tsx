import {MdWifi, MdLabelOutline, MdAccessTime} from "react-icons/md";

interface Props {
  updatedAt: string;
  broker: string;
  topic: string;
}

// Helper - format tanggal & jam
function formatIndonesianDateTime(isoDate: string) {
  const date = new Date(isoDate);

  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);

  const timePart = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);

  return `${datePart}, ${timePart.replace(":", ".")} WIB`;
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="flex items-center gap-2 text-sm text-slate-500">
        {icon}
        {label}
      </span>

      <span className="text-sm font-medium text-slate-900">{value}</span>
    </div>
  );
}

export default function LastUpdate({updatedAt, broker, topic}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Last Update</h3>

        <span className="flex items-center gap-1.5 text-xs font-medium text-green-600">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500" />
          </span>
          Live
        </span>
      </div>

      <div className="mt-2 divide-y divide-slate-100">
        <InfoRow icon={<MdWifi size={16} />} label="Broker" value={broker} />
        <InfoRow
          icon={<MdAccessTime size={16} />}
          label="Received"
          value={formatIndonesianDateTime(updatedAt)}
        />
      </div>
    </div>
  );
}
