import http from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import {
  drawWithStrategy,
  ENGINE_VERSION,
  FOCUS_KEYS,
  FOCUS_LABELS,
  normalizeFocus
} from './draw-engine.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const DB_PATH = process.env.QIANWEN_DB_PATH || join(__dirname, 'data', 'qianwen.sqlite');
const DB_FILE = DB_PATH === ':memory:' ? DB_PATH : DB_PATH;
const COOKIE_NAME = 'qianwen_session';
const SECURE_COOKIES = process.env.COOKIE_SECURE === '1';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_BODY = 32 * 1024;

if (DB_FILE !== ':memory:') mkdirSync(dirname(DB_FILE), { recursive: true });

let fortuneData;
try {
  fortuneData = JSON.parse(readFileSync(join(__dirname, 'fortune-data.json'), 'utf8'));
} catch (error) {
  console.error('缺少 fortune-data.json，请先运行构建脚本：node _qa_wenqian/build.mjs');
  throw error;
}
const FORTUNES = fortuneData.FORTUNES;
const FORTUNE_BY_ID = new Map(FORTUNES.map((fortune) => [fortune.id, fortune]));

const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA foreign_keys = ON;');
if (DB_FILE !== ':memory:') db.exec('PRAGMA journal_mode = WAL;');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    username_key TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS draws (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    fortune_id INTEGER NOT NULL,
    mode TEXT NOT NULL CHECK(mode IN ('daily', 'experience')),
    local_date TEXT NOT NULL,
    focus TEXT NOT NULL,
    drawn_at TEXT NOT NULL,
    seed TEXT NOT NULL,
    meta_json TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_draws_user ON draws(user_id, id DESC);
  CREATE UNIQUE INDEX IF NOT EXISTS idx_draws_one_daily
    ON draws(user_id, local_date) WHERE mode = 'daily';
`);

const qUserByKey = db.prepare('SELECT * FROM users WHERE username_key = ?');
const qUserById = db.prepare('SELECT * FROM users WHERE id = ?');
const qInsertUser = db.prepare(
  'INSERT INTO users (username, username_key, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?)'
);
const qInsertSession = db.prepare(
  'INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
);
const qSessionUser = db.prepare(
  `SELECT s.token_hash, s.expires_at, u.id, u.username, u.created_at
   FROM sessions s JOIN users u ON u.id = s.user_id
   WHERE s.token_hash = ? AND s.expires_at > ?`
);
const qDeleteSession = db.prepare('DELETE FROM sessions WHERE token_hash = ?');
const qDeleteExpiredSessions = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');
const qDrawById = db.prepare('SELECT * FROM draws WHERE id = ?');
const qTodayDraw = db.prepare(
  "SELECT * FROM draws WHERE user_id = ? AND local_date = ? AND mode = 'daily'"
);
const qRecentForEngine = db.prepare(
  'SELECT fortune_id, mode, local_date, focus, drawn_at FROM draws WHERE user_id = ? ORDER BY id DESC LIMIT ?'
);
const qDrawCount = db.prepare('SELECT COUNT(*) AS n FROM draws WHERE user_id = ?');
const qInsertDraw = db.prepare(
  'INSERT INTO draws (user_id, fortune_id, mode, local_date, focus, drawn_at, seed, meta_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
);
const qHistory = db.prepare('SELECT * FROM draws WHERE user_id = ? ORDER BY id DESC LIMIT ?');

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** 问签的「今日」以中国标准时间是准，避免服务器所在时区与访客所见不同。 */
export function shanghaiDate(date = new Date()) {
  return new Date(date.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function normalizeUsername(input) {
  if (typeof input !== 'string') return { error: '请先填写用户名' };
  const username = input.trim().normalize('NFKC');
  const length = Array.from(username).length;
  if (length < 2 || length > 20 || !/^[\p{L}\p{N}_]+$/u.test(username)) {
    return { error: '用户名需为 2–20 位中文、字母、数字或下划线' };
  }
  return { username, key: username.toLowerCase() };
}

function validatePassword(password) {
  if (typeof password !== 'string') return '请填写密码';
  if (password.length < 8 || password.length > 72) return '密码需为 8–72 位字符';
  return null;
}

function hashPassword(password, saltHex) {
  return scryptSync(password, Buffer.from(saltHex, 'hex'), 64).toString('hex');
}

function verifyPassword(password, user) {
  if (!user) {
    // 不存在的用户也走一次等成本计算，避免通过响应快慢探测用户名。
    scryptSync(password, Buffer.alloc(16), 64);
    return false;
  }
  const expected = Buffer.from(user.password_hash, 'hex');
  const actual = Buffer.from(hashPassword(password, user.password_salt), 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function parseCookies(header) {
  const out = {};
  (header || '').split(';').forEach((pair) => {
    const index = pair.indexOf('=');
    if (index < 0) return;
    const key = pair.slice(0, index).trim();
    const value = pair.slice(index + 1).trim();
    if (!key) return;
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  });
  return out;
}

function sessionToken(req) {
  const token = parseCookies(req.headers.cookie)[COOKIE_NAME];
  return typeof token === 'string' && /^[A-Za-z0-9_-]{40,64}$/.test(token) ? token : null;
}

function readUser(req) {
  const token = sessionToken(req);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const row = qSessionUser.get(tokenHash, Date.now());
  if (!row) {
    qDeleteSession.run(tokenHash);
    return null;
  }
  return { id: Number(row.id), username: row.username, createdAt: row.created_at, tokenHash };
}

function createSession(userId) {
  const token = randomBytes(32).toString('base64url');
  const now = Date.now();
  qDeleteExpiredSessions.run(now);
  qInsertSession.run(hashToken(token), userId, now, now + SESSION_TTL_MS);
  return token;
}

function sessionCookie(token) {
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${SECURE_COOKIES ? '; Secure' : ''}`;
}

function clearedSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${SECURE_COOKIES ? '; Secure' : ''}`;
}

function serializeDraw(row) {
  let meta = {};
  try {
    meta = JSON.parse(row.meta_json || '{}');
  } catch {
    meta = {};
  }
  const fortune = FORTUNE_BY_ID.get(row.fortune_id);
  const focus = FOCUS_KEYS.includes(row.focus) ? row.focus : 'general';
  return {
    id: Number(row.id),
    mode: row.mode,
    dateKey: row.local_date,
    focus,
    focusLabel: FOCUS_LABELS[focus],
    drawnAt: row.drawn_at,
    fortuneId: row.fortune_id,
    number: fortune ? fortune.number : '',
    level: fortune ? fortune.level : '',
    title: fortune ? fortune.title : '',
    strategy: {
      engine: meta.engine || ENGINE_VERSION,
      seed: meta.seed || row.seed,
      focusLabel: meta.focusLabel || FOCUS_LABELS[focus],
      habitFocus: meta.habitFocus || 'general',
      habitLabel: meta.habitLabel || FOCUS_LABELS.general,
      biasFocus: meta.biasFocus || focus,
      biasLabel: meta.biasLabel || FOCUS_LABELS[focus],
      chosenProbability: typeof meta.chosenProbability === 'number' ? meta.chosenProbability : null,
      summary: Array.isArray(meta.summary) ? meta.summary : []
    }
  };
}

function stateFor(user) {
  const today = shanghaiDate();
  let todayRow = null;
  let historyCount = 0;
  if (user) {
    todayRow = qTodayDraw.get(user.id, today) || null;
    historyCount = Number(qDrawCount.get(user.id).n);
  }
  return {
    ok: true,
    user: user ? { id: user.id, username: user.username, createdAt: user.createdAt } : null,
    today,
    todayDraw: todayRow ? serializeDraw(todayRow) : null,
    historyCount,
    engineVersion: ENGINE_VERSION
  };
}

function sendJson(res, status, payload, extraHeaders = {}) {
  if (res.writableEnded) return;
  const body = Buffer.from(JSON.stringify(payload));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let done = false;
    req.on('data', (chunk) => {
      if (done) return;
      size += chunk.length;
      if (size > MAX_BODY) {
        done = true;
        reject(new HttpError(413, 'BODY_TOO_LARGE', '请求内容过大'));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (done) return;
      done = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        const parsed = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not object');
        resolve(parsed);
      } catch {
        reject(new HttpError(400, 'BAD_JSON', '请求格式有误'));
      }
    });
    req.on('error', (error) => {
      if (!done) {
        done = true;
        reject(error);
      }
    });
  });
}

function assertSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return;
  try {
    const originHost = new URL(origin).host;
    if (originHost !== req.headers.host) {
      throw new HttpError(403, 'BAD_ORIGIN', '请从本站页面提交请求');
    }
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(403, 'BAD_ORIGIN', '请从本站页面提交请求');
  }
}

function requireUser(req) {
  const user = readUser(req);
  if (!user) throw new HttpError(401, 'AUTH_REQUIRED', '登录后，才能续上你的签缘');
  return user;
}

const failedLogins = new Map();
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_FAILURES = 8;

function loginKey(req, usernameKey) {
  // 线上只监听 127.0.0.1，由 Nginx 用 $remote_addr 覆盖写入 X-Real-IP。
  // 不直接信任 X-Forwarded-For，避免客户端伪造来源绕过登录限速。
  const realIp = req.headers['x-real-ip'];
  const ip = (typeof realIp === 'string' && realIp.trim())
    ? realIp.trim().slice(0, 64)
    : (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  return `${ip}|${usernameKey || ''}`;
}

function loginBlocked(key) {
  const entry = failedLogins.get(key);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    failedLogins.delete(key);
    return false;
  }
  return entry.count >= LOGIN_MAX_FAILURES;
}

function registerFailure(key) {
  const now = Date.now();
  const entry = failedLogins.get(key);
  if (!entry || entry.resetAt <= now) {
    failedLogins.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

async function handleApi(req, res, url) {
  const method = req.method || 'GET';
  const path = url.pathname;

  if (path === '/api/state' && method === 'GET') {
    return sendJson(res, 200, stateFor(readUser(req)));
  }

  if (path === '/api/register' && method === 'POST') {
    assertSameOrigin(req);
    const body = await readJson(req);
    const usernameCheck = normalizeUsername(body.username);
    if (usernameCheck.error) throw new HttpError(400, 'BAD_USERNAME', usernameCheck.error);
    const passwordError = validatePassword(body.password);
    if (passwordError) throw new HttpError(400, 'BAD_PASSWORD', passwordError);
    if (typeof body.password_confirm === 'string' && body.password_confirm !== body.password) {
      throw new HttpError(400, 'PASSWORD_MISMATCH', '两次输入的密码不一致');
    }

    const salt = randomBytes(16).toString('hex');
    const createdAt = new Date().toISOString();
    let userId;
    try {
      const result = qInsertUser.run(
        usernameCheck.username,
        usernameCheck.key,
        hashPassword(body.password, salt),
        salt,
        createdAt
      );
      userId = Number(result.lastInsertRowid);
    } catch (error) {
      if (String(error && error.message).includes('UNIQUE')) {
        throw new HttpError(409, 'USERNAME_TAKEN', '这个用户名已被使用，换一个试试');
      }
      throw error;
    }
    const token = createSession(userId);
    const user = { id: userId, username: usernameCheck.username, createdAt };
    return sendJson(res, 201, stateFor(user), { 'Set-Cookie': sessionCookie(token) });
  }

  if (path === '/api/login' && method === 'POST') {
    assertSameOrigin(req);
    const body = await readJson(req);
    const usernameCheck = normalizeUsername(body.username);
    const password = typeof body.password === 'string' ? body.password : '';
    if (usernameCheck.error) throw new HttpError(400, 'BAD_USERNAME', usernameCheck.error);
    if (!password) throw new HttpError(400, 'BAD_PASSWORD', '请填写密码');
    const key = loginKey(req, usernameCheck.key);
    if (loginBlocked(key)) {
      throw new HttpError(429, 'LOGIN_THROTTLED', '尝试次数过多，请十分钟后再试');
    }
    const user = qUserByKey.get(usernameCheck.key);
    const valid = password.length <= 72 && verifyPassword(password, user);
    if (!valid) {
      registerFailure(key);
      throw new HttpError(401, 'INVALID_CREDENTIALS', '用户名或密码不正确');
    }
    failedLogins.delete(key);
    const token = createSession(user.id);
    return sendJson(res, 200, stateFor({ id: Number(user.id), username: user.username, createdAt: user.created_at }), {
      'Set-Cookie': sessionCookie(token)
    });
  }

  if (path === '/api/logout' && method === 'POST') {
    assertSameOrigin(req);
    const token = sessionToken(req);
    if (token) qDeleteSession.run(hashToken(token));
    return sendJson(res, 200, stateFor(null), { 'Set-Cookie': clearedSessionCookie() });
  }

  if (path === '/api/draw' && method === 'POST') {
    assertSameOrigin(req);
    const user = requireUser(req);
    const body = await readJson(req);
    const mode = body.mode === 'experience' ? 'experience' : 'daily';
    if (body.mode !== undefined && body.mode !== 'daily' && body.mode !== 'experience') {
      throw new HttpError(400, 'BAD_MODE', '未知的求签方式');
    }
    if (body.focus !== undefined && !FOCUS_KEYS.includes(body.focus)) {
      throw new HttpError(400, 'BAD_FOCUS', '请选择有效的心念');
    }
    const focus = normalizeFocus(body.focus);
    const today = shanghaiDate();
    const countForUser = () => Number(qDrawCount.get(user.id).n);

    if (mode === 'daily') {
      const existing = qTodayDraw.get(user.id, today);
      if (existing) {
        return sendJson(res, 200, {
          ok: true,
          reused: true,
          today,
          draw: serializeDraw(existing),
          historyCount: countForUser()
        });
      }
    }

    const recentRows = qRecentForEngine.all(user.id, 40);
    const history = recentRows.map((row) => ({
      fortuneId: Number(row.fortune_id),
      mode: row.mode,
      dateKey: row.local_date,
      focus: row.focus,
      drawnAt: row.drawn_at
    }));
    const outcome = drawWithStrategy(FORTUNES, history, focus);
    const drawnAt = new Date().toISOString();
    let insert;
    try {
      insert = qInsertDraw.run(
        user.id,
        outcome.fortuneId,
        mode,
        today,
        focus,
        drawnAt,
        outcome.seed,
        JSON.stringify(outcome)
      );
    } catch (error) {
      if (mode === 'daily' && String(error && error.message).includes('UNIQUE')) {
        const existing = qTodayDraw.get(user.id, today);
        if (existing) {
          return sendJson(res, 200, {
            ok: true,
            reused: true,
            today,
            draw: serializeDraw(existing),
            historyCount: countForUser()
          });
        }
      }
      throw error;
    }
    const row = qDrawById.get(Number(insert.lastInsertRowid));
    return sendJson(res, 201, {
      ok: true,
      reused: false,
      today,
      draw: serializeDraw(row),
      historyCount: countForUser()
    });
  }

  if (path === '/api/history' && method === 'GET') {
    const user = requireUser(req);
    const requested = Number(url.searchParams.get('limit') || 100);
    const limit = Number.isFinite(requested) ? Math.min(200, Math.max(1, Math.trunc(requested))) : 100;
    const rows = qHistory.all(user.id, limit);
    return sendJson(res, 200, {
      ok: true,
      historyCount: Number(qDrawCount.get(user.id).n),
      draws: rows.map(serializeDraw)
    });
  }

  const knownPaths = new Set(['/api/state', '/api/register', '/api/login', '/api/logout', '/api/draw', '/api/history']);
  if (knownPaths.has(path)) throw new HttpError(405, 'METHOD_NOT_ALLOWED', '请求方式不被允许');
  throw new HttpError(404, 'NOT_FOUND', '未找到该接口');
}

function sendHtml(req, res) {
  try {
    const html = readFileSync(join(__dirname, 'index.html'));
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': html.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin'
    });
    res.end(req.method === 'HEAD' ? undefined : html);
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { ok: false, error: 'INTERNAL', message: '页面暂时无法读取' });
  }
}

async function handleRequest(req, res) {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);
  if (req.method === 'GET' || req.method === 'HEAD') {
    if (url.pathname === '/' || url.pathname === '/index.html') return sendHtml(req, res);
    if (url.pathname === '/favicon.ico') {
      res.writeHead(204, { 'Cache-Control': 'max-age=86400' });
      res.end();
      return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end('此页不存在，回到首页：/');
    return;
  }
  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
  res.end('Method Not Allowed');
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((error) => {
    const status = Number.isInteger(error && error.status) ? error.status : 500;
    const code = error instanceof HttpError ? error.code : 'INTERNAL';
    const message = error instanceof HttpError ? error.message : '香炉乍冷，请稍后再试';
    if (!(error instanceof HttpError)) console.error(error && error.stack ? error.stack : error);
    if (!res.headersSent) sendJson(res, status, { ok: false, error: code, message });
    else if (!res.writableEnded) res.end();
  });
});

server.on('error', (error) => {
  if (error && error.code === 'EADDRINUSE') {
    console.error(`端口 ${PORT} 已被占用，可设置环境变量 PORT 使用其他端口。`);
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log(`问签 · 每日一签  http://${HOST === '0.0.0.0' ? '127.0.0.1' : HOST}:${PORT}`);
  console.log(`签簿数据库  ${DB_FILE}`);
  console.log('只监听本机；按 Ctrl+C 停止。');
});

let closing = false;
function shutdown() {
  if (closing) return;
  closing = true;
  server.close(() => {
    try {
      db.close();
    } catch {
      // ignore
    }
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
