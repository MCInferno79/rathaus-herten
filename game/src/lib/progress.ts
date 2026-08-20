import type { Achievement, BootstrapData, Department, LevelRow, Quest, SituationRating } from '../data/types';

export const SAVE_KEY = 'rathaus-herten-save-v1';
export const SAVE_VERSION = 1;

export interface GameProgress {
  version: number;
  avatar: 'blue' | 'green' | 'burgundy';
  xp: number;
  visitedDepartments: string[];
  completedDialogs: string[];
  solvedSituations: string[];
  achievements: string[];
  activeQuests: string[];
  completedQuests: string[];
  visitedRooms: string[];
  lastScene: 'Exterior' | 'Interior';
  createdAt: string;
  updatedAt: string;
}

export function newProgress(avatar: GameProgress['avatar'] = 'blue'): GameProgress {
  const now = new Date().toISOString();
  return { version: SAVE_VERSION, avatar, xp: 0, visitedDepartments: [], completedDialogs: [], solvedSituations: [], achievements: [], activeQuests: [], completedQuests: [], visitedRooms: [], lastScene: 'Exterior', createdAt: now, updatedAt: now };
}

function unique(values: string[]) { return [...new Set(values)]; }

export function normalizeProgress(value: unknown): GameProgress {
  if (!value || typeof value !== 'object') return newProgress();
  const v = value as Partial<GameProgress>;
  if (v.version !== SAVE_VERSION) {
    const fresh = newProgress();
    fresh.xp = typeof v.xp === 'number' ? Math.max(0, v.xp) : 0;
    fresh.visitedDepartments = unique(Array.isArray(v.visitedDepartments) ? v.visitedDepartments.filter((x): x is string => typeof x === 'string') : []);
    return fresh;
  }
  return {
    ...newProgress(), ...v,
    version: SAVE_VERSION,
    avatar: v.avatar === 'green' || v.avatar === 'burgundy' ? v.avatar : 'blue',
    xp: typeof v.xp === 'number' ? Math.max(0, v.xp) : 0,
    visitedDepartments: unique(v.visitedDepartments || []), completedDialogs: unique(v.completedDialogs || []), solvedSituations: unique(v.solvedSituations || []),
    achievements: unique(v.achievements || []), activeQuests: unique(v.activeQuests || []), completedQuests: unique(v.completedQuests || []), visitedRooms: unique(v.visitedRooms || []),
    lastScene: v.lastScene === 'Interior' ? 'Interior' : 'Exterior'
  };
}

export function loadProgress(): GameProgress | null {
  try { const raw = localStorage.getItem(SAVE_KEY); return raw ? normalizeProgress(JSON.parse(raw)) : null; } catch { return null; }
}

export function saveProgress(progress: GameProgress) {
  progress.updatedAt = new Date().toISOString();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); return true; } catch { return false; }
}
export function clearProgress() { try { localStorage.removeItem(SAVE_KEY); } catch { /* storage unavailable */ } }

export function levelForXp(xp: number, table?: LevelRow[]) {
  const valid = Array.isArray(table) ? table.filter(r => r && Number.isFinite(Number(r.level)) && Number.isFinite(Number(r.minXp)) && typeof r.title === 'string') : [];
  const rows = (valid.length ? valid : [{ level: 1, minXp: 0, title: 'Rathaus-Neuling' }]).slice().sort((a,b) => Number(a.minXp)-Number(b.minXp));
  return rows.reduce((current, row) => xp >= Number(row.minXp) ? row : current, rows[0]);
}

export function ratingXp(baseXp: number, rating: SituationRating) {
  return Math.round(baseXp * (rating === 'BEST' ? 1 : rating === 'PARTIAL' ? 0.7 : 0.3));
}

export function departmentProgress(department: Department, p: GameProgress) {
  let score = p.visitedDepartments.includes(department.slug) ? 20 : 0;
  const dialogKeys = department.npcs.flatMap(n => n.dialogs.map(d => d.key));
  if (dialogKeys.length) score += 30 * (dialogKeys.filter(k => p.completedDialogs.includes(k)).length / dialogKeys.length);
  else score += 30;
  if (department.situations.length) score += 50 * (department.situations.filter(s => p.solvedSituations.includes(s.key)).length / department.situations.length);
  else score += 50;
  return Math.min(100, Math.round(score));
}

export function overallProgress(data: BootstrapData, p: GameProgress) {
  if (!data.departments.length) return 0;
  return Math.round(data.departments.reduce((sum, d) => sum + departmentProgress(d, p), 0) / data.departments.length);
}

export function achievementMet(a: Achievement, data: BootstrapData, p: GameProgress) {
  const c = a.criteria || {};
  switch (c.type) {
    case 'dialogCount': return p.completedDialogs.length >= Number(c.count || 1);
    case 'departmentsVisited': return p.visitedDepartments.length >= Number(c.count || 1);
    case 'situationsSolved': return p.solvedSituations.length >= Number(c.count || 1);
    case 'roomVisited': return p.visitedRooms.includes(String(c.roomCode));
    case 'departmentSituationsSolved': {
      const dep = data.departments.find(d => d.slug === c.department);
      return !!dep && dep.situations.filter(s => p.solvedSituations.includes(s.key)).length >= Number(c.count || dep.situations.length);
    }
    default: return false;
  }
}

export function questMet(q: Quest, data: BootstrapData, p: GameProgress) {
  const t = q.target || {};
  switch (q.type) {
    case 'VISIT_DEPARTMENT': return t.anyExcept ? p.visitedDepartments.some(x => x !== t.anyExcept) : p.visitedDepartments.includes(String(t.department));
    case 'TALK_TO_NPC': return p.completedDialogs.length >= Number(t.count || 1);
    case 'DISCOVER_ROOM': return p.visitedRooms.includes(String(t.roomCode));
    case 'SOLVE_SITUATION': {
      if (!t.department) return p.solvedSituations.length >= Number(t.count || 1);
      const dep = data.departments.find(d => d.slug === t.department);
      return !!dep && dep.situations.filter(s => p.solvedSituations.includes(s.key)).length >= Number(t.count || 1);
    }
  }
}
