import type { FastifyInstance } from 'fastify';
import { Prisma, type PrismaClient } from '@prisma/client';
import { requireAdmin } from '../lib/auth.js';
import { contentResourceNames, parseCreate, parseUpdate, type ContentResource } from '../lib/contentSchemas.js';

const delegateNames: Record<ContentResource, keyof PrismaClient> = {
  departments: 'department', rooms: 'room', npcs: 'npc', dialogs: 'dialog', dialogSteps: 'dialogStep', dialogChoices: 'dialogChoice',
  situations: 'situation', situationChoices: 'situationChoice', quests: 'quest', achievements: 'achievement', configurations: 'configuration'
};

function resourceOf(value: string): ContentResource | null {
  return contentResourceNames.includes(value as ContentResource) ? value as ContentResource : null;
}

function delegate(prisma: PrismaClient, resource: ContentResource): any {
  return (prisma as any)[delegateNames[resource]];
}

function whereKey(resource: ContentResource, id: string) {
  return resource === 'configurations' ? { key: id } : { id };
}

function cleanJsonStrings(data: Record<string, unknown>) {
  const jsonFields = new Set(['tasks', 'unlockCondition', 'interactionCondition', 'condition', 'action', 'prerequisites', 'tags', 'target', 'criteria', 'value']);
  for (const [key, value] of Object.entries(data)) {
    if (jsonFields.has(key) && typeof value === 'string') {
      try { data[key] = JSON.parse(value); } catch { /* zod accepted string for any; keep it if author intentionally wants a string */ }
    }
  }
  return data;
}

export async function adminContentRoutes(app: FastifyInstance, prisma: PrismaClient) {
  app.get('/api/admin/content/:resource', { preHandler: requireAdmin }, async (request, reply) => {
    const resource = resourceOf((request.params as any).resource);
    if (!resource) return reply.code(404).send({ error: 'UNKNOWN_RESOURCE', message: 'Unbekannter Inhaltstyp.' });
    const rows = await delegate(prisma, resource).findMany({ take: 500 });
    return { resource, rows };
  });

  app.post('/api/admin/content/:resource', { preHandler: requireAdmin }, async (request, reply) => {
    const resource = resourceOf((request.params as any).resource);
    if (!resource) return reply.code(404).send({ error: 'UNKNOWN_RESOURCE', message: 'Unbekannter Inhaltstyp.' });
    try {
      const data = cleanJsonStrings(parseCreate(resource, request.body));
      const row = await delegate(prisma, resource).create({ data });
      return reply.code(201).send(row);
    } catch (error: any) {
      if (error?.name === 'ZodError') return reply.code(400).send({ error: 'VALIDATION_ERROR', message: 'Eingaben sind unvollständig oder ungültig.', details: error.issues });
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return reply.code(409).send({ error: 'DUPLICATE', message: 'Ein Eintrag mit diesem eindeutigen Schlüssel existiert bereits.' });
      app.log.error(error); return reply.code(500).send({ error: 'CREATE_FAILED', message: 'Eintrag konnte nicht erstellt werden.' });
    }
  });

  app.patch('/api/admin/content/:resource/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const resource = resourceOf((request.params as any).resource);
    const id = (request.params as any).id as string;
    if (!resource) return reply.code(404).send({ error: 'UNKNOWN_RESOURCE', message: 'Unbekannter Inhaltstyp.' });
    try {
      const data = cleanJsonStrings(parseUpdate(resource, request.body));
      const row = await delegate(prisma, resource).update({ where: whereKey(resource, id), data });
      return row;
    } catch (error: any) {
      if (error?.name === 'ZodError') return reply.code(400).send({ error: 'VALIDATION_ERROR', message: 'Eingaben sind ungültig.', details: error.issues });
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return reply.code(404).send({ error: 'NOT_FOUND', message: 'Eintrag nicht gefunden.' });
      app.log.error(error); return reply.code(500).send({ error: 'UPDATE_FAILED', message: 'Eintrag konnte nicht geändert werden.' });
    }
  });

  app.delete('/api/admin/content/:resource/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const resource = resourceOf((request.params as any).resource);
    const id = (request.params as any).id as string;
    if (!resource) return reply.code(404).send({ error: 'UNKNOWN_RESOURCE', message: 'Unbekannter Inhaltstyp.' });
    try {
      await delegate(prisma, resource).delete({ where: whereKey(resource, id) });
      return reply.code(204).send();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') return reply.code(409).send({ error: 'IN_USE', message: 'Der Eintrag wird noch von anderen Inhalten verwendet und kann nicht gelöscht werden.' });
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return reply.code(404).send({ error: 'NOT_FOUND', message: 'Eintrag nicht gefunden.' });
      app.log.error(error); return reply.code(500).send({ error: 'DELETE_FAILED', message: 'Eintrag konnte nicht gelöscht werden.' });
    }
  });
}
