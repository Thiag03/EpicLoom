export type Tarea = {
  titulo: string
  descripcion: string
}

export type Historia = {
  titulo: string
  descripcion: string
  criterios: string[]
  tareas: Tarea[]
}

export type Feature = {
  titulo: string
  descripcion: string
  historias: Historia[]
}

export type Epica = {
  titulo: string
  descripcion: string
  features: Feature[]
}

export type Backlog = { epica: Epica }

export type Creado = {
  tipo: string
  id: number
  titulo: string
  url: string
}

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    let msg = `Error ${res.status}`
    try {
      const d = await res.json()
      msg = typeof d.detail === 'string' ? d.detail : JSON.stringify(d.detail)
    } catch {
      /* respuesta sin JSON */
    }
    throw new Error(msg)
  }

  return res.json() as Promise<T>
}

export const generar = (necesidad: string) =>
  post<{ backlog: Backlog; avisos: string[] }>('/api/generar', { necesidad })

export const crear = (backlog: Backlog, confirmar = false) =>
  post<{ simulacro: boolean; total: number; creados: Creado[] }>('/api/crear', {
    backlog,
    confirmar,
  })

