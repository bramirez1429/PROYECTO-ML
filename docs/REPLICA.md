# Estado de la réplica

Esta rama de trabajo recupera el proyecto original por etapas. La estructura local de NestJS utiliza `backend/src/`; los archivos de origen se van trasladando a esa estructura.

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

## Pendiente

- Confirmar las versiones finales de los archivos recuperados de capturas y textos anteriores.
- Incorporar el módulo Users, su entidad, DTO, servicio y el decorador CurrentUser.
- Incorporar los tests y la configuración original de dependencias, SQLite y TypeScript.
- Completar el resto del backend y el frontend.

La réplica todavía está incompleta y no se verificó su compilación. La clave JWT predeterminada que aparece en el módulo de autenticación es un valor de desarrollo del ejemplo original y debe reemplazarse con una configuración segura antes de un despliegue real.
