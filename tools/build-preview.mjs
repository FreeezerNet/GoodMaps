/**
 * Builds a static, server-free preview of Good Maps into dist-preview/:
 * the real front end + preview/preview-api.js, which answers /api/* in the browser
 * with the demo logic (suggestions, sensory route, translations, room scan).
 *
 *   npm run build:preview
 */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist-preview');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

// 1. Front end, unchanged.
for (const dir of ['css', 'img', 'js']) await cp(path.join(root, 'public', dir), path.join(out, dir), { recursive: true });
await mkdir(path.join(out, 'vendor'), { recursive: true });
for (const file of ['leaflet.js', 'leaflet.css']) {
  await cp(path.join(root, 'node_modules/leaflet/dist', file), path.join(out, 'vendor', file));
}
await mkdir(path.join(out, 'sample'), { recursive: true });
await cp(path.join(root, 'tests/fixtures/cafe-room.png'), path.join(out, 'sample/cafe-room.png'));

// 2. Browser stand-in for the API. `sharp` is server-only (the preview decodes with <canvas>).
await build({
  entryPoints: [path.join(root, 'preview/preview-api.js')],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  outfile: path.join(out, 'js/preview-api.js'),
  plugins: [
    {
      name: 'no-sharp',
      setup(b) {
        b.onResolve({ filter: /^sharp$/ }, () => ({ path: 'sharp', namespace: 'stub' }));
        b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export default null;' }));
      },
    },
  ],
});

// 3. index.html: relative paths, and the API stand-in loaded before the app.
let html = await readFile(path.join(root, 'public/index.html'), 'utf8');
html = html
  .replaceAll('href="/vendor/leaflet/leaflet.css"', 'href="vendor/leaflet.css"')
  .replaceAll('src="/vendor/leaflet/leaflet.js"', 'src="vendor/leaflet.js"')
  .replaceAll('"/css/', '"css/')
  .replaceAll('"/img/', '"img/')
  .replace(
    '<script type="module" src="/js/app.js"></script>',
    '<script type="module" src="js/preview-api.js"></script>\n    <script type="module" src="js/app.js"></script>',
  );
if (html.includes('"/')) throw new Error('index.html still has an absolute path');
await writeFile(path.join(out, 'index.html'), html);

// 4. Same page without the document skeleton, for hosts that add their own (claude.ai artifacts).
const head = html.slice(html.indexOf('<head>') + 6, html.indexOf('</head>'));
const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));
const fragment = head
  .replace(/\s*<meta charset="utf-8" \/>/, '')
  .replace(/\s*<meta name="viewport"[^>]*\/>/, '')
  .replace('<title>Good Maps</title>', '<title>Good Maps Preview</title>');
// Artifact hosts allow scripts only from public CDNs (pinned, same version as package.json).
const fragmentBody = body.replace(
  'src="vendor/leaflet.js"',
  'src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js"',
);
await writeFile(path.join(out, 'page.html'), `${fragment.trim()}\n${fragmentBody.trim()}\n`);
console.log(`Preview built in ${path.relative(root, out)}/`);
