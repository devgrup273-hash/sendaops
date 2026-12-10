# Plan maestro de SendaOps

**Estado:** plan de producto; algunas funciones de demostración ya están implementadas.
**Actualizado:** 10 de diciembre de 2026.
**Nombre de trabajo:** SendaOps.
**Descriptor:** Control de distribución.
**Frase:** Cada despacho, visible de salida a entrega.

## 1. Producto independiente

SendaOps será un sistema propio para que empresas organicen entregas a clientes, traslados entre sucursales y seguimiento de carga desde un solo lugar. La empresa podrá crear sus sucursales, clientes, vehículos, conductores y despachos en SendaOps, y dar acceso al personal y a quienes reciben mercancía.

El sistema debe poder contratarse y usarse sin tener ERP, CRM u otra plataforma. No se plantea como complemento de GestionaSV ni como una integración requerida. La primera versión no depende de conectarse a sistemas externos.

SendaOps no será un ERP completo: no administrará contabilidad, facturación fiscal, nómina ni un kardex financiero. Su responsabilidad es la operación de distribución: preparar despachos, asignar recursos, seguir los recorridos laborales de conductores y repartidores durante viajes activos, gestionar incidencias y registrar la entrega o recepción.

Los recorridos centrales son:

1. **Entrega a cliente:** registrar el despacho, su destino, la carga, el vehículo y el conductor; actualizar el avance y confirmar la entrega.
2. **Traslado entre sucursales:** registrar origen y destino, coordinar el vehículo y confirmar la recepción en la sucursal.
3. **Devolución o recolección:** etapa posterior para coordinar una carga que regresa del cliente a una sucursal o bodega.

Los primeros clientes posibles son distribuidores y mayoristas con varias sucursales. Otros segmentos por validar son fabricantes, comercios, farmacias, tiendas en línea, empresas de transporte y negocios de servicio técnico que mueven repuestos o equipos.

## 2. Punto de partida real

La demo ahora usa Angular para la interfaz y FastAPI con SQLite local para crear y actualizar registros ficticios. Permite listar y filtrar entregas y traslados, registrar incidencias, abrir seguimiento y confirmar una recepción con código.

Todavía no tiene cuentas, datos compartidos entre usuarios, permisos por empresa, catálogo persistente de flota, aplicación para conductores ni GPS en vivo. Los datos y la confirmación son de demostración; no se deben usar datos reales. Angular está configurado para alojamiento estático en Amplify, pero no se han creado recursos de AWS ni desplegado la interfaz o la API.

## 3. Responsabilidades del producto

| SendaOps administrará | Fuera del alcance del primer producto |
|---|---|
| Empresas, sucursales, usuarios y permisos | Contabilidad, facturación fiscal y nómina |
| Clientes, destinatarios y direcciones de entrega | ERP completo y CRM general |
| Despachos, carga resumida, ventanas estimadas y estados | Control financiero y kardex de inventario valorizado |
| Vehículos y conductores necesarios para los viajes | Compra o instalación obligatoria de rastreadores |
| Rutas, eventos, incidencias y prueba de entrega | Optimización avanzada de rutas antes de validar la demanda |
| Enlaces de seguimiento para clientes y sucursales | Dependencia de GestionaSV u otro sistema externo |

La empresa capturará y administrará sus despachos directamente en SendaOps. El funcionamiento del producto no dependerá de importar datos ni de conectarse a otro sistema.

## 4. Experiencia prevista

1. El administrador crea la empresa, sus sucursales y los usuarios autorizados.
2. El despacho registra una entrega a cliente o un traslado, con origen, destino, carga y ventana estimada.
3. El despachador asigna un vehículo y un conductor registrados en SendaOps.
4. El conductor actualiza salida, llegada o incidencia desde una vista móvil. En viajes activos, el despachador podrá ver el recorrido laboral del vehículo/conductor y comprobar las paradas asignadas. El seguimiento termina al cerrar el viaje.
5. Quien recibe abre un enlace temporal para consultar el estado y confirmar la entrega o recepción con un código o QR.
6. El equipo revisa el historial y métricas de puntualidad, demoras, incidencias y entregas completadas.

