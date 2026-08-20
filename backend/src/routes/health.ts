import type { FastifyInstance } from 'fastify';
import type { PrismaClient } from '@prisma/client';

export async function healthRoutes(app: FastifyInstance, prisma: PrismaClient) {
  app.get('/api/health', async (_request, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'ok' };
    } catch (error) {
      app.log.error(error);
      return reply.code(503).send({ status: 'degraded', database: 'unavailable' });
    }
  });
}
