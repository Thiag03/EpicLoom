
import os
import base64
from pathlib import Path

import requests
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

org = (os.getenv("AZDO_ORG") or "").strip()
pat = (os.getenv("AZDO_PAT") or "").strip()

print("Organización:", repr(org))
print("PAT cargado:", bool(pat))
print("Longitud del PAT:", len(pat))
print("Tiene espacios al inicio/final:", pat != (os.getenv("AZDO_PAT") or "").strip())

if not org or not pat:
    print("ERROR: No se cargó la organización o el PAT.")
else:
    credenciales = base64.b64encode(
        f":{pat}".encode("ascii")
    ).decode("ascii")

    headers = {
        "Authorization": f"Basic {credenciales}",
        "Accept": "application/json"
    }

    url = f"https://dev.azure.com/{org}/_apis/projects?api-version=7.1"

    respuesta = requests.get(
        url,
        headers=headers,
        timeout=30,
        allow_redirects=False
    )

    print("Estado HTTP:", respuesta.status_code)
    print("Tipo de respuesta:", respuesta.headers.get("Content-Type"))
    print("Redirección:", respuesta.headers.get("Location"))
    print("Contenido:", respuesta.text[:1000])