La vista pública enseñará solo el estado, la zona aproximada y la ventana estimada. La ubicación precisa se reservará para personal autorizado durante un viaje activo.

## 5. Alcance por etapas

### Fase 0 — Identidad y repositorio (hecha)

- **Hecho:** mantener **SendaOps** como nombre de trabajo, descriptor **Control de distribución** y frase **Cada despacho, visible de salida a entrega**.
- **Hecho:** usar la carpeta `sendaops/` para el producto independiente.
- **Hecho:** adoptar Angular para la interfaz y FastAPI para la API local de demostración.
- Pendiente antes de publicación comercial: revisar marca, dominio y nombres de paquetes.

### Fase 1 — Demo independiente de dos recorridos (en curso)

- **Hecho:** datos ficticios de entregas a clientes y un traslado entre sucursales.
- **Hecho:** panel con filtros, origen, destino, referencia, ventana estimada, estados, historial e incidencias.
- **Hecho:** página de seguimiento con pasos distintos y confirmación de recepción de demostración.
- Pendiente: revisar visualmente ambas rutas desde teléfono y escritorio.

**Terminado cuando:** una persona pueda recorrer cada escenario con datos ficticios sin depender de otro sistema ni confundir una simulación con GPS real.

### Fase 2 — Backend y cuentas propias (prototipo técnico en curso)

- **Hecho para demostración:** API FastAPI para listar, crear y actualizar despachos; base SQLite local con registros ficticios.
- Pendiente: alojar FastAPI y sustituir SQLite local por datos persistentes y compartidos.
- Crear organizaciones independientes, sucursales, usuarios, roles y permisos.
- Incorporar clientes, destinatarios, vehículos y conductores como registros de SendaOps.
- Guardar envíos e historial con separación estricta por empresa.
- Crear enlaces de seguimiento aleatorios, temporales y revocables.

**Terminado cuando:** varios usuarios de una empresa compartan sus datos y una empresa no pueda consultar los registros de otra.

### Fase 3 — Operación de despacho

- Crear y editar entregas y traslados dentro de SendaOps.
- Registrar una descripción y cantidad resumida de la carga, sin replicar un sistema contable de inventario.
- Asignar vehículo y conductor, registrar ventanas de salida/llegada y atender incidencias.
- Incorporar captura sencilla en móvil y opciones de alta por lote si los pilotos las requieren.

**Terminado cuando:** una empresa pueda preparar y cerrar sus despachos diarios sin cargar pedidos desde un ERP.

### Fase 4 — Seguimiento y prueba de entrega

- Publicar un enlace seguro para cada viaje.
- Registrar eventos de salida, llegada, demora, entrega y recepción por sucursal.
- Confirmar recepción con código o QR y guardar fecha, actor y referencia del despacho.
- Evaluar foto, firma o nombre de receptor solo si un piloto demuestra que hace falta.

**Terminado cuando:** el equipo interno y quien recibe vean el mismo historial permitido, y cada confirmación quede asociada al viaje correcto.

### Fase 5 — Flota y ubicación

- Administrar los vehículos y conductores propios de cada empresa.
- Mostrar la ubicación del conductor o vehículo asignado únicamente durante el viaje activo.
- Comparar el recorrido con las paradas asignadas y registrar llegada, salida, demora o desvío.
- Dejar visible al conductor cuándo está activo el seguimiento y cuándo se detiene.
- Definir actualización móvil del viaje y opciones para dispositivos GPS compatibles.
- Mostrar ubicación solo a usuarios autorizados y únicamente durante viajes activos.
- Indicar la hora de la última señal y mostrar interrupciones sin inventar una ubicación o ETA.

**Terminado cuando:** la ubicación provenga de una fuente activa identificable, tenga antigüedad visible y respete los permisos acordados.

### Fase 6 — Logística inversa y crecimiento

