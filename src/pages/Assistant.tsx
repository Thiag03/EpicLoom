import { useRef, useEffect, useState } from 'react'
import { Ellipsis, Mic, Paperclip, Send, Sparkles } from 'lucide-react'
import ProposalPanel from '../components/assistant/ProposalPanel'
import { useBacklog } from '../context/BacklogContext'
import { generar } from '../lib/api'

type Msg = { id: number; role: 'user' | 'assistant'; text: string }

const bienvenida: Msg = {
  id: 0,
  role: 'assistant',
  text: 'Hola. Cuéntame qué necesitas construir: el problema, los usuarios y lo que el sistema debe permitir. Yo organizaré la propuesta en épica, features, historias y tareas.',
}

export default function Assistant() {
  const { setBacklog } = useBacklog()
  const [messages, setMessages] = useState<Msg[]>([bienvenida])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const fin = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const enviar = async () => {
    const necesidad = text.trim()
    if (!necesidad || loading) return

    setMessages((m) => [...m, { id: Date.now(), role: 'user', text: necesidad }])
    setText('')
    setLoading(true)

    try {
      const { backlog } = await generar(necesidad)
      setBacklog(backlog)
      const e = backlog.epica
      const historias = e.features.reduce((n, f) => n + f.historias.length, 0)
      const tareas = e.features.reduce(
        (n, f) => n + f.historias.reduce((k, h) => k + h.tareas.length, 0),
        0,
      )
      setMessages((m) => [
        ...m,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: `Ya organicé tu requerimiento.\n\nLa propuesta incluye la épica «${e.titulo}», con ${e.features.length} features, ${historias} historias y ${tareas} tareas.\n\nPuedes explorarlas en el panel derecho. Selecciona un elemento para revisar su descripción y sus criterios de aceptación.`,
        },
      ])
    } catch (err) {
      const detalle = err instanceof Error ? err.message : 'Error desconocido'
      setMessages((m) => [
        ...m,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: `No pude generar la propuesta. ${detalle}`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full">
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-start justify-between border-b border-line px-10 pb-5 pt-8">
          <div>
            <p className="text-xs text-muted">Portal de clientes / Asistente</p>
            <h1 className="mt-2 text-[26px] font-semibold">Asistente de requerimientos</h1>
          </div>
          <Ellipsis className="text-muted" />
        </header>

        <div className="flex-1 overflow-y-auto px-10 py-6">
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="ml-auto mt-6 max-w-[648px]">
                <p className="mb-2 text-right text-xs text-muted">Tú</p>
                <div className="whitespace-pre-line rounded-xl bg-brand-soft p-5 text-sm leading-6">
                  {m.text}
                </div>
              </div>
            ) : (
              <div key={m.id} className="mt-6 max-w-[640px]">
                <div className="flex items-center gap-3 text-sm">
                  <Sparkles size={18} className="text-brand" />
                  <span className="font-medium">EpicLoom</span>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted">{m.text}</p>
              </div>
            ),
          )}

          {loading && (
            <div className="mt-6 flex max-w-[640px] items-center gap-3 text-sm text-muted">
              <Sparkles size={18} className="animate-pulse text-brand" />
              Organizando tu requerimiento… puede tardar hasta un minuto.
            </div>
          )}
          <div ref={fin} />
        </div>

        <div className="px-10 pb-5">
          <div className="rounded-lg border border-line bg-white p-4">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  enviar()
                }
              }}
              placeholder="Escribe un requerimiento o responde al asistente..."
              rows={3}
              className="w-full resize-none text-sm placeholder:text-muted focus:outline-none"
            />
            <div className="mt-2 flex items-center gap-4 text-muted">
              <Paperclip size={18} />
              <Mic size={18} className="text-brand" />
              <span className="text-xs">Adjunta documentos o graba un audio</span>
              <span className="ml-auto text-xs">Enter para enviar</span>
              <button
                onClick={enviar}
                disabled={loading}
                aria-label="Enviar"
                className="flex h-10 w-10 items-center justify-center rounded-md bg-brand text-white hover:bg-[#0961bd] disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">
            EpicLoom prepara la propuesta. Tú decides qué enviar a Azure DevOps.
          </p>
        </div>
      </section>

      <ProposalPanel />
    </div>
  )
}