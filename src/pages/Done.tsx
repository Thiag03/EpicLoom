import { Check, ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import Topbar from '../components/layout/Topbar'
import Stepper from '../components/ui/Stepper'
import MetricCard from '../components/ui/MetricCard'
import Button from '../components/ui/Button'

const metrics = [
  { value: 1, label: 'Épica', ids: '#1240' },
  { value: 2, label: 'Features', ids: '#1241 – #1242' },
  { value: 4, label: 'Historias de usuario', ids: '#1243 – #1246' },
  { value: 8, label: 'Tareas', ids: '#1247 – #1254' },
]

export default function Done() {
  return (
    <div className="flex min-h-full flex-col">
      <Topbar items={['Portal de clientes', 'Requerimientos', 'REQ-024']} />

      <header className="border-b border-line px-8 pb-6 pt-8">
        <h1 className="text-[28px] font-semibold">Requerimiento finalizado</h1>
        <p className="mt-2 text-sm text-muted">Todo está listo. Tu equipo ya puede empezar a trabajar.</p>
        <div className="mt-8">
          <Stepper steps={['Definir requerimiento', 'Revisar y aprobar', 'Finalizar']} current={3} />
        </div>
      </header>

      <section className="flex-1 bg-surface px-8 py-8">
        <div className="mx-auto max-w-[895px] rounded-xl border border-line bg-white px-9 py-8">
          {/* Mensaje de éxito */}
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ok-soft text-ok">
              <Check size={24} />
            </span>
            <span className="mt-4 rounded-full bg-ok-soft px-4 py-1.5 text-xs font-medium text-ok">
              Requerimiento finalizado
            </span>
            <h2 className="mt-5 text-[32px] font-semibold leading-[1.4]">
              Tu requerimiento ya está <br /> en Azure DevOps
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Se crearon los 15 elementos correctamente y se vincularon entre sí.
              <br />
              Tu equipo puede continuar desde el backlog del proyecto.
            </p>
          </div>

          {/* Resumen */}
          <div className="mt-8 border-t border-line pt-7">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-medium">Gestión de solicitudes</h3>
                <p className="mt-1 text-xs text-muted">REQ-024 · Portal de clientes</p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1.5 text-xs text-ok">
                <Check size={12} /> Creación exitosa
              </span>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-4">
              {metrics.map((m) => (
                <MetricCard key={m.label} {...m} />
              ))}
            </div>

            <p className="mt-6 text-center text-xs text-muted">
              Descripciones, criterios de aceptación y relaciones incluidos.
            </p>

            <div className="mt-6 flex justify-center gap-4">
              <Button variant="secondary" className="flex items-center gap-2">
                Ver en Azure DevOps <ArrowUpRight size={14} />
              </Button>
              <Link to="/asistente">
                <Button className="flex items-center gap-2">
                  <Plus size={14} /> Nuevo requerimiento
                </Button>
              </Link>
            </div>

            <p className="mt-5 text-center text-xs text-muted">
              No se requieren más acciones en EpicLoom.
            </p>
          </div>
        </div>

        <p className="mt-10 text-center text-xs text-muted">
          La conversación y la estructura aprobada están disponibles en tu historial.
        </p>
      </section>
    </div>
  )
}