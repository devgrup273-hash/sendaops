# SendaOps: producto, mercado y demo

**Nombre de trabajo:** SendaOps
**Descriptor:** Control de distribución
**Frase:** Cada despacho, visible de salida a entrega.
**Investigación inicial:** 9 de diciembre de 2026
**Stack del prototipo:** Angular + FastAPI + SQLite local

## Qué producto queremos construir

SendaOps será un sistema independiente para organizar despachos, entregas a clientes y traslados entre sucursales. Cada empresa podrá registrar sus clientes, sucursales, vehículos, conductores y cargas directamente en SendaOps, asignar viajes, ver su avance y compartir una página de seguimiento.

No requiere que el negocio tenga ERP o CRM. No es un proyecto para conectarse a GestionaSV ni un módulo de otro sistema. La operación principal se crea y se administra dentro de SendaOps. La app no busca sustituir un ERP completo: no manejará contabilidad, facturas fiscales, nómina ni un kardex financiero.

La propuesta inicial es ayudar a empresas que mueven mercancía con vehículos propios o contratados. Los segmentos por investigar son:

- Distribuidores y mayoristas, especialmente con varias sucursales.
- Fabricantes que envían productos a clientes o puntos de venta.
- Comercios, farmacias y tiendas en línea que organizan entregas.
- Empresas de transporte y operadores logísticos que coordinan viajes para clientes.
- Empresas de servicio técnico que llevan repuestos o equipos a domicilio.

La primera apuesta debe ser distribuidores y mayoristas con varias sucursales; la prioridad es entrevistar empresas antes de ampliar funciones o asumir que todos esos segmentos necesitan la misma solución.

### Recorridos principales

1. **Entrega a cliente:** crear un despacho, registrar su carga y destino, asignar vehículo y conductor, actualizar el avance y confirmar la entrega.
2. **Traslado entre sucursales:** registrar origen, destino y mercancía, coordinar el viaje y confirmar la recepción en la sucursal.
3. **Devolución o recolección:** después del piloto inicial, organizar una carga que regresa del cliente a una sucursal o bodega.

El conductor podrá actualizar el viaje desde una vista móvil. Durante un viaje activo, despacho podrá ver por dónde va el vehículo o repartidor y confirmar si llegó a las paradas asignadas. El seguimiento será visible para el conductor y se detendrá al cerrar el viaje. Una etapa posterior podrá recibir ubicación desde el teléfono o desde un dispositivo GPS compatible. El cliente o la sucursal consulta el estado y confirma la recepción; no necesita una cuenta interna.

## Sistemas cercanos y alcance de SendaOps

Hay herramientas empresariales que cubren partes de estos recorridos: OMS para administrar pedidos, WMS para operaciones de bodega, TMS para transporte y flota/telemática para ubicación de vehículos. SendaOps busca ser una aplicación propia de distribución y seguimiento, utilizable por sí sola. Esas herramientas son contexto del mercado, no dependencias ni integraciones prometidas.

La gestión avanzada de devoluciones ARM es una función específica de SAP; para describir la necesidad de forma general conviene decir **devoluciones** o **logística inversa**. El plan deja este flujo para después de validar las entregas y los traslados.

## Qué muestra la demo hoy

La app del repositorio es un **prototipo local con API**:

- Muestra entregas a clientes y un traslado entre sucursales con datos ficticios.
- Permite buscar, filtrar, crear registros de ejemplo, simular avances e incidencias.
- Permite confirmar la recepción en la página de seguimiento usando un código de cuatro dígitos de demostración.
- Enseña pasos distintos para la entrega y el traslado; FastAPI guarda los cambios en SQLite local.
- La interfaz está hecha en Angular y envía operaciones a la API FastAPI.

Todavía no tiene cuentas, backend alojado y compartido, catálogo operativo administrable, vehículos o conductores persistentes, GPS en vivo ni aplicación de conductor. Los cambios y la confirmación son demostrativos; no se deben usar datos reales. Amplify está configurado para el frontend estático, pero no se han creado recursos de AWS ni desplegado el frontend o la API.

## Mercado local: ejemplos de soluciones relacionadas

La investigación inicial encontró ofertas que ya resuelven partes importantes de la distribución en El Salvador:

