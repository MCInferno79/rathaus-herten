import type { FastifyInstance } from 'fastify';
import type { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { hashPassword, passwordPolicy, verifyPassword } from '../lib/password.js';
import { requireAdmin } from '../lib/auth.js';

const loginSchema = z.object({ username: z.string().min(1).max(80), password: z.string().min(1).max(256) });
const changeSchema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(12).max(256) });

export async function authRoutes(app: FastifyInstance, prisma: PrismaClient) {
  const secureCookie = (process.env.PUBLIC_ORIGIN || '').startsWith('https://');

  app.post('/api/admin/auth/login', { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } }, async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'VALIDATION_ERROR', message: 'Benutzername oder Passwort fehlt.' });
    const user = await prisma.adminUser.findUnique({ where: { username: parsed.data.username } });
    if (!user || !(await verifyPassword(user.passwordHash, parsed.data.password))) {
      return reply.code(401).send({ error: 'INVALID_LOGIN', message: 'Anmeldung fehlgeschlagen.' });
    }
    const token = app.jwt.sign({ sub: user.id, username: user.username }, { expiresIn: '8h' });
    reply.setCookie('admin_session', token, { httpOnly: true, sameSite: 'lax', secure: secureCookie, path: '/', maxAge: 60 * 60 * 8 });
    return { ok: true, username: user.username };
  });

  app.get('/api/admin/auth/me', { preHandler: requireAdmin }, async (request) => ({ ok: true, user: request.user }));

  app.post('/api/admin/auth/logout', { preHandler: requireAdmin }, async (_request, reply) => {
    reply.clearCookie('admin_session', { path: '/' });
    return { ok: true };
  });

  app.post('/api/admin/auth/change-password', { preHandler: requireAdmin }, async (request, reply) => {
    const parsed = changeSchema.safeParse(request.body);
    if (!parsed.success || !passwordPolicy(parsed.data.newPassword)) {
      return reply.code(400).send({ error: 'PASSWORD_POLICY', message: 'Neues Passwort: mindestens 12 Zeichen, Groß-/Kleinbuchstabe und Zahl.' });
    }
    const jwtUser = request.user as { sub: string };
    const user = await prisma.adminUser.findUnique({ where: { id: jwtUser.sub } });
    if (!user || !(await verifyPassword(user.passwordHash, parsed.data.currentPassword))) {
      return reply.code(400).send({ error: 'WRONG_PASSWORD', message: 'Das aktuelle Passwort ist nicht korrekt.' });
    }
    await prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.newPassword) } });
    return { ok: true };
  });
}
