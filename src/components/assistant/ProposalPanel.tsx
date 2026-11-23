import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight, Check, ChevronDown, ChevronRight, Diamond,
  FileText, Pencil, SquareCheck, Zap,
} from 'lucide-react'
import { useBacklog } from '../../context/BacklogContext'
import type { Backlog } from '../../lib/api'

type Kind = 'epic' | 'feature' | 'story' | 'task'
type Item = {
  id: string
  kind: Kind
  title: string
  descripcion?: string
  criterios?: string[]
  children?: Item[]
}

const kindLabel: Record<Kind, string> = {
  epic: 'ÉPICA',
  feature: 'FEATURE',
  story: 'HISTORIA DE USUARIO',
  task: 'TAREA',
}

const icons = {
  epic: <Zap size={16} className="text-[#6b4bc2]" />,
  feature: <Diamond size={16} className="text-[#0e8a7d]" />,
  story: <FileText size={16} className="text-brand" />,
  task: <SquareCheck size={16} className="text-[#8a6a10]" />,
}

function build(b: Backlog): Item {
  const e = b.epica
  return {
    id: 'ep',
    kind: 'epic',
    title: e.titulo,
    descripcion: e.descripcion,
    children: e.features.map((f, i) => ({
      id: `fe${i}`,
      kind: 'feature' as const,
      title: f.titulo,
      descripcion: f.descripcion,
      children: f.historias.map((h, j) => ({
        id: `us${i}-${j}`,
        kind: 'story' as const,
        title: h.titulo,
        descripcion: h.descripcion,
        criterios: h.criterios,
        children: h.tareas.map((t, k) => ({
          id: `ta${i}-${j}-${k}`,
          kind: 'task' as const,
          title: t,
        })),
      })),
    })),
  }
}

function flatten(i: Item): Item[] {
  return [i, ...(i.children ?? []).flatMap(flatten)]
}

function Row({
  item, depth, open, selectedId, toggle, select,
}: {
  item: Item; depth: number; open: Set<string>; selectedId: string
  toggle: (id: string) => void; select: (id: string) => void
}) {
  const hasChildren = (item.children?.length ?? 0) > 0
  const isOpen = open.has(item.id)
  const selected = item.id === selectedId

  return (
    <div>
      <div
        style={{ paddingLeft: 8 + depth * 24 }}
        className={`flex items-center gap-2 rounded-md py-2 pr-2 text-sm ${
          selected ? 'bg-brand-soft font-medium text-brand' : 'text-ink'
        }`}
      >
        <button
          onClick={() => hasChildren && toggle(item.id)}
          className="flex h-4 w-4 shrink-0 items-center justify-center text-muted"
          aria-label="Expandir"
        >
          {hasChildren && (isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
        </button>
        <button onClick={() => select(item.id)} className="flex flex-1 items-start gap-2 text-left">
          <span className="mt-0.5 shrink-0">{icons[item.kind]}</span>
          <span>{item.title}</span>
        </button>
      </div>
      {isOpen &&
        item.children?.map((c) => (
          <Row key={c.id} item={c} depth={depth + 1} open={open}
            selectedId={selectedId} toggle={toggle} select={select} />
        ))}
    </div>
  )
}

export default function ProposalPanel() {
  const navigate = useNavigate()
  const { backlog } = useBacklog()
  const root = useMemo(() => (backlog ? build(backlog) : null), [backlog])
  const [open, setOpen] = useState<Set<string>>(new Set(['ep']))
  const [selectedId, setSelectedId] = useState('ep')

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const selected = root ? (flatten(root).find((i) => i.id === selectedId) ?? root) : null

  return (
    <aside className="flex h-full w-[446px] shrink-0 flex-col border-l border-line bg-white">
      <div className="border-b border-line p-6">
        <h2 className="text-xl font-semibold">Propuesta generada</h2>
        <p className="mt-2 text-sm text-muted">Revisa cada elemento antes de publicarlo.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {!root || !selected ? (
          <p className="text-sm leading-6 text-muted">
            Aún no hay una propuesta. Escribe un requerimiento en el chat y aquí aparecerá la
            estructura con sus historias y tareas.
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Estructura</span>
              <button className="text-brand" onClick={() => setOpen(new Set())}>
                Contraer todo
              </button>
            </div>

            <div className="mt-4">
              <Row item={root} depth={0} open={open} selectedId={selectedId}
                toggle={toggle} select={setSelectedId} />
            </div>

            <div className="mt-8 border-t border-line pt-6">
              <div className="flex items-center justify-between">
                <p className="text-[11px] tracking-wide text-muted">{kindLabel[selected.kind]}</p>
                <Pencil size={14} className="text-muted" />
              </div>
              <h3 className="mt-3 text-xl font-semibold">{selected.title}</h3>
              {selected.descripcion && (
                <p className="mt-3 text-sm leading-6 text-muted">{selected.descripcion}</p>
              )}
              {selected.criterios && selected.criterios.length > 0 && (
                <>
                  <h4 className="mt-5 text-sm font-medium">Criterios de aceptación</h4>
                  <ul className="mt-3 space-y-3 text-sm text-muted">
                    {selected.criterios.map((c) => (
                      <li key={c} className="flex items-start gap-3">
                        <Check size={14} className="mt-1 shrink-0 text-ink" /> {c}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </>
        )}
      </div>

      <div className="border-t border-line p-6">
        <button
          disabled={!root}
          onClick={() => navigate('/requerimiento/REQ-024')}
          className="flex w-full items-center justify-between rounded-md bg-brand px-5 py-3.5 text-sm font-medium text-white hover:bg-[#0961bd] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="flex-1 text-center">Revisar y aprobar propuesta</span>
          <ArrowRight size={16} />
        </button>
        <p className="mt-3 text-xs text-muted">Nada se envía a Azure DevOps sin tu aprobación.</p>
      </div>
    </aside>
  )
}