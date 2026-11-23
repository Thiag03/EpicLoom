import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import Topbar from '../components/layout/Topbar'
import Stepper from '../components/ui/Stepper'
import Button from '../components/ui/Button'
import ConfirmModal from '../components/ui/ConfirmModal'
import StructureTree from '../components/tree/StructureTree'
import { tree, storyDetail, type TreeNode } from '../data/requirement'

export default function Review() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<TreeNode>(tree.children![0].children![0])
  const [description, setDescription] = useState(storyDetail.description)
  const [showModal, setShowModal] = useState(false)

  const isUS01 = selected.id === 'us1'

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
        {/* Banner de validación */}
        <div className="flex items-center justify-between rounded-lg border border-[#bfe0cc] bg-ok-soft px-5 py-3">
          <div className="flex items-start gap-3">
            <Check size={16} className="mt-0.5 text-ok" />
            <div>
              <p className="text-sm font-medium text-ok">Todo listo para aprobar</p>
              <p className="text-xs text-ok">
                15 elementos completos · Sin campos pendientes ni relaciones huérfanas
              </p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-ok">
            <Check size={12} /> Validación actualizada
          </span>
        </div>

        <div className="mt-6 grid grid-cols-[300px_1fr] gap-6">
          {/* Árbol */}
          <aside className="self-start rounded-xl border border-line bg-white">
            <div className="border-b border-line p-5">
              <h2 className="text-base font-medium">Estructura generada</h2>
              <p className="mt-1 text-xs text-muted">15 elementos · Todos revisados</p>
            </div>
            <div className="py-2">
              <StructureTree node={tree} selectedId={selected.id} onSelect={setSelected} />
            </div>
            <p className="border-t border-line p-5 text-xs text-muted">
              Selecciona un elemento para editarlo
            </p>
          </aside>

          {/* Editor */}
          <article className="rounded-xl border border-line bg-white">
            <div className="flex items-start justify-between border-b border-line p-6">
              <div>
                <p className="text-[11px] font-medium tracking-wide text-brand">
                  {isUS01 ? `HISTORIA DE USUARIO / ${storyDetail.code}` : 'ELEMENTO SELECCIONADO'}
                </p>
                <h2 className="mt-2 text-2xl font-semibold">{selected.title}</h2>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1.5 text-xs text-ok">
                <Check size={12} /> Completo
              </span>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">Descripción</h3>
                  <span className="text-xs text-muted">Los cambios se guardan automáticamente</span>
                </div>
                <textarea
                  value={isUS01 ? description : ''}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Sin descripción"
                  rows={3}
                  className="mt-3 w-full resize-none rounded-lg border border-line p-4 text-sm leading-6 focus:border-brand focus:outline-none"
                />
              </div>

              {isUS01 && (
                <>
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium">Criterios de aceptación</h3>
                      <span className="text-xs text-muted">3 de 3 completos</span>
                    </div>
                    <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
                      {storyDetail.criteria.map((c) => (
                        <li key={c} className="flex gap-3 p-4 text-sm">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok">
                            <Check size={12} />
                          </span>
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium">Tareas</h3>
                      <button className="text-xs text-brand">+ Añadir tarea</button>
                    </div>
                    <ul className="mt-3 space-y-2">
                      {storyDetail.tasks.map((t) => (
                        <li
                          key={t}
                          className="flex items-center justify-between rounded-md bg-surface px-4 py-3 text-sm"
                        >
                          <span>
                            <span className="mr-4 text-[10px] font-semibold text-[#8a6a10]">TA</span>
                            {t}
                          </span>
                          <span className="text-xs text-ok">Completa</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-end justify-between border-t border-line pt-5">
                    <div className="flex gap-16">
                      <div>
                        <p className="text-xs text-muted">Prioridad</p>
                        <select className="mt-2 rounded-md border border-line px-3 py-2 text-sm">
                          <option>Media</option>
                          <option>Alta</option>
                          <option>Baja</option>
                        </select>
                      </div>
                      <div>
                        <p className="text-xs text-muted">Feature vinculada</p>
                        <p className="mt-3 text-sm">Registro de solicitudes</p>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 text-xs text-muted">
                      <Check size={12} /> Guardado
                    </span>
                  </div>
                </>
              )}
            </div>
          </article>
        </div>
      </section>

      {/* Barra inferior */}
      <footer className="flex items-center justify-between border-t border-line bg-white px-8 py-5">
        <button
          onClick={() => navigate('/asistente')}
          className="flex items-center gap-2 text-sm text-muted hover:text-ink"
        >
          <ArrowLeft size={14} /> Volver al asistente
        </button>
        <span className="text-xs text-muted">1 épica · 2 features · 4 historias · 8 tareas</span>
        <div className="flex gap-4">
          <Button variant="secondary">Guardar como borrador</Button>
          <Button onClick={() => setShowModal(true)}>Aprobar y crear en Azure DevOps</Button>
        </div>
      </footer>

      {showModal && (
        <ConfirmModal
          onClose={() => setShowModal(false)}
          onConfirm={() => navigate('/requerimiento/REQ-024/finalizado')}
        />
      )}
    </div>
  )
}