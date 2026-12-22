import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import Topbar from '../components/layout/Topbar'
import Stepper from '../components/ui/Stepper'
import Button from '../components/ui/Button'
import ConfirmModal from '../components/ui/ConfirmModal'
import StructureTree from '../components/tree/StructureTree'
import { useBacklog } from '../context/BacklogContext'
import { crear } from '../lib/api'
import { aplanar, construir, contar, editarDescripcion } from '../lib/tree'

const etiquetas = {
  EP: 'ÉPICA',
  FE: 'FEATURE',
  US: 'HISTORIA DE USUARIO',
  TA: 'TAREA',
}

export default function Review() {
  const navigate = useNavigate()
  const { backlog, setBacklog, setCreados } = useBacklog()
  const [selectedId, setSelectedId] = useState('us0-0')
  const [showModal, setShowModal] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const root = useMemo(() => (backlog ? construir(backlog) : null), [backlog])

  if (!backlog || !root) {
    return (
      <div className="flex min-h-full flex-col">
        <Topbar items={['Portal de clientes', 'Requerimientos']} />
        <div className="px-8 py-10">
          <h1 className="text-[28px] font-semibold">No hay un requerimiento para revisar</h1>
          <p className="mt-2 text-sm text-muted">
            Primero describe lo que necesitas en el asistente y genera la propuesta.
          </p>
          <Link to="/asistente" className="mt-6 inline-block">
            <Button>Ir al asistente</Button>
          </Link>
        </div>
      </div>
    )
  }

  const conteo = contar(backlog)
  const selected = aplanar(root).find((n) => n.id === selectedId) ?? root
  const editable = selected.type !== 'TA'

  const confirmar = async () => {
    setEnviando(true)
    setError(null)
    try {
      const r = await crear(backlog, true)
      setCreados(r.creados)
      navigate('/requerimiento/REQ-024/finalizado')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex min-h-full flex-col">
      <Topbar items={['Portal de clientes', 'Requerimientos', 'REQ-024']} />

      <header className="px-8 pb-6 pt-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[28px] font-semibold">Revisa tu requerimiento</h1>
            <p className="mt-2 text-sm text-muted">
              Ajusta los detalles y valida la estructura antes de enviarla a Azure DevOps.
            </p>
          </div>
          <span className="rounded-full bg-brand-soft px-4 py-2 text-xs text-brand">En revisión</span>
        </div>
        <div className="mt-8">
          <Stepper steps={['Definir requerimiento', 'Revisar y aprobar', 'Finalizar']} current={1} />
        </div>
      </header>

      <section className="flex-1 border-t border-line bg-surface px-8 py-6">
        <div className="flex items-center justify-between rounded-lg border border-[#bfe0cc] bg-ok-soft px-5 py-3">
          <div className="flex items-start gap-3">
            <Check size={16} className="mt-0.5 text-ok" />
            <div>
              <p className="text-sm font-medium text-ok">Todo listo para aprobar</p>
              <p className="text-xs text-ok">
                {conteo.total} elementos completos · Sin campos pendientes ni relaciones huérfanas
              </p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-ok">
            <Check size={12} /> Validación actualizada
          </span>
        </div>

        <div className="mt-6 grid grid-cols-[320px_1fr] gap-6">
          <aside className="self-start rounded-xl border border-line bg-white">
            <div className="border-b border-line p-5">
              <h2 className="text-base font-medium">Estructura generada</h2>
              <p className="mt-1 text-xs text-muted">{conteo.total} elementos · Todos revisados</p>
            </div>
            <div className="max-h-[560px] overflow-y-auto py-2">
              <StructureTree node={root} selectedId={selected.id} onSelect={(n) => setSelectedId(n.id)} />
            </div>
            <p className="border-t border-line p-5 text-xs text-muted">
              Selecciona un elemento para editarlo
            </p>
          </aside>

          <article className="rounded-xl border border-line bg-white">
            <div className="flex items-start justify-between border-b border-line p-6">
              <div>
                <p className="text-[11px] font-medium tracking-wide text-brand">
                  {etiquetas[selected.type]}
                </p>
                <h2 className="mt-2 text-2xl font-semibold">{selected.title}</h2>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1.5 text-xs text-ok">
                <Check size={12} /> Completo
              </span>
            </div>

            <div className="space-y-6 p-6">
              {editable ? (
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">Descripción</h3>
                    <span className="text-xs text-muted">Los cambios se aplican al publicar</span>
                  </div>
                  <textarea
                    value={selected.descripcion ?? ''}
                    onChange={(e) => setBacklog(editarDescripcion(backlog, selected.id, e.target.value))}
                    rows={4}
                    className="mt-3 w-full resize-none rounded-lg border border-line p-4 text-sm leading-6 focus:border-brand focus:outline-none"
                  />
                </div>
              ) : (
                <p className="text-sm text-muted">
                  Esta tarea se creará con el título indicado, dentro de la historia «{selected.parent}».
                </p>
              )}

              {selected.criterios && (
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">Criterios de aceptación</h3>
                    <span className="text-xs text-muted">{selected.criterios.length} criterios</span>
                  </div>
                  <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
                    {selected.criterios.map((c) => (
                      <li key={c} className="flex gap-3 p-4 text-sm">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok">
                          <Check size={12} />
                        </span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selected.tareas && (
                <div>
                  <h3 className="text-sm font-medium">Tareas</h3>
                  <ul className="mt-3 space-y-2">
                    {selected.tareas.map((t, index) => (
                      <li
                        key={`${selected.id}-tarea-${index}`}
                        className="flex items-start justify-between gap-4 rounded-md bg-surface px-4 py-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium">
                            <span className="mr-3 text-[10px] font-semibold text-[#8a6a10]">TA</span>
                            {t.titulo}
                          </p>
                          {t.descripcion && (
                            <p className="mt-2 pl-8 text-xs leading-5 text-muted">
                              {t.descripcion}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 text-xs text-ok">Completa</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selected.type === 'US' && selected.parent && (
                <div className="border-t border-line pt-5">
                  <p className="text-xs text-muted">Feature vinculada</p>
                  <p className="mt-2 text-sm">{selected.parent}</p>
                </div>
              )}
            </div>
          </article>
        </div>
      </section>

      <footer className="flex items-center justify-between border-t border-line bg-white px-8 py-5">
        <button
          onClick={() => navigate('/asistente')}
          className="flex items-center gap-2 text-sm text-muted hover:text-ink"
        >
          <ArrowLeft size={14} /> Volver al asistente
        </button>
        <span className="text-xs text-muted">
          1 épica · {conteo.features} features · {conteo.historias} historias · {conteo.tareas} tareas
        </span>
        <div className="flex gap-4">
          <Button variant="secondary" disabled className="cursor-not-allowed opacity-50" title="Próximamente">
            Guardar como borrador
          </Button>
          <Button onClick={() => setShowModal(true)}>Aprobar y crear en Azure DevOps</Button>
        </div>
      </footer>

      {showModal && (
        <ConfirmModal
          conteo={conteo}
          enviando={enviando}
          error={error}
          onClose={() => setShowModal(false)}
          onConfirm={confirmar}
        />
      )}
    </div>
  )
}