import { ArrowUpRight, Check, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Topbar from '../components/layout/Topbar'
import Stepper from '../components/ui/Stepper'
import MetricCard from '../components/ui/MetricCard'
import Button from '../components/ui/Button'
import { useBacklog } from '../context/BacklogContext'
import { rango } from '../lib/tree'

const grupos = [
  { label: 'Épica', tipos: ['Epic'] },
  { label: 'Features', tipos: ['Feature'] },
  { label: 'Historias de usuario', tipos: ['Product Backlog Item', 'User Story'] },
  { label: 'Tareas', tipos: ['Task'] },
]

export default function Done() {
  const navigate = useNavigate()
  const { creados, setBacklog, setCreados } = useBacklog()

  if (creados.length === 0) {
    return (
      <div className="flex min-h-full flex-col">
        <Topbar items={['Portal de clientes', 'Requerimientos']} />
        <div className="px-8 py-10">
          <h1 className="text-[28px] font-semibold">Aún no hay nada publicado</h1>
          <p className="mt-2 text-sm text-muted">Aquí verás el resultado cuando publiques un requerimiento.</p>
          <Link to="/asistente" className="mt-6 inline-block">
            <Button>Ir al asistente</Button>
          </Link>
        </div>
      </div>
    )
  }

  const epica = creados.find((c) => c.tipo === 'Epic') ?? creados[0]

  const nuevo = () => {
    setBacklog(null)
    setCreados([])
    navigate('/asistente')
  }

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
              Se crearon los {creados.length} elementos correctamente y se vincularon entre sí.
              <br />
              Tu equipo puede continuar desde el backlog del proyecto.
            </p>
          </div>

          <div className="mt-8 border-t border-line pt-7">
            <div className="flex items-start justify-between gap-6">
              <div>
                <h3 className="text-base font-medium">{epica.titulo}</h3>
                <p className="mt-1 text-xs text-muted">Épica #{epica.id}</p>
              </div>
              <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1.5 text-xs text-ok">
                <Check size={12} /> Creación exitosa
              </span>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-4">
              {grupos.map((g) => (
                <MetricCard
                  key={g.label}
                  label={g.label}
                  value={creados.filter((c) => g.tipos.includes(c.tipo)).length}
                  ids={rango(creados, g.tipos)}
                />
              ))}
            </div>

            <p className="mt-6 text-center text-xs text-muted">
              Descripciones, criterios de aceptación y relaciones incluidos.
            </p>

            <div className="mt-6 flex justify-center gap-4">
              <a
                href={epica.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-md border border-line bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface"
              >
                Ver en Azure DevOps <ArrowUpRight size={14} />
              </a>
              <Button className="flex items-center gap-2" onClick={nuevo}>
                <Plus size={14} /> Nuevo requerimiento
              </Button>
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