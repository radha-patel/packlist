import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { watch } from 'node:fs';

const publicDir = new URL('../public/', import.meta.url);
const clients = new Set();
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png' };
const port = Number(process.env.PORT || 5197);

createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  res.setHeader('Cache-Control', 'no-store');
  if (process.env.LIVE_AI === '1' && path === '/api/illustration') {
    const {liveIllustration} = await import('./live-ai.js');
    return liveIllustration(req, res, port);
  }
  if (path === '/changes') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    res.write(': connected\n\n');
    clients.add(res);
    res.on('close', () => clients.delete(res));
    return;
  }
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (!/^[\w-]+\.(html|js|css|png)$/.test(file)) return res.writeHead(404).end();
  try {
    // Only the local server substitutes storage. The Worker always serves sync.js.
    const url = file === 'sync.js' ? new URL('preview.js', import.meta.url) : new URL(file, publicDir);
    let body = await readFile(url);
    if (file === 'index.html') {
      body = body.toString().replace(/<link rel="manifest"[^>]*>/, '')
        .replace('<script src="/sync.js"></script>', '')
        .replace('<script src="/clay-ui.js"></script>', '$&\n  <script src="/sync.js"></script>');
    }
    res.setHeader('Content-Type', types[file.split('.').pop()]);
    res.end(body);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
}).listen(port, '127.0.0.1', () => console.log('Packwell preview at http://127.0.0.1:' + port + '/?outfits'));

const changed = new Set();
let timer;
if (process.env.LIVE_AI !== "1") watch(publicDir, (_, file) => {
  if (!file || !/\.(css|js|html|png)$/.test(file)) return;
  changed.add(file);
  clearTimeout(timer);
  timer = setTimeout(() => {
    const event = changed.size === 1 && changed.has('clay.css') ? 'css' : 'reload';
    for (const client of clients) client.write('data: ' + event + '\n\n');
    changed.clear();
  }, 150);
});
