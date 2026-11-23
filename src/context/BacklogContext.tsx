import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Backlog } from '../lib/api'

type Ctx = {
  backlog: Backlog | null
  setBacklog: (b: Backlog | null) => void
}

const BacklogContext = createContext<Ctx | null>(null)

export function BacklogProvider({ children }: { children: ReactNode }) {
  const [backlog, setBacklog] = useState<Backlog | null>(null)
  return <BacklogContext.Provider value={{ backlog, setBacklog }}>{children}</BacklogContext.Provider>
}

export function useBacklog() {
  const ctx = useContext(BacklogContext)
  if (!ctx) throw new Error('useBacklog debe usarse dentro de BacklogProvider')
  return ctx
}