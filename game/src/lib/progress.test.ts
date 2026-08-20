import { describe, expect, it } from 'vitest';
import { levelForXp, newProgress, normalizeProgress, ratingXp } from './progress';

describe('game progress', () => {
  it('awards reduced XP for weaker answers without grinding multipliers', () => {
    expect(ratingXp(30, 'BEST')).toBe(30);
    expect(ratingXp(30, 'PARTIAL')).toBe(21);
    expect(ratingXp(30, 'POOR')).toBe(9);
  });
  it('resolves configured levels', () => {
    expect(levelForXp(260, [{level:1,minXp:0,title:'A'},{level:2,minXp:100,title:'B'},{level:3,minXp:250,title:'C'}]).title).toBe('C');
  });
  it('migrates unknown older saves into a safe version', () => {
    const migrated = normalizeProgress({ version: 0, xp: 88, visitedDepartments: ['info'] });
    expect(migrated.version).toBe(1); expect(migrated.xp).toBe(88);
  });
  it('creates a clean save', () => { expect(newProgress().solvedSituations).toEqual([]); });
});
