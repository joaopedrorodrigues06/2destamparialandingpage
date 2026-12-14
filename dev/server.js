// Servidor local de desenvolvimento da landing page 2D Estamparia.
// Sem dependências externas: usa apenas o Node.js instalado.
// - Serve os arquivos do site (pasta acima de /dev)
// - Recarrega o navegador sozinho quando um arquivo do site é salvo
// - Se a porta 3000 estiver ocupada, tenta a próxima (até 3010)
// - Nunca serve .env, .git ou a pasta /dev

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DEV_DIR = __dirname;
const PID_FILE = path.join(DEV_DIR, '.server.pid');
const URL_FILE = path.join(DEV_DIR, '.server.url');
const FIRST_PORT = Number(process.env.PORT) || 3000;
const LAST_PORT = FIRST_PORT + 10;
const OPEN_BROWSER = !process.argv.includes('--no-open');
// --rede: aceita acesso de outros computadores da mesma rede (ex.: http://192.168.x.x:3000)
const LAN = process.argv.includes('--rede');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};

const RELOAD_SNIPPET = `
<script>/* recarga automática (só no servidor local) */
(function(){var es=new EventSource('/__livereload');
es.onmessage=function(e){if(e.data==='reload')location.reload();};
es.onerror=function(){es.close();setTimeout(function(){location.reload();},2000);};})();
</script>`;

const clients = new Set();

function log(msg) {
  const t = new Date().toLocaleTimeString('pt-BR');
  console.log(`[${t}] ${msg}`);
}

function isBlocked(rel) {
  const first = rel.split(/[\\/]/)[0].toLowerCase();
  const base = path.basename(rel).toLowerCase();
  return first === '.git' || first === 'dev' || first === 'node_modules' || base.startsWith('.env');
}

function send(res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function handler(req, res) {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname); }
  catch { return send(res, 400, 'Endereço inválido'); }

  if (urlPath === '/__livereload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write('retry: 1000\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  if (urlPath === '/__status') {
    return send(res, 200, `2d-estamparia ok pid=${process.pid};`);
  }

  let file = path.normalize(path.join(ROOT, urlPath));
  if (!file.startsWith(ROOT)) return send(res, 403, 'Acesso negado');
  const rel = path.relative(ROOT, file);
  if (rel && isBlocked(rel)) return send(res, 404, 'Não encontrado');

  fs.stat(file, (err, st) => {
    if (!err && st.isDirectory()) { file = path.join(file, 'index.html'); }
    fs.stat(file, (err2, st2) => {
      if (err2 || !st2.isFile()) {
        log(`404  ${urlPath}`);
        return send(res, 404, `Arquivo não encontrado: ${urlPath}`);
      }
      const ext = path.extname(file).toLowerCase();
      const type = MIME[ext] || 'application/octet-stream';

      if (ext === '.html') {
        return fs.readFile(file, 'utf8', (e, html) => {
          if (e) return send(res, 500, 'Erro ao ler o arquivo');
          html = html.includes('</body>') ? html.replace('</body>', RELOAD_SNIPPET + '\n</body>') : html + RELOAD_SNIPPET;
          send(res, 200, html, type);
        });
      }

      // Suporte a Range (vídeos)
      const range = req.headers.range;
      if (range) {
        const m = /bytes=(\d*)-(\d*)/.exec(range);
        const start = m && m[1] ? Number(m[1]) : 0;
        const end = m && m[2] ? Math.min(Number(m[2]), st2.size - 1) : st2.size - 1;
        if (start >= st2.size || start > end) {
          res.writeHead(416, { 'Content-Range': `bytes */${st2.size}` });
          return res.end();
        }
        res.writeHead(206, {
          'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store',
          'Content-Range': `bytes ${start}-${end}/${st2.size}`, 'Content-Length': end - start + 1,
        });
        return fs.createReadStream(file, { start, end }).pipe(res);
      }
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': st2.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
  });
}

// Observa alterações e avisa o navegador
let timer = null;
function onChange(rel) {
  if (!rel || isBlocked(String(rel))) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    log(`Alterado: ${rel}  -> recarregando navegador (${clients.size} aba(s))`);
    for (const c of clients) c.write('data: reload\n\n');
  }, 150);
}
try {
  fs.watch(ROOT, { recursive: true }, (_evt, rel) => onChange(rel));
} catch (e) {
  log('AVISO: não foi possível observar alterações; a recarga automática ficará desligada. ' + e.message);
}

function cleanup() {
  for (const f of [PID_FILE, URL_FILE]) { try { fs.unlinkSync(f); } catch {} }
}
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));
process.on('SIGBREAK', () => process.exit(0));

// Escuta em 127.0.0.1 (IPv4) e ::1 (IPv6): alguns navegadores resolvem
// "localhost" para ::1 e não tentam o IPv4, o que deixava a página sem abrir.
function bind(host, port) {
  return new Promise((resolve, reject) => {
    const s = http.createServer(handler);
    s.once('error', reject);
    s.listen(port, host, () => resolve(s));
  });
}

async function listen(port) {
  let v4;
  try {
    v4 = await bind(LAN ? '0.0.0.0' : '127.0.0.1', port);
  } catch (err) {
    if (err.code === 'EADDRINUSE' && port < LAST_PORT) {
      log(`Porta ${port} ocupada por outro programa. Tentando ${port + 1}...`);
      return listen(port + 1);
    }
    console.error(`\nERRO: não foi possível iniciar o servidor (${err.code || err.message}).`);
    console.error(`Portas ${FIRST_PORT}-${LAST_PORT} ocupadas ou bloqueadas.\n`);
    process.exit(1);
  }
  try {
    await bind('::1', port);
  } catch (err) {
    if (err.code === 'EADDRINUSE') {
      v4.close();
      log(`Porta ${port} ocupada (IPv6) por outro programa. Tentando ${port + 1}...`);
      return listen(port + 1);
    }
    log(`Aviso: IPv6 indisponível (${err.code}); usando só 127.0.0.1.`);
  }
  {
    const url = `http://localhost:${port}`;
    fs.writeFileSync(PID_FILE, String(process.pid));
    fs.writeFileSync(URL_FILE, url);
    console.log('');
    console.log('  ==============================================');
    console.log('   2D Estamparia - servidor local FUNCIONANDO');
    console.log(`   Endereço: ${url}`);
    if (LAN) {
      const ips = Object.values(require('os').networkInterfaces()).flat()
        .filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
      for (const ip of ips) console.log(`   Na rede:  http://${ip}:${port}`);
    }
    console.log('   Salve qualquer arquivo e o navegador recarrega.');
    console.log('   Para parar: feche esta janela ou use parar.bat');
    console.log('  ==============================================');
    console.log('');
    if (OPEN_BROWSER) exec(`start "" "${url}"`);
  }
}

listen(FIRST_PORT);
