import { describe, expect, it } from 'vitest';
import { parseCreate } from './contentSchemas.js';

describe('admin content validation', () => {
  it('accepts a valid department', () => {
    const row = parseCreate('departments', { slug: 'it', name: 'IT', shortName: 'IT', description: 'Technik', tasks: ['Support'], location: 'EG', icon: 'pc' });
    expect(row.slug).toBe('it');
  });
  it('rejects incomplete departments', () => {
    expect(() => parseCreate('departments', { slug: 'x' })).toThrow();
  });
});
