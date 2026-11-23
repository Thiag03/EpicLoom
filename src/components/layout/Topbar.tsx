import { ChevronRight } from 'lucide-react'

type Props = { items: string[] }

export default function Topbar({ items }: Props) {
  return (
    <div className="flex h-[62px] items-center justify-between border-b border-line px-8">
      <nav className="flex items-center gap-3 text-sm text-muted">
        {items.map((item, i) => (
          <span key={item} className="flex items-center gap-3">
            <span className={i === items.length - 1 ? 'font-medium text-ink' : ''}>{item}</span>
            {i < items.length - 1 && <ChevronRight size={14} />}
          </span>
        ))}
      </nav>

      <span className="flex items-center gap-2 rounded-full bg-ok-soft px-3 py-1.5 text-xs text-ok">
        <span className="h-1.5 w-1.5 rounded-full bg-ok" />
        Azure DevOps conectado
      </span>
    </div>
  )
}