import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import {
  hashPassword,
  verifyPassword,
  signAuthToken,
  verifyAuthToken,
} from '../server/store';
import {
  CURRICULUM_SECTIONS,
  getSubjectsForLevel,
  getTotalCurriculumLessonsCount,
} from '../data/moroccanCurriculum';
import { createApp } from '../server';

const DB_FILE = path.resolve(process.cwd(), 'data', 'app-db.json');

test('password hashing and token verification', () => {
  const hash = hashPassword('secret123');
  assert.equal(verifyPassword('secret123', hash), true);
  assert.equal(verifyPassword('wrongpass', hash), false);

  const token = signAuthToken('user-42');
  assert.equal(verifyAuthToken(token), 'user-42');
  assert.equal(verifyAuthToken(`${token}tampered`), null);
});

test('Moroccan curriculum data is populated', () => {
  assert.equal(CURRICULUM_SECTIONS.length >= 3, true);
  assert.equal(getTotalCurriculumLessonsCount() > 0, true);
  const subjects = getSubjectsForLevel('الثالثة إعدادي');
  assert.equal(subjects.length > 0, true);
});

test('Express API auth, profile, library, and health endpoints', async (t) => {
  let originalDb: string | null = null;
  try {
    originalDb = await fs.readFile(DB_FILE, 'utf8');
  } catch {
    originalDb = null;
  }

  const app = await createApp({ skipVite: true });
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve, reject) => {
    server.once('listening', () => resolve());
    server.once('error', (err) => reject(err));
  });

  t.after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (originalDb !== null) {
      await fs.writeFile(DB_FILE, originalDb, 'utf8');
    } else {
      await fs.rm(DB_FILE, { force: true });
    }
  });

  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.status, 'ok');

  const testEmail = `test-${Date.now()}@taalim.ma`;
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Prof Test', email: testEmail, password: 'password123' }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  assert.ok(regData.token);
  assert.equal(regData.user.email, testEmail);

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${regData.token}`,
  };

  const meRes = await fetch(`${baseUrl}/api/auth/me`, { headers: authHeaders });
  assert.equal(meRes.status, 200);

  const putProfile = await fetch(`${baseUrl}/api/profile`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({
      teacherName: 'Prof. Updated',
      schoolName: 'Lycée Al Khawarizmi',
      academy: 'Rabat-Salé-Kénitra',
      directorate: 'Rabat',
    }),
  });
  assert.equal(putProfile.status, 200);
  const updatedProfile = await putProfile.json();
  assert.equal(updatedProfile.profile.schoolName, 'Lycée Al Khawarizmi');

  const addLib = await fetch(`${baseUrl}/api/library`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      type: 'SUMMARY',
      title: 'ملخص اختباري',
      level: 'الثالثة إعدادي',
      subject: 'الرياضيات',
      content: 'محتوى تجريبي',
    }),
  });
  assert.equal(addLib.status, 201);
  const added = await addLib.json();

  const listLib = await fetch(`${baseUrl}/api/library`, { headers: authHeaders });
  assert.equal(listLib.status, 200);
  const listed = await listLib.json();
  assert.equal(listed.items.length, 1);

  const delLib = await fetch(`${baseUrl}/api/library/${added.item.id}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delLib.status, 200);

  const statsRes = await fetch(`${baseUrl}/api/admin/stats`);
  assert.equal(statsRes.status, 200);
  const stats = await statsRes.json();
  assert.equal(stats.totalUsers >= 1, true);
});
