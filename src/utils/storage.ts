import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Session, UserProgress, AppSettings } from '../types';

interface HammieDB extends DBSchema {
  sessions: {
    key: string;
    value: Session;
    indexes: { 'by-timestamp': number; 'by-type': string };
  };
  progress: {
    key: string;
    value: UserProgress;
  };
  settings: {
    key: string;
    value: AppSettings;
  };
  ghostData: {
    key: string;
    value: Session;
    indexes: { 'by-type': string };
  };
}

let db: IDBPDatabase<HammieDB> | null = null;

export async function initDB(): Promise<IDBPDatabase<HammieDB>> {
  if (db) return db;

  db = await openDB<HammieDB>('hammie-studio', 1, {
    upgrade(db) {
      // Sessions store
      const sessionStore = db.createObjectStore('sessions', {
        keyPath: 'id',
      });
      sessionStore.createIndex('by-timestamp', 'timestamp');
      sessionStore.createIndex('by-type', 'type');

      // Progress store
      db.createObjectStore('progress', {
        keyPath: 'id',
      });

      // Settings store
      db.createObjectStore('settings', {
        keyPath: 'id',
      });

      // Ghost data store
      const ghostStore = db.createObjectStore('ghostData', {
        keyPath: 'id',
      });
      ghostStore.createIndex('by-type', 'type');
    },
  });

  return db;
}

// Sessions
export async function saveSession(session: Session): Promise<void> {
  const database = await initDB();
  await database.put('sessions', session);
}

export async function getSessions(limit?: number): Promise<Session[]> {
  const database = await initDB();
  const tx = database.transaction('sessions', 'readonly');
  const store = tx.store.index('by-timestamp');
  const sessions = await store.getAll();
  await tx.done;
  return sessions
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit || sessions.length);
}

export async function getSessionById(id: string): Promise<Session | undefined> {
  const database = await initDB();
  return database.get('sessions', id);
}

export async function getSessionsByType(type: Session['type']): Promise<Session[]> {
  const database = await initDB();
  const tx = database.transaction('sessions', 'readonly');
  const store = tx.store.index('by-type');
  const sessions = await store.getAll(type);
  await tx.done;
  return sessions.sort((a, b) => b.timestamp - a.timestamp);
}

// Progress
export async function getProgress(): Promise<UserProgress | null> {
  const database = await initDB();
  const progress = await database.get('progress', 'main');
  if (!progress) {
    const defaultProgress: UserProgress = {
      bestCapacity: 0,
      avgStability: 0,
      currentStreak: 0,
      lastSessionDate: '',
      sessionsCompleted: 0,
      adaptiveSettings: {
        breathingCycleDuration: 8,
        pitchWindowSize: 50,
        capacityTarget: 10,
        difficulty: 1,
      },
    };
    await database.put('progress', { id: 'main', ...defaultProgress });
    return defaultProgress;
  }
  return progress;
}

export async function updateProgress(updates: Partial<UserProgress>): Promise<void> {
  const database = await initDB();
  const current = await getProgress();
  if (!current) return;
  const updated = { ...current, ...updates };
  await database.put('progress', { id: 'main', ...updated });
}

// Settings
export async function getSettings(): Promise<AppSettings> {
  const database = await initDB();
  const settings = await database.get('settings', 'main');
  if (!settings) {
    const defaultSettings: AppSettings = {
      audioCuesEnabled: true,
      hapticCuesEnabled: true,
      whisperMode: false,
      micSensitivity: 0.5,
      theme: 'light',
    };
    await database.put('settings', { id: 'main', ...defaultSettings });
    return defaultSettings;
  }
  return settings;
}

export async function updateSettings(updates: Partial<AppSettings>): Promise<void> {
  const database = await initDB();
  const current = await getSettings();
  const updated = { ...current, ...updates };
  await database.put('settings', { id: 'main', ...updated });
}

// Ghost Data (best sessions)
export async function saveGhostSession(session: Session): Promise<void> {
  const database = await initDB();
  const existing = await database.get('ghostData', session.id);
  if (!existing || (existing.score || 0) < (session.score || 0)) {
    await database.put('ghostData', session);
  }
}

export async function getGhostSession(type: Session['type']): Promise<Session | null> {
  const database = await initDB();
  const tx = database.transaction('ghostData', 'readonly');
  const store = tx.store.index('by-type');
  const sessions = await store.getAll(type);
  await tx.done;
  if (sessions.length === 0) return null;
  return sessions.sort((a, b) => (b.score || 0) - (a.score || 0))[0];
}

