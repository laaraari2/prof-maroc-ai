import express from 'express';
import path from 'path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'url';
import { createServer as createViteServer, loadEnv } from 'vite';
import {
  readDb,
  writeDb,
  hashPassword,
  verifyPassword,
  signAuthToken,
  verifyAuthToken,
} from './server/store';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const HF_ROUTER_URL = 'https://router.huggingface.co/v1/chat/completions';
const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd(), '');
for (const [key, value] of Object.entries(env)) {
  if (process.env[key] === undefined) process.env[key] = value;
}

class GroqApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'GroqApiError';
  }
}

function getApiKey(): string {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured on the server.');
  }
  return apiKey;
}

function getModel(vision = false): string {
  return vision
    ? process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct'
    : process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
}

function getSchemaInstruction(schemaType?: string): string {
  const schemas: Record<string, string> = {
    LESSON_PLAN: '{"title": string, "objectives": string[], "materials": string[], "steps": {"phase": string, "activity": string, "duration": string}[]}',
    EXAM: '{"title": string, "level": string, "duration": string, "questions": {"text": string, "points": string, "correction": string}[]}',
    QUIZ: '{"title": string, "questions": {"question": string, "options": string[], "correctIndex": number, "explanation": string}[]}',
    MARKETING: '{"hook": string, "body": string, "cta": string, "hashtags": string[], "strategyTip": string}',
  };
  return schemaType && schemas[schemaType]
    ? `Return only a valid JSON object matching this shape: ${schemas[schemaType]}`
    : '';
}

