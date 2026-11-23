import html
import os
from pathlib import Path
from time import time
from urllib.parse import quote

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from google import genai
from pydantic import BaseModel

from crear_en_azure import ETIQUETA, TIPO_HU, Azure, a_html_lista
from generar_backlog import (
    MODELO,
    PLANTILLA,
    ErrorGemini,
    generar_backlog,
    validar,
)

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

app = FastAPI(title="EpicLoom API")

with open(BASE_DIR / "normas.txt", encoding="utf-8") as archivo:
    NORMAS = archivo.read()


class GenerarIn(BaseModel):
    necesidad: str


class CrearIn(BaseModel):
    backlog: dict
    confirmar: bool = False

def llamar_gemini(client, prompt):
    """Reintenta si Gemini está saturado y prueba un modelo de respaldo."""
    ultimo = None
    for modelo in (MODELO, "gemini-2.5-flash"):
        for espera in (0, 3, 8):
            time.sleep(espera)
            try:
                return client.models.generate_content(
                    model=modelo,
                    contents=prompt,
                    config={"response_mime_type": "application/json"},
                )
            except Exception as e:
                ultimo = e
                texto = str(e)
                if "503" not in texto and "UNAVAILABLE" not in texto and "429" not in texto:
                    raise
    raise ultimo

@app.post("/api/generar")
def generar(body: GenerarIn):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Falta GEMINI_API_KEY en la configuración del servidor.",
        )

    texto = body.necesidad.strip()
    if not texto:
        raise HTTPException(status_code=400, detail="La necesidad está vacía.")

    prompt = (
        PLANTILLA
        .replace("{{NORMAS}}", NORMAS)
        .replace("{{NECESIDAD}}", texto)
    )

    try:
        client = genai.Client(api_key=api_key)
        candidato, avisos = generar_backlog(client, prompt)
        return {"backlog": candidato, "avisos": avisos}

    except ErrorGemini as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        print(f"Error inesperado en /api/generar: {exc}")
        raise HTTPException(
            status_code=500,
            detail="Ocurrió un error inesperado al generar el backlog.",
        ) from exc


@app.post("/api/crear")
def crear(body: CrearIn):
    errores, avisos = validar(body.backlog)
    if errores:
        raise HTTPException(status_code=422, detail=errores)

    epica = body.backlog["epica"]

    total = 1 + sum(
        1 + sum(1 + len(h["tareas"]) for h in f["historias"])
        for f in epica["features"]
    )

    if not body.confirmar:
        return {
            "simulacro": True,
            "total": total,
            "creados": [],
            "avisos": avisos,
        }

    faltan = [
        variable
        for variable in ("AZDO_ORG", "AZDO_PROJECT", "AZDO_PAT")
        if not os.environ.get(variable)
    ]
    if faltan:
        raise HTTPException(
            status_code=500,
            detail="Faltan variables en el servidor: " + ", ".join(faltan),
        )

    org = os.environ["AZDO_ORG"]
    proyecto = os.environ["AZDO_PROJECT"]
    tipo_hu = TIPO_HU.get(
        os.environ.get("AZDO_PROCESS", "scrum").lower(),
        TIPO_HU["scrum"],
    )
    az = Azure(org, proyecto, os.environ["AZDO_PAT"])
    creados = []

    def registrar(tipo, titulo, work_item_id):
        creados.append({
            "tipo": tipo,
            "id": work_item_id,
            "titulo": titulo,
            "url": (
                f"https://dev.azure.com/{org}/{quote(proyecto)}"
                f"/_workitems/edit/{work_item_id}"
            ),
        })

    try:
        work_item_id, url_epica = az.crear(
            "Epic",
            {
                "System.Title": epica["titulo"],
                "System.Description": html.escape(epica.get("descripcion", "")),
                "System.Tags": ETIQUETA,
            },
        )
        registrar("Epic", epica["titulo"], work_item_id)

        for feature in epica["features"]:
            work_item_id, url_feature = az.crear(
                "Feature",
                {
                    "System.Title": feature["titulo"],
                    "System.Description": html.escape(feature.get("descripcion", "")),
                    "System.Tags": ETIQUETA,
                },
                url_epica,
            )
            registrar("Feature", feature["titulo"], work_item_id)

            for historia in feature["historias"]:
                work_item_id, url_historia = az.crear(
                    tipo_hu,
                    {
                        "System.Title": historia["titulo"],
                        "System.Description": html.escape(historia["descripcion"]),
                        "Microsoft.VSTS.Common.AcceptanceCriteria": a_html_lista(
                            historia["criterios"]
                        ),
                        "System.Tags": ETIQUETA,
                    },
                    url_feature,
                )
                registrar(tipo_hu, historia["titulo"], work_item_id)

                for tarea in historia["tareas"]:
                    work_item_id, _ = az.crear(
                        "Task",
                        {
                            "System.Title": tarea,
                            "System.Tags": ETIQUETA,
                        },
                        url_historia,
                    )
                    registrar("Task", tarea, work_item_id)

    except RuntimeError as exc:
        raise HTTPException(
            status_code=502,
            detail={"error": str(exc), "creados": creados},
        ) from exc

    return {
        "simulacro": False,
        "total": len(creados),
        "creados": creados,
        "avisos": avisos,
    }