- Validar recolecciones y devoluciones desde clientes a sucursales o bodegas.
- Modelar motivos, estado del producto al recibirlo y destino siguiente de la devolución.
- Evaluar alertas, optimización de rutas y nuevos segmentos con datos de pilotos.
- Mantener la operación propia de SendaOps; las empresas registran y administran aquí los datos necesarios para cada despacho.

### Fase 7 — Piloto y preparación para uso real

- Conversar con distribuidores, comercios, fabricantes y transportistas para elegir el segmento inicial.
- Hacer un piloto con una empresa y datos controlados.
- Revisar acceso, privacidad, auditoría, respaldo, soporte y costos antes de habilitar datos reales.

## 6. Validación de mercado

La hipótesis inicial es que empresas que reparten con flota propia o tercerizada necesitan un sistema sencillo para coordinar despachos, traslados y confirmaciones, pero no quieren reemplazar todo su software administrativo. La hipótesis no está validada todavía.

Antes de ampliar el alcance, entrevistar al menos tres empresas de cada segmento prioritario y preguntar:

- ¿Cómo registran y asignan hoy las entregas y traslados?
- ¿Cuántas sucursales, vehículos y despachos manejan?
- ¿Quién avisa al cliente o a la sucursal cuando cambia una entrega?
- ¿Cómo confirman una entrega o recepción actualmente?
- ¿Necesitan registrar vehículos y conductores dentro de una plataforma propia?
- ¿Usarían un sistema independiente y qué función tendría que resolver primero?
- ¿Qué aplicaciones usan hoy y cuáles son opcionales para su operación?

La investigación local y las soluciones similares se documentan en [Producto e investigación](PRODUCTO_Y_DEMO.md). El análisis de GestionaSV queda como referencia comparativa, no como diseño de integración, en [Referencia de GestionaSV](MAPA_VALOR_GESTIONASV.md).

## 7. No construir en la primera versión

- Un ERP completo, contabilidad, facturación fiscal, cobros o nómina.
- Un CRM general o herramientas de marketing.
- Dependencia de API, ERP, CRM, WMS, TMS o GPS de terceros para registrar despachos.
- Compra de hardware como condición para probar el producto.
- Predicción con IA, optimización avanzada de rutas o portal de pedidos al consumidor antes de validar la operación básica.

## 8. Criterios generales de aceptación

- SendaOps se puede configurar y utilizar sin otro software empresarial.
- Entrega a cliente y traslado entre sucursales son recorridos diferenciados.
- Cada organización solo puede consultar su propia información.
- La interfaz distingue datos reales, de prueba y simulados.
- Los enlaces públicos expiran y se pueden revocar; muestran solo información necesaria.
- Las confirmaciones e incidencias quedan en un historial con fecha y actor.
- Una señal GPS atrasada se presenta como atrasada, nunca como ubicación actual.
- El seguimiento de una persona se limita al viaje laboral activo, tiene indicador visible y termina al cerrar el viaje.
- Las pantallas de despacho, conductor y receptor se pueden usar desde teléfono.

## 9. Riesgos y decisiones abiertas

- **Segmento inicial:** falta validar qué tipo de empresa tiene el problema más frecuente y pagaría por resolverlo.
- **Alcance de flota:** decidir si el primer piloto solo registra vehículos o también requiere app de conductor y GPS.
- **Privacidad:** definir acceso, avisos, duración del seguimiento y conservación de ubicación antes de activar GPS real.
- **Devoluciones:** confirmar si forman parte de una etapa temprana o se posponen hasta después de probar entregas y traslados.
- **Nombre:** SendaOps es nombre de trabajo; falta revisar marca y dominio antes de publicar o vender.
- **AWS:** Amplify está configurado para el frontend estático; FastAPI solo corre localmente y aún no hay recursos desplegados.

## 10. Documentos relacionados

- [Producto, investigación local y demo](PRODUCTO_Y_DEMO.md)
- [Referencia de GestionaSV](MAPA_VALOR_GESTIONASV.md)
- [Arquitectura del backend independiente](ARQUITECTURA_BACKEND.md)
- [README de SendaOps](../README.md)
