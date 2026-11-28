// Combine each page's stylesheets into one file so phones on slow mobile data
// make one CSS request instead of 7-11 (plus an @import).
// Source of truth: the individual files in assets/css and the per-page lists
// in scripts/css-bundles.json. Edit those, then run:
//   node scripts/build-css.cjs          (rebuild bundles and update <link> tags)
//   node scripts/build-css.cjs --check  (fail if anything is out of date)
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.join(__dirname, '..');
const cssDir = path.join(root, 'assets/css');
const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'css-bundles.json'), 'utf8'));
const check = process.argv.includes('--check');
const LINK = /<link rel="stylesheet" href="assets\/css\/bundle-[\w-]+\.css\?v=[0-9a-f]+">/;

function inline(file, seen = new Set()) {
  if (seen.has(file)) return '';
  seen.add(file);
  const css = fs.readFileSync(path.join(cssDir, file), 'utf8');
  return css.replace(/@import\s+url\(["']?([^"')]+)["']?\)\s*;/g, (_, dep) => inline(dep, seen));
}
function minify(css) {
  return css.replace(/\/\*[^]*?\*\//g, '').replace(/\n\s*\n+/g, '\n').replace(/^\s+/gm, '').trim() + '\n';
}

let stale = [];
for (const [page, files] of Object.entries(config)) {
  const name = 'bundle-' + page.replace(/\.html$/, '') + '.css';
  const css = minify(files.map(f => '/* ' + f + ' */\n' + inline(f)).join('\n'));
  const hash = crypto.createHash('sha1').update(css).digest('hex').slice(0, 10);
  const tag = '<link rel="stylesheet" href="assets/css/' + name + '?v=' + hash + '">';
  const htmlFile = path.join(root, page);
  const html = fs.readFileSync(htmlFile, 'utf8');
  if (!LINK.test(html)) throw new Error(page + ': no bundle <link> found');
  const updated = html.replace(LINK, tag);
  const bundleFile = path.join(cssDir, name);
  const current = fs.existsSync(bundleFile) ? fs.readFileSync(bundleFile, 'utf8') : '';
  if (current !== css || updated !== html) stale.push(page);
  if (!check) { fs.writeFileSync(bundleFile, css); fs.writeFileSync(htmlFile, updated); }
}
if (check && stale.length) throw new Error('CSS bundles out of date for: ' + stale.join(', ') + '. Run node scripts/build-css.cjs');
console.log(check ? 'CSS bundles are up to date.' : 'CSS bundles rebuilt.');
