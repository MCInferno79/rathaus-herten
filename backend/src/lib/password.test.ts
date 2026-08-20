import { describe, expect, it } from 'vitest';
import { hashPassword, passwordPolicy, verifyPassword } from './password.js';

describe('admin password security', () => {
  it('hashes and verifies passwords', async () => {
    const hash = await hashPassword('SicheresPasswort2026');
    expect(hash).not.toContain('SicheresPasswort2026');
    expect(await verifyPassword(hash, 'SicheresPasswort2026')).toBe(true);
    expect(await verifyPassword(hash, 'falsch')).toBe(false);
  });
  it('enforces a minimum password policy', () => {
    expect(passwordPolicy('kurz')).toBe(false);
    expect(passwordPolicy('SicheresPasswort2026')).toBe(true);
  });
});
