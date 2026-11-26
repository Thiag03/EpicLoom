import { ArrowUpRight, Check, X } from 'lucide-react'
import Button from './Button'
import type { Conteo } from '../../lib/tree'

type Props = {
  conteo: Conteo
  enviando: boolean
  error: string | null
  onClose: () => void
  onConfirm: () => void
}

export default function ConfirmModal({ conteo, enviando, error, onClose, onConfirm }: Props) {
  const counts = [
    { n: 1, label: 'Épica' },
    { n: conteo.features, label: 'Features' },
    { n: conteo.historias, label: 'Historias' },
    { n: conteo.tareas, label: 'Tareas' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div className="max-h-full w-full max-w-[568px] overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="p-7">
          <div className="flex items-start justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <ArrowUpRight size={20} />
            </span>
            <button
              onClick={onClose}
              disabled={enviando}
              aria-label="Cerrar"
              className="text-muted hover:text-ink disabled:opacity-40"
            >
              <X size={18} />
            </button>
          </div>

          <h2 className="mt-4 text-2xl font-semibold">Confirmar publicación</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Se crearán {conteo.total} elementos en Azure DevOps con la estructura y los detalles que
            acabas de revisar.
          </p>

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

          {error && (
            <div className="mt-5 rounded-lg border border-[#f0c4c4] bg-[#fdf0f0] p-4 text-xs leading-5 text-[#9b2c2c]">
              <p className="font-medium">No se pudo completar la publicación.</p>
              <p className="mt-1 break-words">{error}</p>
              <p className="mt-2">
                Es posible que algunos elementos ya se hayan creado. Revisa Azure DevOps antes de
                reintentar para no duplicar.
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-line p-6">
          <div className="flex gap-4">
            <Button variant="secondary" className="flex-1" onClick={onClose} disabled={enviando}>
              Seguir revisando
            </Button>
            <Button className="flex-1 disabled:opacity-60" onClick={onConfirm} disabled={enviando}>
              {enviando ? 'Creando…' : 'Confirmar y crear'}
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted">Solo se publicará después de tu confirmación.</p>
        </div>
      </div>
    </div>
  )
}