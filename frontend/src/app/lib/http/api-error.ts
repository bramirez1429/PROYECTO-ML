export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function errorMessage(status: number, payload: unknown): string {
  const message = (payload as { message?: string | string[] })?.message;
  if (Array.isArray(message)) return message[0];
  if (message) return message;
  return (
    (
      {
        400: 'Solicitud inválida.',
        401: 'Tu sesión ha expirado. Volvé a iniciar sesión.',
        403: 'No tenés permisos para realizar esta acción.',
        404: 'Recurso no encontrado.',
        409: 'Conflicto con la operación solicitada.',
        429: 'Demasiadas solicitudes.',
        500: 'Error interno del servidor.',
        503: 'Servicio temporalmente no disponible.',
      } as Record<number, string>
    )[status] ?? 'No se pudo completar la solicitud.'
  );
}
