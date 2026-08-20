import type { FastifyInstance } from 'fastify';
import type { PrismaClient } from '@prisma/client';

export async function gameRoutes(app: FastifyInstance, prisma: PrismaClient) {
  app.get('/api/game/bootstrap', async (_request, reply) => {
    try {
      const [departments, achievements, configurations, quests] = await Promise.all([
        prisma.department.findMany({
          orderBy: { name: 'asc' },
          include: {
            rooms: true,
            npcs: {
              include: {
                dialogs: {
                  include: { steps: { orderBy: { orderIndex: 'asc' }, include: { choices: true } } }
                }
              }
            },
            situations: { orderBy: [{ difficulty: 'asc' }, { title: 'asc' }], include: { choices: true } }
          }
        }),
        prisma.achievement.findMany({ orderBy: { title: 'asc' } }),
        prisma.configuration.findMany(),
        prisma.quest.findMany({ orderBy: { title: 'asc' } })
      ]);
      const config = Object.fromEntries(configurations.map((c) => [c.key, c.value]));
      return { version: 1, config, departments, achievements, quests };
    } catch (error) {
      app.log.error(error);
      return reply.code(503).send({ error: 'CONTENT_UNAVAILABLE', message: 'Die Rathaus-Inhalte konnten gerade nicht geladen werden.' });
    }
  });
}
