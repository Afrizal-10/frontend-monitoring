interface Props {
  temperature: number;
  warningAt?: number;
  dangerAt?: number;
}

export interface StatusConfig {
  label: string;
  badgeClass: string;
  dotClass: string;
  iconClass: string;
  pulse?: boolean;
}

export const STATUS_CONFIG = {
  normal: {
    label: "Normal",
    badgeClass: "bg-green-50 text-green-700 ring-green-600/20",
    dotClass: "bg-green-500",
    iconClass: "text-green-500",
  },
  warning: {
    label: "Warning",
    badgeClass: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
    dotClass: "bg-yellow-500",
    iconClass: "text-yellow-500",
  },
  critical: {
    label: "Critical",
    badgeClass: "bg-red-50 text-red-700 ring-red-600/20",
    dotClass: "bg-red-500",
    iconClass: "text-red-500",
    pulse: true,
  },
} as const satisfies Record<string, StatusConfig>;

export function resolveStatus(
  temperature: number,
  warningAt: number,
  dangerAt: number,
): StatusConfig {
  if (temperature >= dangerAt) return STATUS_CONFIG.critical;
  if (temperature >= warningAt) return STATUS_CONFIG.warning;
  return STATUS_CONFIG.normal;
}

export default function TemperatureStatusDetail({
  temperature,
  warningAt = 27,
  dangerAt = 30,
}: Props) {
  const status = resolveStatus(temperature, warningAt, dangerAt);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${status.badgeClass}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        {status.pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${status.dotClass}`}
          />
        )}
        <span
          className={`relative inline-flex h-1.5 w-1.5 rounded-full ${status.dotClass}`}
        />
      </span>

      {status.label}
    </span>
  );
}
