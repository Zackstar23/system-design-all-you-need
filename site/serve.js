#!/usr/bin/env node
// Serves site/dist locally with clean URLs, the same way GitHub Pages does.
//   node serve.js        -> http://localhost:4321/
// PORT changes the port. SITE_BASE must match the value used for the build.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const port = Number(process.env.PORT ?? 4321);
const base = `/${(process.env.SITE_BASE ?? '/').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.pf_meta': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

if (!fs.existsSync(dist)) {
  console.error('site/dist does not exist. Run "npm run build" first.');
  process.exit(1);
}

function resolve(urlPath) {
  if (!urlPath.startsWith(base)) return null;
  const rel = decodeURIComponent(urlPath.slice(base.length));
  const file = path.normalize(path.join(dist, rel));
  if (!file.startsWith(dist)) return null;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    const index = path.join(file, 'index.html');
    return fs.existsSync(index) ? { file: index, redirect: !urlPath.endsWith('/') } : null;
  }
  return fs.existsSync(file) ? { file } : null;
}

http
  .createServer((req, res) => {
    const urlPath = new URL(req.url, 'http://localhost').pathname;
    const found = resolve(urlPath);
    if (found?.redirect) {
      res.writeHead(301, { Location: `${urlPath}/` }).end();
      return;
    }
    const file = found?.file ?? path.join(dist, '404.html');
    res.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  })
  .on('error', (err) => {
    if (err.code !== 'EADDRINUSE') throw err;
    console.error(`Port ${port} is already in use, probably by another preview server.`);
    console.error(`Stop it, or pick another port: PORT=${port + 1} npm run preview`);
    process.exit(1);
  })
  .listen(port, () => console.log(`Previewing site/dist at http://localhost:${port}${base}`));
