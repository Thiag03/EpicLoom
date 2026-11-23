type Props = { value: number; label: string; ids: string }

export default function MetricCard({ value, label, ids }: Props) {
  return (
    <div className="rounded-lg bg-surface p-4">
      <p className="text-3xl font-medium text-brand">{value}</p>
      <p className="mt-3 text-sm text-ink">{label}</p>
      <p className="mt-2 text-xs text-muted">{ids}</p>
    </div>
  )
}