import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Request, Response } from 'express';
import { Observable, catchError, finalize, throwError } from 'rxjs';

type RequestWithId = Request & { requestId?: string };

@Injectable()
export class HttpObservabilityInterceptor implements NestInterceptor {
  private readonly logger = new Logger(HttpObservabilityInterceptor.name);
  private readonly slowRequestMs = positiveInteger(process.env.SLOW_REQUEST_THRESHOLD_MS, 500);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<RequestWithId>();
    const response = http.getResponse<Response>();
    const requestId = request.requestId ?? randomUUID();
    const startedAt = performance.now();
    let failed = false;
    let errorStatusCode: number | undefined;

    request.requestId = requestId;
    response.setHeader('X-Request-Id', requestId);
    return next.handle().pipe(
      catchError((error: unknown) => {
        failed = true;
        errorStatusCode = error instanceof HttpException ? error.getStatus() : 500;
        return throwError(() => error);
      }),
      finalize(() => {
        const durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
        const statusCode = errorStatusCode ?? response.statusCode;
        const severity =
          failed || statusCode >= 500 ? 'error' : durationMs >= this.slowRequestMs ? 'warn' : 'log';
        this.logger[severity](
          JSON.stringify({
            timestamp: new Date().toISOString(),
            requestId,
            method: request.method,
            route: request.route?.path ?? request.path,
            statusCode,
            durationMs,
            severity,
          }),
        );
      }),
    );
  }
}

function positiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}
