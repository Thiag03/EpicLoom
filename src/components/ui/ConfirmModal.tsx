import { ArrowUpRight, Check, X } from 'lucide-react'
import Button from './Button'

type Props = { onClose: () => void; onConfirm: () => void }

const counts = [
  { n: 1, label: 'Épica' },
  { n: 2, label: 'Features' },
  { n: 4, label: 'Historias' },
  { n: 8, label: 'Tareas' },
]

export default function ConfirmModal({ onClose, onConfirm }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div className="w-full max-w-[568px] rounded-2xl bg-white shadow-xl">
        <div className="p-7">
          <div className="flex items-start justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <ArrowUpRight size={20} />
            </span>
            <button onClick={onClose} aria-label="Cerrar" className="text-muted hover:text-ink">
              <X size={18} />
            </button>
          </div>

          <h2 className="mt-4 text-2xl font-semibold">Confirmar publicación</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Se crearán 15 elementos en Azure DevOps con la estructura y los detalles que acabas de
            revisar.
          </p>

          <div className="mt-5 rounded-lg border border-line bg-surface p-4">
            <p className="text-[10px] font-medium tracking-wide text-muted">PROYECTO DE DESTINO</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-medium">Portal de clientes</span>
              <span className="text-xs text-ok">Azure DevOps conectado</span>
            </div>
          </div>

          <p className="mt-6 text-sm font-medium">Se publicará la siguiente estructura</p>
          <div className="mt-3 grid grid-cols-4 gap-4">
            {counts.map((c) => (
              <div key={c.label} className="rounded-lg border border-line p-4">
                <p className="text-2xl font-medium">{c.n}</p>
                <p className="mt-1 text-xs text-muted">{c.label}</p>
              </div>
            ))}
          </div>

          <p className="mt-5 flex items-center gap-2 text-xs text-ok">
            <Check size={14} /> Se conservarán las relaciones entre todos los elementos.
          </p>
          <p className="mt-2 text-xs text-muted">
            Podrás seguir editándolos desde Azure DevOps una vez creados.
          </p>
        </div>

        <div className="border-t border-line p-6">
          <div className="flex gap-4">
            <Button variant="secondary" className="flex-1" onClick={onClose}>
              Seguir revisando
            </Button>
            <Button className="flex-1" onClick={onConfirm}>
              Confirmar y crear
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted">Solo se publicará después de tu confirmación.</p>
        </div>
      </div>
    </div>
  )
}