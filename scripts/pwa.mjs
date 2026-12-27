// Makes an exported web build installable: head tags and offline support.
// Usage: node scripts/pwa.mjs <build folder>
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const out = process.argv[2];
const base = JSON.parse(readFileSync('app.json', 'utf8')).expo.experiments.baseUrl;

const head = `
    <meta name="theme-color" content="#0a0c0e" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="Gastos" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black" />
    <link rel="manifest" href="${base}/manifest.json" />
    <link rel="apple-touch-icon" href="${base}/icons/apple-touch-icon.png" />
    <style>html, body { background: #0a0c0e; } body { touch-action: manipulation; }</style>
    <script>
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('${base}/sw.js', { updateViaCache: 'none' });
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    </script>
  </head>`;

// maximum-scale stops iOS from zooming in when a text field gets focus; pinch zoom still works there.
const viewport = 'content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover"';
const index = join(out, 'index.html');
const before = readFileSync(index, 'utf8');
const html = before.replace(/content="width=device-width[^"]*"/, viewport).replace(/\s*<\/head>/, head);
if (!html.includes(viewport) || !html.includes('manifest.json')) throw new Error('index.html has an unexpected shape');
writeFileSync(index, html);
writeFileSync(join(out, '404.html'), html); // lets GitHub Pages open inner routes

const files = readdirSync(out, { recursive: true })
  .map((file) => join(out, file))
  .filter((file) => statSync(file).isFile())
  .map((file) => relative(out, file))
  .filter((file) => !['index.html', '404.html', 'metadata.json', 'sw.js', '.nojekyll'].includes(file))
  .sort();
const hash = createHash('sha256').update(html);
for (const file of files) hash.update(file).update(readFileSync(join(out, file)));
const sw = readFileSync('scripts/sw-template.js', 'utf8')
  .replace('__VERSION__', hash.digest('hex').slice(0, 12))
  .replace('__FILES__', () => JSON.stringify(['./', ...files.map(encodeURI)]));
writeFileSync(join(out, 'sw.js'), sw);
