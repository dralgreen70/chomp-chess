// Builds two pages from src/:
//   dist/index.html      – the hosted app (GitHub Pages), with offline support and Home Screen icon
//   artifact/index.html  – one self-contained file for the Claude artifact (no offline worker there)
// Lesson "par" move counts are computed here by the solver, so lessons.js stays hand-written.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = p => path.join(__dirname, '..', p);
const read = f => fs.readFileSync(root('src/' + f), 'utf8');
const E = require('../src/engine.js'), Q = require('../src/quest.js'), UNITS = require('../src/lessons.js');

for (const u of UNITS) for (const l of u.lessons) for (const st of l.steps) {
  if (st.type !== 'collect' && st.type !== 'chomp') continue;
  const P = Q.parse(st.map), g = E.setup(P.W, P.H, P.pieces);
  const caps = st.type === 'chomp' ? (st.need || Q.monsters(g)) : st.chomp ? Q.monsters(g) : 0;
  const sol = Q.solve(E, g, Object.keys(P.items).map(Number), caps, 10);
  if (!sol) throw new Error(`Lesson ${l.id} has an unsolvable ${st.type} step`);
  st.par = sol.length;
}

function page(pwa) {
  const app = read('game.js') + read('learn.js').replace('/*@@LESSONS@@*/[]', () => JSON.stringify(UNITS)) + read('profiles.js') + read('minis.js') + read('main.js');
  return read('template.html')
    .replace('/*@@ENGINE@@*/', () => read('engine.js') + '\n' + read('quest.js'))
    .replace('/*@@APP@@*/', () => app.replace('/*@@PWA_FLAG@@*/false', pwa ? 'true' : 'false'))
    .replace('<!--@@PWA@@-->', pwa ? '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icons/icon-180.png">' : '');
}

const dist = root('dist'), art = root('artifact');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist + '/icons', { recursive: true }); fs.mkdirSync(art, { recursive: true });
const html = page(true);
fs.writeFileSync(dist + '/index.html', html);
fs.writeFileSync(art + '/index.html', page(false));
for (const f of fs.readdirSync(root('public/icons'))) fs.copyFileSync(root('public/icons/' + f), dist + '/icons/' + f);
fs.copyFileSync(root('public/manifest.webmanifest'), dist + '/manifest.webmanifest');
const version = crypto.createHash('sha1').update(html).digest('hex').slice(0, 10);
fs.writeFileSync(dist + '/sw.js', fs.readFileSync(root('public/sw.js'), 'utf8').replace('__VERSION__', version));
console.log(`built dist/ (version ${version}) and artifact/index.html, ${(html.length / 1024).toFixed(0)} KB`);
