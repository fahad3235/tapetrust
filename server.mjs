import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const HOST = '127.0.0.1';
const DEFAULT_PORT = 4173;

const CLEAN_ROUTES = new Map([
  ['/', 'index.html'],
  ['/registry', 'registry/index.html'],
  ['/contract', 'contract/index.html'],
  ['/clones', 'clones/index.html'],
  ['/radar', 'radar/index.html'],
  ['/foundation', 'foundation/index.html'],
  ['/why', 'why/index.html'],
  ['/method', 'method/index.html'],
  ['/api/registry', 'api/registry.json'],
  ['/api/clones', 'api/clones.json'],
  ['/api/contract', 'api/contract.json'],
  ['/api/reviewers', 'api/reviewers.json']
]);

const MIME_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.md', 'text/markdown; charset=utf-8'],
  ['.yml', 'text/yaml; charset=utf-8'],
  ['.yaml', 'text/yaml; charset=utf-8']
]);

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self' https:",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join('; ')
};

function sendText(res, statusCode, body, extraHeaders = {}) {
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function normalizePathname(rawUrl) {
  const url = new URL(rawUrl || '/', `http://${HOST}`);
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }
  return pathname;
}

function resolveTargetFile(pathname) {
  if (CLEAN_ROUTES.has(pathname)) {
    return path.resolve(ROOT_DIR, CLEAN_ROUTES.get(pathname));
  }

  const relative = pathname.replace(/^\/+/, '');
  if (!relative) {
    return path.resolve(ROOT_DIR, 'index.html');
  }

  const segments = relative.split('/');
  if (segments.some((seg) => seg === '' || seg === '.' || seg === '..' || seg.startsWith('.'))) {
    return null;
  }

  const candidate = path.resolve(ROOT_DIR, relative);
  if (!candidate.startsWith(ROOT_DIR + path.sep)) {
    return null;
  }

  return candidate;
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    try {
      if (!req.method || !['GET', 'HEAD'].includes(req.method)) {
        sendText(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
        return;
      }

      let pathname;
      try {
        pathname = normalizePathname(req.url);
      } catch {
        sendText(res, 400, 'Bad Request');
        return;
      }

      let filePath = resolveTargetFile(pathname);
      if (!filePath) {
        sendText(res, 404, 'Not Found');
        return;
      }

      let stat;
      try {
        stat = await fs.stat(filePath);
      } catch {
        sendText(res, 404, 'Not Found');
        return;
      }

      if (stat.isDirectory()) {
        const indexPath = path.join(filePath, 'index.html');
        try {
          const indexStat = await fs.stat(indexPath);
          if (!indexStat.isFile()) {
            sendText(res, 404, 'Not Found');
            return;
          }
          filePath = indexPath;
          stat = indexStat;
        } catch {
          sendText(res, 404, 'Not Found');
          return;
        }
      }

      if (!stat.isFile()) {
        sendText(res, 404, 'Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES.get(ext) || 'application/octet-stream';
      const content = await fs.readFile(filePath);

      res.writeHead(200, {
        ...SECURITY_HEADERS,
        'Content-Type': contentType,
        'Content-Length': String(content.byteLength),
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300'
      });

      if (req.method === 'HEAD') {
        res.end();
        return;
      }

      res.end(content);
    } catch {
      sendText(res, 500, 'Internal Server Error');
    }
  });
}

function isMainModule() {
  if (!process.argv[1]) return false;
  const entry = path.resolve(process.argv[1]);
  const self = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32'
    ? entry.toLowerCase() === self.toLowerCase()
    : entry === self;
}

if (isMainModule()) {
  const parsedPort = Number.parseInt(process.env.PORT || '', 10);
  const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535
    ? parsedPort
    : DEFAULT_PORT;

  const server = createAppServer();
  server.listen(port, HOST, () => {
    console.log(`TapeTrust server listening on http://${HOST}:${port}`);
  });
}