| Proveedor | Lo que publica | Qué indica para SendaOps |
|---|---|---|
| [Intercode El Salvador](https://www.intercodesv.com/) | Su plataforma SIGA anuncia planificación de rutas, rastreo de flota, comprobante de entrega, facturación en campo, almacén y operación en varias sucursales. | Hay suites locales amplias; SendaOps debe probar si su operación sencilla e independiente resuelve un segmento concreto. |
| [SITca](https://www.sitcaglobal.com/es-SV/app) | Publica seguimiento de envíos y novedades para clientes, y una app de conductores con coordenadas, fotos y firma móvil. | El seguimiento de cliente y la prueba de entrega ya son funciones conocidas. |
| [Vigilo GPS El Salvador](https://www.vigilo.sv/gps-transporte.html) | Ofrece localización de vehículos y mercancías, historial, control de paradas y sensores opcionales para carga. | GPS y rastreo son parte del mercado; una primera demo no debe fingir que ya ofrece ubicación real. |

Esta revisión demuestra que hay alternativas relacionadas, pero no valida disposición de pago ni diferenciación. La hipótesis es que ciertos negocios prefieren una herramienta independiente, rápida de configurar y enfocada en entregas y traslados, sin tener que reemplazar su administración actual. Debe validarse en entrevistas y pilotos.

## Prioridad recomendada

### Primera versión útil

- Crear la empresa, sucursales y usuarios en SendaOps.
- Registrar clientes, destinos, vehículos y conductores.
- Crear directamente entregas y traslados, con una descripción y cantidad resumida de la carga.
- Asignar vehículo y conductor y registrar salida, demora, incidencia y llegada.
- Permitir al conductor actualizar el estado desde el móvil.
- Ofrecer seguimiento externo con enlace temporal y confirmación mediante código o QR.
- Guardar un historial por viaje y mostrar indicadores básicos de entregas puntuales, atrasos e incidencias.

### Después de validar la primera versión

- Ubicación desde el teléfono del conductor o dispositivos GPS compatibles, con permisos y retención limitados.
- Ver recorrido del viaje activo, paradas visitadas y demoras para el equipo de despacho.
- Importación de despachos desde archivos para facilitar el inicio de uso, si los negocios la necesitan.
- Devoluciones y recolecciones, con motivo, recepción y estado de la mercancía devuelta.
- Alertas de retraso, planificación de rutas, fotos o firma como prueba de entrega, según evidencia del piloto.
- Alta manual de los datos operativos que necesita cada empresa, sin conectores externos.

La ubicación precisa de un vehículo debe quedar restringida al personal autorizado y al viaje activo. La página pública mostrará estado, hora de actualización y zona aproximada.

## Guion de demo, 45 segundos

1. **Preparar despacho:** “Aquí registro una entrega a cliente o un traslado entre sucursales en SendaOps.”
2. **Asignar:** mostrar destino, carga resumida, ventana y asignación demostrativa de vehículo/conductor.
3. **Actualizar:** simular salida, avance o una incidencia.
4. **Compartir:** abrir la página pública, mostrar el estado y confirmar la recepción con el código de demo.
5. **Cierre:** “Esta versión es una demo independiente con datos ficticios. Backend compartido, app de conductor y GPS real están en la hoja de ruta.”

## Hitos de desarrollo

| Hito | Resultado | Estado |
|---|---|---|
| Identidad y repositorio | Nombre SendaOps y carpeta `sendaops/` | Hecho |
| Demo de dos recorridos | Entrega y traslado ficticios con seguimiento y recepción simulada | En curso; falta revisión visual en varios tamaños |
| API independiente de demostración | FastAPI, SQLite local, despachos y eventos ficticios | Prototipo implementado; requiere revisión |
| Backend de producción | Usuarios, empresas, sucursales y datos compartidos | Pendiente |
| Catálogo operativo | Clientes, destinos, vehículos y conductores propios | Pendiente |
| Operación móvil | Crear y asignar despachos, registrar avance desde el teléfono | Pendiente |
| Seguimiento real | Enlaces protegidos y GPS opcional con autorización | Pendiente |
| Logística inversa | Recogida y control básico de devoluciones | Para evaluar después del piloto |
| Piloto comercial | Validar el segmento, necesidad y precio con empresas reales | Pendiente |

### Preguntas para validar con una empresa

- ¿Cómo organiza entregas y traslados hoy, y qué parte le toma más tiempo?
- ¿Cuántas sucursales, vehículos, conductores y despachos maneja?
- ¿Cómo asigna un viaje y cómo informa al cliente cuando hay un retraso?
- ¿Qué datos necesita tener en la aplicación para operar sin otra plataforma?
- ¿Qué prueba de recepción necesita: código, firma, foto o sello?
- ¿Le serviría un sistema independiente y qué tendría que hacer primero?
- ¿Cómo obtiene actualmente la ubicación de vehículos y qué nivel de seguimiento espera?
- ¿Qué funciones usaría lo suficiente para pagar mensualmente?
