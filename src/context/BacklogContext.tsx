import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Backlog, Creado } from '../lib/api'

type Ctx = {
  backlog: Backlog | null
  setBacklog: (b: Backlog | null) => void
  creados: Creado[]
  setCreados: (c: Creado[]) => void
}

const BacklogContext = createContext<Ctx | null>(null)

export function BacklogProvider({ children }: { children: ReactNode }) {
  const [backlog, setBacklog] = useState<Backlog | null>(null)
  const [creados, setCreados] = useState<Creado[]>([])
  return (
    <BacklogContext.Provider value={{ backlog, setBacklog, creados, setCreados }}>
      {children}
    </BacklogContext.Provider>
  )
}

export function useBacklog() {
  const ctx = useContext(BacklogContext)
  if (!ctx) throw new Error('useBacklog debe usarse dentro de BacklogProvider')
  return ctx
}