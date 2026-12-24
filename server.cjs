// 本地预览与链接导入转发服务：node server.cjs
// 预览环境 CSP 禁止页面直连外部域名，本服务在 127.0.0.1 上代为请求并允许跨域读取。
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const PORT = Number(process.env.PORT) || 8765;
const ROOT = __dirname;
const FILES = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/styles.css': 'styles.css',
  '/app.js': 'app.js'
};
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8'
};

function fetchRemote(targetUrl, done) {
  if (!/^https?:\/\//i.test(targetUrl)) {
    return done({ ok: false, error: '仅支持 http/https 链接' });
  }
  const marker = '__VC_STATUS__';
  execFile('curl', [
    '-sS', '-L', '--max-time', '15',
    '-w', '\n' + marker + '%{http_code}',
    '-H', 'Accept: application/json, text/plain, */*',
    targetUrl
  ], { maxBuffer: 4 * 1024 * 1024, encoding: 'utf8' }, function (err, stdout, stderr) {
    const out = String(stdout || '');
    const idx = out.lastIndexOf(marker);
    let text = out;
    let status = 0;
    if (idx >= 0) {
      text = out.slice(0, idx).replace(/\r?\n$/, '');
      status = Number(out.slice(idx + marker.length).trim()) || 0;
    }
    if (status >= 200 && status < 300) return done({ ok: true, status: status, text: text });
    if (status >= 300) return done({ ok: false, status: status, error: 'HTTP ' + status });
    let detail = String(stderr || (err && err.message) || '网络不可达').trim().slice(0, 140);
    if (err && (err.code === 28 || /timed out/i.test(detail))) detail = '连接超时';
    done({ ok: false, status: status, error: detail });
  });
}

http.createServer(function (req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }
  const u = new URL(req.url, 'http://127.0.0.1:' + PORT);
  if (u.pathname === '/api/fetch') {
    const target = u.searchParams.get('url') || '';
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return fetchRemote(target, function (result) {
      res.end(JSON.stringify(result));
    });
  }
  const file = FILES[u.pathname];
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not Found');
  }
  fs.readFile(path.join(ROOT, file), function (err, data) {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Read failed');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', function () {
  console.log('VC Maker running at http://127.0.0.1:' + PORT);
});
