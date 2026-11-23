import type { NodeType } from '../../data/requirement'

const styles: Record<NodeType, string> = {
  EP: 'bg-[#efe9fb] text-[#6b4bc2]',
  FE: 'bg-[#e9edf3] text-[#4a5a70]',
  US: 'bg-[#dcebfb] text-brand',
  TA: 'bg-[#fdf0cf] text-[#8a6a10]',
}

export default function TypeBadge({ type }: { type: NodeType }) {
  return (
    <span
      className={`inline-flex h-[18px] min-w-[24px] items-center justify-center rounded px-1.5 text-[10px] font-semibold ${styles[type]}`}
    >
      {type}
    </span>
  )
}