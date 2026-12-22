import json
import os
import re
import sys
import time

from google import genai

MODELO = os.environ.get("GEMINI_MODEL", "gemini-3.8-flash")
REINTENTOS = int(os.environ.get("GEMINI_REINTENTOS", "5"))

PLANTILLA = """{{NORMAS}}

TAREA
A partir de la necesidad proporcionada, genera un backlog que cumpla
todas las normas anteriores.

Devuelve EXCLUSIVAMENTE un objeto JSON válido, sin Markdown ni explicaciones.
Respeta exactamente esta estructura y estos nombres de propiedades:

{
  "epica": {
    "titulo": "",
    "descripcion": "",
    "features": [
      {
        "titulo": "",
        "descripcion": "",
        "historias": [
          {
            "titulo": "",
            "descripcion": "Como [rol] quiero [necesidad] para [beneficio].",
            "criterios": [
              "Dado [contexto], cuando [acción], entonces [resultado verificable]."
            ],
            "tareas": [
            {
                "titulo": "Diseñar la vista de reservas",
                "descripcion": "Crear la interfaz para consultar las reservas existentes, mostrando sala, fecha y horarios."
            },
            {
                "titulo": "Implementar la consulta de reservas",
                "descripcion": "Desarrollar la funcionalidad que obtiene y presenta las reservas registradas."
            },
            {
                "titulo": "Probar la consulta de reservas",
                "descripcion": "Verificar que las reservas se visualicen correctamente y que la información corresponda a los datos registrados."
            }
            ]
          }
        ]
      }
    ]
  }
}

REGLAS ADICIONALES DE CALIDAD
- Genera una sola épica.
- Genera entre 2 y 5 features.
- Cada feature debe contener entre 1 y 5 historias.
- Cada historia debe contener entre 3 y 5 criterios y entre 3 y 5 tareas.
- Cada tarea debe ser un objeto con exactamente dos propiedades: "titulo" y "descripcion".
- Cada tarea debe tener un "titulo" breve, concreto y comenzar con un verbo en infinitivo.
- Cada tarea debe tener una "descripcion" clara que explique el trabajo técnico que se debe realizar.
- No repitas el título en la descripción; explica el resultado esperado de la actividad.
- No agregues propiedades diferentes a las mostradas.
- No incluyas comentarios, texto antes o después del JSON ni bloques Markdown.
- Conserva los roles, reglas, restricciones y alcance indicados en la necesidad.
- No inventes funcionalidades, pantallas, permisos, estados, integraciones ni reglas.
- Si falta información, redacta de forma general sin asumir datos no proporcionados.
- No repitas títulos de historias dentro de una misma feature.
- No repitas títulos de tareas dentro de una misma historia.
- Evita dividir una misma capacidad sin aportar valor.
- Cada criterio debe poder comprobarse objetivamente.

NECESIDAD
{{NECESIDAD}}
"""

class ErrorGemini(Exception):
    """Error controlado al consultar el servicio de Gemini."""

    def __init__(self, mensaje, status_code=502):
        super().__init__(mensaje)
        self.status_code = status_code


def _texto_no_vacio(valor):
    return isinstance(valor, str) and bool(valor.strip())


def _normalizar_titulo(texto):
    """Normaliza títulos para detectar duplicados por espacios o mayúsculas."""
    return re.sub(r"\s+", " ", texto.strip()).casefold()


def _es_infinitivo(texto):
    if not _texto_no_vacio(texto):
        return False
    primera = texto.strip().split()[0].strip("¿¡.,;:()[]{}\"'").lower()
    return primera.endswith(("ar", "er", "ir"))


