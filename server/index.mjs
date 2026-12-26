/**
 * ManaOoru Open-Source Real-Time Village Server (MIT License)
 * -------------------------------------------------------------
 * Zero external dependencies — runs on pure Node.js built-ins.
 * Provides:
 *   - Role-based Staff PIN login (Sarpanch/Panchayat, Ration Dealer, ASHA/Health, Volunteer/Shop)
 *   - Atomic REST API with staff session auth on official alert/update/market endpoints
 *   - Real-time Server-Sent Events (SSE) stream so ALL connected phones update instantly
 *   - Server-side Scheduled Broadcast engine (auto-promotes future Date/Time alerts!)
 *   - Village-scoped alerts & transparency Audit Log
 *   - Durable atomic JSON storage on disk
 *
 * Run locally: npm run server
 * Override demo PINs in production: STAFF_PINS='{"panchayat":"8844","ration":"5566","health":"7788","volunteer":"9900"}'
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'village-state.json');
const DIST_DIR = path.join(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';

fs.mkdirSync(DATA_DIR, { recursive: true });

// Role registry (demo PINs can be overridden with STAFF_PINS env var)
const DEFAULT_PINS = {
  panchayat: '1111',
  ration: '2222',
  health: '3333',
  volunteer: '4444',
};

let ROLE_PINS = { ...DEFAULT_PINS };
if (process.env.STAFF_PINS) {
  try {
    ROLE_PINS = { ...DEFAULT_PINS, ...JSON.parse(process.env.STAFF_PINS) };
  } catch {
    console.warn('Invalid STAFF_PINS JSON; falling back to default demo PINs.');
  }
}

const ROLE_META = {
  panchayat: { name: 'Gram Panchayat Desk', roleLabel: 'Panchayat / Sarpanch' },
  ration: { name: 'FPS Ration Dealer', roleLabel: 'Ration Dealer' },
  health: { name: 'ASHA / PHC Staff', roleLabel: 'ASHA / Health' },
  volunteer: { name: 'Village Volunteer', roleLabel: 'Volunteer / Shop' },
};

// In-memory staff sessions (token -> session info)
const staffSessions = new Map();

// Real-time SSE clients
const sseClients = new Set();

function makeLocalized(text) {
  return { en: text, te: text, hi: text };
}

function createInitialSharedState() {
  return {
    villageName: 'Rampur Gram Panchayat',
    welfareAlerts: [],
    villageUpdates: [],
    shops: [],
    products: [],
    orders: [],
    notifications: [],
    scheduledBroadcasts: [],
    auditLog: [],
    registeredUsers: [],
    tokenCounter: 14,
    seeded: false,
    updatedAt: Date.now(),
  };
}

function readState() {
  try {
    if (!fs.existsSync(STATE_FILE)) return createInitialSharedState();
    const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
    return {
      ...createInitialSharedState(),
      ...parsed,
      scheduledBroadcasts: Array.isArray(parsed.scheduledBroadcasts) ? parsed.scheduledBroadcasts : [],
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : [],
      registeredUsers: Array.isArray(parsed.registeredUsers) ? parsed.registeredUsers : [],
    };
  } catch {
    return createInitialSharedState();
  }
}

let state = readState();

function persistState() {
  state.updatedAt = Date.now();
  const tmpFile = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmpFile, STATE_FILE);
}

function recordAudit({ action, summary, actorName, actorRole, villageScope }) {
  const entry = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    action,
    summary,
    actorName: actorName || 'Staff',
    actorRole: actorRole || 'volunteer',
    villageScope: villageScope || 'ALL',
    timestamp: Date.now(),
  };
  state.auditLog = [entry, ...state.auditLog].slice(0, 80);
  return entry;
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Staff-Token',
  });
  res.end(JSON.stringify(payload));
}

function getStaffSession(req) {
  const headerToken = req.headers['x-staff-token'];
  const auth = req.headers['authorization'];
  const bearer = typeof auth === 'string' && auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const token = (typeof headerToken === 'string' ? headerToken.trim() : '') || bearer;
  if (!token) return null;
  return staffSessions.get(token) || null;
}

function requireStaff(req, res) {
  const session = getStaffSession(req);
  if (!session) {
    sendJson(res, 401, { ok: false, error: 'Staff login required' });
    return null;
  }
  return session;
}

function broadcast(eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(frame);
    } catch {
      sseClients.delete(res);
    }
  }
}

function broadcastState() {
  const { registeredUsers, ...publicState } = state;
  broadcast('state', { ...publicState, registeredCount: registeredUsers.length, clients: sseClients.size });
}

function broadcastPresence() {
  broadcast('presence', { clients: sseClients.size, updatedAt: Date.now() });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 5_000_000) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

// Promote a scheduled broadcast or immediate payload into a live verified alert
function promoteAlertToLive({
  type,
  title,
  description,
  amountOrQuota,
  location,
  timing,
  villageScope,
  verifiedBy,
  verifiedRole,
}) {
  const alertType = ['pension', 'ration', 'scheme'].includes(type) ? type : 'pension';
  const scope = villageScope && String(villageScope).trim() ? String(villageScope).trim() : 'ALL';
  const newAlert = {
    id: `w-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type: alertType,
    status: 'live',
    urgent: true,
    title: typeof title === 'object' ? title : makeLocalized(String(title)),
    description:
      typeof description === 'object'
        ? description
        : makeLocalized(String(description || 'Please bring your Aadhaar & card.')),
    amountOrQuota:
      typeof amountOrQuota === 'object'
        ? amountOrQuota
        : makeLocalized(String(amountOrQuota || (alertType === 'pension' ? '₹4,000 Cash' : 'Monthly Ration Quota'))),
    location:
      typeof location === 'object'
        ? location
        : makeLocalized(String(location || 'Gram Panchayat Hall')),
    timing:
      typeof timing === 'object'
        ? timing
        : makeLocalized(String(timing || '9:00 AM – 4:00 PM')),
    dateLabel: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    documents: makeLocalized('Aadhaar Card / Ration Card'),
    villageScope: scope,
    verifiedBy: verifiedBy || 'Village Official',
    verifiedRole: verifiedRole || 'panchayat',
    createdAt: Date.now(),
  };

  const notif = {
    id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    kind: alertType === 'ration' ? 'ration' : alertType === 'pension' ? 'pension' : 'update',
    urgent: true,
    title: newAlert.title,
    body: {
      en: `${newAlert.amountOrQuota.en} • ${newAlert.location.en}`,
      te: `${newAlert.amountOrQuota.te} • ${newAlert.location.te}`,
      hi: `${newAlert.amountOrQuota.hi} • ${newAlert.location.hi}`,
    },
    villageScope: scope,
    timestamp: Date.now(),
    read: false,
  };

  state.welfareAlerts = [newAlert, ...state.welfareAlerts];
  state.notifications = [notif, ...state.notifications].slice(0, 60);
  return { newAlert, notif };
}

// 1-second server scheduler to fire future village broadcasts across ALL connected phones
setInterval(() => {
  if (!state.scheduledBroadcasts || state.scheduledBroadcasts.length === 0) return;
  const now = Date.now();
  const due = state.scheduledBroadcasts.filter((s) => s.scheduledFor <= now);
  if (due.length === 0) return;

  state.scheduledBroadcasts = state.scheduledBroadcasts.filter((s) => s.scheduledFor > now);
  for (const job of due) {
    const { newAlert, notif } = promoteAlertToLive({
      type: job.type,
      title: job.title,
      description: job.description,
      amountOrQuota: job.amountOrQuota,
      location: job.location,
      timing: job.timing,
      villageScope: job.villageScope,
      verifiedBy: job.createdBy,
      verifiedRole: job.createdRole,
    });
    recordAudit({
      action: 'SCHEDULED_ALERT_SENT',
      summary: `Auto-sent: ${newAlert.title.en}`,
      actorName: job.createdBy,
      actorRole: job.createdRole,
      villageScope: job.villageScope,
    });
    broadcast('notification', notif);
  }
  persistState();
  broadcastState();
}, 1000);

// In-memory location lookup cache (respects OpenStreetMap Nominatim rate limits & speeds up repeat searches)
const locationCache = new Map();
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

function normalizeLocationQuery(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/\b(near|village|vill|gram|gp|mandal|mdl|dist|district|taluk|tehsil|block|pin|pincode)\b/gi, ' ')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapOsmToVillage(item, idx) {
  const addr = item.address || {};
  const villageName =
    addr.village ||
    addr.hamlet ||
    addr.town ||
    addr.suburb ||
    addr.neighbourhood ||
    addr.locality ||
    addr.city ||
    item.name ||
    (item.display_name || '').split(',')[0].trim();
  const mandal = (addr.county || addr.municipality || addr.subdistrict || addr.city_district || addr.state_district || '').trim();
  const district = (addr.state_district || addr.county || addr.city || addr.state || '').trim();
  const state = (addr.state || 'India').trim();
  const pincode = (addr.postcode || '—').trim();
  if (!villageName) return null;
  return {
    id: `osm-${pincode}-${villageName.toLowerCase().replace(/\s+/g, '-')}-${idx}`,
    name: villageName,
    mandal: mandal || district || 'Local Mandal',
    district: district || state,
    state,
    pincode,
    wards: ['Ward 1 • Main Road', 'Ward 2 • Temple Street', 'Ward 3 • School Road', 'Ward 4 • Colony'],
    source: 'osm',
    isCustom: true,
  };
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function wMatchesFuzzy(haystack, extraWords) {
  return extraWords.some((w) => w.length >= 4 && haystack.includes(w.slice(0, 4)));
}

async function searchIndianLocations(rawQuery) {
  const cleaned = normalizeLocationQuery(rawQuery);
  if (cleaned.length < 2) return [];

  const cached = locationCache.get(`s:${cleaned}`);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.items;
  }

  const isPin = /^\d{6}$/.test(cleaned);
  const results = [];
  const seen = new Set();

  const pushUnique = (item) => {
    if (!item || !item.name) return;
    const key = `${item.name.toLowerCase().replace(/th/g, 't').replace(/\s+/g, '')}|${item.pincode}|${item.state.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push(item);
  };

  if (isPin) {
    const postal = await fetchJsonWithTimeout(`https://api.postalpincode.in/pincode/${cleaned}`);
    const list = postal?.[0]?.Status === 'Success' && Array.isArray(postal[0].PostOffice) ? postal[0].PostOffice : [];
    list.forEach((po, idx) => {
      pushUnique({
        id: `in-${cleaned}-${po.Name}-${idx}`,
        name: po.Name,
        mandal: po.Block && po.Block !== 'NA' ? po.Block : po.District,
        district: po.District,
        state: po.State,
        pincode: po.Pincode || cleaned,
        wards: ['Ward 1 • Main Road', 'Ward 2 • Temple Street', 'Ward 3 • School Road', 'Ward 4 • Colony'],
        source: 'postal',
        isCustom: true,
      });
    });
  } else {
    const words = cleaned.split(' ').filter(Boolean);
    const firstWord = words[0] || cleaned;
    const osmUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleaned)}&format=jsonv2&countrycodes=in&addressdetails=1&limit=15`;
    const postalUrl = `https://api.postalpincode.in/postoffice/${encodeURIComponent(firstWord)}`;

    const [osmData, postalData] = await Promise.all([
      fetchJsonWithTimeout(osmUrl, {
        headers: {
          'User-Agent': 'ManaOoru-SmartVillage-OpenSource/1.0 (https://github.com/sarayu10062005/mana--ooru)',
          'Accept-Language': 'en',
        },
      }),
      firstWord.length >= 3 ? fetchJsonWithTimeout(postalUrl) : Promise.resolve(null),
    ]);

    if (Array.isArray(osmData)) {
      osmData.forEach((item, idx) => {
        pushUnique(mapOsmToVillage(item, idx));
      });
    }

    const postalList =
      postalData?.[0]?.Status === 'Success' && Array.isArray(postalData[0].PostOffice)
        ? postalData[0].PostOffice
        : [];

    const extraWords = words.slice(1);
    const filteredPostal = extraWords.length > 0
      ? postalList.filter((po) => {
          const hay = `${po.Name} ${po.Block || ''} ${po.District || ''} ${po.State || ''} ${po.Pincode || ''}`.toLowerCase();
          return extraWords.some((w) => hay.includes(w)) || wMatchesFuzzy(hay, extraWords);
        })
      : postalList;

    (filteredPostal.length > 0 ? filteredPostal : postalList.slice(0, 6)).slice(0, 15).forEach((po, idx) => {
      pushUnique({
        id: `in-${po.Pincode || firstWord}-${po.Name}-${idx}`,
        name: po.Name,
        mandal: po.Block && po.Block !== 'NA' ? po.Block : po.District,
        district: po.District,
        state: po.State,
        pincode: po.Pincode || '—',
        wards: ['Ward 1 • Main Road', 'Ward 2 • Temple Street', 'Ward 3 • School Road', 'Ward 4 • Colony'],
        source: 'postal',
        isCustom: true,
      });
    });
  }

  const finalItems = results.slice(0, 20);
  if (finalItems.length > 0) {
    locationCache.set(`s:${cleaned}`, { at: Date.now(), items: finalItems });
  }
  return finalItems;
}

async function reverseGeocodeIndianLocation(lat, lon) {
  const key = `r:${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = locationCache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.item;

  const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&format=jsonv2&addressdetails=1`;
  const data = await fetchJsonWithTimeout(url, {
    headers: {
      'User-Agent': 'ManaOoru-SmartVillage-OpenSource/1.0 (https://github.com/sarayu10062005/mana--ooru)',
      'Accept-Language': 'en',
    },
  });
  if (!data || !data.address) return null;
  const item = mapOsmToVillage(data, 0);
  if (item) {
    locationCache.set(key, { at: Date.now(), item });
  }
  return item;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function serveStaticIfPresent(req, res, urlPath) {
  if (!fs.existsSync(DIST_DIR)) return false;
  let safePath = path.normalize(urlPath === '/' ? '/index.html' : urlPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath);
  if (!filePath.startsWith(DIST_DIR)) return false;
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Staff-Token',
    });
    res.end();
    return;
  }

  try {
    // Health & active device count
    if (req.method === 'GET' && urlPath === '/api/health') {
      sendJson(res, 200, {
        ok: true,
        service: 'mana-ooru-live-server',
        license: 'MIT',
        clients: sseClients.size,
        seeded: state.seeded,
        scheduledCount: state.scheduledBroadcasts.length,
        updatedAt: state.updatedAt,
      });
      return;
    }

    // Staff PIN Login
    if (req.method === 'POST' && urlPath === '/api/staff/login') {
      const body = await readJsonBody(req);
      const role = String(body.role || '');
      const pin = String(body.pin || '').trim();
      if (!ROLE_META[role] || ROLE_PINS[role] !== pin) {
        sendJson(res, 401, { ok: false, error: 'Invalid PIN for selected role' });
        return;
      }
      const token = crypto.randomBytes(24).toString('hex');
      const session = {
        token,
        role,
        name: ROLE_META[role].name,
        roleLabel: ROLE_META[role].roleLabel,
        loginAt: Date.now(),
      };
      staffSessions.set(token, session);
      sendJson(res, 200, { ok: true, session });
      return;
    }

    if (req.method === 'POST' && urlPath === '/api/staff/logout') {
      const session = getStaffSession(req);
      if (session) staffSessions.delete(session.token);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === 'GET' && urlPath === '/api/staff/me') {
      const session = getStaffSession(req);
      sendJson(res, 200, { ok: Boolean(session), session });
      return;
    }

    if (req.method === 'GET' && urlPath === '/api/audit') {
      sendJson(res, 200, { ok: true, auditLog: state.auditLog });
      return;
    }

    // Resident Registration / Sign-In (OPEN — phone number OR email)
    if (req.method === 'POST' && urlPath === '/api/users/register') {
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      const authMethod = body.authMethod === 'email' ? 'email' : 'phone';
      const phone = String(body.phone || '').replace(/\D/g, '').slice(0, 10);
      const email = String(body.email || '').trim().toLowerCase();

      if (name.length < 2) {
        sendJson(res, 400, { ok: false, error: 'Name is required' });
        return;
      }
      if (authMethod === 'phone' && phone.length !== 10) {
        sendJson(res, 400, { ok: false, error: 'Valid 10-digit phone number required' });
        return;
      }
      if (authMethod === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        sendJson(res, 400, { ok: false, error: 'Valid email address required' });
        return;
      }

      const existingIdx = state.registeredUsers.findIndex((u) =>
        authMethod === 'phone' ? u.phone && u.phone === phone : u.email && u.email === email
      );
      const profile = {
        id: existingIdx >= 0 ? state.registeredUsers[existingIdx].id : `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name,
        phone,
        email,
        authMethod,
        villageName: String(body.villageName || '').trim(),
        wardName: String(body.wardName || '').trim(),
        houseAddress: String(body.houseAddress || '').trim(),
        registeredAt: existingIdx >= 0 ? state.registeredUsers[existingIdx].registeredAt : Date.now(),
      };

      if (existingIdx >= 0) {
        state.registeredUsers[existingIdx] = profile;
      } else {
        state.registeredUsers = [profile, ...state.registeredUsers].slice(0, 500);
      }
      persistState();
      sendJson(res, 200, { ok: true, user: profile });
      return;
    }

    // List registered villagers (STAFF ONLY for privacy)
    if (req.method === 'GET' && urlPath === '/api/users') {
      const session = requireStaff(req, res);
      if (!session) return;
      sendJson(res, 200, { ok: true, users: state.registeredUsers });
      return;
    }

    // Real-time Server-Sent Events stream
    if (req.method === 'GET' && urlPath === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'X-Accel-Buffering': 'no',
      });
      res.write(': connected\n\n');
      sseClients.add(res);
      broadcastPresence();

      const keepAlive = setInterval(() => {
        try {
          res.write(`event: ping\ndata: ${Date.now()}\n\n`);
        } catch {
          clearInterval(keepAlive);
          sseClients.delete(res);
        }
      }, 25000);

      req.on('close', () => {
        clearInterval(keepAlive);
        sseClients.delete(res);
        broadcastPresence();
      });
      return;
    }

    // Read full shared state (never expose resident phone/email list to unauthenticated callers)
    if (req.method === 'GET' && urlPath === '/api/state') {
      const { registeredUsers, ...publicState } = state;
      sendJson(res, 200, { ...publicState, registeredCount: registeredUsers.length, clients: sseClients.size });
      return;
    }

    // One-time seed (or authenticated force reset)
    if (req.method === 'POST' && urlPath === '/api/seed') {
      const body = await readJsonBody(req);
      if (body.force === true) {
        const session = requireStaff(req, res);
        if (!session) return;
      }
      if (!state.seeded || body.force === true) {
        state = {
          villageName: body.villageName || 'Rampur Gram Panchayat',
          welfareAlerts: Array.isArray(body.welfareAlerts) ? body.welfareAlerts : [],
          villageUpdates: Array.isArray(body.villageUpdates) ? body.villageUpdates : [],
          shops: Array.isArray(body.shops) ? body.shops : [],
          products: Array.isArray(body.products) ? body.products : [],
          orders: Array.isArray(body.orders) ? body.orders : [],
          notifications: Array.isArray(body.notifications) ? body.notifications : [],
          scheduledBroadcasts: [],
          auditLog: [],
          tokenCounter: Number.isFinite(body.tokenCounter) ? body.tokenCounter : 14,
          seeded: true,
          updatedAt: Date.now(),
        };
        persistState();
        broadcastState();
      }
      sendJson(res, 200, { ok: true, state, clients: sseClients.size });
      return;
    }

    // Publish OR Schedule Pension / Ration / Scheme alert (STAFF ONLY)
    if (req.method === 'POST' && urlPath === '/api/welfare') {
      const session = requireStaff(req, res);
      if (!session) return;

      const body = await readJsonBody(req);
      if (!body.title) {
        sendJson(res, 400, { ok: false, error: 'Title is required' });
        return;
      }
      const villageScope = body.villageScope && String(body.villageScope).trim() ? String(body.villageScope).trim() : 'ALL';
      const scheduledFor = Number(body.scheduledFor || 0);

      if (Number.isFinite(scheduledFor) && scheduledFor > Date.now() + 2000) {
        const job = {
          id: `sch-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          type: ['pension', 'ration', 'scheme'].includes(body.type) ? body.type : 'pension',
          title: makeLocalized(String(body.title)),
          description: makeLocalized(String(body.description || 'Please bring your Aadhaar & card.')),
          amountOrQuota: makeLocalized(String(body.amountOrQuota || 'Monthly Benefit')),
          location: makeLocalized(String(body.location || 'Gram Panchayat Hall')),
          timing: makeLocalized(String(body.timing || '9:00 AM – 4:00 PM')),
          villageScope,
          scheduledFor,
          createdBy: session.name,
          createdRole: session.role,
          createdAt: Date.now(),
        };
        state.scheduledBroadcasts = [job, ...state.scheduledBroadcasts];
        recordAudit({
          action: 'ALERT_SCHEDULED',
          summary: `Scheduled "${body.title}"`,
          actorName: session.name,
          actorRole: session.role,
          villageScope,
        });
        persistState();
        broadcastState();
        sendJson(res, 200, { ok: true, scheduled: true, job });
        return;
      }

      const { newAlert, notif } = promoteAlertToLive({
        type: body.type,
        title: body.title,
        description: body.description,
        amountOrQuota: body.amountOrQuota,
        location: body.location,
        timing: body.timing,
        villageScope,
        verifiedBy: session.name,
        verifiedRole: session.role,
      });
      recordAudit({
        action: 'ALERT_PUBLISHED',
        summary: `Published "${newAlert.title.en}"`,
        actorName: session.name,
        actorRole: session.role,
        villageScope,
      });
      persistState();
      broadcast('notification', notif);
      broadcastState();
      sendJson(res, 200, { ok: true, alert: newAlert, notification: notif });
      return;
    }

    // Cancel a scheduled village broadcast (STAFF ONLY)
    const delSchedMatch = urlPath.match(/^\/api\/scheduled\/([^/]+)$/);
    if (req.method === 'DELETE' && delSchedMatch) {
      const session = requireStaff(req, res);
      if (!session) return;
      const id = decodeURIComponent(delSchedMatch[1]);
      const target = state.scheduledBroadcasts.find((s) => s.id === id);
      if (!target) {
        sendJson(res, 404, { ok: false, error: 'Scheduled alert not found' });
        return;
      }
      state.scheduledBroadcasts = state.scheduledBroadcasts.filter((s) => s.id !== id);
      recordAudit({
        action: 'SCHEDULE_CANCELLED',
        summary: `Cancelled "${target.title.en}"`,
        actorName: session.name,
        actorRole: session.role,
        villageScope: target.villageScope,
      });
      persistState();
      broadcastState();
      sendJson(res, 200, { ok: true });
      return;
    }

    // Reserve atomic queue token (OPEN FOR ALL VILLAGERS — NO LOGIN)
    const tokenMatch = urlPath.match(/^\/api\/welfare\/([^/]+)\/token$/);
    if (req.method === 'POST' && tokenMatch) {
      const alertId = decodeURIComponent(tokenMatch[1]);
      const target = state.welfareAlerts.find((a) => a.id === alertId);
      if (!target) {
        sendJson(res, 404, { ok: false, error: 'Alert not found' });
        return;
      }
      state.tokenCounter += 1;
      const tokenNumber = state.tokenCounter;
      persistState();
      broadcastState();
      sendJson(res, 200, { ok: true, tokenNumber, alertId });
      return;
    }

    // Post village update (STAFF ONLY)
    if (req.method === 'POST' && urlPath === '/api/updates') {
      const session = requireStaff(req, res);
      if (!session) return;

      const body = await readJsonBody(req);
      if (!body.title || !body.body) {
        sendJson(res, 400, { ok: false, error: 'Title and body are required' });
        return;
      }
      const villageScope = body.villageScope && String(body.villageScope).trim() ? String(body.villageScope).trim() : 'ALL';
      const upd = {
        id: `u-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        category: body.category || 'panchayat',
        title: typeof body.title === 'object' ? body.title : makeLocalized(String(body.title)),
        body: typeof body.body === 'object' ? body.body : makeLocalized(String(body.body)),
        postedBy: makeLocalized(session.name),
        timeAgo: { en: 'Just now', te: 'ఇప్పుడే', hi: 'अभी' },
        villageScope,
        verifiedBy: session.name,
        verifiedRole: session.role,
        createdAt: Date.now(),
      };
      const notif = {
        id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        kind: 'update',
        title: upd.title,
        body: upd.body,
        villageScope,
        timestamp: Date.now(),
        read: false,
      };
      state.villageUpdates = [upd, ...state.villageUpdates];
      state.notifications = [notif, ...state.notifications].slice(0, 60);
      recordAudit({
        action: 'UPDATE_POSTED',
        summary: `Posted update "${upd.title.en}"`,
        actorName: session.name,
        actorRole: session.role,
        villageScope,
      });
      persistState();
      broadcast('notification', notif);
      broadcastState();
      sendJson(res, 200, { ok: true, update: upd, notification: notif });
      return;
    }

    // Add grocery / food item (STAFF ONLY)
    if (req.method === 'POST' && urlPath === '/api/products') {
      const session = requireStaff(req, res);
      if (!session) return;

      const body = await readJsonBody(req);
      const price = Number(body.price);
      if (!body.name || !Number.isFinite(price) || price <= 0) {
        sendJson(res, 400, { ok: false, error: 'Valid name and price required' });
        return;
      }
      const shop = state.shops.find((s) => s.id === body.shopId);
      const prod = {
        id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        shopId: body.shopId || state.shops[0]?.id || 'shop-kirana',
        category: shop?.category || body.category || 'groceries',
        name: typeof body.name === 'object' ? body.name : makeLocalized(String(body.name)),
        unit: typeof body.unit === 'object' ? body.unit : makeLocalized(String(body.unit || '1 pack')),
        description: makeLocalized(`Added by ${session.name}.`),
        price,
        emoji: body.emoji || '🛒',
        bgTint: 'bg-[#FFF5E8]',
        inStock: true,
        isVeg: true,
        tag: { en: 'New', te: 'కొత్తది', hi: 'नया' },
      };
      state.products = [prod, ...state.products];
      recordAudit({
        action: 'ITEM_ADDED',
        summary: `Added "${prod.name.en}" (₹${price})`,
        actorName: session.name,
        actorRole: session.role,
        villageScope: 'ALL',
      });
      persistState();
      broadcastState();
      sendJson(res, 200, { ok: true, product: prod });
      return;
    }

    // Place a new food / grocery order (OPEN FOR ALL VILLAGERS — NO LOGIN)
    if (req.method === 'POST' && urlPath === '/api/orders') {
      const body = await readJsonBody(req);
      if (!Array.isArray(body.items) || body.items.length === 0) {
        sendJson(res, 400, { ok: false, error: 'Order items required' });
        return;
      }
      const orderId = `MO-${Math.floor(1050 + Math.random() * 8900)}`;
      const subtotal = body.items.reduce((sum, s) => sum + Number(s.price) * Number(s.quantity), 0);
      const newOrder = {
        id: orderId,
        items: body.items,
        subtotal,
        deliveryFee: 0,
        total: subtotal,
        status: 'placed',
        paymentMethod: body.paymentMethod || 'cod',
        deliveryAddress: String(body.deliveryAddress || 'Village Main Road'),
        customerName: String(body.customerName || 'Village Resident'),
        customerPhone: String(body.customerPhone || '—'),
        customerEmail: body.customerEmail ? String(body.customerEmail).trim() : '',
        villageName: body.villageName ? String(body.villageName).trim() : '',
        volunteerName: 'Ravi Kumar (Village Volunteer)',
        volunteerPhone: '9848011223',
        etaMinutes: 18,
        createdAt: Date.now(),
        notes: body.notes ? String(body.notes) : '',
      };
      const notif = {
        id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        kind: 'order',
        title: {
          en: `New Order #${orderId} placed`,
          te: `కొత్త ఆర్డర్ #${orderId} నమోదైంది`,
          hi: `नया ऑर्डर #${orderId} दर्ज हुआ`,
        },
        body: {
          en: `${newOrder.customerName} • ${newOrder.items.length} items • ₹${subtotal}`,
          te: `${newOrder.customerName} • ${newOrder.items.length} వస్తువులు • ₹${subtotal}`,
          hi: `${newOrder.customerName} • ${newOrder.items.length} सामान • ₹${subtotal}`,
        },
        villageScope: 'ALL',
        timestamp: Date.now(),
        read: false,
      };
      state.orders = [newOrder, ...state.orders];
      state.notifications = [notif, ...state.notifications].slice(0, 60);
      persistState();
      broadcast('notification', notif);
      broadcastState();
      sendJson(res, 200, { ok: true, order: newOrder, notification: notif });
      return;
    }

    // Advance order status (STAFF ONLY)
    const advMatch = urlPath.match(/^\/api\/orders\/([^/]+)\/advance$/);
    if (req.method === 'POST' && advMatch) {
      const session = requireStaff(req, res);
      if (!session) return;

      const orderId = decodeURIComponent(advMatch[1]);
      const seq = ['placed', 'preparing', 'out_for_delivery', 'delivered'];
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) {
        sendJson(res, 404, { ok: false, error: 'Order not found' });
        return;
      }
      const nextIdx = Math.min(seq.indexOf(order.status) + 1, seq.length - 1);
      const nextStatus = seq[nextIdx];
      const nextEta = nextStatus === 'preparing' ? 14 : nextStatus === 'out_for_delivery' ? 7 : 0;
      order.status = nextStatus;
      order.etaMinutes = nextEta;

      const notif = {
        id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        kind: 'order',
        title: {
          en: `Order #${order.id}: ${nextStatus.replace(/_/g, ' ')}`,
          te: `ఆర్డర్ #${order.id}: ${nextStatus === 'delivered' ? 'చేరింది' : nextStatus === 'out_for_delivery' ? 'దారిలో ఉంది' : 'సిద్ధమవుతోంది'}`,
          hi: `ऑर्डर #${order.id}: ${nextStatus === 'delivered' ? 'पहुँच गया' : nextStatus === 'out_for_delivery' ? 'रास्ते में है' : 'तैयार हो रहा है'}`,
        },
        body: {
          en: nextStatus === 'delivered' ? 'Delivered with zero commission.' : `Volunteer ${order.volunteerName} • ETA ${nextEta}m`,
          te: nextStatus === 'delivered' ? 'ఉచిత కమ్యూనిటీ డెలివరీ పూర్తయింది.' : `వాలంటీర్ ${order.volunteerName} • ${nextEta} ని.`,
          hi: nextStatus === 'delivered' ? 'निःशुल्क डिलीवरी पूरी हुई।' : `वॉलंटियर ${order.volunteerName} • ${nextEta} मिनट`,
        },
        villageScope: 'ALL',
        timestamp: Date.now(),
        read: false,
      };
      state.notifications = [notif, ...state.notifications].slice(0, 60);
      recordAudit({
        action: 'ORDER_UPDATED',
        summary: `Order #${order.id} → ${nextStatus.replace(/_/g, ' ')}`,
        actorName: session.name,
        actorRole: session.role,
        villageScope: 'ALL',
      });
      persistState();
      broadcast('notification', notif);
      broadcastState();
      sendJson(res, 200, { ok: true, order, notification: notif });
      return;
    }

    // Smart All-India small village / hamlet search (OpenStreetMap + India Post merged)
    if (req.method === 'GET' && urlPath === '/api/locations/search') {
      const fullUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
      const q = fullUrl.searchParams.get('q') || '';
      const locations = await searchIndianLocations(q);
      sendJson(res, 200, { ok: true, query: q, normalized: normalizeLocationQuery(q), locations });
      return;
    }

    if (req.method === 'GET' && urlPath === '/api/locations/reverse') {
      const fullUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
      const lat = Number(fullUrl.searchParams.get('lat'));
      const lon = Number(fullUrl.searchParams.get('lon'));
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        sendJson(res, 400, { ok: false, error: 'Valid lat and lon required' });
        return;
      }
      const location = await reverseGeocodeIndianLocation(lat, lon);
      sendJson(res, 200, { ok: Boolean(location), location });
      return;
    }

    if (req.method === 'GET' && !urlPath.startsWith('/api/')) {
      if (serveStaticIfPresent(req, res, urlPath)) return;
    }

    sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    console.error('Server error:', err);
    sendJson(res, 500, { ok: false, error: 'Internal server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`ManaOoru live village server running at http://localhost:${PORT}`);
  console.log(`Role-based Staff PIN auth + SSE Scheduler enabled`);
});
