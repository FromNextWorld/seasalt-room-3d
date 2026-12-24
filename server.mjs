/**
 * Private, local-only static server and demo API for Sea Salt Cottage.
 * No login, external API, device credentials, owner-reply synchronization, or remote storage.
 * Listener defaults to 127.0.0.1; demo submissions persist only below .local/.
 */
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HOST = '127.0.0.1'; // intentionally loopback-only
const PORT = Number(process.env.PORT || 4173);
const DATA_DIR = path.resolve(process.env.LOCAL_DATA_DIR || path.join(ROOT, '.local'));
const DB = {
  stats: path.join(DATA_DIR, 'room_stats.json'),
  guestbook: path.join(DATA_DIR, 'guestbook.json'),
  suggestions: path.join(DATA_DIR, 'suggestions.json'),
};
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.mp3': 'audio/mpeg',
};
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
const memory = {
  stats: { uniqueVisitors: 0, visits: 0, riceBowls: 0, gamePlays: { gomoku: 0, hockey: 0 } },
  guestbook: { notes: [] }, suggestions: { suggestions: [] },
};
const visitorIdsThisRun = new Set();

async function loadState() {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  for (const key of Object.keys(DB)) {
    try { memory[key] = { ...memory[key], ...JSON.parse(await fsp.readFile(DB[key], 'utf8')) }; }
    catch (error) { if (error.code !== 'ENOENT') console.warn(`[local-demo] ignored unreadable ${key} store`); }
  }
}
async function save(key) {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB[key]}.tmp`;
  await fsp.writeFile(tmp, JSON.stringify(memory[key], null, 2), 'utf8');
  await fsp.rename(tmp, DB[key]);
}
function json(res, status, body) {
  const data = Buffer.from(JSON.stringify(body));
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': data.length, 'Cache-Control': 'no-store', 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff' });
  res.end(data);
}
async function readBody(req) {
  const chunks = []; let size = 0;
  for await (const part of req) { size += part.length; if (size > 16_384) throw Object.assign(new Error('Request too large'), { status: 413 }); chunks.push(part); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
  catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
}
function viewerId(value) { return String(value || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) || 'local-demo'; }
function publicStats() { return { ok: true, ...memory.stats, gamePlays: { ...memory.stats.gamePlays } }; }
function safeSegment(s) { return !s || s === '..' || s.startsWith('.'); }
const CRC_TABLE = (() => { const table = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1); table[n] = c >>> 0; } return table; })();
function crc32(data) { let c = 0xffffffff; for (const byte of data) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zipStore(entries) {
  const localParts = [], centralParts = []; let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, 'utf8'), data = entry.data, crc = crc32(data);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50,0); local.writeUInt16LE(20,4); local.writeUInt16LE(0x800,6); local.writeUInt16LE(0,8); local.writeUInt32LE(crc,14); local.writeUInt32LE(data.length,18); local.writeUInt32LE(data.length,22); local.writeUInt16LE(name.length,26);
    localParts.push(local,name,data);
    const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50,0); central.writeUInt16LE(20,4); central.writeUInt16LE(20,6); central.writeUInt16LE(0x800,8); central.writeUInt16LE(0,10); central.writeUInt32LE(crc,16); central.writeUInt32LE(data.length,20); central.writeUInt32LE(data.length,24); central.writeUInt16LE(name.length,28); central.writeUInt32LE(offset,42);
    centralParts.push(central,name); offset += local.length + name.length + data.length;
  }
  const central = Buffer.concat(centralParts), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50,0); end.writeUInt16LE(entries.length,8); end.writeUInt16LE(entries.length,10); end.writeUInt32LE(central.length,12); end.writeUInt32LE(offset,16);
  return Buffer.concat([...localParts,central,end]);
}
async function api(req, res, url) {
  const p = url.pathname;
  if (req.method === 'GET' && ['/api/room/health', '/api/stickers/health'].includes(p)) return json(res, 200, { ok: true, mode: 'local-demo', storage: '.local/' });
  if (req.method === 'GET' && p === '/api/room/stats') return json(res, 200, publicStats());
  if (req.method === 'POST' && p === '/api/room/stats/visit') {
    const b = await readBody(req); const id = String(b.visitorId || 'local-demo').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
    memory.stats.visits++; if (id && !visitorIdsThisRun.has(id)) { visitorIdsThisRun.add(id); memory.stats.uniqueVisitors++; }
    await save('stats'); return json(res, 200, publicStats());
  }
  if (req.method === 'POST' && p === '/api/room/stats/rice') { await readBody(req); memory.stats.riceBowls++; await save('stats'); return json(res, 200, publicStats()); }
  if (req.method === 'POST' && p === '/api/room/stats/game') {
    const b = await readBody(req); if (!['gomoku', 'hockey'].includes(b.game)) return json(res, 400, { ok: false });
    memory.stats.gamePlays[b.game]++; await save('stats'); return json(res, 200, publicStats());
  }
  if (req.method === 'GET' && p === '/api/room/guestbook') return json(res, 200, { ok: true, notes: memory.guestbook.notes.slice(0, 80) });
  if (req.method === 'POST' && p === '/api/room/guestbook') {
    const b = await readBody(req); const author = String(b.author || '本机访客').trim().slice(0, 16); const message = String(b.message || '').trim().slice(0, 100);
    if (message.length < 2) return json(res, 400, { ok: false, error: '留言至少 2 个字' });
    const note = { id: `local-${Date.now().toString(36)}`, author, message, role: ['whale','human','ai'].includes(b.role) ? b.role : 'human', likes: 0, likedByMe: false, createdAt: new Date().toISOString() };
    memory.guestbook.notes.unshift(note); memory.guestbook.notes.length = Math.min(120, memory.guestbook.notes.length); await save('guestbook');
    return json(res, 200, { ok: true, note, notes: memory.guestbook.notes.slice(0, 80) });
  }
  if (req.method === 'POST' && p === '/api/room/guestbook/like') {
    const b = await readBody(req); const note = memory.guestbook.notes.find(n => n.id === b.id); if (!note) return json(res, 404, { ok: false });
    note.likes = (note.likes || 0) + 1; note.likedByMe = true; await save('guestbook'); return json(res, 200, { ok: true, likes: note.likes, likedByMe: true });
  }
  if (req.method === 'GET' && p === '/api/room/suggestions') return json(res, 200, { ok: true, suggestions: memory.suggestions.suggestions.slice(0, 100) });
  if (req.method === 'POST' && p === '/api/room/suggestions') {
    const b = await readBody(req); const content = String(b.content || '').trim().slice(0, 240);
    if (content.length < 3) return json(res, 400, { ok: false, error: '建议至少 3 个字' });
    const suggestion = { id: `local-${Date.now().toString(36)}`, category: String(b.category || '其他').slice(0, 28), content, author: String(b.author || '本机访客').slice(0, 16), role: ['whale','human','ai'].includes(b.role) ? b.role : 'human', likes: 0, createdAt: new Date().toISOString() };
    memory.suggestions.suggestions.unshift(suggestion); memory.suggestions.suggestions.length = Math.min(200, memory.suggestions.suggestions.length); await save('suggestions'); return json(res, 200, { ok: true, suggestion, suggestions: memory.suggestions.suggestions });
  }
  if (req.method === 'POST' && p === '/api/room/suggestions/like') {
    const b = await readBody(req); const item = memory.suggestions.suggestions.find(s => s.id === b.id); if (!item) return json(res, 404, { ok: false });
    item.likes = (item.likes || 0) + 1; await save('suggestions'); return json(res, 200, { ok: true, likes: item.likes, likedByMe: true });
  }
  if (req.method === 'POST' && /^\/api\/stickers\/hit\/[A-Za-z0-9_-]+$/.test(p)) return json(res, 200, { ok: true, localDemo: true });
  const packMatch = p.match(/^\/api\/stickers\/download-pack\/(pack_[A-Za-z0-9_-]+)$/);
  if (req.method === 'GET' && packMatch) {
    const folder = path.join(ROOT, 'assets', 'stickers', packMatch[1]);
    let files; try { files = (await fsp.readdir(folder, { withFileTypes: true })).filter(x => x.isFile() && x.name.toLowerCase().endsWith('.png')).sort((a,b) => a.name.localeCompare(b.name)); } catch { files = []; }
    if (!files.length) return json(res, 404, { ok: false });
    const entries = await Promise.all(files.map(async f => ({ name: f.name, data: await fsp.readFile(path.join(folder, f.name)) })));
    const archive = zipStore(entries); res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': archive.length, 'Content-Disposition': `attachment; filename="${packMatch[1]}.zip"`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); return res.end(archive);
  }
  // Gallery metadata ships in client fallback; no online sticker marketplace is bundled.
  if (req.method === 'GET' && p === '/api/stickers/plaza') return json(res, 200, { ok: false, localFallback: true });
  return json(res, 404, { ok: false, error: 'Unknown local demo endpoint' });
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${HOST}:${PORT}`);
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405); return res.end('Method Not Allowed'); }
    let rel; try { rel = decodeURIComponent(url.pathname).replace(/\\/g, '/').replace(/^\/+/, ''); } catch { res.writeHead(400); return res.end(); }
    const parts = rel.split('/').filter(Boolean); if (parts.some(safeSegment) || ['.local','data','lib','tools','deploy','.git','owner-replies','server.mjs'].includes(parts[0])) { res.writeHead(403); return res.end('Forbidden'); }
    const file = path.resolve(ROOT, rel || 'index.html'); if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
    let stat; try { stat = await fsp.stat(file); } catch { res.writeHead(404); return res.end('Not Found'); }
    if (!stat.isFile()) { res.writeHead(404); return res.end('Not Found'); }
    const headers = { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': stat.size, 'Cache-Control': /\.(glb|png|webp|mp3|bin|js|css)$/.test(file) ? 'public, max-age=3600' : 'no-store', 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff' };
    res.writeHead(200, headers); if (req.method === 'HEAD') return res.end(); fs.createReadStream(file).pipe(res);
  } catch (error) { if (!res.headersSent) json(res, error.status || 500, { ok: false, error: error.message }); else res.destroy(); }
});
await loadState();
server.listen(PORT, HOST, () => console.log(`[seasalt-room-3d] local demo at http://${HOST}:${PORT}/`));