def validar(datos):
    """Devuelve (errores, avisos). Los errores impiden continuar."""
    errores, avisos = [], []

    if not isinstance(datos, dict):
        return ["La respuesta debe ser un objeto JSON"], avisos

    if set(datos.keys()) != {"epica"}:
        errores.append("La respuesta debe contener únicamente la propiedad 'epica'")

    epica = datos.get("epica")
    if not isinstance(epica, dict):
        return errores + ["'epica' debe ser un objeto"], avisos

    if set(epica.keys()) != {"titulo", "descripcion", "features"}:
        errores.append("La épica debe contener exactamente titulo, descripcion y features")

    if not _texto_no_vacio(epica.get("titulo")):
        errores.append("Falta el título de la épica")
    if not _texto_no_vacio(epica.get("descripcion")):
        errores.append("Falta la descripción de la épica")

    features = epica.get("features")
    if not isinstance(features, list):
        return errores + ["'features' debe ser una lista"], avisos
    if not 2 <= len(features) <= 5:
        errores.append(f"La épica debe tener entre 2 y 5 features; tiene {len(features)}")

    titulos_features = set()

    for i, feature in enumerate(features, 1):
        ref_f = f"Feature {i}"
        if not isinstance(feature, dict):
            errores.append(f"{ref_f} debe ser un objeto")
            continue

        if set(feature.keys()) != {"titulo", "descripcion", "historias"}:
            errores.append(f"{ref_f}: debe contener exactamente titulo, descripcion e historias")

        if not _texto_no_vacio(feature.get("titulo")):
            errores.append(f"{ref_f} sin título")
        else:
            titulo_f = _normalizar_titulo(feature["titulo"])
            if titulo_f in titulos_features:
                errores.append(f"{ref_f}: título duplicado")
            titulos_features.add(titulo_f)

        if not _texto_no_vacio(feature.get("descripcion")):
            errores.append(f"{ref_f} sin descripción")

        historias = feature.get("historias")
        if not isinstance(historias, list):
            errores.append(f"{ref_f}: 'historias' debe ser una lista")
            continue
        if not 1 <= len(historias) <= 5:
            errores.append(f"{ref_f}: debe tener entre 1 y 5 historias; tiene {len(historias)}")

        titulos_historias = set()

        for j, historia in enumerate(historias, 1):
            ref_h = f"{ref_f}, HU {j}"
            if not isinstance(historia, dict):
                errores.append(f"{ref_h} debe ser un objeto")
                continue

            if set(historia.keys()) != {"titulo", "descripcion", "criterios", "tareas"}:
                errores.append(f"{ref_h}: debe contener exactamente titulo, descripcion, criterios y tareas")

            titulo = historia.get("titulo")
            if not _texto_no_vacio(titulo):
                errores.append(f"{ref_h} sin título")
            else:
                if len(titulo.strip()) > 80:
                    errores.append(f"{ref_h}: el título supera los 80 caracteres")
                titulo_h = _normalizar_titulo(titulo)
                if titulo_h in titulos_historias:
                    errores.append(f"{ref_h}: título de historia duplicado dentro de {ref_f}")
                titulos_historias.add(titulo_h)
                if not _es_infinitivo(titulo):
                    errores.append(f"{ref_h}: el título debe comenzar con un verbo en infinitivo")

            descripcion = historia.get("descripcion")
            if not _texto_no_vacio(descripcion):
                errores.append(f"{ref_h}: falta la descripción")
            else:
                desc = descripcion.strip()
                if not desc.startswith("Como ") or " quiero " not in desc or " para " not in desc:
                    errores.append(f"{ref_h}: la descripción debe seguir el formato Como [rol] quiero [necesidad] para [beneficio]")
                if desc.lower().startswith("como el sistema") or desc.lower().startswith("como sistema"):
                    errores.append(f"{ref_h}: el rol no puede ser 'el sistema'")

            criterios = historia.get("criterios")
            if not isinstance(criterios, list):
                errores.append(f"{ref_h}: 'criterios' debe ser una lista")
            else:
                if not 3 <= len(criterios) <= 5:
                    errores.append(f"{ref_h}: debe tener entre 3 y 5 criterios; tiene {len(criterios)}")
                for k, criterio in enumerate(criterios, 1):
                    if not _texto_no_vacio(criterio):
                        errores.append(f"{ref_h}: criterio {k} vacío o inválido")
                    elif not re.match(r"^\s*Dado\b", criterio, re.IGNORECASE) or not re.search(r",\s*cuando\b", criterio, re.IGNORECASE) or not re.search(r",\s*entonces\b", criterio, re.IGNORECASE):
                        errores.append(f"{ref_h}: criterio {k} no cumple el formato Dado-Cuando-Entonces")


            tareas = historia.get("tareas")
            if not isinstance(tareas, list):
                errores.append(f"{ref_h}: 'tareas' debe ser una lista")
            else:
                if not 3 <= len(tareas) <= 5:
                    errores.append(
                        f"{ref_h}: debe tener entre 3 y 5 tareas; tiene {len(tareas)}"
                    )

                titulos_tareas = set()

                for k, tarea in enumerate(tareas, 1):
                    ref_t = f"{ref_h}, tarea {k}"

                    if not isinstance(tarea, dict):
                        errores.append(
                            f"{ref_t}: debe ser un objeto con titulo y descripcion"
                        )
                        continue

                    if set(tarea.keys()) != {"titulo", "descripcion"}:
                        errores.append(
                            f"{ref_t}: debe contener exactamente titulo y descripcion"
                        )

                    titulo_t = tarea.get("titulo")
                    if not _texto_no_vacio(titulo_t):
                        errores.append(f"{ref_t}: falta el título")
                    else:
                        titulo_t_normalizado = _normalizar_titulo(titulo_t)
                        if titulo_t_normalizado in titulos_tareas:
                            errores.append(f"{ref_t}: título de tarea duplicado dentro de {ref_h}")
                        titulos_tareas.add(titulo_t_normalizado)
                        if not _es_infinitivo(titulo_t):
                            errores.append(
                                f"{ref_t}: el título debe comenzar con un verbo en infinitivo"
                            )

                    descripcion_t = tarea.get("descripcion")
                    if not _texto_no_vacio(descripcion_t):
                        errores.append(f"{ref_t}: falta la descripción")

    return errores, avisos


