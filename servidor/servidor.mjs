// Servidor mínimo para la visita. Solo necesita Node (18 o posterior), sin instalar nada más.
//   node servidor/servidor.mjs     ->  http://localhost:8080
// Opciones, como variables de entorno:
//   PUERTO   8080 si no se indica
//   HOST     localhost si no se indica; 0.0.0.0 para que se vea desde otros aparatos
//   USUARIO y CLAVE   si se indica CLAVE, pide contraseña (usarla siempre detrás de HTTPS)
import http from 'node:http'; import path from 'node:path'; import { readFile, stat } from 'node:fs/promises'; import { gzipSync } from 'node:zlib'; import { createHash, timingSafeEqual } from 'node:crypto'; import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const { PUERTO = 8080, HOST = 'localhost', USUARIO = 'casa', CLAVE = '' } = process.env;
const TIPO = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const COMPRIME = new Set(['.html', '.css', '.js', '.svg', '.txt']), comprimidos = new Map();
const huella = t => createHash('sha256').update(t).digest(), buena = huella('Basic ' + Buffer.from(`${USUARIO}:${CLAVE}`).toString('base64'));

http.createServer(async (q, r) => {
  const fin = (n, cab = {}, cuerpo = '') => { r.writeHead(n, { 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', ...cab }); r.end(q.method === 'HEAD' ? undefined : cuerpo); };
  try {
    if (q.method !== 'GET' && q.method !== 'HEAD') return fin(405, { Allow: 'GET, HEAD' });
    if (CLAVE && !timingSafeEqual(huella(q.headers.authorization || ''), buena)) return fin(401, { 'WWW-Authenticate': 'Basic realm="Visita", charset="UTF-8"' }, 'Hace falta la contraseña.');
    let f = path.join(RAIZ, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (f !== RAIZ && !f.startsWith(RAIZ + path.sep)) return fin(404, {}, 'No encontrado');
    let s = await stat(f); if (s.isDirectory()) s = await stat(f = path.join(f, 'index.html'));
    const ext = path.extname(f), zip = COMPRIME.has(ext) && /\bgzip\b/.test(q.headers['accept-encoding'] || ''), etag = `"${s.size.toString(36)}-${Math.round(s.mtimeMs).toString(36)}${zip ? 'z' : ''}"`;
    // no-cache: el navegador guarda los archivos, pero pregunta si han cambiado antes de usarlos
    const cab = { 'Content-Type': TIPO[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: etag, ...(COMPRIME.has(ext) && { Vary: 'Accept-Encoding' }) };
    if (q.headers['if-none-match'] === etag) return fin(304, cab);
    let b; if (zip) { b = comprimidos.get(f + etag); if (!b) comprimidos.set(f + etag, b = gzipSync(await readFile(f))); cab['Content-Encoding'] = 'gzip'; } else b = await readFile(f);
    fin(200, { ...cab, 'Content-Length': b.length }, b);
  } catch (e) { fin(e.code === 'ENOENT' || e.code === 'ENOTDIR' ? 404 : e instanceof URIError || e.code === 'ERR_INVALID_ARG_VALUE' ? 400 : 500, {}, 'No encontrado'); }
}).listen(PUERTO, HOST, () => console.log(`L'Olivereta en http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PUERTO}${CLAVE ? ' (con contraseña)' : ''}`));
