import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import { PrismaClient } from '@prisma/client';
import { healthRoutes } from './routes/health.js';
import { authRoutes } from './routes/auth.js';
import { gameRoutes } from './routes/game.js';
import { adminContentRoutes } from './routes/adminContent.js';

export function buildApp(prisma = new PrismaClient()) {
  const app = Fastify({ logger: true, trustProxy: true, bodyLimit: 1024 * 1024 });
  const origin = process.env.PUBLIC_ORIGIN;

  app.register(helmet, { contentSecurityPolicy: false });
  app.register(cookie);
  app.register(jwt, { secret: process.env.SESSION_SECRET || 'development-only-secret-change-me', cookie: { cookieName: 'admin_session', signed: false } });
  app.register(rateLimit, { global: false });
  app.register(cors, {
    origin: (incoming, cb) => {
      if (!incoming || !origin || incoming === origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(incoming)) return cb(null, true);
      cb(new Error('Origin nicht erlaubt'), false);
    },
    credentials: true
  });

  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error);
    const status = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
    reply.code(status).send({ error: status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR', message: status >= 500 ? 'Unerwarteter Serverfehler.' : error.message });
  });

  app.register(async (instance) => healthRoutes(instance, prisma));
  app.register(async (instance) => gameRoutes(instance, prisma));
  app.register(async (instance) => authRoutes(instance, prisma));
  app.register(async (instance) => adminContentRoutes(instance, prisma));

  app.addHook('onClose', async () => prisma.$disconnect());
  return app;
}
