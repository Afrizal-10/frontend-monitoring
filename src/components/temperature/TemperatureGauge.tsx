interface Props {
  label: string;
  value?: number;
  min?: number;
  max?: number;
  warningThreshold?: number;
  criticalThreshold?: number;
  withBackground?: boolean;
}

const VIEWBOX_WIDTH = 260;
const VIEWBOX_HEIGHT = 170;
const CENTER_X = VIEWBOX_WIDTH / 2;
const CENTER_Y = 140;
const RADIUS = 100;
const TRACK_WIDTH = 26;

const START_ANGLE = 180;
const END_ANGLE = 0;

const ZONE_COLORS = {
  normal: "#22c55e",
  warning: "#eab308",
  critical: "#ef4444",
};

function round(num: number) {
  return Number(num.toFixed(4));
}

function polarToCartesian(angleDeg: number, radius: number) {
  const angleRad = (angleDeg * Math.PI) / 180;

  return {
    x: round(CENTER_X + radius * Math.cos(angleRad)),
    y: round(CENTER_Y - radius * Math.sin(angleRad)),
  };
}

function describeArc(startAngle: number, endAngle: number, radius: number) {
  const start = polarToCartesian(startAngle, radius);
  const end = polarToCartesian(endAngle, radius);
  const largeArcFlag = Math.abs(startAngle - endAngle) > 180 ? 1 : 0;

  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
}

function valueToAngle(value: number, min: number, max: number) {
  const clamped = Math.min(Math.max(value, min), max);
  const fraction = (clamped - min) / (max - min);
  return START_ANGLE + fraction * (END_ANGLE - START_ANGLE);
}

function getZoneColor(
  value: number,
  warningThreshold: number,
  criticalThreshold: number,
) {
  if (value >= criticalThreshold) return ZONE_COLORS.critical;
  if (value >= warningThreshold) return ZONE_COLORS.warning;
  return ZONE_COLORS.normal;
}

function buildProgressSegments(
  value: number,
  min: number,
  max: number,
  warningThreshold: number,
  criticalThreshold: number,
) {
  const clampedValue = Math.min(Math.max(value, min), max);

  const boundaries = [
    {limit: Math.min(warningThreshold, max), color: ZONE_COLORS.normal},
    {limit: Math.min(criticalThreshold, max), color: ZONE_COLORS.warning},
    {limit: max, color: ZONE_COLORS.critical},
  ];

  const segments: {from: number; to: number; color: string}[] = [];
  let cursor = min;

  for (const {limit, color} of boundaries) {
    if (clampedValue <= cursor) break;

    const segmentEnd = Math.min(limit, clampedValue);

    if (segmentEnd > cursor) {
      segments.push({
        from: cursor,
        to: segmentEnd,
        color,
      });

      cursor = segmentEnd;
    }
  }

  return segments;
}

function GaugeTrack() {
  return (
    <path
      d={describeArc(START_ANGLE, END_ANGLE, RADIUS)}
      stroke="#3f3f46"
      strokeWidth={TRACK_WIDTH}
      fill="none"
    />
  );
}

function GaugeProgress({
  segments,
  min,
  max,
}: {
  segments: {from: number; to: number; color: string}[];
  min: number;
  max: number;
}) {
  return (
    <>
      {segments.map((segment, index) => (
        <path
          key={index}
          d={describeArc(
            valueToAngle(segment.from, min, max),
            valueToAngle(segment.to, min, max),
            RADIUS,
          )}
          stroke={segment.color}
          strokeWidth={TRACK_WIDTH}
          fill="none"
          style={{transition: "all .6s ease"}}
        />
      ))}
    </>
  );
}

function GaugeMarker({angle, color}: {angle: number; color: string}) {
  const inner = polarToCartesian(angle, RADIUS - TRACK_WIDTH / 2 - 4);
  const outer = polarToCartesian(angle, RADIUS + TRACK_WIDTH / 2 + 4);

  return (
    <line
      x1={inner.x}
      y1={inner.y}
      x2={outer.x}
      y2={outer.y}
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
      style={{transition: "all .6s ease"}}
    />
  );
}

function GaugeScaleLabels({min, max}: {min: number; max: number}) {
  const leftPoint = polarToCartesian(
    START_ANGLE,
    RADIUS + TRACK_WIDTH / 2 + 14,
  );

  const rightPoint = polarToCartesian(END_ANGLE, RADIUS + TRACK_WIDTH / 2 + 14);

  return (
    <>
      <text
        x={leftPoint.x}
        y={leftPoint.y}
        textAnchor="start"
        className="fill-slate-400 text-[13px] font-medium"
      >
        {min}
      </text>

      <text
        x={rightPoint.x}
        y={rightPoint.y}
        textAnchor="end"
        className="fill-slate-400 text-[13px] font-medium"
      >
        {max}
      </text>
    </>
  );
}

export default function TemperatureGauge({
  label,
  value = 0,
  min = 0,
  max = 50,
  warningThreshold = 27,
  criticalThreshold = 35,
  withBackground = true,
}: Props) {
  const safeValue = Number.isFinite(value) ? value : 0;

  const progressAngle = valueToAngle(safeValue, min, max);

  const currentColor = getZoneColor(
    safeValue,
    warningThreshold,
    criticalThreshold,
  );

  const segments = buildProgressSegments(
    safeValue,
    min,
    max,
    warningThreshold,
    criticalThreshold,
  );

  return (
    <div
      className={`flex flex-col items-center ${
        withBackground ? "rounded-2xl bg-gray-900 px-6 py-8 shadow-lg" : ""
      }`}
    >
      <svg
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        className="w-full max-w-[300px]"
      >
        <GaugeTrack />

        <GaugeProgress segments={segments} min={min} max={max} />

        <GaugeMarker angle={progressAngle} color={currentColor} />

        <GaugeScaleLabels min={min} max={max} />

        <text
          x={CENTER_X}
          y={CENTER_Y - 6}
          textAnchor="middle"
          className="fill-white text-[42px] font-bold"
        >
          {safeValue.toFixed(2)}
        </text>

        <text
          x={CENTER_X}
          y={CENTER_Y + 20}
          textAnchor="middle"
          className="fill-slate-300 text-[14px] font-medium"
        >
          {label}
        </text>
      </svg>
    </div>
  );
}
