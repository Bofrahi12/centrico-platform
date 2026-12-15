const http = require('http');
const net = require('net');
const UPSTREAM_HOST = process.env.UPSTREAM_HOST || '185.194.218.101';
const UPSTREAM_PORT = parseInt(process.env.UPSTREAM_PORT || '3100', 10);
const PORT = parseInt(process.env.PORT || '10000', 10);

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
  up.on('error', (e) => { if (!res.headersSent) res.writeHead(502, {'content-type':'text/plain'}); res.end('Bad gateway'); });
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

server.listen(PORT, () => console.log(`proxy :${PORT} -> ${UPSTREAM_HOST}:${UPSTREAM_PORT}`));
