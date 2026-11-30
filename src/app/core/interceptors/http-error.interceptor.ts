import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { TimeoutError, catchError, throwError } from 'rxjs';
import { ApiError } from '../models/reporte.model';

export interface NormalizedHttpError {
  status: number;
  message: string;
}

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((err: HttpErrorResponse | TimeoutError) => {
      if (err instanceof TimeoutError) {
        return throwError(
          () =>
            ({
              status: 408,
              message:
                'La solicitud tardó demasiado tiempo. Si el servidor está en reposo (Render), puede demorar unos segundos en iniciar; intenta nuevamente.'
            }) satisfies NormalizedHttpError
        );
      }
      const normalized: NormalizedHttpError = {
        status: err.status,
        message: extractFriendlyMessage(err)
      };
      return throwError(() => normalized);
    })
  );
};

function extractFriendlyMessage(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica tu conexión, que el backend esté activo y la configuración de CORS.';
  }

  const body = err.error as Partial<ApiError> | string | null;
  if (body && typeof body === 'object' && typeof body.mensaje === 'string' && body.mensaje.trim()) {
    return body.mensaje;
  }

  switch (err.status) {
    case 400:
      return 'Los datos enviados no son válidos. Revisa los campos del formulario.';
    case 401:
      return 'Usuario o contraseña incorrectos.';
    case 404:
      return 'No se encontró el recurso solicitado.';
    case 409:
      return 'La operación no está permitida por las reglas del negocio.';
    default:
      return 'Ocurrió un error inesperado al comunicarse con el servidor.';
  }
}
