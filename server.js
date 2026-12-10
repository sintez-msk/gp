/**
 * Простой сервер для организатора на ПК.
 * Запуск: start.bat  или  node server.js
 * Открывается локальный сайт; каждое изменение само уходит на GitHub Pages.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const ROOT = __dirname;
const PORT = 8787;
const DATA = path.join(ROOT, 'data.json');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function send(res, code, body, type) {
  res.writeHead(code, {
    'Content-Type': type || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function gitPush() {
  return new Promise(resolve => {
    execFile('git', ['add', 'data.json'], { cwd: ROOT }, () => {
      execFile(
        'git',
        ['commit', '-m', 'Update board ' + new Date().toISOString().slice(0, 16)],
        { cwd: ROOT },
        (err) => {
          // commit may fail if nothing changed — still try push
          execFile('git', ['push', 'origin', 'main'], { cwd: ROOT }, (pushErr, stdout, stderr) => {
            resolve({
              ok: !pushErr,
              message: pushErr ? String(stderr || pushErr.message) : 'Опубликовано на сайт'
            });
          });
        }
      );
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');

  if (req.method === 'POST' && url.pathname === '/api/save') {
    try {
      const raw = await readBody(req);
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.participants)) {
        return send(res, 400, JSON.stringify({ ok: false, error: 'Некорректные данные' }), TYPES['.json']);
      }
      fs.writeFileSync(DATA, JSON.stringify(data, null, 2), 'utf8');
      const push = await gitPush();
      return send(res, 200, JSON.stringify({ ok: true, published: push.ok, message: push.message }), TYPES['.json']);
    } catch (e) {
      return send(res, 500, JSON.stringify({ ok: false, error: String(e.message || e) }), TYPES['.json']);
    }
  }

  if (req.method === 'GET' && url.pathname === '/api/ping') {
    return send(res, 200, JSON.stringify({ ok: true, mode: 'organizer-pc' }), TYPES['.json']);
  }

  let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
  filePath = path.normalize(path.join(ROOT, decodeURIComponent(filePath)));
  if (!filePath.startsWith(ROOT)) return send(res, 403, 'Forbidden');

  fs.readFile(filePath, (err, buf) => {
    if (err) return send(res, 404, 'Not found');
    const ext = path.extname(filePath).toLowerCase();
    send(res, 200, buf, TYPES[ext] || 'application/octet-stream');
  });
});

server.listen(PORT, '127.0.0.1', () => {
  const link = 'http://127.0.0.1:' + PORT + '/';
  console.log('Организатор: ' + link);
  console.log('Зрители:     https://sintez-msk.github.io/gp/');
  try {
    const start = process.platform === 'win32' ? 'cmd' : 'xdg-open';
    const args = process.platform === 'win32' ? ['/c', 'start', '', link] : [link];
    execFile(start, args, () => {});
  } catch (e) {}
});
