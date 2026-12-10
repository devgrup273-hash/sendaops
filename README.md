# SendaOps

Prototipo de un centro de control de distribución para coordinar despachos y compartir el estado de una entrega con quien la recibe.

> **Estado de la demo:** ya muestra entregas a clientes y traslados entre sucursales con datos ficticios guardados en este navegador. Los cambios de estado y las recepciones son simulados. Es una demo local: no tiene cuentas, backend compartido ni GPS en vivo. No introduzcas información real de clientes.

## Ejecutar

Requiere Node.js 22 o posterior.

```bash
pnpm install
pnpm dev
```

El panel permite crear una entrega o un traslado ficticio, filtrar ambos tipos, simular estados e incidencias, generar un código de recepción de demo y confirmar la entrega desde la página de seguimiento. El producto está pensado para operar como sistema independiente; sus planes no dependen de conectarse a otro software empresarial.

## Lo que ya muestra

- Panel de despachos con búsqueda y filtros por tipo y estado.
- Creación local de entregas a clientes y traslados entre sucursales.
- Cambios simulados de estado, incidencias y confirmación de recepción con código de cuatro dígitos.
- Página de seguimiento con pasos distintos para una entrega y un traslado.
- Diseño adaptable a móvil.

## Plan del proyecto

El plan maestro que reúne el alcance, el nombre, las fases y los criterios de entrega está en [docs/PLAN_MAESTRO_SENDAOPS.md](docs/PLAN_MAESTRO_SENDAOPS.md).

Los detalles de apoyo están en [producto e investigación](docs/PRODUCTO_Y_DEMO.md), [mapa de valor de GestionaSV](docs/MAPA_VALOR_GESTIONASV.md) y [arquitectura del backend](docs/ARQUITECTURA_BACKEND.md).

`amplify.jsonc` configura únicamente la compilación y el alojamiento estático de Vite. El backend todavía no está implementado; tampoco se han creado recursos de AWS ni desplegado esta app. El estado y los pasos técnicos están documentados en la guía de arquitectura.
