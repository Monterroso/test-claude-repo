'use strict';

const http = require('node:http');

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}

function createServer() {
  return http.createServer((req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    const routes = {
      '/health': () => ({ status: 'ok' }),
      '/hello': () => ({ message: `Hello, ${searchParams.get('name') || 'world'}!` }),
    };

    if (!Object.hasOwn(routes, pathname)) {
      return sendJson(res, 404, { error: 'Not found' });
    }
    if (req.method !== 'GET') {
      return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'GET' });
    }
    return sendJson(res, 200, routes[pathname]());
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT ?? 3000);
  const server = createServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`Listening on http://127.0.0.1:${server.address().port}`);
  });
}

module.exports = { createServer };