async function callGroq(params: {
  prompt: string;
  messages?: Array<{ role: 'user' | 'assistant' | 'system'; content: unknown }>;
  userContent?: unknown;
  systemInstruction?: string;
  jsonMode?: boolean;
  vision?: boolean;
  timeoutMs?: number;
}) {
  const controller = new AbortController();
  const timeoutMs = params.timeoutMs ?? 40000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const systemParts = [
    params.systemInstruction,
    params.jsonMode ? 'Respond with a valid JSON object only. Do not wrap it in Markdown fences.' : '',
  ].filter(Boolean);

  try {
    const requestMessages = [
      ...(systemParts.length ? [{ role: 'system', content: systemParts.join('\n\n') }] : []),
      ...(params.messages
        ? params.messages
        : [{ role: 'user', content: params.userContent ?? params.prompt }]),
    ];

    const sendRequest = async (model: string) => {
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${getApiKey()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: requestMessages,
          ...(params.jsonMode ? { response_format: { type: 'json_object' } } : {}),
        }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null);
      return { response, data };
    };

    const sendHuggingFace = async () => {
      const hfToken = process.env.HF_API_TOKEN;
      if (!hfToken) {
        throw new Error('HF_API_TOKEN is not configured on the server.');
      }
      const hfModel = process.env.HF_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
      const response = await fetch(HF_ROUTER_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${hfToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: hfModel,
          messages: requestMessages,
          max_tokens: 2048,
        }),
        signal: controller.signal,
      });
      const hfData = await response.json().catch(() => null);
      return { response, data: hfData };
    };

    if (process.env.AI_PROVIDER === 'huggingface' && !params.vision && process.env.HF_API_TOKEN) {
      const { response: hfRes, data: hfData } = await sendHuggingFace();
      if (!hfRes.ok) {
        throw new GroqApiError(
          hfData?.error?.message || hfData?.error || `Hugging Face request failed with status ${hfRes.status}`,
          hfRes.status
        );
      }
      const hfText = hfData?.choices?.[0]?.message?.content;
      if (typeof hfText !== 'string') {
        throw new Error('Hugging Face returned an empty or invalid response.');
      }
      return hfText;
    }

    let { response, data } = await sendRequest(getModel(params.vision));

    // On 429 rate-limit, wait briefly and fallback to the fast 8B model or Hugging Face
    if (response.status === 429 && !params.vision) {
      if (process.env.HF_API_TOKEN) {
        const { response: hfRes, data: hfData } = await sendHuggingFace();
        if (hfRes.ok && typeof hfData?.choices?.[0]?.message?.content === 'string') {
          return hfData.choices[0].message.content;
        }
      }
      await new Promise((r) => setTimeout(r, 1500));
      const fallbackModel = process.env.GROQ_FALLBACK_MODEL || 'llama-3.1-8b-instant';
      ({ response, data } = await sendRequest(fallbackModel));
    }

    if (!response.ok) {
      throw new GroqApiError(
        data?.error?.message || `Groq request failed with status ${response.status}`,
        response.status
      );
    }

    const text = data?.choices?.[0]?.message?.content;
    if (typeof text !== 'string') {
      throw new Error('Groq returned an empty or invalid response.');
    }
    return text;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(`Groq API request timed out after ${timeoutMs}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

function getErrorStatus(error: unknown): number {
  if (error instanceof GroqApiError) {
    return error.status === 429 ? 429 : error.status >= 500 ? 503 : 500;
  }
  return 500;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Groq request failed';
}

export async function createApp(options?: { skipVite?: boolean }) {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  const getAuthUserId = (req: express.Request): string | null => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    return verifyAuthToken(authHeader.slice(7).trim());
  };

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password } = req.body || {};
      const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      const cleanName = typeof name === 'string' ? name.trim() : '';
      if (!cleanName || !cleanEmail || typeof password !== 'string' || password.length < 6) {
        res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
        return;
      }

      const db = await readDb();
      if (db.users.some((u) => u.email === cleanEmail)) {
        res.status(409).json({ error: 'Email is already registered.' });
        return;
      }

      const userId = crypto.randomUUID();
      const role = db.users.length === 0 ? 'admin' : 'teacher';
      db.users.push({
        id: userId,
        name: cleanName,
        email: cleanEmail,
        passwordHash: hashPassword(password),
        role,
        createdAt: new Date().toISOString(),
      });
      db.profiles[userId] = {
        teacherName: cleanName,
        schoolName: '',
        academy: '',
        directorate: '',
      };
      await writeDb(db);

      const token = signAuthToken(userId);
      res.status(201).json({
        token,
        user: { id: userId, name: cleanName, email: cleanEmail, role },
        profile: db.profiles[userId],
      });
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body || {};
      const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      if (!cleanEmail || typeof password !== 'string') {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const db = await readDb();
      const user = db.users.find((u) => u.email === cleanEmail);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = signAuthToken(user.id);
      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        profile: db.profiles[user.id] || {
          teacherName: user.name,
          schoolName: '',
          academy: '',
          directorate: '',
        },
      });
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.get('/api/auth/me', async (req, res) => {
    const userId = getAuthUserId(req);
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const db = await readDb();
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }
    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      profile: db.profiles[user.id] || {
        teacherName: user.name,
        schoolName: '',
        academy: '',
        directorate: '',
      },
    });
  });

  app.get('/api/profile', async (req, res) => {
    const userId = getAuthUserId(req);
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const db = await readDb();
    const user = db.users.find((u) => u.id === userId);
    res.json({
      profile: db.profiles[userId] || {
        teacherName: user?.name || 'Prof. EL ALAMI',
        schoolName: '',
        academy: '',
        directorate: '',
      },
    });
  });

  app.put('/api/profile', async (req, res) => {
    const userId = getAuthUserId(req);
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { teacherName, schoolName, academy, directorate } = req.body || {};
    const db = await readDb();
    db.profiles[userId] = {
      teacherName: typeof teacherName === 'string' && teacherName.trim() ? teacherName.trim() : 'Prof. EL ALAMI',
      schoolName: typeof schoolName === 'string' ? schoolName.trim() : '',
      academy: typeof academy === 'string' ? academy.trim() : '',
      directorate: typeof directorate === 'string' ? directorate.trim() : '',
    };
    await writeDb(db);
    res.json({ profile: db.profiles[userId] });
  });

  app.get('/api/library', async (req, res) => {
    const userId = getAuthUserId(req);
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const db = await readDb();
    const items = db.library.filter((item) => item.userId === userId);
    res.json({ items });
  });

  app.post('/api/library', async (req, res) => {
    const userId = getAuthUserId(req);
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { type, title, level, subject, content } = req.body || {};
    if (!title) {
      res.status(400).json({ error: 'Title is required' });
      return;
    }
    const db = await readDb();
    const newItem = {
      id: Date.now().toString(),
      userId,
      type: String(type || 'SUMMARY'),
      title: String(title),
      level: String(level || ''),
      subject: String(subject || ''),
      content,
      date: new Date().toLocaleDateString(),
      createdAt: new Date().toISOString(),
    };
    db.library.unshift(newItem);
    await writeDb(db);
    res.status(201).json({ item: newItem });
  });

  app.delete('/api/library/:id', async (req, res) => {
    const userId = getAuthUserId(req);
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const db = await readDb();
    db.library = db.library.filter((item) => !(item.id === req.params.id && item.userId === userId));
    await writeDb(db);
    res.json({ ok: true });
  });

  app.get('/api/admin/stats', async (_req, res) => {
    const db = await readDb();
    res.json({
      totalUsers: db.users.length,
      totalLibraryItems: db.library.length,
      recentUsers: db.users
        .slice(-10)
        .reverse()
        .map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          createdAt: u.createdAt,
        })),
    });
  });

  app.post('/api/groq/generate', async (req, res) => {
    try {
      const { prompt, history, systemInstruction, responseMimeType, schemaType } = req.body;
      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }

      const schemaInstruction = getSchemaInstruction(schemaType);
      const systemParts = [systemInstruction, schemaInstruction].filter(Boolean);
      const conversation = Array.isArray(history)
        ? history
            .filter(
              (message: any) =>
                (message?.role === 'user' || message?.role === 'assistant') &&
                typeof message?.content === 'string'
            )
            .slice(-20)
            .map((message: any) => ({ role: message.role, content: message.content }))
        : [];
      const text = await callGroq({
        messages: [...conversation, { role: 'user', content: prompt }],
        prompt,
        systemInstruction: systemParts.join('\n\n'),
        jsonMode: responseMimeType === 'application/json' || Boolean(schemaType),
        timeoutMs: 55000,
      });
      res.json({ text });
    } catch (error) {
      console.error('Groq generate request failed:', error);
      res.status(getErrorStatus(error)).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/groq/interactive-lesson', async (req, res) => {
    try {
      const { level, subject, lessonTitle, isInternational } = req.body;
      if (!lessonTitle) {
        res.status(400).json({ error: 'lessonTitle is required' });
        return;
      }

      const langLabel = isInternational
        ? 'FRENCH (Moroccan BIOF curriculum)'
        : 'ARABIC (Moroccan National Curriculum)';
      const prompt = `You are a master Moroccan teacher creating a 6-scene interactive animated video lesson.
Lesson: "${lessonTitle}"
Level: "${level}"
Subject: "${subject}"
Language: ${langLabel}

Create 6 concise, high-impact scenes aligned with the Moroccan Ministry of Education curriculum:
1. INTRO: Engaging problem situation / hook
2. CONCEPT: Core concept 1
3. FORMULA: Core rule / formula / second concept
4. EXAMPLE: Worked practical example step by step
5. CHECKPOINT: Interactive quiz with checkpointQuestion containing 4 options, correctIndex 0-3, and explanation
6. SUMMARY: Golden summary & exam tips

For each scene provide title, badge, visualType ("INTRO"|"CONCEPT"|"FORMULA"|"EXAMPLE"|"CHECKPOINT"|"SUMMARY"), visualTag ("SOIL_PROFILE"|"BERLESE"|"PERMEABILITY"|"ECOSYSTEM"|"CLIMATE"|"REPRODUCTION"|"GENERAL"), 2-3 keyPoints, highlightBox, warm two-sentence narration, and durationSeconds (12-18).
Return only a JSON object with title, subtitle, totalDurationLabel, and scenes.`;

      const text = await callGroq({
        prompt,
        jsonMode: true,
        timeoutMs: 28000,
      });
      const parsed = JSON.parse(text);
      if (!parsed || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
        throw new Error('Empty storyboard returned by model');
      }
      parsed.scenes = parsed.scenes.map((scene: any) => {
        const cleanScene: any = {
          ...scene,
          keyPoints: Array.isArray(scene?.keyPoints)
            ? scene.keyPoints.filter((point: any) => point != null).map((point: any) => String(point))
            : [],
          narration: scene?.narration ? String(scene.narration) : '',
          durationSeconds: Number(scene?.durationSeconds) || 14,
        };
        if (
          !cleanScene.checkpointQuestion?.question ||
          !Array.isArray(cleanScene.checkpointQuestion.options) ||
          cleanScene.checkpointQuestion.options.length < 2
        ) {
          delete cleanScene.checkpointQuestion;
        } else {
          cleanScene.checkpointQuestion.options = cleanScene.checkpointQuestion.options
            .filter((option: any) => option != null)
            .map((option: any) => String(option));
        }
        return cleanScene;
      });
      res.json(parsed);
    } catch (error) {
      console.error('Groq interactive lesson request failed:', error);
      res.status(getErrorStatus(error)).json({ error: getErrorMessage(error) });
    }
  });

  app.post('/api/groq/vision', async (req, res) => {
    try {
      const { images, prompt } = req.body;
      if (!Array.isArray(images) || images.length === 0) {
        res.status(400).json({ error: 'At least one image is required' });
        return;
      }

      const content = [
        { type: 'text', text: prompt || 'Analyze these educational documents carefully.' },
        ...images.map((image: string) => {
          const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(image);
          const mimeType = match?.[1] || 'image/jpeg';
          const base64 = match?.[2] || (image.includes(',') ? image.split(',')[1] : image);
          return {
            type: 'image_url',
            image_url: { url: `data:${mimeType};base64,${base64}` },
          };
        }),
      ];

      const text = await callGroq({
        prompt: '',
        userContent: content,
        vision: true,
        timeoutMs: 55000,
      });
      res.json({ text });
    } catch (error) {
      console.error('Groq vision request failed:', error);
      res.status(getErrorStatus(error)).json({ error: getErrorMessage(error) });
    }
  });

  if (!options?.skipVite) {
    if (process.env.NODE_ENV !== 'production') {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.resolve(__dirname, 'dist');
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  return app;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  createApp().then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Prof Maroc AI server running on http://0.0.0.0:${PORT}`);
    });
  });
}
