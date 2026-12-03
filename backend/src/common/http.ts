import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Injectable, NestInterceptor, ExecutionContext, CallHandler, BadRequestException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { map } from 'rxjs/operators';
import { randomUUID } from 'node:crypto';
import { frontendOrigins } from '../config';
export type Principal = { userId: string; sessionId: string; role: 'EXPLORER' | 'COMMAND_CENTER' | 'ADMIN'; explorerId: string | null };
export type AuthRequest = Request & { principal: Principal; requestId: string };
@Catch()
export class SafeExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp(); const res = ctx.getResponse<Response>(); const req = ctx.getRequest<AuthRequest>();
    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    const body = exception instanceof HttpException ? exception.getResponse() : null;
    const validation = body && typeof body === 'object' && 'message' in body ? body.message : null;
    const code = ({ 400: 'VALIDATION_ERROR', 401: 'UNAUTHENTICATED', 403: 'FORBIDDEN', 404: 'NOT_FOUND', 409: 'CONFLICT', 429: 'RATE_LIMITED', 503: 'UNAVAILABLE' } as Record<number,string>)[status] ?? 'INTERNAL_ERROR';
    res.status(status).json({ error: { code, message: status >= 500 ? 'Service unavailable. Try again.' : typeof validation === 'string' ? validation : Array.isArray(validation) ? 'Check the submitted fields.' : code, ...(Array.isArray(validation) ? { details: validation } : {}) }, requestId: req.requestId ?? randomUUID() });
  }
}
@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler) { return next.handle().pipe(map(data => ({ data }))); }
}
export function requireBrowserOrigin(req: Request) {
  if (!frontendOrigins.includes(req.get('origin') ?? '') || !req.is('application/json')) throw new BadRequestException('A JSON request from a configured frontend origin is required.');
}
