// Hash router + app shell. Works from file:// (no server needed).
const ROUTES = [
  ['/',                 () => Views.home()],
  ['/shiga',            () => Views.login()],
  ['/rajista',          () => Views.register()],
  ['/taimako',          () => Views.help()],
  ['/kasuwa',           () => Views.market()],
  ['/kaya/:id',         p => Views.listing(p)],
  ['/kayan-noma',       () => Views.inputs()],
  ['/manomi',           () => Views.farmer()],
  ['/mai-saye',         () => Views.buyer()],
  ['/dillali',          () => Views.supplier()],
  ['/direba',           () => Views.driver()],
  ['/biya/:id',         p => Views.checkout(p)],
  ['/walat',            () => Views.wallet()],
  ['/walat/cire-kudi',  () => Views.withdraw()],
  ['/rasitoci/:id',     p => Views.receipts(p)],
  ['/bibiya/:id',       p => Views.tracking(p)],
  ['/sabani/:id',       p => Views.dispute(p)],
  ['/wakili',           () => Views.agent()],
  ['/dokoki',           () => Views.legal()],
  ['/tsaro',            () => Views.legal()]
];

function currentPath() { return (location.hash.replace(/^#/, '') || '/').split('?')[0]; }
function go(path) { if (currentPath() === path) render(); else location.hash = '#' + path; }

function match(path) {
  for (const [pattern, fn] of ROUTES) {
    const pp = pattern.split('/'), ap = path.split('/');
    if (pp.length !== ap.length) continue;
    const params = {};
    if (pp.every((seg, i) => seg.startsWith(':') ? (params[seg.slice(1)] = decodeURIComponent(ap[i]), true) : seg === ap[i])) return fn(params);
  }
  return null;
}

let toastTimer;
function toast(msg, isErr) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.className = 'show' + (isErr ? ' err' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.className = '', 2800);
}

let currentSpeech = '';
function shell(inner) {
  const u = S().user, l = S().lang;
  return `<div class="demo-banner noprint">DEMO · ${T('Bayanan gwaji ne, ba kuɗi na gaske ba', 'Test data, no real money')} · PIN 1234 · OTP 123456 · <a href="#" id="reset" style="color:inherit">${T('Sake farawa', 'Reset demo')}</a></div>
  <header class="hdr noprint"><div class="wrap">
    <a class="brand" href="#/"><img src="assets/logo-mark.png" alt="FarBuy"><span>FarBuy<small>AGRITECH MARKETPLACE</small></span></a>
    <div class="sp"></div>
    <div class="lang" role="group" aria-label="Language">${[['ha', 'Hausa'], ['en', 'English'], ['ff', 'Fulfulde']].map(x => `<button data-l="${x[0]}" class="${l === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
    <button class="icon-btn" id="spk" title="${T('Saurari Jagora', 'Audio guide')}" aria-label="Audio guide">🔊</button>
    ${u ? `<a class="btn sm header-action" href="#/walat" style="background:#E8F1EB;border-color:#E8F1EB;color:var(--green)">💰 ${naira(S().wallet.available)}</a><button class="btn sm header-action" id="logout" style="background:var(--green);border-color:var(--green);color:#fff">${T('Fita', 'Logout')}</button>` : `<a class="btn sm header-action" href="#/shiga" style="background:var(--green);border-color:var(--green);color:#fff">${T('Shiga / Log In', 'Log In')}</a>`}
    <a class="btn sm header-action" href="#/taimako" style="background:#fff;border-color:#cfd9d2;color:var(--text)">${T('Taimako', 'Help')}</a>
  </div></div></header>
  <main><div class="wrap" id="view">${inner}</div></main>
  <div class="footer noprint"><a href="#/dokoki">${T('Dokoki da Sirri', 'Terms & Privacy')}</a> · <a href="#/wakili">${T('Wakili (Admin)', 'Agent (Admin)')}</a> · FarBuy Agritech Marketplace · Demo v1</div>`;
}

function render() {
  const path = currentPath();
  let v = match(path);
  if (!v) v = { title: '404', speech: '', html: `<div class="card"><h1>404</h1><a class="btn" href="#/">← Home</a></div>` };
  if (v.auth && !S().user) { S().returnTo = path; Store.save(); toast(T('Shiga tukuna', 'Please log in first'), true); location.hash = '#/shiga'; return; }
  document.title = 'FarBuy · ' + v.title;
  currentSpeech = v.speech || '';
  document.getElementById('app').innerHTML = shell(v.html);
  const app = document.getElementById('app');
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S().lang = b.dataset.l; Store.save(); render(); });
  app.querySelector('#spk').onclick = () => speak(currentSpeech || 'FarBuy');
  const lo = app.querySelector('#logout'); if (lo) lo.onclick = () => { S().user = null; Store.save(); go('/'); };
  app.querySelector('#reset').onclick = e => { e.preventDefault(); if (confirm('Reset all demo data?')) { Store.reset(); location.hash = '#/'; render(); } };
  const back = app.querySelector('[data-back]'); if (back) back.onclick = () => history.length > 1 ? history.back() : go('/');
  wirePins(app);
  if (v.init) v.init(app.querySelector('#view'));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', () => { window.speechSynthesis && window.speechSynthesis.cancel(); render(); });
window.addEventListener('DOMContentLoaded', render);
