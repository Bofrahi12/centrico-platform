const http = require('http');
const net = require('net');
const UPSTREAM_HOST = process.env.UPSTREAM_HOST || '185.194.218.101';
const UPSTREAM_PORT = parseInt(process.env.UPSTREAM_PORT || '3100', 10);
const PORT = parseInt(process.env.PORT || '10000', 10);
const UPSTREAM_TIMEOUT_MS = parseInt(process.env.UPSTREAM_TIMEOUT_MS || '25000', 10);
const WARMUP_MS = parseInt(process.env.WARMUP_MS || '240000', 10);

function headers(req) {
  const h = { ...req.headers };
  h['x-forwarded-host'] = req.headers.host || '';
  h['x-forwarded-proto'] = 'https';
  h['x-forwarded-for'] = [req.headers['x-forwarded-for'], req.socket.remoteAddress].filter(Boolean).join(', ');
  return h; // host preserved as-is
}

const server = http.createServer((req, res) => {
  const up = http.request({ host: UPSTREAM_HOST, port: UPSTREAM_PORT, path: req.url, method: req.method, headers: headers(req), setHost: false }, (ur) => {
    res.writeHead(ur.statusCode, ur.headers);
    ur.pipe(res);
  });
  up.setTimeout(UPSTREAM_TIMEOUT_MS, () => up.destroy(new Error('upstream timeout')));
  up.on('error', (e) => {
    if (!res.headersSent) res.writeHead(e.message === 'upstream timeout' ? 504 : 502, {'content-type':'text/plain'});
    res.end(e.message === 'upstream timeout' ? 'Gateway timeout' : 'Bad gateway');
  });
  req.pipe(up);
});

server.on('upgrade', (req, socket, head) => {
  const up = net.connect(UPSTREAM_PORT, UPSTREAM_HOST, () => {
    const h = headers(req);
    let lines = [`${req.method} ${req.url} HTTP/1.1`];
    for (const [k, v] of Object.entries(h)) lines.push(`${k}: ${v}`);
    up.write(lines.join('\r\n') + '\r\n\r\n');
    if (head && head.length) up.write(head);
    up.pipe(socket); socket.pipe(up);
  });
  up.on('error', () => socket.destroy());
  socket.on('error', () => up.destroy());
});

// Keep the origin route + DB pool warm: first availability call after
// idle was observed at 13-24s (cold route/pool), then <1s. A tracked=false
// availability probe every 4 minutes prevents that cold path for guests
// without inflating analytics or creating bookings.
function warmup() {
  const day = 86400000;
  const checkIn = new Date(Date.now() + 30 * day).toISOString().slice(0, 10);
  const checkOut = new Date(Date.now() + 32 * day).toISOString().slice(0, 10);
  const body = JSON.stringify({ checkIn, checkOut, guests: 2, lang: 'fr', track: false });
  const req = http.request({
    host: UPSTREAM_HOST, port: UPSTREAM_PORT, path: '/api/availability', method: 'POST',
    headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body), host: 'centrico.ma' },
    setHost: false,
  }, (res) => { res.resume(); });
  req.setTimeout(UPSTREAM_TIMEOUT_MS, () => req.destroy());
  req.on('error', () => {});
  req.end(body);
}
if (WARMUP_MS > 0) {
  setTimeout(warmup, 5000).unref();
  setInterval(warmup, WARMUP_MS).unref();
}

server.listen(PORT, () => console.log(`proxy :${PORT} -> ${UPSTREAM_HOST}:${UPSTREAM_PORT}`));
