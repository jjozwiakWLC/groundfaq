type Props = {
  status: string;
  labels: Record<string, string>;
};

const STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  crawling: "bg-blue-100 text-blue-800",
  ready: "bg-emerald-100 text-emerald-800",
  error: "bg-red-100 text-red-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  partial: "bg-amber-100 text-amber-800",
  unknown: "bg-slate-200 text-slate-700",
};

export function StatusBadge({ status, labels }: Props) {
  const style = STYLES[status] ?? "bg-slate-100 text-slate-700";
  const label = labels[status] ?? status;

  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>
      {label}
    </span>
  );
}
