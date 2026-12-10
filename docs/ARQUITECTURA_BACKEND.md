# SendaOps: arquitectura del backend independiente

## Decisión de alcance

SendaOps funcionará como aplicación independiente. Cada empresa podrá administrar dentro de SendaOps sus sucursales, clientes, vehículos, conductores y despachos; no necesita un ERP, CRM ni otro sistema para empezar a operar. Los estados, recorridos y confirmaciones pertenecen a SendaOps.

El producto guarda los datos operativos necesarios para una entrega o traslado, no contabilidad ni un kardex financiero. Una importación o integración con otros sistemas no forma parte de este diseño inicial y no es requisito de uso.

La app actual es una demo local. Este diseño todavía no se ha implementado ni conectado a una base de datos. Antes de crear migraciones hay que revisar el modelo de empresas, sucursales, acceso por rol, registro de flota y límites de seguimiento público.

## Stack y estado

- **Frontend:** Angular, publicado como aplicación estática en AWS Amplify.
- **API:** FastAPI. El prototipo local usa SQLite; el servicio de API aún no está alojado en AWS.
- **Producción futura:** una base de datos administrada y un alojamiento para FastAPI deben elegirse y desplegarse por separado. La publicación estática de Amplify no ejecuta este servidor Python.
- **Acceso futuro:** inicio de sesión y roles para personal de despacho y conductores; no están implementados en este prototipo.
- Las claves administrativas y secretos permanecerán en servicios del servidor, nunca en el JavaScript público.
- Sin GPS continuo, SMS, WhatsApp o archivos en la primera entrega del backend.

El prototipo actual implementa una API de demostración para listar, crear y actualizar entregas y traslados. Guarda datos ficticios en `backend/data/sendaops.sqlite3` y los conserva entre reinicios. No tiene autenticación ni aislamiento por empresa, así que no debe manejar información real ni exponerse públicamente.

## Datos propios de SendaOps

### `companies`

- `id`: identificador de la empresa que contrata SendaOps.
- `name`, `timezone`, `created_at`.
- Configuración básica de marca y preferencias operativas.

### `company_members`

- `company_id`, `user_id`, `role`, `created_at`.
- Roles iniciales: administrador, despachador, conductor y receptor de sucursal.
- Una persona puede tener acceso a más de una empresa si cada membresía está autorizada.

### `branches`

- `id`, `company_id`, `name`, `address`, `city`, `timezone`, `active`.
- Las direcciones completas solo se muestran a personal autorizado.

### `customers`

- `id`, `company_id`, `name`, `contact_label`, `phone` opcional, destinos de entrega y `active`.
- En el enlace público solo se muestra el nombre o referencia aprobada por la empresa.

### `vehicles` y `drivers`

- `vehicles`: empresa, matrícula o código interno, tipo, capacidad opcional y estado.
- `drivers`: vínculo con usuario si tiene acceso móvil, nombre de trabajo y estado.
- La ubicación GPS no se guarda en estas tablas maestras.

### `shipments`

- `id`, `company_id`, `created_by_user_id`.
- `movement_type`: `customer_delivery` o `branch_transfer`; `return_pickup` se añadirá después de validar devoluciones.
- `reference`: código interno legible de SendaOps.
- `origin_branch_id`, `destination_branch_id` o `customer_id` según el tipo de movimiento.
- `destination_label`: texto de destino requerido para una entrega; solo se publica una zona aproximada.
- `cargo_summary`, `package_count` y observaciones internas opcionales. No representan inventario valorizado.
- `vehicle_id`, `driver_id` propios de SendaOps, opcionales hasta su asignación.
- `status`, `eta_start`, `eta_end`, `created_at`, `updated_at`.
- `tracking_token_digest`, `expires_at` y `revoked_at` para un enlace público; nunca se guarda el token original.

### `shipment_events`

- `id`, `company_id`, `shipment_id`, `actor_id`, `event_type`, `status`, `created_at`.
- `public_message` contiene únicamente texto aprobado para cliente o sucursal receptora.
- El evento es de solo lectura después de crearse; un cambio agrega otro evento.

La ubicación detallada de vehículos, cuando se implemente, irá en una tabla separada con permisos y retención limitada. No se expondrá GPS preciso en el enlace público.

