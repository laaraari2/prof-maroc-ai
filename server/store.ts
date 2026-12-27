import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'teacher' | 'admin';
  createdAt: string;
}

export interface StoredProfile {
  teacherName: string;
  schoolName: string;
  academy: string;
  directorate: string;
}

export interface StoredLibraryItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  level: string;
  subject: string;
  content: unknown;
  date: string;
  createdAt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  profiles: Record<string, StoredProfile>;
  library: StoredLibraryItem[];
}

const DEFAULT_DB: DatabaseSchema = {
  users: [],
  profiles: {},
  library: [],
};

const DB_PATH = path.resolve(process.cwd(), 'data', 'app-db.json');

function getTokenSecret(): string {
  return process.env.SESSION_SECRET || process.env.GROQ_API_KEY || 'prof-maroc-local-dev-secret';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signAuthToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ uid: userId, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', getTokenSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAuthToken(token: string): string | null {
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', getTokenSecret()).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof parsed?.uid === 'string' ? parsed.uid : null;
  } catch {
    return null;
  }
}

export async function readDb(dbPath = DB_PATH): Promise<DatabaseSchema> {
  try {
    const raw = await fs.readFile(dbPath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      profiles: parsed.profiles && typeof parsed.profiles === 'object' ? parsed.profiles : {},
      library: Array.isArray(parsed.library) ? parsed.library : [],
    };
  } catch {
    return { users: [], profiles: {}, library: [] };
  }
}

export async function writeDb(db: DatabaseSchema, dbPath = DB_PATH): Promise<void> {
  await fs.mkdir(path.dirname(dbPath), { recursive: true });
  await fs.writeFile(dbPath, JSON.stringify(db, null, 2), 'utf8');
}
