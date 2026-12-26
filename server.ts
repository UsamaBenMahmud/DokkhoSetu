import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GEMINI_MODEL,
  isAiConfigured,
  runDraftModule,
  runDraftPlan,
  runExtract,
} from './src/ai/gemini';
import { getProgrammeById, getRoleById } from './src/domain/seed';
import { VALID_SKILL_IDS } from './src/domain/taxonomy';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Simple per-client rate limiter for AI endpoints (~20 req/min per IP)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function aiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const clientIp =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0].trim()
      : req.socket.remoteAddress) || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(clientIp);
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(clientIp, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    next();
    return;
  }
  if (bucket.count >= RATE_LIMIT_MAX) {
    res.status(429).json({
      error: 'Too many requests in a short window. Please wait a moment and try again.',
    });
    return;
  }
  bucket.count += 1;
  next();
}

async function createApp(): Promise<express.Express> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Security headers compatible with AI Studio preview iframe
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=()'
    );
    next();
  });

  // Strict 20 KB body limit
  app.use(express.json({ limit: '20kb' }));

  // Friendly handler for oversized/invalid JSON bodies
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      res.status(413).json({
        error: 'Request payload is too large (maximum 20 KB). Shorten the submitted text and try again.',
      });
      return;
    }
    if (err instanceof SyntaxError && err.status === 400) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: isAiConfigured(),
      model: GEMINI_MODEL,
      time: new Date().toISOString(),
    });
  });

  app.post('/api/extract', aiRateLimiter, async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body.text !== 'string') {
      res.status(400).json({ error: 'Field "text" must be a string.' });
      return;
    }
    if (body.text.length > 5000) {
      res.status(400).json({ error: 'Text exceeds the 5,000-character limit.' });
      return;
    }
    try {
      const result = await runExtract(body.text);
      res.json(result);
    } catch {
      res.status(500).json({ error: 'Unable to extract skills right now. Please try again.' });
    }
  });

  app.post('/api/module', aiRateLimiter, async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body.programmeId !== 'string' || !Array.isArray(body.skillIds)) {
      res.status(400).json({
        error: 'Fields "programmeId" (string) and "skillIds" (string array) are required.',
      });
      return;
    }
    if (!getProgrammeById(body.programmeId)) {
      res.status(400).json({ error: 'Unknown programme ID.' });
      return;
    }
    const rawSkills = body.skillIds;
    if (!rawSkills.every((id) => typeof id === 'string')) {
      res.status(400).json({ error: 'All skillIds must be strings.' });
      return;
    }
    const unknown = (rawSkills as string[]).filter((id) => !VALID_SKILL_IDS.has(id));
    if (unknown.length > 0) {
      res.status(400).json({ error: `Unknown skill ID(s): ${unknown.slice(0, 5).join(', ')}` });
      return;
    }
    try {
      const result = await runDraftModule(body.programmeId, rawSkills as string[]);
      res.json(result);
    } catch {
      res.status(500).json({ error: 'Unable to draft module right now. Please try again.' });
    }
  });

  app.post('/api/plan', aiRateLimiter, async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (
      !body ||
      typeof body.roleId !== 'string' ||
      !Array.isArray(body.currentSkillIds) ||
      !Array.isArray(body.missingSkillIds)
    ) {
      res.status(400).json({
        error: 'Fields "roleId", "currentSkillIds", and "missingSkillIds" are required.',
      });
      return;
    }
    if (!getRoleById(body.roleId)) {
      res.status(400).json({ error: 'Unknown role ID.' });
      return;
    }
    const current = body.currentSkillIds;
    const missing = body.missingSkillIds;
    if (!current.every((s) => typeof s === 'string') || !missing.every((s) => typeof s === 'string')) {
      res.status(400).json({ error: 'Skill ID lists must contain strings only.' });
      return;
    }
    const invalidCurrent = (current as string[]).filter((id) => !VALID_SKILL_IDS.has(id));
    const invalidMissing = (missing as string[]).filter((id) => !VALID_SKILL_IDS.has(id));
    if (invalidCurrent.length > 0 || invalidMissing.length > 0) {
      res.status(400).json({ error: 'Request contains unknown skill ID(s).' });
      return;
    }
    try {
      const result = await runDraftPlan(body.roleId, current as string[], missing as string[]);
      res.json(result);
    } catch {
      res.status(500).json({ error: 'Unable to draft learning plan right now. Please try again.' });
    }
  });

  // Unknown API routes return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const distDir = path.resolve(__dirname, 'dist');
  const hasBuiltDist = fs.existsSync(path.join(distDir, 'index.html'));

  if (!IS_PROD && !hasBuiltDist) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (IS_PROD && !hasBuiltDist) {
      console.error('Production build not found in dist/. Run "npm run build" first.');
    }
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(500).send('Application build missing. Run npm run build.');
      }
    });
  }

  // Final safe error handler (no stack traces leaked)
  app.use((_err: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  return app;
}

createApp()
  .then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`DokkhoSetu server listening on http://localhost:${PORT} (AI configured: ${isAiConfigured()})`);
    });
  })
  .catch(() => {
    console.error('Failed to start DokkhoSetu server.');
    process.exit(1);
  });
