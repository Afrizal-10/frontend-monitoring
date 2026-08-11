interface Props {
  warningAt?: number;
  dangerAt?: number;
  unit?: string;
}

interface LegendItem {
  label: string;
  range: string;
  dotClass: string;
  badgeClass: string;
}

export default function TemperatureLegend({
  warningAt = 27,
  dangerAt = 30,
  unit = "°C",
}: Props) {
  const LEGEND_ITEMS: LegendItem[] = [
    {
      label: "Normal",
      range: `< ${warningAt}${unit}`,
      dotClass: "bg-green-500",
      badgeClass: "bg-green-50 text-green-700 ring-green-600/20",
    },
    {
      label: "Warning",
      range: `${warningAt}${unit} – ${dangerAt}${unit}`,
      dotClass: "bg-yellow-500",
      badgeClass: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
    },
    {
      label: "Critical",
      range: `> ${dangerAt}${unit}`,
      dotClass: "bg-red-500",
      badgeClass: "bg-red-50 text-red-700 ring-red-600/20",
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">
        Temperature Status
      </h3>

      <div className="flex flex-wrap gap-2.5">
        {LEGEND_ITEMS.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 ring-1 ring-inset ${item.badgeClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${item.dotClass}`} />

            <span className="text-xs font-semibold">{item.label}</span>
            <span className="text-xs opacity-80">{item.range}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
