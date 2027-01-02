// Serves the finished game (dist/) and opens it. Needs nothing but Node.
// start.cmd      only this computer
// start.cmd lan  also phones on the same Wi-Fi; prints the address to type in
import { exec } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png' };
if (!existsSync(join(root, 'index.html'))) { console.error('dist/ is missing. Run: npm run build'); process.exit(1); }

const server = createServer((req, res) => {
  let path;
  try { path = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname))); } catch { res.writeHead(400).end(); return; }
  if (path !== root && !path.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
  if (!existsSync(path)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache', 'Content-Length': statSync(path).size });
  createReadStream(path).pipe(res);
});

// Saves belong to the address, so the port stays the same every time.
const port = Number(process.env.PORT ?? 4110);
const lan = process.argv.includes('lan');
const url = `http://localhost:${port}/`;
const show = () => { if (!process.argv.includes('--no-open')) exec(`start "" "${url}"`); };
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') { console.log(`${url} is already running.`); show(); } else { console.error(e.message); process.exitCode = 1; }
});
server.listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`COUNTDOWN: WORLD END  ->  ${url}`);
  if (lan) for (const a of Object.values(networkInterfaces()).flat()) if (a?.family === 'IPv4' && !a.internal) console.log(`On a phone (same Wi-Fi)  ->  http://${a.address}:${port}/`);
  console.log('Close this window to stop.');
  show();
});
