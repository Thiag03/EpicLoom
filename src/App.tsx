import { useState } from "react";
import {
  Layers3,
  Sparkles,
  FileText,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Send,
  RotateCcw,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

interface Historia {
  titulo: string;
  descripcion: string;
  criterios: string[];
  tareas: string[];
}

interface Feature {
  titulo: string;
  descripcion: string;
  historias: Historia[];
}

interface Backlog {
  epica: {
    titulo: string;
    descripcion: string;
    features: Feature[];
  };
}

export default function App() {
  const [nombre, setNombre] = useState("");
  const [necesidad, setNecesidad] = useState("");
  const [backlog, setBacklog] = useState<Backlog | null>(null);
  const [avisos, setAvisos] = useState<string[]>([]);
  const [resultado, setResultado] = useState("");
  const [cargando, setCargando] = useState(false);
  const [simulando, setSimulando] = useState(false);
  const [error, setError] = useState("");

  const generarBacklog = async () => {
    if (!necesidad.trim()) {
      setError("Escribe la necesidad antes de generar el backlog.");
      return;
    }

    setCargando(true);
    setError("");
    setResultado("");
    setBacklog(null);

    try {
      const response = await fetch(`${API_URL}/api/generar`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ necesidad }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }

      console.log("BACKLOG RECIBIDO:", data.backlog);
      console.log("HISTORIAS:", data.backlog.epica.features.flatMap(
        (feature: Feature) => feature.historias
      ));
      
      setBacklog(data.backlog);
      setAvisos(data.avisos || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible generar el backlog."
      );
    } finally {
      setCargando(false);
    }
  };

  const simularAzure = async () => {
    if (!backlog) return;

    setSimulando(true);
    setError("");
    setResultado("");

    try {
      const response = await fetch(`${API_URL}/api/crear`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          backlog,
          confirmar: false,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }

      setResultado(
        `Simulación exitosa. Se prepararon ${data.total} elementos para Azure DevOps. No se creó ningún elemento real.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible realizar la simulación."
      );
    } finally {
      setSimulando(false);
    }
  };

  const totalHistorias =
    backlog?.epica.features.reduce(
      (total, feature) => total + feature.historias.length,
      0
    ) || 0;

  const totalTareas =
    backlog?.epica.features.reduce(
      (total, feature) =>
        total +
        feature.historias.reduce(
          (subtotal, historia) => subtotal + historia.tareas.length,
          0
        ),
      0
    ) || 0;

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-4">
          <div className="rounded-xl bg-brand p-2 text-white">
            <Layers3 size={23} />
          </div>
          <div>
            <h1 className="text-xl font-semibold">EpicLoom</h1>
            <p className="text-xs text-muted">
              Requirements & Backlog Assistant
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        <section>
          <p className="mb-2 text-sm font-medium text-brand">
            ASISTENTE DE REQUERIMIENTOS
          </p>
          <h2 className="text-3xl font-semibold tracking-tight">
            Nuevo requerimiento
          </h2>
          <p className="mt-2 max-w-2xl text-muted">
            Describe la necesidad de tu proyecto y utiliza inteligencia
            artificial para generar una propuesta estructurada de backlog.
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-brand-soft p-2 text-brand">
              <FileText size={21} />
            </div>
            <div>
              <h3 className="font-semibold">Información del requerimiento</h3>
              <p className="text-sm text-muted">
                Describe el problema y las funcionalidades esperadas.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Nombre del requerimiento
              </label>
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Sistema de gestión de inventario"
                className="w-full rounded-lg border border-line px-4 py-3 outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Descripción de la necesidad
              </label>
              <textarea
                value={necesidad}
                onChange={(e) => setNecesidad(e.target.value)}
                placeholder="Describe el problema actual, los usuarios involucrados, las funcionalidades necesarias y las reglas del negocio..."
                rows={7}
                className="w-full resize-y rounded-lg border border-line px-4 py-3 outline-none focus:border-brand"
              />
              <p className="mt-2 text-xs text-muted">
                Cuanto más clara sea la necesidad, mejor podrá estructurarse
                la propuesta.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <button
              onClick={generarBacklog}
              disabled={cargando || !necesidad.trim()}
              className="flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {cargando ? (
                <LoaderCircle className="animate-spin" size={19} />
              ) : (
                <Sparkles size={19} />
              )}
              {cargando ? "Generando propuesta..." : "Generar backlog"}
            </button>
          </div>
        </section>

        {backlog && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-brand">
                  PROPUESTA GENERADA
                </p>
                <h2 className="text-2xl font-semibold">
                  Revisión del backlog
                </h2>
              </div>
              <button
                onClick={() => {
                  setBacklog(null);
                  setResultado("");
                  setError("");
                }}
                className="flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm hover:bg-surface"
              >
                <RotateCcw size={16} />
                Nueva propuesta
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-white p-4">
                <p className="text-sm text-muted">Features</p>
                <p className="mt-1 text-2xl font-semibold">
                  {backlog.epica.features.length}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-white p-4">
                <p className="text-sm text-muted">Historias de usuario</p>
                <p className="mt-1 text-2xl font-semibold">
                  {totalHistorias}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-white p-4">
                <p className="text-sm text-muted">Tareas</p>
                <p className="mt-1 text-2xl font-semibold">
                  {totalTareas}
                </p>
              </div>
            </div>

            {avisos.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="mb-2 font-medium text-amber-800">Avisos</p>
                {avisos.map((aviso, index) => (
                  <p key={index} className="text-sm text-amber-800">
                    • {aviso}
                  </p>
                ))}
              </div>
            )}

            <article className="rounded-xl border border-line bg-white p-5">
              <div className="mb-3 flex items-center gap-2">
                <Layers3 className="text-brand" size={20} />
                <span className="text-sm font-medium text-brand">ÉPICA</span>
              </div>
              <h3 className="text-xl font-semibold">
                {backlog.epica.titulo}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                {backlog.epica.descripcion}
              </p>
            </article>

            {backlog.epica.features.map((feature, index) => (
              <article
                key={index}
                className="space-y-4 rounded-xl border border-line bg-white p-5"
              >
                <div>
                  <p className="mb-1 text-xs font-semibold text-brand">
                    FEATURE {index + 1}
                  </p>
                  <h3 className="text-lg font-semibold">
                    {feature.titulo}
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    {feature.descripcion}
                  </p>
                </div>

                {feature.historias.map((historia, historiaIndex) => (
                  <div
                    key={historiaIndex}
                    className="rounded-lg border border-line bg-surface p-4"
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <ClipboardList size={18} className="text-brand" />
                      <h4 className="font-semibold">{historia.titulo}</h4>
                    </div>

                    <p className="text-sm leading-6 text-muted">
                      {historia.descripcion}
                    </p>

                    <div className="mt-4">
                      <p className="mb-2 text-sm font-semibold">
                        Criterios de aceptación
                      </p>
                      <ul className="space-y-2">
                        {historia.criterios.map((criterio, i) => (
                          <li
                            key={i}
                            className="flex gap-2 text-sm leading-5"
                          >
                            <CheckCircle2
                              size={16}
                              className="mt-0.5 shrink-0 text-ok"
                            />
                            {criterio}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4">
                      <p className="mb-2 text-sm font-semibold">
                        Tareas técnicas
                      </p>
                      <ul className="list-inside list-disc space-y-1 text-sm text-muted">
                        {historia.tareas.map((tarea, i) => (
                          <li key={i}>{tarea}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </article>
            ))}

            <div className="rounded-xl border border-line bg-white p-5">
              <div className="mb-4">
                <h3 className="font-semibold">Prueba de integración</h3>
                <p className="mt-1 text-sm text-muted">
                  Simula el envío del backlog a Azure DevOps sin crear
                  elementos reales.
                </p>
              </div>

              <button
                onClick={simularAzure}
                disabled={simulando}
                className="flex items-center gap-2 rounded-lg bg-brand px-5 py-3 font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {simulando ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
                {simulando ? "Simulando..." : "Simular envío a Azure DevOps"}
              </button>

              {resultado && (
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-ok-soft p-4 text-sm text-ok">
                  <CheckCircle2 size={19} className="shrink-0" />
                  {resultado}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-line bg-white px-6 py-5 text-center text-xs text-muted">
        EpicLoom · Requirements & Backlog Assistant
      </footer>
    </div>
  );
}