## Reglas de acceso

| Quién | Qué puede hacer |
|---|---|
| Administrador de empresa | Configurar sucursales, usuarios, clientes y flota de su empresa. |
| Despachador | Crear viajes, asignar recursos y registrar estados e incidencias. |
| Conductor autorizado | Consultar sus viajes y registrar salida, llegada e incidencias desde el móvil. |
| Receptor interno de sucursal | Consultar y confirmar los traslados dirigidos a su sucursal. |
| Cliente o receptor con enlace válido | Ver los datos públicos permitidos y confirmar la recepción con el mecanismo aprobado. |
| Visitante sin enlace válido | No obtiene detalles del viaje. |

Las tablas aplicarán aislamiento por `company_id` en el servidor y en Row Level Security. La autorización revisará membresía y, para operaciones internas, el alcance de sucursal. Un enlace público dará acceso únicamente a la vista limitada de un viaje y no habilitará lectura directa de tablas.

## Enlace de seguimiento y confirmación

1. El servidor genera un token aleatorio URL-safe y guarda solo su hash.
2. La vista pública lo usa para consultar una función que verifica existencia, expiración y revocación.
3. La función devuelve campos permitidos: referencia, tipo de movimiento, estado, zona aproximada, ventana e historial público.
4. La confirmación se valida del lado del servidor, se limita por intentos y crea un evento ligado al viaje.
5. Despacho puede revocar el enlace o generar uno nuevo.

El código de recepción no se mostrará en la página pública. En un piloto se entregará por el canal que el negocio elija. El flujo actual que enseña códigos en la demo es solo para probar la interfaz con datos ficticios.

## Cambios de estado

- Entrega: preparación → tránsito → reparto → entrega; cualquier estado activo puede pasar a incidencia.
- Traslado: preparación → tránsito → recepción; el flujo puede incluir incidencia y reanudación.
- Una incidencia solo vuelve a un estado activo cuando un despachador o conductor autorizado confirma la continuación.
- Cada cambio y su evento se escriben en una única transacción del servidor.
- La recepción no necesita un sistema externo: SendaOps registra su propio estado y actor.

## Privacidad de ubicación

- GPS no es necesario para registrar o completar un despacho.
- Si se activa ubicación, se limita a vehículos/viajes autorizados y al tiempo operativo definido.
- El seguimiento de un conductor empieza cuando inicia el viaje asignado, queda indicado en su vista y termina al cerrarlo.
- La aplicación registra paradas y eventos del viaje para verificar el avance; la coordenada aislada no se usa para concluir por sí sola que hubo incumplimiento.
- La app indica cuándo se capturó la última posición y diferencia señal activa de dato vencido.
- La vista pública enseña una zona aproximada y hora de actualización, no coordenadas exactas.
- Definir aviso, permisos, precisión y retención antes de activar seguimiento real.

## Estado del entorno

- `amplify.jsonc` configura el build estático de Angular en `dist/sendaops/browser` y el fallback de la SPA. `public/config.json` permite configurar la URL de API al publicar el frontend.
- FastAPI y SQLite funcionan como prototipo local; Amplify no aloja esta API.
- Al alojar la API, se debe configurar `SENDAOPS_ALLOWED_ORIGINS` con el dominio del frontend.
- No hay autenticación, PostgreSQL, cuentas de empresa, permisos ni seguimiento GPS en vivo.
- No se han creado recursos de AWS ni desplegado la app o la API.
- El modelo futuro de organizaciones, membresías y permisos descrito arriba es una propuesta, no un esquema ya aplicado.

## Secuencia para implementarlo

1. Confirmar el segmento piloto y los roles mínimos para una empresa.
2. Añadir autenticación, organizaciones, membresías, sucursales y clientes.
3. Añadir vehículos, conductores, despachos e historial con permisos por empresa.
4. Cambiar SQLite local por una base de datos administrada y persistencia compartida.
5. Proteger enlaces públicos, códigos de recepción y validación de confirmaciones.
6. Incorporar vistas móviles de conductor y receptor.
7. Diseñar ubicación GPS y devoluciones después de validar el flujo base.
8. Autorizar un entorno de AWS solo cuando el dueño de la cuenta lo decida; el despliegue crea recursos y puede generar cargos.
