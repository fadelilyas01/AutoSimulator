import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function loadLocalEnv() {
  for (const filename of ['.env.local', '.env']) {
    const filePath = path.join(ROOT_DIR, filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = line.slice(0, eqIdx).trim();
        let value = line.slice(eqIdx + 1).trim();
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }
        if (!(key in process.env)) {
          process.env[key] = value;
        }
      }
    } catch {
      // Ignore unreadable optional env files
    }
  }
}

loadLocalEnv();

const IS_CONTAINER_PORT = Boolean(process.env.PORT);
const HOST = process.env.BIND_HOST || (IS_CONTAINER_PORT ? '0.0.0.0' : '127.0.0.1');
const PORT = Number.parseInt(process.env.PORT || process.env.API_PORT || '3001', 10);
const GEMINI_MODEL = 'gemini-2.5-flash';
const MAX_BODY_BYTES = 16 * 1024;
const AI_TIMEOUT_MS = 8000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;

const ALLOWED_ORIGINS = new Set([
  'http://127.0.0.1:3000',
  'http://localhost:3000',
  'http://127.0.0.1:4173',
  'http://localhost:4173',
  'capacitor://localhost',
  'https://localhost',
]);

if (process.env.RAILWAY_PUBLIC_DOMAIN) {
  ALLOWED_ORIGINS.add(`https://${process.env.RAILWAY_PUBLIC_DOMAIN}`);
}
if (process.env.ALLOWED_ORIGIN) {
  ALLOWED_ORIGINS.add(process.env.ALLOWED_ORIGIN);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const VALID_PERSONALITIES = new Set(['strict', 'zen', 'technical']);
const VALID_EVENTS = new Set([
  'START',
  'CRASH',
  'SPEEDING',
  'STOP_SIGN_IGNORED',
  'GOOD_STOP',
  'IDLE_TOO_LONG',
  'LANE_CHANGE_NO_SIGNAL',
  'SIGN_PASSED',
  'SIGN_COLLISION',
  'HORN_USED',
  'PEDESTRIAN_HIT',
]);
const VALID_ELEMENTS = new Set([
  'traffic_light',
  'stop_sign',
  'pedestrian_crossing',
  'speed_zone',
  'roundabout',
]);

const PERSONALITY_PROMPTS = {
  strict: `Tu es Jean-Pierre, moniteur d'auto-ecole avec 25 ans d'experience. Tu es exigeant, direct et professionnel. Tu tutoies l'eleve. Phrases courtes (1-2 phrases max), en francais uniquement.`,
  zen: `Tu es Marie, monitrice d'auto-ecole calme et bienveillante pour eleves stresses. Tu rassures et expliques ce qu'il faut faire positivement. Tu tutoies l'eleve. Phrases courtes (1-2 phrases max), en francais uniquement.`,
  technical: `Tu es Francois, moniteur et ancien mecanicien. Tu expliques la physique de conduite (inertie, distance d'arret, eco-conduite) de maniere claire et precise. Tu tutoies l'eleve. Phrases courtes (1-2 phrases max), en francais uniquement.`,
};

const ELEMENT_DESCRIPTIONS = {
  traffic_light: 'un feu tricolore',
  stop_sign: 'un panneau STOP',
  pedestrian_crossing: 'un passage pieton',
  speed_zone: 'un changement de limitation de vitesse',
  roundabout: 'un rond-point',
};

let aiClient = null;
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: apiKey.trim() });
  }
  return aiClient;
}

const rateLimitStore = new Map();
function isRateLimited(ip) {
  const now = Date.now();
  const timestamps = rateLimitStore.get(ip) || [];
  const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateLimitStore.set(ip, recent);
  return false;
}

setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateLimitStore.entries()) {
    const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (recent.length === 0) rateLimitStore.delete(ip);
    else rateLimitStore.set(ip, recent);
  }
}, RATE_LIMIT_WINDOW_MS).unref();

function isAllowedHost(host) {
  if (!host) return false;
  const hostname = host.split(':')[0].toLowerCase();
  if (hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '::1') return true;
  if (hostname.endsWith('.railway.app') || hostname.endsWith('.up.railway.app')) return true;
  if (process.env.RAILWAY_PUBLIC_DOMAIN && hostname === process.env.RAILWAY_PUBLIC_DOMAIN.toLowerCase()) {
    return true;
  }
  return false;
}

function setBaseSecurityHeaders(res, origin) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(res, statusCode, payload, origin) {
  setBaseSecurityHeaders(res, origin);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.writeHead(statusCode);
  res.end(JSON.stringify(payload));
}

