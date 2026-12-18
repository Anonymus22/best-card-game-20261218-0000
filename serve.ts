// Tiny static server for playing MOONPETAL DUEL locally: node serve.ts
// Serves only the game/ folder on http://localhost:8080, nothing else.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const gameRoot = join(repoRoot, 'game');
const port = Number(process.env.PORT || 8080);

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function resolveGameFile(urlPath: string): string | null {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  const relative = clean === '/' || clean === '.' ? 'index.html' : clean.replace(/^\//, '');
  const full = join(gameRoot, relative);
  if (!full.startsWith(gameRoot)) return null;
  if (!existsSync(full) || !statSync(full).isFile()) return null;
  return full;
}

const server = createServer(function (request, response) {
  const urlPath = (request.url || '/').split('?')[0];
  const file = resolveGameFile(urlPath);
  if (!file) {
    response.writeHead(404, { 'Content-Type': 'text/plain' });
    response.end('Not found in the moonlit garden.');
    return;
  }
  response.writeHead(200, {
    'Content-Type': MIME_TYPES[extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  response.end(readFileSync(file));
});

server.listen(port, function () {
  console.log('MOONPETAL DUEL at http://localhost:' + port + '/');
});
