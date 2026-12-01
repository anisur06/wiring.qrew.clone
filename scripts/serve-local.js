const http = require('node:http');
const path = require('node:path');
const serveHandler = require('serve-handler');

const root = path.resolve(__dirname, '..');
const assetPrefix = '/wiring.qrew.clone/qrewflow';
const server = http.createServer((request, response) => {
  const requestUrl = new URL(request.url || '/', 'http://localhost');

  if (requestUrl.pathname === assetPrefix) {
    requestUrl.pathname = '/qrewflow/';
  } else if (requestUrl.pathname.startsWith(`${assetPrefix}/`)) {
    requestUrl.pathname = `/qrewflow${requestUrl.pathname.slice(assetPrefix.length)}`;
  }

  request.url = `${requestUrl.pathname}${requestUrl.search}`;
  return serveHandler(request, response, { public: root });
});

const port = Number(process.env.PORT || 3000);
server.listen(port, () => {
  console.log(`Qrew is available at http://localhost:${port}`);
});