function sanitizeString(value, maxLen) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > maxLen) return null;
  return trimmed.replace(/[\u0000-\u001F\u007F]/g, ' ');
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const contentLength = Number.parseInt(req.headers['content-length'] || '0', 10);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      req.resume();
      reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
      return;
    }

    let totalBytes = 0;
    let rejected = false;
    const chunks = [];
    req.on('data', (chunk) => {
      if (rejected) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        rejected = true;
        chunks.length = 0;
        req.resume();
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (rejected) return;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(Object.assign(new Error('Invalid JSON object'), { statusCode: 400 }));
          return;
        }
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error('Malformed JSON'), { statusCode: 400 }));
      }
    });
    req.on('error', () => {
      if (!rejected) {
        reject(Object.assign(new Error('Stream error'), { statusCode: 400 }));
      }
    });
  });
}

async function generateInstructorText(prompt, personality, maxOutputTokens) {
  const client = getAiClient();
  if (!client) return { ok: false, reason: 'unavailable' };

  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error('AI_TIMEOUT')), AI_TIMEOUT_MS);
  });

  try {
    const response = await Promise.race([
      client.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: PERSONALITY_PROMPTS[personality],
          maxOutputTokens,
        },
      }),
      timeoutPromise,
    ]);
    const text = typeof response?.text === 'string' ? response.text.trim() : '';
    return text ? { ok: true, text } : { ok: false, reason: 'empty' };
  } catch {
    return { ok: false, reason: 'error' };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

function tryServeStatic(req, res, pathname, origin) {
  if (!fs.existsSync(DIST_DIR)) return false;

  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.resolve(DIST_DIR, `.${safePath}`);
  if (!resolved.startsWith(DIST_DIR)) {
    sendJson(res, 403, { error: 'Forbidden path' }, origin);
    return true;
  }

  let targetFile = resolved;
  if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
    targetFile = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(targetFile).toLowerCase();
  const isNoCacheAsset = ext === '.html' || path.basename(targetFile) === 'sw.js';
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  setBaseSecurityHeaders(res, origin);
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', isNoCacheAsset ? 'no-cache' : 'public, max-age=31536000, immutable');
  res.writeHead(200);
  fs.createReadStream(targetFile).pipe(res);
  return true;
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const startedAt = Date.now();
    const requestId = crypto.randomUUID();
    const origin = req.headers.origin;
    const host = req.headers.host || '';
    const pathname = (req.url || '/').split('?')[0];

    res.setHeader('X-Request-Id', requestId);
    res.on('finish', () => {
      if (process.env.NODE_ENV === 'test' || !pathname.startsWith('/api/')) return;
      const entry = {
        ts: new Date().toISOString(),
        level: res.statusCode >= 500 ? 'error' : 'info',
        requestId,
        method: req.method,
        path: pathname,
        status: res.statusCode,
        durationMs: Date.now() - startedAt,
      };
      process.stdout.write(`${JSON.stringify(entry)}\n`);
    });

    if (!isAllowedHost(host)) {
      sendJson(res, 403, { error: 'Forbidden host' });
      return;
    }

    if (req.method === 'OPTIONS') {
      setBaseSecurityHeaders(res, origin);
      res.writeHead(204);
      res.end();
      return;
    }

    // Defensive honeypot routes (Rule 19): neutral 404 + SHA-256 hashed IP only (zero raw PII)
    const lowerPath = pathname.toLowerCase();
    if (
      lowerPath === '/admin' ||
      lowerPath.startsWith('/admin/') ||
      lowerPath === '/wp-login.php' ||
      lowerPath === '/phpmyadmin' ||
      lowerPath === '/.env'
    ) {
      if (process.env.NODE_ENV !== 'test') {
        const ipHash = crypto
          .createHash('sha256')
          .update(String(req.socket.remoteAddress || 'unknown'))
          .digest('hex')
          .slice(0, 16);
        process.stdout.write(
          `${JSON.stringify({ ts: new Date().toISOString(), level: 'warn', event: 'honeypot_probe', requestId, path: lowerPath, ipHash })}\n`
        );
      }
      sendJson(res, 404, { error: 'Not found' }, origin);
      return;
    }

    // Health probes (Railway / Kubernetes Zero-Downtime)
    if (req.method === 'GET' && (pathname === '/health/live' || pathname === '/health/ready' || pathname === '/api/health')) {
      sendJson(
        res,
        200,
        { status: 'ok', aiConfigured: Boolean(process.env.GEMINI_API_KEY) },
        origin
      );
      return;
    }

    // Serve built SPA assets for non-API GET requests
    if (req.method === 'GET' && !pathname.startsWith('/api/')) {
      if (tryServeStatic(req, res, pathname, origin)) return;
      sendJson(res, 404, { error: 'Not found' }, origin);
      return;
    }

    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed' }, origin);
      return;
    }

    const clientIp = req.socket.remoteAddress || '127.0.0.1';
    if (isRateLimited(clientIp)) {
      sendJson(res, 429, { error: 'Trop de requetes. Patientez quelques secondes.' }, origin);
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      const code = typeof err?.statusCode === 'number' ? err.statusCode : 400;
      sendJson(res, code, { error: code === 413 ? 'Requete trop volumineuse.' : 'Requete invalide.' }, origin);
      return;
    }

    const personality = VALID_PERSONALITIES.has(body.personality) ? body.personality : 'strict';

    if (pathname === '/api/instructor/feedback') {
      const event = typeof body.event === 'string' && VALID_EVENTS.has(body.event) ? body.event : null;
      const context = sanitizeString(body.context, 240);
      if (!event || !context) {
        sendJson(res, 400, { error: 'Parametres invalides.' }, origin);
        return;
      }
      const prompt = `Situation en conduite :\n- Evenement : ${event}\n- Details : ${context}\nReagis immediatement a l'oral pour l'eleve en 1 a 2 phrases courtes.`;
      const result = await generateInstructorText(prompt, personality, 80);
      if (!result.ok) {
        sendJson(res, 503, { error: 'Assistant temporairement indisponible.' }, origin);
        return;
      }
      sendJson(res, 200, { text: result.text }, origin);
      return;
    }

    if (pathname === '/api/instructor/tip') {
      const element = typeof body.upcomingElement === 'string' && VALID_ELEMENTS.has(body.upcomingElement)
        ? body.upcomingElement
        : null;
      const distanceMeters = Number(body.distanceMeters);
      const currentSpeed = Number(body.currentSpeed);
      if (
        !element ||
        !Number.isFinite(distanceMeters) || distanceMeters < 0 || distanceMeters > 1000 ||
        !Number.isFinite(currentSpeed) || currentSpeed < 0 || currentSpeed > 250
      ) {
        sendJson(res, 400, { error: 'Parametres invalides.' }, origin);
        return;
      }
      const prompt = `Tu vois arriver ${ELEMENT_DESCRIPTIONS[element]} a environ ${Math.round(distanceMeters)} metres. L'eleve roule a ${Math.round(currentSpeed)} km/h. Donne un conseil preventif en 1 phrase breve.`;
      const result = await generateInstructorText(prompt, personality, 50);
      if (!result.ok) {
        sendJson(res, 503, { error: 'Assistant temporairement indisponible.' }, origin);
        return;
      }
      sendJson(res, 200, { text: result.text }, origin);
      return;
    }

    if (pathname === '/api/instructor/explain') {
      const scenario = sanitizeString(body.scenario, 400);
      const correctAnswer = sanitizeString(body.correctAnswer, 240);
      if (!scenario || !correctAnswer) {
        sendJson(res, 400, { error: 'Parametres invalides.' }, origin);
        return;
      }
      const prompt = `Scenario de code de la route : ${scenario}\nBonne reponse : ${correctAnswer}\nExplique de facon pedagogique en 2 phrases pourquoi c'est la bonne reponse.`;
      const result = await generateInstructorText(prompt, personality, 110);
      if (!result.ok) {
        sendJson(res, 503, { error: 'Assistant temporairement indisponible.' }, origin);
        return;
      }
      sendJson(res, 200, { text: result.text }, origin);
      return;
    }

    if (pathname === '/api/instructor/evaluate') {
      const infractions = Array.isArray(body.infractions)
        ? body.infractions.filter((i) => typeof i === 'string' && VALID_EVENTS.has(i)).slice(0, 30)
        : null;
      const durationSeconds = Number(body.durationSeconds);
      const distanceMeters = Number(body.distanceMeters);
      if (
        !infractions ||
        !Number.isFinite(durationSeconds) || durationSeconds < 0 || durationSeconds > 86400 ||
        !Number.isFinite(distanceMeters) || distanceMeters < 0 || distanceMeters > 1_000_000
      ) {
        sendJson(res, 400, { error: 'Parametres invalides.' }, origin);
        return;
      }
      const listText = infractions.length > 0 ? infractions.map((i) => `- ${i}`).join('\n') : 'Aucune infraction.';
      const prompt = `Bilan de session de conduite :\n- Duree : ${Math.max(1, Math.round(durationSeconds / 60))} minute(s)\n- Distance : ${Math.round(distanceMeters)} metres\n- Infractions :\n${listText}\nDonne un bilan constructif en 2 a 3 phrases.`;
      const result = await generateInstructorText(prompt, personality, 100);
      if (!result.ok) {
        sendJson(res, 503, { error: 'Assistant temporairement indisponible.' }, origin);
        return;
      }
      sendJson(res, 200, { text: result.text }, origin);
      return;
    }

    sendJson(res, 404, { error: 'Endpoint introuvable.' }, origin);
  });
}

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMainModule) {
  const server = createAppServer();
  server.listen(PORT, HOST, () => {
    process.stdout.write(`AutoEcole server listening on http://${HOST}:${PORT}\n`);
  });
}
