import type { BootstrapData } from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export async function loadBootstrap(): Promise<BootstrapData> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${API_BASE}/game/bootstrap`, { credentials: 'same-origin', signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data?.departments || !Array.isArray(data.departments) || !Array.isArray(data.achievements) || !Array.isArray(data.quests)) throw new Error('Ungültige Serverantwort');
    for (const dep of data.departments) {
      if (!dep || typeof dep.slug !== 'string' || !Array.isArray(dep.rooms) || !Array.isArray(dep.npcs) || !Array.isArray(dep.situations)) throw new Error('Unvollständige Inhaltsdaten');
    }
    return data as BootstrapData;
  } finally {
    clearTimeout(timer);
  }
}
