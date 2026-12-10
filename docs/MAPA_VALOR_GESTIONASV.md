# Referencia comparativa: GestionaSV

Revisión del código y la documentación de `GESTIONASV_ERP`, hecha el 9 de diciembre de 2026. Este documento conserva un ejemplo de software usado para estudiar procesos de distribución. **SendaOps se está diseñando como producto independiente:** este análisis no define una integración, no asume que el cliente use GestionaSV y no convierte al ERP en requisito.

## Qué muestra este ejemplo

GestionaSV contiene funciones para pedidos, salidas de inventario, traslados entre sucursales, flota, conductores y seguimiento GPS interno. Esas funciones sirven como referencia para entender qué procesos operativos puede pedir una empresa. También muestran que el mercado ya tiene sistemas que combinan administración e inventario con transporte.

| Proceso revisado | Qué hace GestionaSV según el código/documentación revisados | Decisión para SendaOps independiente |
|---|---|---|
| Pedido y salida de mercancía | Mantiene documentos comerciales y registra salidas físicas con cantidades y trazabilidad. | SendaOps creará sus propios despachos con referencia, destino y resumen de carga; no será una contabilidad ni un kardex valorizado. |
| Traslado entre sucursales | Maneja aprobación, vehículo/conductor, mercancía en tránsito, recepción y discrepancias. | SendaOps tendrá su propio recorrido de traslado y confirmación de recepción. |
| Flota y conductores | Mantiene vehículos, conductores y requisitos para el despacho. | SendaOps administrará los vehículos y conductores que necesita para planificar y seguir sus viajes. |
| Seguimiento GPS | Incluye código para dar seguimiento a algunos viajes, pero el despliegue real depende de servicios y dispositivos activos. | SendaOps diseñará su propio seguimiento móvil/GPS; no asumirá que ya tiene acceso a una señal existente. |
| Confirmación de cliente | Los registros de salida no necesariamente equivalen a una prueba externa de quién recibió la carga y cuándo. | SendaOps guardará su propia prueba de entrega o recepción, con código/QR y hora. |

## Qué significa para el producto

SendaOps necesita ser útil desde una cuenta nueva: una empresa crea sus sucursales, clientes, flota y despachos en el sistema, asigna los viajes y comparte el seguimiento. No tendrá que configurar una conexión con GestionaSV ni con un ERP de otra marca.

El producto tampoco debe intentar reemplazar todas las áreas de un ERP. El alcance es la operación de distribución: despachos, rutas, vehículos y conductores, incidencias, seguimiento y recepción. Contabilidad, facturación fiscal, nómina y un kardex financiero quedan fuera del primer producto.

La inspección de GPS de GestionaSV tampoco prueba que el servicio esté activo en producción. Ese hallazgo solo se conserva como contexto de la revisión; SendaOps planificará y validará sus propias fuentes de ubicación antes de presentar GPS real.

## Referencias revisadas

- [Resumen de capacidades de GestionaSV](../../GESTIONASV_ERP/README.md)
- [Contratos de API y traslados](../../GESTIONASV_ERP/docs/api.md)
- [Pedidos de venta](../../GESTIONASV_ERP/backend/app/api/v1/routers/sales_orders.py)
- [Salidas físicas de ventas](../../GESTIONASV_ERP/backend/app/application/sales/deliveries.py)
- [Traslados de inventario](../../GESTIONASV_ERP/backend/app/api/v1/routers/inventory_transfers.py)
- [Validación de vehículo y conductor](../../GESTIONASV_ERP/backend/app/application/fleet/dispatch.py)
- [Seguimiento GPS interno](../../GESTIONASV_ERP/backend/app/api/v1/routers/tracking.py)
- [Estado de GPS en producción](../../GESTIONASV_ERP/docs/gps-produccion.md)
