import { Check } from 'lucide-react'
import type { TreeNode } from '../../data/requirement'
import TypeBadge from '../ui/TypeBadge'

type Props = {
  node: TreeNode
  selectedId: string
  onSelect: (node: TreeNode) => void
  depth?: number
}

export default function StructureTree({ node, selectedId, onSelect, depth = 0 }: Props) {
  const selected = node.id === selectedId

  return (
    <div>
      <button
        onClick={() => onSelect(node)}
        style={{ paddingLeft: 12 + depth * 16 }}
        className={`flex w-full items-center gap-2 py-2 pr-3 text-left text-xs ${
          selected ? 'bg-brand-soft font-medium text-brand' : 'text-ink hover:bg-surface'
        }`}
      >
        <TypeBadge type={node.type} />
        <span className="flex-1 truncate">{node.title}</span>
        <Check size={14} className="text-ok" />
      </button>

      {node.children?.map((child) => (
        <StructureTree
          key={child.id}
          node={child}
          selectedId={selectedId}
          onSelect={onSelect}
          depth={depth + 1}
        />
      ))}
    </div>
  )
}