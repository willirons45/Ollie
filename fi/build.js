/* ============================================================
   Bundles the multi-file prototype into one self-contained HTML
   file, for hosting somewhere that serves a single page.

     node fi/build.js [outputPath]

   The multi-file version in this folder stays the source of
   truth — it works over file:// and on any static host as-is.
   ============================================================ */
const fs = require('fs'), path = require('path');

const dir = __dirname;
const out = process.argv[2] || path.join(dir, 'standalone.html');
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');

const html = read('index.html');
const css = read('styles.css');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);

/* the page content only — the host wraps it in its own document skeleton */
const body = html
  .slice(html.indexOf('<body>') + 6, html.indexOf('</body>'))
  .replace(/<script src="[^"]+"><\/script>\s*/g, '')
  .trim();

/* short, distinctive name — the descriptive half lives in the meta description */
const title = (html.match(/<title>([^<]+)<\/title>/) || [, 'Football Intelligence'])[1].split('—')[0].trim();
const desc = (html.match(/<meta name="description" content="([^"]+)"/) || [, ''])[1];

const bundle = [
  `<title>${title}</title>`,
  `<meta name="description" content="${desc}">`,
  `<style>\n${css}\n</style>`,
  body,
  ...scripts.map(f => `<script>\n${read(f)}\n</script>`)
].join('\n\n');

fs.writeFileSync(out, bundle);
console.log(`${path.relative(process.cwd(), out)} — ${(bundle.length / 1024).toFixed(0)} KB from ${scripts.length} scripts`);
