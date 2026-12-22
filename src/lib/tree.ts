 import type { Backlog, Creado, Tarea } from './api'

export type NodeType = 'EP' | 'FE' | 'US' | 'TA'

export type Nodo = {
  id: string
  type: NodeType
  title: string
  descripcion?: string
  criterios?: string[]
  tareas?: Tarea[]
  parent?: string
  children?: Nodo[]
}

export function construir(b: Backlog): Nodo {
  const e = b.epica

  return {
    id: 'ep',
    type: 'EP',
    title: e.titulo,
    descripcion: e.descripcion,
    children: e.features.map((f, i) => ({
      id: `fe${i}`,
      type: 'FE' as const,
      title: f.titulo,
      descripcion: f.descripcion,
      parent: e.titulo,
      children: f.historias.map((h, j) => ({
        id: `us${i}-${j}`,
        type: 'US' as const,
        title: h.titulo,
        descripcion: h.descripcion,
        criterios: h.criterios,
        tareas: h.tareas,
        parent: f.titulo,
        children: h.tareas.map((t, k) => ({
          id: `ta${i}-${j}-${k}`,
          type: 'TA' as const,
          title: t.titulo,
          descripcion: t.descripcion,
          parent: h.titulo,
        })),
      })),
    })),
  }
}

export function aplanar(n: Nodo): Nodo[] {
  return [n, ...(n.children ?? []).flatMap(aplanar)]
}

export function editarDescripcion(b: Backlog, id: string, texto: string): Backlog {
  const epica = structuredClone(b.epica)

  if (id === 'ep') {
    epica.descripcion = texto
  } else if (id.startsWith('fe')) {
    epica.features[Number(id.slice(2))].descripcion = texto
  } else if (id.startsWith('us')) {
    const [i, j] = id.slice(2).split('-').map(Number)
    epica.features[i].historias[j].descripcion = texto
  }

  return { epica }
}

export type Conteo = {
  features: number
  historias: number
  tareas: number
  total: number
}

export function contar(b: Backlog): Conteo {
  const fs = b.epica.features
  const historias = fs.reduce((n, f) => n + f.historias.length, 0)
  const tareas = fs.reduce(
    (n, f) => n + f.historias.reduce((k, h) => k + h.tareas.length, 0),
    0,
  )

  return { features: fs.length, historias, tareas, total: 1 + fs.length + historias + tareas }
}

export function rango(creados: Creado[], tipos: string[]): string {
  const ids = creados.filter((c) => tipos.includes(c.tipo)).map((c) => c.id)
  if (ids.length === 0) return ''
  if (ids.length <= 3) return ids.map((i) => `#${i}`).join(', ')
  return `#${Math.min(...ids)} … #${Math.max(...ids)}`
}