type Props = {
  status: string;
  labels: Record<string, string>;
};

const STYLES: Record<string, string> = {
  pending: "stamp stamp-partial",
  crawling: "stamp",
  ready: "stamp stamp-confirmed",
  error: "stamp stamp-unknown",
  confirmed: "stamp stamp-confirmed",
  partial: "stamp stamp-partial",
  unknown: "stamp stamp-unknown",
};

export function StatusBadge({ status, labels }: Props) {
  const style = STYLES[status] ?? "stamp";
  const label = labels[status] ?? status;

  return <span className={style}>{label}</span>;
}
