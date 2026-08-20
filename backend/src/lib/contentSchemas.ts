import { z } from 'zod';

const json = z.any();
const nullableString = z.string().trim().min(1).nullable().optional();
const base = { createdAt: z.any().optional(), updatedAt: z.any().optional(), id: z.string().optional() };

export const contentSchemas = {
  departments: z.object({ ...base, slug: z.string().min(2), name: z.string().min(2), shortName: z.string().min(1), description: z.string().min(2), tasks: json, location: z.string().min(1), icon: z.string().min(1), unlockCondition: json.optional().nullable() }).strict(),
  rooms: z.object({ ...base, code: z.string().min(2), name: z.string().min(2), floor: z.coerce.number().int(), x: z.coerce.number().int(), y: z.coerce.number().int(), width: z.coerce.number().int().positive(), height: z.coerce.number().int().positive(), description: z.string().nullable().optional(), departmentId: nullableString }).strict(),
  npcs: z.object({ ...base, key: z.string().min(2), displayName: z.string().min(2), role: z.string().min(2), description: z.string().min(2), sprite: z.string().min(1), x: z.coerce.number().int(), y: z.coerce.number().int(), interactionCondition: json.optional().nullable(), departmentId: nullableString, roomId: nullableString }).strict(),
  dialogs: z.object({ ...base, key: z.string().min(2), title: z.string().min(2), npcId: nullableString }).strict(),
  dialogSteps: z.object({ ...base, dialogId: z.string().min(1), orderIndex: z.coerce.number().int().min(0), speaker: z.string().min(1), text: z.string().min(1), condition: json.optional().nullable(), action: json.optional().nullable() }).strict(),
  dialogChoices: z.object({ ...base, dialogStepId: z.string().min(1), label: z.string().min(1), responseText: z.string().nullable().optional(), nextStepIndex: z.coerce.number().int().nullable().optional(), condition: json.optional().nullable(), action: json.optional().nullable() }).strict(),
  situations: z.object({ ...base, key: z.string().min(2), departmentId: z.string().min(1), title: z.string().min(2), difficulty: z.coerce.number().int().min(1).max(5), scenario: z.string().min(2), counterpartRole: z.string().min(1), dialogText: z.string().min(1), explanation: z.string().min(1), points: z.coerce.number().int().min(0), xp: z.coerce.number().int().min(0), prerequisites: json.optional().nullable(), nextSituationKey: z.string().nullable().optional(), tags: json }).strict(),
  situationChoices: z.object({ ...base, situationId: z.string().min(1), text: z.string().min(1), rating: z.enum(['BEST', 'PARTIAL', 'POOR']), feedback: z.string().min(1) }).strict(),
  quests: z.object({ ...base, key: z.string().min(2), departmentId: nullableString, giverNpcId: nullableString, title: z.string().min(2), description: z.string().min(2), type: z.enum(['VISIT_DEPARTMENT', 'TALK_TO_NPC', 'SOLVE_SITUATION', 'DISCOVER_ROOM']), target: json, xp: z.coerce.number().int().min(0), rewardText: z.string().min(1) }).strict(),
  achievements: z.object({ ...base, key: z.string().min(2), title: z.string().min(2), description: z.string().min(2), icon: z.string().min(1), criteria: json, xp: z.coerce.number().int().min(0) }).strict(),
  configurations: z.object({ key: z.string().min(1), value: json, description: z.string().nullable().optional(), updatedAt: z.any().optional() }).strict()
} as const;

export type ContentResource = keyof typeof contentSchemas;
export const contentResourceNames = Object.keys(contentSchemas) as ContentResource[];

export function parseCreate(resource: ContentResource, value: unknown) {
  const parsed = contentSchemas[resource].parse(value) as Record<string, unknown>;
  delete parsed.id; delete parsed.createdAt; delete parsed.updatedAt;
  return parsed;
}

export function parseUpdate(resource: ContentResource, value: unknown) {
  const schema = contentSchemas[resource] as z.ZodObject<any>;
  const parsed = schema.partial().parse(value) as Record<string, unknown>;
  delete parsed.id; delete parsed.createdAt; delete parsed.updatedAt;
  if (resource === 'configurations') delete parsed.key;
  return parsed;
}
