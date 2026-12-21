# Estado de la réplica

La rama main recupera el proyecto original por etapas. La estructura local de NestJS utiliza `backend/src/`; los archivos de origen se van trasladando a esa estructura.

| Archivo | Origen |
| --- | --- |
| `backend/src/auth/auth.module.ts` | Reconstruido de una captura legible del módulo Auth |
| `backend/src/auth/dto/login.dto.ts` | Reconstruido de captura legible; confirmar orden exacto de las clases de caracteres |
| `backend/src/auth/guards/jwt-auth.guard.ts` | Reconstruido de captura; parte de la firma se encontraba cubierta |
| `backend/src/auth/auth.controller.ts` | Código completo pegado anteriormente; validar contra versión final |
| `backend/src/auth/auth.service.ts` | Código completo pegado previamente; la captura final parece traducir errores al español |
| `backend/src/users/users.repository.ts` | Código pegado en texto al principio del proyecto; validar versión final |
| `backend/src/metrics/metrics.service.ts` | Recuperado de las capturas completas de MetricsService; formato ajustado. |
| `backend/src/metrics/dto/metrics-response.dto.ts` | Código original recibido como texto. |
| `backend/src/metrics/metrics.controller.ts` | Reconstruido de captura completa. |
| `backend/src/metrics/metrics.module.ts` | Reconstruido de captura completa. |
| `backend/src/metrics/metrics.repository.ts` | Código original recibido como texto. |
| `backend/src/metrics/metrics.service.spec.ts` | Código original recibido como texto. |
| `backend/src/notifications/dto/notification-payload.dto.ts` | Reconstruido de captura completa. |
| `backend/src/notifications/interfaces/notification-channel.interface.ts` | Reconstruido de captura completa. |
| `backend/src/notifications/entities/notification-delivery.entity.ts` | Reconstruido de captura completa. |
| `backend/src/notifications/channels/email-notification.channel.ts` | Reconstruido de capturas; se repuso la referencia al ID de pregunta en la línea de log parcialmente recortada. |
| `backend/src/notifications/notifications.module.ts` | Reconstruido de captura completa. |
| `backend/src/notifications/notifications.service.ts` | Código original recibido como texto. |
| `backend/src/notifications/notifications.service.spec.ts` | Código original recibido como texto. |
| `backend/src/observability/http-observability.interceptor.ts` | Código original recibido como texto. |
| `backend/src/orders/dto/create-order.dto.ts` | Reconstruido de capturas. |
| `backend/src/orders/dto/filter-orders.dto.ts` | Reconstruido de capturas; confirmar límites de longitud, valor predeterminado y transformación de orderNumber. |
| `backend/src/orders/dto/update-order-status.dto.ts` | Reconstruido de capturas. |
| `backend/src/orders/enums/order-status.enum.ts` | Reconstruido de capturas. |
| `backend/src/orders/entities/order-item.entity.ts` | Reconstruido de capturas. |
| `backend/src/orders/entities/order.entity.ts` | Reconstruido de capturas; confirmar longitud de columna status. |
| `backend/src/orders/orders.service.spec.ts` | Reconstruido de capturas. |
| `backend/src/orders/orders.repository.ts` | Reconstruido de capturas; confirmar tipo del parámetro status y límite dateTo. |
| `backend/src/orders/orders.module.ts` | Reconstruido de capturas completas. |
| `backend/src/orders/orders.service.ts` | Reconstruido de capturas completas; confirmar textos de excepciones y formato de orderNumber. |
| `backend/src/orders/orders.controller.ts` | Reconstruido de captura completa. |
| `backend/src/products/dto/create-product.dto.ts` | Reconstruido de capturas completas; confirmar MaxLength de description. |
| `backend/src/products/dto/list-products.dto.ts` | Reconstruido de capturas completas; confirmar límite predeterminado de paginación. |
| `backend/src/products/product.entity.ts` | Reconstruido de capturas completas; confirmar longitud de columna description. |
| `backend/src/products/products.repository.ts` | Código original recibido como texto. |
| `backend/src/products/products.seed.ts` | Código original recibido como texto. Carga 70 productos al vendedor más antiguo en el arranque; pendiente decidir si desactivar este comportamiento. |
| `backend/src/products/products.service.ts` | Reconstruido de captura completa. |
| `backend/src/products/products.controller.ts` | Reconstruido de captura completa. |
| `backend/src/products/products.module.ts` | Reconstruido de captura completa. |

## Pendiente

- Confirmar las versiones finales de los archivos recuperados de capturas y textos anteriores.
- Incorporar el módulo Users, su entidad, DTO, servicio y el decorador CurrentUser.
- Incorporar los tests y la configuración original de dependencias, SQLite y TypeScript.
- Incorporar QuestionPriority y conectar el módulo Notifications con Questions.
- Verificar el registro global del interceptor de observabilidad y sus tests E2E.
- Decidir si conservar el seed automático original de Products al arrancar.
- Completar el resto del backend y el frontend.

La réplica todavía está incompleta y no se verificó su compilación. La clave JWT predeterminada que aparece en el módulo de autenticación es un valor de desarrollo del ejemplo original y debe reemplazarse con una configuración segura antes de un despliegue real.
