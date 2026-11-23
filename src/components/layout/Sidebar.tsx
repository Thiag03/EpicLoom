import { NavLink } from 'react-router-dom'
import { Plus, MessageSquare, List, Clock, CircleHelp, ChevronDown } from 'lucide-react'

const nav = [
  { to: '/asistente', label: 'Asistente', icon: MessageSquare },
  { to: '/backlog', label: 'Backlog', icon: List },
  { to: '/historial', label: 'Historial', icon: Clock },
]

const conversaciones = [
  'Gestión de solicitudes',
  'Recuperación de contraseña',
  'Notificaciones por correo',
]

export default function Sidebar() {
  return (
    <aside className="flex w-[220px] shrink-0 flex-col border-r border-line bg-white px-4 py-5">
      {/* Logo */}
      <div className="flex items-center gap-2 px-1">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-sm font-semibold text-white">
          E
        </div>
        <span className="text-xl font-semibold">EpicLoom</span>
      </div>

      {/* Workspace */}
      <p className="mt-8 px-1 text-[11px] font-medium tracking-wide text-muted">WORKSPACE</p>
      <button className="mt-2 flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-left">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-brand-soft text-xs font-medium text-brand">
          P
        </span>
        <span className="flex-1">
          <span className="block text-sm font-medium leading-tight">Portal de clientes</span>
          <span className="block text-[11px] text-muted">Azure DevOps</span>
        </span>
        <ChevronDown size={14} className="text-muted" />
      </button>

      {/* Navegación */}
      <nav className="mt-8 flex flex-col gap-1">
        <NavLink
          to="/nuevo"
          className="flex items-center gap-3 rounded-md border-l-2 border-brand bg-brand-soft px-3 py-2.5 text-sm font-medium text-brand"
        >
          <Plus size={18} /> Nuevo requerimiento
        </NavLink>

        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm ${
                isActive ? 'bg-brand-soft font-medium text-brand' : 'text-ink hover:bg-surface'
              }`
            }
          >
            <Icon size={18} className="text-muted" /> {label}
          </NavLink>
        ))}
      </nav>

      {/* Conversaciones */}
      <div className="mt-6 border-t border-line pt-5">
        <p className="px-1 text-[11px] font-medium tracking-wide text-muted">CONVERSACIONES</p>
        <ul className="mt-3 flex flex-col gap-1">
          {conversaciones.map((c, i) => (
            <li
              key={c}
              className={`rounded-md px-1 py-1.5 text-sm ${
                i === 0 ? 'font-medium text-ink' : 'text-muted'
              }`}
            >
              {c}
            </li>
          ))}
        </ul>
      </div>

      {/* Ayuda */}
      <a className="mt-auto flex items-center gap-2 px-1 text-sm text-muted" href="#">
        <CircleHelp size={18} /> Ayuda y documentación
      </a>
    </aside>
  )
}