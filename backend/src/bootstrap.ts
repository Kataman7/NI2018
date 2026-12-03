import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { OperationObject } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { randomUUID } from 'node:crypto';
import { AppModule } from './app.module';
import { config } from './config';
import { EnvelopeInterceptor, SafeExceptionFilter } from './common/http';
export async function createApp() {
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn', 'log'] });
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cookieParser());
  app.use((req: import('express').Request & { requestId: string }, res: import('express').Response, next: import('express').NextFunction) => {
    req.requestId = randomUUID(); res.setHeader('X-Request-Id', req.requestId);
    const started = Date.now();
    res.on('finish', () => console.log(JSON.stringify({ requestId: req.requestId, method: req.method, status: res.statusCode, durationMs: Date.now() - started })));
    next();
  });
  app.enableCors({ origin: config.FRONTEND_URL, credentials: true });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true, forbidUnknownValues: true }));
  app.useGlobalFilters(new SafeExceptionFilter());
  app.useGlobalInterceptors(new EnvelopeInterceptor());
  const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Explorer Assist').setVersion('0.1.0').setDescription('Phases 1-3 foundation. Success responses are wrapped in {data}; errors contain error and requestId. Feature routes outside identity/profiles/assignments/notifications are not implemented.').addBearerAuth().build());
  // The envelope is part of the actual contract, not only descriptive prose.
  for (const path of Object.values(document.paths)) for (const operation of Object.values(path ?? {})) {
    if (!operation || typeof operation !== 'object' || !('responses' in operation)) continue;
    for (const [code, response] of Object.entries((operation as OperationObject).responses ?? {})) {
      if (!code.startsWith('2') || !response || '$ref' in response) continue;
      const json = response.content?.['application/json'];
      if (json?.schema) json.schema = { type: 'object', required: ['data'], properties: { data: json.schema } };
    }
  }
  SwaggerModule.setup('api/docs', app, document, { jsonDocumentUrl: '/api/docs-json' });
  app.enableShutdownHooks();
  return { app, document };
}
