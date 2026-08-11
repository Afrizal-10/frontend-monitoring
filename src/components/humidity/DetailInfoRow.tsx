interface Props {
  label: string;
  value: string | number;
}

export default function DetailInfoRow({label, value}: Props) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold text-slate-900">{value}</span>
    </div>
  );
}
