# SendaOps

Prototipo independiente para coordinar entregas a clientes y traslados entre sucursales. El frontend usa Angular; la API usa FastAPI y SQLite local para los datos ficticios de la demo.

> **Solo demostración:** no tiene inicio de sesión, permisos por empresa, datos compartidos para producción, GPS en vivo ni despliegue de la API. La base SQLite se crea en `backend/data/`. Usa únicamente datos ficticios; no introduzcas información real de clientes o conductores.

## Requisitos

- Node.js compatible con Angular 22 y pnpm 10.
- Python 3.12.

## Ejecutar en local

Desde la carpeta `sendaops`, instala las dependencias del frontend:

```bash
pnpm install
```

En una terminal, instala e inicia FastAPI:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload --port 8000
```

En otra terminal, inicia Angular:

```bash
pnpm start
```

Abre `http://localhost:4200`. El servidor Angular reenvía `/api` a FastAPI en el puerto 8000. La documentación interactiva de la API está en `http://localhost:8000/docs`.

## Qué incluye

- Panel de despachos con filtros por tipo y estado, búsqueda y detalle.
- Creación de entregas a clientes y traslados entre sucursales.
- API FastAPI para crear despachos, avanzar estados y registrar incidencias.
- SQLite local con datos ficticios iniciales y persistencia entre reinicios.
- Seguimiento público de demostración y confirmación de recepción con código.
- Los datos del seguimiento público no incluyen el código de recepción.

La API no incluye autenticación. Es código de demostración y no debe publicarse con datos reales.

## AWS Amplify

`amplify.jsonc` configura la compilación y el alojamiento estático de Angular en `dist/sendaops/browser`, además del fallback para la SPA. Amplify aloja el frontend; FastAPI aún necesita un servicio de alojamiento propio. Para una publicación pública, configura la URL de ese servicio en `public/config.json` y permite el dominio de Amplify en `SENDAOPS_ALLOWED_ORIGINS`. No se han creado recursos de AWS ni se ha desplegado la app.

## Plan del proyecto

- [Plan maestro de SendaOps](docs/PLAN_MAESTRO_SENDAOPS.md)
- [Producto e investigación](docs/PRODUCTO_Y_DEMO.md)
- [Arquitectura del backend](docs/ARQUITECTURA_BACKEND.md)
- [Mapa de valor de GestionaSV](docs/MAPA_VALOR_GESTIONASV.md)
