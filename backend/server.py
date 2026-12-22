import html
import json
import os
import time
import requests

from pathlib import Path
from urllib.parse import quote

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from google import genai
from pydantic import BaseModel

from crear_en_azure import ETIQUETA, TIPO_HU, Azure, a_html_lista
from generar_backlog import (
    MODELO,
    REINTENTOS,
    PLANTILLA,
    limpiar_json,
    validar,
)

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

app = FastAPI(title="EpicLoom API")

@app.get("/api/azure/comprobar")
def comprobar_azure():
    org = os.getenv("AZDO_ORG")
    proyecto = os.getenv("AZDO_PROJECT")
    pat = os.getenv("AZDO_PAT")

    if not all([org, proyecto, pat]):
        raise HTTPException(
            status_code=500,
            detail="Falta configurar AZDO_ORG, AZDO_PROJECT o AZDO_PAT"
        )

    cliente = Azure(org, proyecto, pat)

    try:
        cliente.comprobar_conexion()
        return {
            "conectado": True,
            "organizacion": org,
            "proyecto": proyecto,
            "mensaje": "Conexión con Azure DevOps exitosa"
        }
    except requests.exceptions.RequestException as exc:
        raise HTTPException(
            status_code=502,
            detail=f"No fue posible conectar con Azure DevOps: {str(exc)}"
        ) from exc


with open(BASE_DIR / "normas.txt", encoding="utf-8") as archivo:
    NORMAS = archivo.read()


class GenerarIn(BaseModel):
    necesidad: str


class CrearIn(BaseModel):
    backlog: dict
    confirmar: bool = False

def llamar_gemini(client, prompt):
    """Reintenta las solicitudes cuando Gemini presenta saturación temporal."""
    ultimo = None

    for espera in (0, 5, 15, 30):
        if espera:
            print(f"Gemini ocupado. Nuevo intento en {espera} segundos...")
            time.sleep(espera)

        try:
            respuesta = client.models.generate_content(
                model=MODELO,
                contents=prompt,
                config={
                    "response_mime_type": "application/json"
                },
            )

            return (respuesta.text or "").strip()

        except Exception as e:
            ultimo = e
            texto = str(e)

            if not any(codigo in texto for codigo in ("503", "UNAVAILABLE", "429")):
                raise

            print(f"Error temporal de Gemini: {texto}")

    raise ultimo

@app.post("/api/generar")
def generar(body: GenerarIn):

    api_key = os.environ.get("GEMINI_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Falta GEMINI_API_KEY en la configuración del servidor."
        )

    texto = body.necesidad.strip()

    if not texto:
        raise HTTPException(
            status_code=400,
            detail="La necesidad está vacía."
        )

    prompt = (
        PLANTILLA
        .replace("{{NORMAS}}", NORMAS)
        .replace("{{NECESIDAD}}", texto)
    )

    client = genai.Client(api_key=api_key)

    ultimo_error = ""

    for intento in range(1, REINTENTOS + 1):

        extra = (
            f"\n\nTu respuesta anterior tuvo este problema: "
            f"{ultimo_error}. Corrígelo."
            if ultimo_error
            else ""
        )

        try:
            salida = llamar_gemini(client, prompt + extra)

        except Exception as e:
            print(f"Error Gemini: {e}")

            raise HTTPException(
                status_code=503,
                detail="Gemini no está disponible temporalmente. Intenta nuevamente."
            )

        try:
            candidato = json.loads(limpiar_json(salida))

        except json.JSONDecodeError as e:
            ultimo_error = f"JSON mal formado ({e})"
            print(f"Intento {intento} falló: {ultimo_error}")
            continue

        errores, avisos = validar(candidato)

        if errores:
            ultimo_error = "; ".join(errores)
            print(
                f"Intento {intento} con errores de validación: "
                f"{ultimo_error}"
            )
            continue

        return {
            "backlog": candidato,
            "avisos": avisos
        }

    raise HTTPException(
        status_code=422,
        detail=f"No se pudo obtener un backlog válido: {ultimo_error}"
    )

@app.post("/api/crear")
def crear(body: CrearIn):
    print(">>> SE EJECUTO EL ENDPOINT /api/crear", flush=True)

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
        os.environ.get("AZDO_PROCESS", "agile").lower(),
        TIPO_HU["agile"],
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
                    titulo_tarea = tarea["titulo"]
                    descripcion_tarea = tarea.get("descripcion", "")

                    work_item_id, _ = az.crear(
                        "Task",
                        {
                            "System.Title": titulo_tarea,
                            "System.Description": html.escape(descripcion_tarea),
                            "System.Tags": ETIQUETA,
                        },
                        url_historia,
                    )
                    registrar("Task", titulo_tarea, work_item_id)

    except requests.exceptions.RequestException as exc:
        print(f"Error de conexión con Azure DevOps: {exc}")
        raise HTTPException(
            status_code=502,
            detail={
                "error": str(exc),
                "creados": creados,
            },
        ) from exc

    except RuntimeError as exc:
        print(f"Error al crear elementos en Azure: {exc}")
        raise HTTPException(
            status_code=502,
            detail={
                "error": str(exc),
                "creados": creados,
            },
        ) from exc

    except Exception as exc:
        print(f"Error inesperado al publicar en Azure: {exc}")
        raise HTTPException(
            status_code=500,
            detail={
                "error": str(exc),
                "creados": creados,
            },
        ) from exc

    return {
        "simulacro": False,
        "total": len(creados),
        "creados": creados,
        "avisos": avisos,
    }