def limpiar_json(texto):
    """Quita bloques Markdown si el modelo los agrega."""
    if not isinstance(texto, str):
        raise TypeError("Gemini no devolvió texto")
    t = texto.strip()
    if t.startswith("```"):
        t = t.split("\n", 1)[1] if "\n" in t else ""
        if t.rstrip().endswith("```"):
            t = t.rstrip()[:-3]
    return t.strip()



def _codigo_error(error):
    """Extrae el código HTTP de los errores del SDK de Gemini."""

    for atributo in ("status_code", "code"):
        valor = getattr(error, atributo, None)

        try:
            if valor is not None:
                return int(valor)
        except (TypeError, ValueError):
            pass

    # Revisar la respuesta HTTP asociada al error.
    respuesta = getattr(error, "response", None)

    if respuesta is not None:
        valor = getattr(respuesta, "status_code", None)

        try:
            if valor is not None:
                return int(valor)
        except (TypeError, ValueError):
            pass

    # Revisar el contenido del mensaje del error.
    mensaje = str(error)

    for codigo in (429, 500, 502, 503, 504):
        if str(codigo) in mensaje:
            return codigo

    return None



def generar_backlog(client, prompt):
    """Consulta Gemini, reintenta fallos temporales y valida la respuesta."""
    ultimo_error = ""

    for intento in range(1, REINTENTOS + 1):
        extra = (
            f"\n\nLa respuesta anterior no cumplió estas validaciones: {ultimo_error}. "
            "Corrige únicamente los problemas indicados y devuelve el JSON completo."
            if ultimo_error else ""
        )

        try:
            respuesta = client.models.generate_content(
                model=MODELO,
                contents=prompt + extra,
                config={"response_mime_type": "application/json"},
            )
        except Exception as exc:
            codigo = _codigo_error(exc)
            temporal = codigo in (429, 500, 502, 503, 504)
            if temporal and intento < REINTENTOS:
                espera = min(2 ** intento, 16)
                print(f"Gemini ocupado. Reintento {intento + 1}/{REINTENTOS} en {espera} segundos...")
                time.sleep(espera)
                continue
            if temporal:
                raise ErrorGemini(
                    "Gemini no está disponible temporalmente. Intenta nuevamente en unos minutos.",
                    status_code=503,
                ) from exc
            raise ErrorGemini(
                f"No se pudo consultar Gemini: {exc}",
                status_code=502,
            ) from exc

        try:
            candidato = json.loads(limpiar_json(respuesta.text))
        except (json.JSONDecodeError, TypeError) as exc:
            ultimo_error = f"JSON inválido: {exc}"
            if intento < REINTENTOS:
                time.sleep(1)
            continue

        errores, avisos = validar(candidato)
        if errores:
            ultimo_error = "; ".join(errores)
            if intento < REINTENTOS:
                time.sleep(1)
            continue

        return candidato, avisos

    raise ValueError(
        "Gemini no logró generar un backlog válido después de "
        f"{REINTENTOS} intentos. Último problema: {ultimo_error}"
    )


def main():
    archivo_necesidad = sys.argv[1] if len(sys.argv) > 1 else "necesidad.txt"

    if not os.environ.get("GEMINI_API_KEY"):
        sys.exit("Falta la variable de entorno GEMINI_API_KEY.")

    with open("normas.txt", encoding="utf-8") as archivo:
        normas = archivo.read()
    with open(archivo_necesidad, encoding="utf-8") as archivo:
        necesidad = archivo.read().strip()

    if not necesidad:
        sys.exit(f"{archivo_necesidad} está vacío.")

    prompt = PLANTILLA.replace("{{NORMAS}}", normas).replace("{{NECESIDAD}}", necesidad)
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])

    try:
        datos, avisos = generar_backlog(client, prompt)
    except (ErrorGemini, ValueError) as exc:
        sys.exit(str(exc))

    for aviso in avisos:
        print("Aviso:", aviso)

    with open("backlog.json", "w", encoding="utf-8") as archivo:
        json.dump(datos, archivo, ensure_ascii=False, indent=2)

    epica = datos["epica"]
    cantidad_features = len(epica["features"])
    cantidad_historias = sum(len(f["historias"]) for f in epica["features"])
    print(
        f"\nListo: 1 épica, {cantidad_features} features, "
        f"{cantidad_historias} historias. Revisa backlog.json antes de enviarlo a Azure DevOps."
    )


if __name__ == "__main__":
    main()
