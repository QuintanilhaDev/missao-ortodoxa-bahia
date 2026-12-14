// Servidor estático do build (pasta out) no mesmo caminho da publicação.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '/missao-ortodoxa-bahia';
const PORT = +(process.env.PORT ?? 3100);
const ROOT = join(import.meta.dirname, '..', 'out');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.ics': 'text/calendar; charset=utf-8', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };

createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!url.startsWith(BASE)) { res.writeHead(302, { Location: BASE + '/' }).end(); return; }
  let p = normalize(join(ROOT, url.slice(BASE.length)));
  if (!p.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(p)).isDirectory()) p = join(p, 'index.html');
    const body = await readFile(p);
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end('404'); }
}).listen(PORT, () => console.log(`http://localhost:${PORT}${BASE}/`));
