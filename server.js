const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  // Normalize request URL path
  let filePath = req.url === '/' ? '/index.html' : req.url;
  
  // Clean query strings or hashes
  const questionMarkIndex = filePath.indexOf('?');
  if (questionMarkIndex !== -1) {
    filePath = filePath.substring(0, questionMarkIndex);
  }
  const hashIndex = filePath.indexOf('#');
  if (hashIndex !== -1) {
    filePath = filePath.substring(0, hashIndex);
  }
  
  // Decode URI component (e.g. for spaces in filename)
  try {
    filePath = decodeURIComponent(filePath);
  } catch (err) {
    res.statusCode = 400;
    res.end('Bad Request');
    return;
  }

  // Prevent directory traversal attacks
  const safePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '');
  const absolutePath = path.join(PUBLIC_DIR, safePath);

  // Check if target is inside PUBLIC_DIR
  if (!absolutePath.startsWith(PUBLIC_DIR)) {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Access Denied');
    return;
  }

  fs.stat(absolutePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback to index.html for SPA routes or when file is not found
      const fallbackPath = path.join(PUBLIC_DIR, 'index.html');
      fs.access(fallbackPath, fs.constants.F_OK, (errAccess) => {
        if (!errAccess) {
          res.statusCode = 200;
          res.setHeader('Content-Type', MIME_TYPES['.html']);
          fs.createReadStream(fallbackPath).pipe(res);
        } else {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end('404 Not Found');
        }
      });
      return;
    }

    // Get mime type
    const ext = path.extname(absolutePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    fs.createReadStream(absolutePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\x1b[36m%s\x1b[0m', '==================================================');
  console.log('\x1b[36m%s\x1b[0m', '   Smart Box Recommender Server is now Running!   ');
  console.log('\x1b[36m%s\x1b[0m', '==================================================');
  console.log(`Local Access:   http://localhost:${PORT}`);
  
  // Find and display all IPv4 network addresses
  const interfaces = os.networkInterfaces();
  let foundIP = false;
  
  console.log('\nNetwork Access (from other computers/smartphones on the same network):');
  for (const interfaceName in interfaces) {
    for (const iface of interfaces[interfaceName]) {
      // Only IPv4 and not internal/loopback
      if (iface.family === 'IPv4' && !iface.internal) {
        console.log(`  - \x1b[32mhttp://${iface.address}:${PORT}\x1b[0m`);
        foundIP = true;
      }
    }
  }
  
  if (!foundIP) {
    console.log('  - No active local network connection detected.');
  }
  console.log('\x1b[36m%s\x1b[0m', '==================================================');
  console.log('Press Ctrl+C to stop the server.\n');
});
