// All 18 pages. Each view returns { title, speech, html, init(root) }.
const S = () => Store.s;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ROLE_HOME = { manomi: '/manomi', maisaye: '/mai-saye', kayannoma: '/dillali', direba: '/direba' };
const allListings = () => LISTINGS.concat(S().myListings || []);
const orderById = id => S().orders.find(o => o.id === id);
const pinBoxes = (n, cls = 'pin-in', id = '') => `<div class="pin" ${id ? `id="${id}"` : ''}>${Array.from({ length: n }, () => `<input class="${cls}" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="PIN">`).join('')}</div>`;
const pinValue = el => [...el.querySelectorAll('input')].map(i => i.value).join('');

// Auto-advance between PIN boxes
function wirePins(root) {
  root.querySelectorAll('.pin').forEach(box => {
    const ins = [...box.querySelectorAll('input')];
    ins.forEach((inp, i) => {
      inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); if (inp.value && ins[i + 1]) ins[i + 1].focus(); });
      inp.addEventListener('keydown', e => { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
    });
  });
}
const backBtn = () => `<button class="back noprint" data-back aria-label="${T('Koma baya', 'Back')}">←</button>`;
const stepsBar = (step, labels) => {
  let h = '<div class="steps">';
  for (let i = 1; i <= 4; i++) {
    const cls = i < step ? 'done' : i === step ? 'now' : '';
    h += `<div class="dot ${cls}">${i < step ? '✓' : i}</div>${i < 4 ? `<div class="line ${i < step ? 'done' : ''}"></div>` : ''}`;
  }
  return h + `</div><div class="steplabels">${labels.map((l, i) => `<span style="${i + 1 === step ? 'color:#8a5d06' : ''}">${l}</span>`).join('')}</div>`;
};
const TRACK_LABELS = () => [T('An Biya (Escrow)', 'Paid (Escrow)'), T('Wakili Ya Duba a Hub', 'Agent Checked'), T('Mota Tana Hanya', 'On the Road'), T('An Karɓa, An Saki Kuɗi', 'Received, Paid Out')];

const Views = {};

/* 1 ─ HOME */
Views.home = () => ({
  title: 'FarBuy',
  speech: T('Barka da zuwa FarBuy. Zaɓi ko kai manomi ne, mai saye, mai kayan noma, ko direba. Sannan ka shiga da lambar wayarka.', 'Welcome to FarBuy. Choose whether you are a farmer, buyer, input supplier or driver, then log in with your phone number.'),
  html: `
  <div class="split">
    <div class="stack">
      <span class="chip" style="width:fit-content">🇳🇬 ${T('Dandalin Kasuwancin Noma Na Najeriya', 'Nigeria Agritech Marketplace')}</span>
      <h1 style="font-size:2.1rem">${T('Kasuwar Noma Mai Sauƙi: Saye, Sayarwa, da Jigilar Amfanin Gona', 'Simple Farm Market: Buy, Sell and Ship Produce')}</h1>
      <p class="lead">${T('Ka haɗu da manoma, masu saye, da motocin kaya ba tare da dillali ba.', 'Connect farmers, buyers and trucks without middlemen.')}</p>
      <div class="grid g2">
        ${[['manomi', '🌱', T('MANOMI', 'FARMER'), T('Sayar da amfanin gona, sami kuɗinka cikin sauri', 'Sell your produce and get paid fast'), ''],
           ['maisaye', '🧺', T('MAI SAYE', 'BUYER'), T('Sami kaya masu inganci kai tsaye daga gona', 'Get quality produce straight from the farm'), 'y'],
           ['kayannoma', '🌾', T('KAYAN NOMA', 'FARM INPUTS'), T('Taki, iri, da magungunan gona masu inganci', 'Fertilizer, seeds and farm chemicals'), ''],
           ['direba', '🚚', T('MOTAR KAYA', 'TRUCK / DRIVER'), T('Nemi motar jigila ko ɗauki kaya zuwa kasuwa', 'Find a truck or carry loads to market'), '']]
          .map(r => `<div class="card link role ${r[4]}" data-role="${r[0]}" tabindex="0"><div class="ic">${r[1]}</div><div><b>${r[2]}</b><div class="muted" style="margin:3px 0 8px">${r[3]}</div><span class="btn sm">${T('Shiga Nan', 'Enter')} →</span></div></div>`).join('')}
      </div>
      <div class="row"><a class="btn out" style="width:auto" href="#/kasuwa">🛒 ${T('Duba Kasuwa', 'Browse Market')}</a><a class="btn out" style="width:auto" href="#/kayan-noma">🌾 ${T('Shagon Kayan Noma', 'Inputs Store')}</a></div>
    </div>
    ${S().user ? `
    <div class="card stack">
      <h2>${T('Barka,', 'Welcome,')} ${esc(S().user.name)}</h2>
      <p class="muted">+234 ${esc(S().user.phone)}</p>
      <a class="btn" href="#${ROLE_HOME[S().user.role] || '/manomi'}">${T('Je Zuwa Shafina', 'Go to my dashboard')}</a>
      <a class="btn out" href="#/walat">💰 ${T('Walat', 'Wallet')}</a>
    </div>` : `
    <div class="card stack" id="loginBox">
      <h2 style="text-align:center">${T('Shiga / Login', 'Log In')}</h2>
      <p class="muted" style="text-align:center">${T('Shiga da lambar wayarka cikin daƙiƙa', 'Log in with your phone number in seconds')}</p>
      <div><label>${T('Lambar Waya', 'Phone number')}</label><div class="phone"><span class="pre">🇳🇬 +234</span><input class="field" id="phone" inputmode="tel" placeholder="0803 456 7890"></div></div>
      <div><label>${T('PIN Lamba 4', '4-digit PIN')}</label>${pinBoxes(4, 'pin-in', 'pin')}</div>
      <div class="err" id="err"></div>
      <button class="btn" id="doLogin">${T('SHIGA', 'LOG IN')}</button>
      <button class="btn out" id="waLogin">💬 ${T('Karɓi lambar shiga ta WhatsApp', 'Get a login code on WhatsApp')}</button>
      <p class="muted" style="text-align:center">${T('Ba ka da asusu?', 'No account?')} <a href="#/rajista"><b>${T('Yi rajista a nan', 'Register here')}</b></a> · <a href="#/taimako">${T('Taimako', 'Help')}</a></p>
      <div class="note y">🧪 Demo: PIN = <b>1234</b> · OTP = <b>123456</b></div>
    </div>`}
  </div>`,
  init(root) {
    root.querySelectorAll('[data-role]').forEach(c => {
      const act = () => { S().pendingRole = c.dataset.role; Store.save(); const u = S().user; go(u && u.role === c.dataset.role ? ROLE_HOME[c.dataset.role] : u ? (S().user.role = c.dataset.role, Store.save(), ROLE_HOME[c.dataset.role]) : '/shiga'); };
      c.addEventListener('click', act); c.addEventListener('keydown', e => { if (e.key === 'Enter') act(); });
    });
    attachLogin(root);
  }
});

function attachLogin(root) {
  const btn = root.querySelector('#doLogin'); if (!btn) return;
  const err = root.querySelector('#err');
  const finish = phone => {
    const old = S().user;
    S().user = old && old.phone === phone ? old : { name: 'Ibrahim Musa', phone, role: S().pendingRole || 'manomi', pin: DEMO.pin, state: 'Adamawa', lga: 'Yola South' };
    if (S().pendingRole) S().user.role = S().pendingRole;
    Store.save(); toast(T('An shiga lafiya ✓', 'Logged in ✓'));
    const r = S().returnTo; S().returnTo = null; Store.save();
    go(r || ROLE_HOME[S().user.role] || '/manomi');
  };
  btn.addEventListener('click', () => {
    const phone = root.querySelector('#phone').value.replace(/\D/g, '').replace(/^234/, '').replace(/^0/, '');
    const pin = pinValue(root.querySelector('#pin'));
    if (phone.length !== 10) { err.textContent = T('Lambar waya ba daidai ba ce (lamba 10 bayan 0)', 'Phone number looks wrong (10 digits after 0)'); return; }
    const need = S().user && S().user.phone === phone ? S().user.pin : DEMO.pin;
    if (pin.length !== 4 || pin !== need) { err.textContent = T('PIN ɗin ba daidai ba ne. Gwada 1234', 'Wrong PIN. Try 1234'); return; }
    finish(phone);
  });
  root.querySelector('#waLogin').addEventListener('click', () => {
    const phone = root.querySelector('#phone').value.replace(/\D/g, '').replace(/^234/, '').replace(/^0/, '');
    if (phone.length !== 10) { err.textContent = T('Shigar da lambar waya tukuna', 'Enter your phone number first'); return; }
    const code = prompt(T('An aika lamba ta WhatsApp (demo: 123456). Shigar da ita:', 'A code was sent on WhatsApp (demo: 123456). Enter it:'));
    if (code === DEMO.otp) finish(phone); else if (code !== null) err.textContent = T('Lambar ba daidai ba ce', 'Wrong code');
  });
}

/* 2 ─ LOGIN & REGISTER */
Views.login = () => ({
  title: 'Shiga',
  speech: T('Shiga da lambar wayarka da PIN mai lamba huɗu.', 'Log in with your phone number and 4-digit PIN.'),
  html: `<div class="card stack" style="max-width:520px;margin:0 auto" id="loginBox">
    <h1>${T('Shiga', 'Log In')}</h1>
    <div><label>${T('Lambar Waya', 'Phone number')}</label><div class="phone"><span class="pre">🇳🇬 +234</span><input class="field" id="phone" inputmode="tel" placeholder="0803 456 7890"></div></div>
    <div><label>PIN</label>${pinBoxes(4, 'pin-in', 'pin')}</div>
    <div class="err" id="err"></div>
    <button class="btn" id="doLogin">${T('SHIGA', 'LOG IN')}</button>
    <button class="btn out" id="waLogin">💬 ${T('Na Manta PIN: OTP ta WhatsApp', 'Forgot PIN: WhatsApp OTP')}</button>
    <p class="muted" style="text-align:center">${T('Sabon mai amfani?', 'New here?')} <a href="#/rajista"><b>${T('Yi rajista', 'Register')}</b></a></p>
    <div class="note y">🧪 Demo: PIN = <b>1234</b> · OTP = <b>123456</b></div></div>`,
  init: attachLogin
});

Views.register = () => {
  const reg = S().reg = S().reg || { step: 1, role: S().pendingRole || 'manomi', name: '', phone: '', state: 'Adamawa', lga: 'Yola South' };
  return {
    title: 'Rajista',
    speech: T('Rajista tana da matakai uku. Na ɗaya, zaɓi matsayinka. Na biyu, shigar da bayananka. Na uku, saita PIN.', 'Registration has three steps. One, choose your role. Two, enter your details. Three, set your PIN.'),
    html: `<div class="stack" style="max-width:760px;margin:0 auto">
      <h1>${T('Rajista', 'Register')}</h1>
      <div class="steps">${[1, 2, 3].map(i => `<div class="dot ${i < reg.step ? 'done' : i === reg.step ? 'now' : ''}">${i < reg.step ? '✓' : i}</div>${i < 3 ? `<div class="line ${i < reg.step ? 'done' : ''}"></div>` : ''}`).join('')}</div>
      <div id="stepBody"></div></div>`,
    init(root) {
      const body = root.querySelector('#stepBody');
      const draw = () => {
        const r = S().reg;
        root.querySelectorAll('.steps .dot').forEach((d, i) => { d.className = 'dot ' + (i + 1 < r.step ? 'done' : i + 1 === r.step ? 'now' : ''); d.textContent = i + 1 < r.step ? '✓' : i + 1; });
        if (r.step === 1) {
          body.innerHTML = `<h2>${T('Mataki 1: Zaɓi matsayinka', 'Step 1: Choose your role')}</h2><div class="grid g4">${[['manomi', '🌱', T('Manomi', 'Farmer')], ['maisaye', '🧺', T('Mai Saye', 'Buyer')], ['kayannoma', '🌾', T('Kayan Noma', 'Inputs')], ['direba', '🚚', T('Direba', 'Driver')]].map(x => `<div class="card link ${r.role === x[0] ? 'g' : ''}" data-r="${x[0]}" style="text-align:center"><div style="font-size:2.4rem">${x[1]}</div><b>${x[2]}</b>${r.role === x[0] ? `<div class="chip" style="margin-top:6px">✓</div>` : ''}</div>`).join('')}</div><button class="btn" id="next" style="margin-top:14px">${T('CIGABA', 'CONTINUE')} →</button>`;
          body.querySelectorAll('[data-r]').forEach(c => c.onclick = () => { r.role = c.dataset.r; draw(); });
        } else if (r.step === 2) {
          body.innerHTML = `<h2>${T('Mataki 2: Bayananka', 'Step 2: Your details')}</h2><div class="stack">
            <div><label>${T('Suna', 'Full name')}</label><div class="row" style="flex-wrap:nowrap"><input class="field" id="rn" value="${esc(r.name)}" placeholder="Ibrahim Musa"><button class="icon-btn" id="mic" title="Magana">🎤</button></div></div>
            <div><label>${T('Lambar Waya', 'Phone')}</label><div class="phone"><span class="pre">🇳🇬 +234</span><input class="field" id="rp" inputmode="tel" value="${esc(r.phone)}" placeholder="0803 456 7890"></div></div>
            <div class="grid g2"><div><label>${T('Jiha', 'State')}</label><select class="field" id="rs">${Object.keys(STATES).map(s => `<option ${s === r.state ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
            <div><label>${T('Ƙaramar Hukuma', 'LGA')}</label><select class="field" id="rl">${STATES[r.state].map(l => `<option ${l === r.lga ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
            <div class="err" id="e2"></div><div class="row"><button class="btn out" style="flex:1" id="prev">←</button><button class="btn" style="flex:3" id="next">${T('CIGABA', 'CONTINUE')} →</button></div></div>`;
          body.querySelector('#rs').onchange = e => { r.state = e.target.value; r.lga = STATES[r.state][0]; r.name = body.querySelector('#rn').value; r.phone = body.querySelector('#rp').value; draw(); };
          body.querySelector('#mic').onclick = () => {
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SR) { toast(T('Browser ɗinka ba ya goyon bayan magana-zuwa-rubutu. Yi amfani da Chrome.', 'Speech input not supported here. Try Chrome.'), true); return; }
            const rec = new SR(); rec.lang = 'en-NG'; rec.onresult = ev => { body.querySelector('#rn').value = ev.results[0][0].transcript; }; rec.start();
          };
        } else {
          body.innerHTML = `<h2>${T('Mataki 3: Saita PIN', 'Step 3: Set your PIN')}</h2><div class="stack">
            <div><label>${T('Sabon PIN lamba 4', 'New 4-digit PIN')}</label>${pinBoxes(4, 'pin-in', 'np')}</div>
            <div class="note">${T('Babu imel, babu kalmar sirri mai wahala. Lamba 4 kawai.', 'No email, no hard passwords. Just 4 digits.')}</div>
            <button class="btn out" id="sendOtp">💬 ${T('Aika OTP ta WhatsApp / SMS', 'Send OTP by WhatsApp / SMS')}</button>
            <input class="field" id="otp" inputmode="numeric" maxlength="6" placeholder="OTP (demo 123456)">
            <div class="err" id="e3"></div><div class="row"><button class="btn out" style="flex:1" id="prev">←</button><button class="btn" style="flex:3" id="fin">${T('KAMMALA RAJISTA', 'FINISH')} ✓</button></div></div>`;
          wirePins(body);
          body.querySelector('#sendOtp').onclick = () => toast(T('An aika OTP (demo: 123456)', 'OTP sent (demo: 123456)'));
          body.querySelector('#fin').onclick = () => {
            const pin = pinValue(body.querySelector('#np')), otp = body.querySelector('#otp').value;
            if (pin.length !== 4) return body.querySelector('#e3').textContent = T('Shigar da PIN lamba 4', 'Enter a 4-digit PIN');
            if (otp !== DEMO.otp) return body.querySelector('#e3').textContent = T('OTP ba daidai ba ne', 'Wrong OTP');
            S().user = { name: r.name, phone: r.phone.replace(/\D/g, '').replace(/^234/, '').replace(/^0/, ''), role: r.role, pin, state: r.state, lga: r.lga };
            S().reg = null; Store.save(); toast(T('An yi rajista ✓', 'Registered ✓')); go(ROLE_HOME[r.role]);
          };
        }
        const nx = body.querySelector('#next'), pv = body.querySelector('#prev');
        if (pv) pv.onclick = () => { r.step--; draw(); };
        if (nx) nx.onclick = () => {
          if (r.step === 2) {
            r.name = body.querySelector('#rn').value.trim(); r.phone = body.querySelector('#rp').value; r.lga = body.querySelector('#rl').value;
            const ph = r.phone.replace(/\D/g, '').replace(/^234/, '').replace(/^0/, '');
            if (r.name.length < 2) return body.querySelector('#e2').textContent = T('Shigar da suna', 'Enter your name');
            if (ph.length !== 10) return body.querySelector('#e2').textContent = T('Lambar waya ba daidai ba ce', 'Invalid phone number');
          }
          r.step++; draw();
        };
      };
      draw();
    }
  };
};

/* 3 ─ HELP */
Views.help = () => {
  const items = [
    [T('Yadda ake sa kaya', 'How to list produce'), T('Ɗauki hoto, shigar da adadin buhu da farashi, sannan ka tura.', 'Take a photo, enter number of bags and price, then submit.')],
    [T('Biyan kuɗi da escrow', 'Payment and escrow'), T('Kuɗinka yana tsare a escrow. Ba a ba manomi ba sai ka karɓi kaya.', 'Your money is held in escrow. The farmer is not paid until you receive the goods.')],
    [T('Cire kuɗi zuwa banki', 'Withdraw to bank'), T('Zaɓi asusun banki, shigar da adadi, sannan ka tabbatar da PIN da OTP.', 'Pick a bank account, enter an amount, then confirm with PIN and OTP.')],
    [T('Neman motar jigila', 'Finding a truck'), T('A shafin kaya, danna Haɗa da Motar Jigila.', 'On a listing, tap Add Truck Delivery.')],
    [T('Sayen taki da iri', 'Buying inputs'), T('Saye kai tsaye ko shiga rukunin manoma domin rangwame.', 'Buy directly or join a farmer group for a discount.')],
    [T('Idan kaya sun lalace', 'If goods are damaged'), T('Danna Dakatar da Sakin Kuɗi a shafin oda, ka ɗora hoto.', 'Tap Stop Payment on the order page and upload a photo.')]
  ];
  return {
    title: 'Taimako',
    speech: T('Wannan shafin yana ɗauke da jagororin murya. Danna kowanne ka saurara.', 'This page has audio guides. Tap any card to listen.'),
    html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Taimako: Saurari Jagora', 'Help: Audio Guides')}</h1></div>
      <div class="grid g2">${items.map((x, i) => `<div class="card link row" data-say="${i}" style="flex-wrap:nowrap"><span class="icon-btn" style="background:var(--green);color:#fff;border:0">▶</span><div class="grow"><b>${x[0]}</b><div class="muted">${x[1]}</div></div><span class="chip">0:30</span></div>`).join('')}</div>
      <div class="grid g2"><a class="btn" href="tel:+2348000000000">📞 ${T('Kira Wakili', 'Call an Agent')}</a><a class="btn out" target="_blank" rel="noopener" href="https://wa.me/2348000000000?text=Barka%20FarBuy">💬 ${T('Yi Magana a WhatsApp', 'Chat on WhatsApp')}</a></div></div>`,
    init(root) { root.querySelectorAll('[data-say]').forEach(c => c.onclick = () => speak(items[c.dataset.say][0] + '. ' + items[c.dataset.say][1])); }
  };
};

/* 4 ─ MARKET */
Views.market = () => {
  const f = S().filter = S().filter || { crop: '', state: '', minBags: 0, maxPrice: 0 };
  return {
    title: 'Kasuwa',
    speech: T('Wannan ita ce kasuwar amfanin gona. Zaɓi nau’in hatsi ko tace ta jiha, adadin buhu ko farashi.', 'This is the produce market. Pick a crop or filter by state, bags or price.'),
    html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Kasuwar Amfanin Gona', 'Produce Market')}</h1></div>
      <div class="tabs" id="crops">${[['', '🛒', T('Duka', 'All')], ['Masara', '🌽', T('Masara', 'Maize')], ['Shinkafa', '🌾', T('Shinkafa', 'Rice')], ['Wake', '🫘', T('Wake', 'Beans')], ['Gyada', '🥜', T('Gyada', 'Groundnut')], ['Dawa', '🌾', T('Dawa', 'Sorghum')]].map(c => `<button class="tab ${f.crop === c[0] ? 'on' : ''}" data-c="${c[0]}">${c[1]} ${c[2]}</button>`).join('')}</div>
      <div class="grid g3"><select class="field" id="fs"><option value="">${T('Jiha / Ƙaramar Hukuma', 'State / LGA')}</option>${Object.keys(STATES).map(s => `<option ${f.state === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <select class="field" id="fb"><option value="0">${T('Adadin Buhu', 'Bags')}</option>${[50, 100, 150].map(n => `<option value="${n}" ${+f.minBags === n ? 'selected' : ''}>${n}+</option>`).join('')}</select>
        <select class="field" id="fp"><option value="0">${T('Farashi', 'Price')}</option>${[60000, 90000, 120000].map(n => `<option value="${n}" ${+f.maxPrice === n ? 'selected' : ''}>≤ ${naira(n)}</option>`).join('')}</select></div>
      <div class="grid g3" id="list"></div></div>`,
    init(root) {
      const draw = () => {
        const list = allListings().filter(l => (!f.crop || l.crop === f.crop) && (!f.state || l.state === f.state) && l.bags >= f.minBags && (!+f.maxPrice || l.price <= +f.maxPrice));
        root.querySelector('#list').innerHTML = list.length ? list.map(l => `<div class="card"><div class="thumb ${l.t}" style="${l.img ? `background-image:url(${l.img})` : ''}">${l.icon} ${T(l.crop, l.cropEn)}</div><b style="display:block;margin-top:8px;font-size:1.05rem">${T(l.crop, l.cropEn)}</b><div class="muted">${l.bags} ${T('buhu', 'bags')} · ${esc(l.lga)}</div><div class="big" style="font-size:1.3rem;margin:4px 0">${naira(l.price)}<span class="muted"> /${T('buhu', 'bag')}</span></div><span class="chip">✓ ${T('Wakili', 'Agent')}: ${l.agent}</span><a class="btn" style="min-height:48px;margin-top:10px" href="#/kaya/${l.id}">${T('Duba', 'View')}</a></div>`).join('') : `<div class="note y">${T('Babu kaya da suka dace. Gwada wata tacewa.', 'No matching listings. Try other filters.')}</div>`;
      };
      root.querySelectorAll('#crops .tab').forEach(b => b.onclick = () => { f.crop = b.dataset.c; Store.save(); root.querySelectorAll('#crops .tab').forEach(x => x.classList.toggle('on', x === b)); draw(); });
      root.querySelector('#fs').onchange = e => { f.state = e.target.value; Store.save(); draw(); };
      root.querySelector('#fb').onchange = e => { f.minBags = +e.target.value; Store.save(); draw(); };
      root.querySelector('#fp').onchange = e => { f.maxPrice = +e.target.value; Store.save(); draw(); };
      draw();
    }
  };
};

/* 5 ─ LISTING DETAILS */
Views.listing = p => {
  const l = allListings().find(x => x.id === +p.id);
  if (!l) return { title: '404', speech: '', html: `<div class="card">${T('Ba a sami kayan ba.', 'Listing not found.')} <a href="#/kasuwa">←</a></div>` };
  return {
    title: l.crop,
    speech: T(`${l.crop}, buhu ${l.bags}, farashi ${l.price} Naira kowanne buhu. Wakili ya tantance kayan.`, `${l.cropEn}, ${l.bags} bags at ${l.price} naira per bag. Verified by an agent.`),
    html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${l.icon} ${T(l.crop, l.cropEn)}</h1><span class="chip">✓ ${T('Wakili ya tantance', 'Agent verified')} · ${l.agent}</span></div>
      <div class="split even">
        <div class="stack"><div class="thumb ${l.t}" style="min-height:230px;font-size:1rem;${l.img ? `background-image:url(${l.img})` : ''}">${T('Hoto 1 · Nesa (buhuna)', 'Photo 1 · Far (bags)')}</div>
          <div class="grid g2"><div class="thumb t1">${T('Kusa', 'Close')}</div><div class="thumb t2">${T('Hatsi', 'Grain')}</div></div>
          <div class="card row" style="flex-wrap:nowrap"><button class="icon-btn" id="say" style="background:var(--green);color:#fff;border:0">▶</button><div><b>${T('Saƙon murya na manomi', 'Farmer voice note')}</b><div class="muted">0:15 · ${esc(l.farmer)}</div></div></div></div>
        <div class="stack"><div class="card"><table>
          <tr><td>${T('Nauyi', 'Weight')}</td><td class="r">${l.kg} kg × ${l.bags} ${T('buhu', 'bags')}</td></tr>
          <tr><td>${T('Inganci / Grade', 'Grade')}</td><td class="r"><span class="chip">Grade ${l.grade}</span></td></tr>
          <tr><td>${T('Wurin ɗaukar kaya (Hub)', 'Pickup hub')}</td><td class="r">${esc(l.hub)}</td></tr>
          <tr><td>${T('Farashi', 'Price')}</td><td class="r" style="color:var(--green);font-size:1.2rem">${naira(l.price)} / ${T('buhu', 'bag')}</td></tr></table></div>
          <div class="card"><label>${T('Adadin buhu da za ka saya', 'Bags to buy')}</label><div class="stepper"><button id="m">−</button><b id="q">10</b><button class="plus" id="pl">+</button><span class="muted" id="sub" style="margin-left:auto"></span></div></div>
          <label class="card row opt" id="tr" style="gap:12px"><input type="checkbox" id="trk" style="width:26px;height:26px"><div>🚚 <b>${T('Haɗa da Motar Jigila', 'Add truck delivery')}</b><div class="muted">${naira(DEMO.transportPerBag)} / ${T('buhu', 'bag')}</div></div></label>
          <button class="btn" id="buy">${T('Sayi Yanzu', 'Buy Now')}</button>
          <div class="note">🔒 ${T('Kuɗinka yana tsare a escrow har sai ka karɓi kaya.', 'Your money stays in escrow until you receive the goods.')}</div></div>
      </div></div>`,
    init(root) {
      let q = Math.min(10, l.bags);
      const draw = () => { root.querySelector('#q').textContent = q; root.querySelector('#sub').textContent = naira(q * l.price); };
      root.querySelector('#m').onclick = () => { q = Math.max(1, q - 1); draw(); };
      root.querySelector('#pl').onclick = () => { q = Math.min(l.bags, q + 1); draw(); };
      root.querySelector('#say').onclick = () => speak(`${l.farmer}. ${T('Ina da', 'I have')} ${l.bags} ${T('buhu na', 'bags of')} ${T(l.crop, l.cropEn)}.`);
      root.querySelector('#buy').onclick = () => {
        if (!S().user) { S().returnTo = `/kaya/${l.id}`; Store.save(); toast(T('Shiga tukuna', 'Please log in first'), true); return go('/shiga'); }
        const tr = root.querySelector('#trk').checked, fees = calcFees(q * l.price, tr, q);
        const id = 'FB-2026-' + String(S().nextOrder++).padStart(4, '0');
        S().orders.unshift({ id, listingId: l.id, crop: T(l.crop, l.cropEn), cropHa: l.crop, bags: q, price: l.price, transport: tr, fees, step: 0, disputed: false, date: new Date().toLocaleDateString('en-GB'), from: l.hub, to: S().user.state === 'Adamawa' ? 'Kano' : 'Yola', farmer: l.farmer });
        Store.save(); go('/biya/' + id);
      };
      draw();
    }
  };
};

/* 6 ─ INPUTS STORE */
Views.inputs = () => {
  const tab = S().inputsTab || 'direct';
  return {
    title: 'Kayan Noma',
    speech: T('Shagon kayan noma. Za ka iya saye kai tsaye ko ka shiga rukunin manoma domin rangwame.', 'Inputs store. Buy directly or join a farmer group for a discount.'),
    html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Shagon Kayan Noma', 'Inputs Store')}</h1></div>
      <div class="grid g2"><button class="btn ${tab === 'direct' ? '' : 'out'}" data-t="direct">${T('Saye Kai Tsaye', 'Buy Direct')}</button><button class="btn ${tab === 'group' ? '' : 'out'}" data-t="group">${T('Sayen Rukunin Manoma', 'Group Buy')}</button></div>
      ${tab === 'group' ? `<div class="note y">${T('Idan buhu 50 sun cika, kowa ya samu rangwame 10%.', 'When 50 bags are reached everyone gets 10% off.')}</div>` : ''}
      <div class="grid g2">${INPUTS.map(i => {
        const have = S().group[i.id], pct = Math.round(have / i.group.need * 100), unit = tab === 'group' ? Math.round(i.price * 0.9) : i.price;
        return `<div class="card"><div class="row" style="flex-wrap:nowrap"><div style="font-size:2.4rem">🧴</div><div class="grow"><b>${i.name}</b><div class="muted">${i.company} · ${T('Ya ƙare', 'Expires')}: ${i.expiry}</div><span class="chip">✓ ${T('Kamfani tantacce', 'Verified company')}</span></div><b style="color:var(--green)">${naira(unit)}</b></div>
          ${tab === 'group' ? `<div class="bar" style="margin:12px 0 6px"><b style="width:${pct}%"></b></div><div class="row"><b>${have} / ${i.group.need} ${T('buhu', 'bags')}</b><span class="chip y">${T('Saura', 'Left')} ${Math.max(0, i.group.need - have)}</span></div>` : ''}
          <button class="btn sm" style="margin-top:10px" data-buy="${i.id}">${tab === 'group' ? T('Shiga Rukunin', 'Join group') : T('Sayi', 'Buy')}</button></div>`; }).join('')}</div></div>`,
    init(root) {
      root.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S().inputsTab = b.dataset.t; Store.save(); render(); });
      root.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
        if (!S().user) { S().returnTo = '/kayan-noma'; Store.save(); toast(T('Shiga tukuna', 'Please log in first'), true); return go('/shiga'); }
        const id = +b.dataset.buy;
        if (tab === 'group') { S().group[id] = Math.min(INPUTS.find(i => i.id === id).group.need, S().group[id] + 1); toast(T('✓ Ka shiga rukunin. Za a sanar da kai idan sun cika.', '✓ You joined the group. We will notify you when it fills.')); }
        else { S().stock[id] = Math.max(0, S().stock[id] - 1); toast(T('✓ An saka a oda (demo)', '✓ Order placed (demo)')); }
        Store.save(); render();
      });
    }
  };
};

/* 7 ─ FARMER DASHBOARD */
Views.farmer = () => ({
  title: 'Manomi', auth: true,
  speech: T('Shafin manomi. Danna Sa Kaya a Kasuwa, Cinikayyata, ko Walat.', 'Farmer page. Tap List Produce, My Sales, or Wallet.'),
  html: `<div class="stack">
    <div class="card g row"><div class="grow"><div class="muted">${T('Kuɗin amfanin gonarka (0% caji daga manomi)', 'Your produce money (0% fee from farmers)')}</div><div class="big">${naira(S().wallet.available)}</div></div><span class="chip">✓ ${T('Wakili ya tantance', 'Agent verified')}</span></div>
    <div class="grid g3">
      <div class="card g link" style="text-align:center" id="sell"><div style="font-size:2.6rem">🌱</div><h2>${T('Sa Kaya a Kasuwa', 'List Produce')}</h2><div class="muted">${T('Mataki 3 kawai', 'Just 3 steps')}</div></div>
      <a class="card link" style="text-align:center;text-decoration:none;color:inherit" href="#/mai-saye"><div style="font-size:2.6rem">🧺</div><h2>${T('Cinikayyata', 'My Sales')}</h2><div class="muted">${S().orders.filter(o => o.step > 0 && o.step < 4).length} ${T('a kan hanya', 'in progress')}</div></a>
      <a class="card y link" style="text-align:center;text-decoration:none;color:inherit" href="#/walat"><div style="font-size:2.6rem">🔒</div><h2>${T('Walat / Cire Kuɗi', 'Wallet / Withdraw')}</h2><div class="muted">${naira(S().wallet.available)} ${T('a shirye', 'ready')}</div></a></div>
    <a class="btn out" href="#/kayan-noma">🌾 ${T('Sayi taki da iri', 'Buy fertilizer & seed')}</a>
    <div class="card stack" id="sellBox" hidden></div></div>`,
  init(root) {
    const box = root.querySelector('#sellBox'); let st = 1, data = { img: null, crop: 'Masara', bags: 50, price: 60000 };
    const draw = () => {
      box.hidden = false;
      const dots = `<div class="steps">${[1, 2, 3].map(i => `<div class="dot ${i < st ? 'done' : i === st ? 'now' : ''}">${i < st ? '✓' : i}</div>${i < 3 ? `<div class="line ${i < st ? 'done' : ''}"></div>` : ''}`).join('')}</div>`;
      if (st === 1) box.innerHTML = `${dots}<h2>1. ${T('Ɗauki hoto', 'Take a photo')}</h2><label class="btn out" style="cursor:pointer">📷 ${T('Ɗauki / Zaɓi Hoto', 'Take / Choose photo')}<input type="file" accept="image/*" capture="environment" id="photo" hidden></label><div id="prev"></div><button class="btn" id="n1">${T('CIGABA', 'NEXT')} →</button>`;
      if (st === 2) box.innerHTML = `${dots}<h2>2. ${T('Buhu da farashi', 'Bags and price')}</h2><div class="grid g3"><div><label>${T('Hatsi', 'Crop')}</label><select class="field" id="c">${['Masara', 'Shinkafa', 'Wake', 'Gyada', 'Dawa'].map(x => `<option ${x === data.crop ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div><label>${T('Adadin buhu', 'Bags')}</label><input class="field" id="b" type="number" min="1" value="${data.bags}"></div><div><label>${T('Farashin buhu ₦', 'Price per bag ₦')}</label><input class="field" id="p" type="number" min="1000" value="${data.price}"></div></div><div class="note y">📈 ${T('Farashin kasuwa yau', "Today's market price")}: ${naira(60000)} / ${T('buhu', 'bag')}</div><div class="row"><button class="btn out" style="flex:1" id="b2">←</button><button class="btn" style="flex:3" id="n2">${T('CIGABA', 'NEXT')} →</button></div>`;
      if (st === 3) box.innerHTML = `${dots}<h2>3. ${T('Tura', 'Submit')}</h2><div class="card"><b>${data.crop} · ${data.bags} ${T('buhu', 'bags')}</b><div class="big">${naira(data.price)}<span class="muted"> / ${T('buhu', 'bag')}</span></div></div><div class="row"><button class="btn out" style="flex:1" id="b3">←</button><button class="btn" style="flex:3" id="n3">${T('TURA ZUWA KASUWA', 'PUBLISH TO MARKET')} ✓</button></div>`;
      const $ = s => box.querySelector(s);
      if ($('#photo')) $('#photo').onchange = e => { const f = e.target.files[0]; if (f) { const r = new FileReader(); r.onload = () => { data.img = r.result; $('#prev').innerHTML = `<img src="${r.result}" style="max-width:100%;max-height:200px;border-radius:12px">`; }; r.readAsDataURL(f); } };
      if ($('#n1')) $('#n1').onclick = () => { st = 2; draw(); };
      if ($('#n2')) $('#n2').onclick = () => { data.crop = $('#c').value; data.bags = +$('#b').value || 1; data.price = +$('#p').value || 1000; st = 3; draw(); };
      if ($('#b2')) $('#b2').onclick = () => { st = 1; draw(); };
      if ($('#b3')) $('#b3').onclick = () => { st = 2; draw(); };
      if ($('#n3')) $('#n3').onclick = () => {
        const en = { Masara: 'Maize', Shinkafa: 'Rice', Wake: 'Beans', Gyada: 'Groundnut', Dawa: 'Sorghum' }[data.crop];
        const ic = { Masara: '🌽', Shinkafa: '🌾', Wake: '🫘', Gyada: '🥜', Dawa: '🌾' }[data.crop];
        (S().myListings = S().myListings || []).push({ id: 100 + S().myListings.length, crop: data.crop, cropEn: en, icon: ic, bags: data.bags, price: data.price, kg: 50, grade: 'B', lga: S().user.lga, state: S().user.state, hub: S().user.lga + ' Hub', farmer: S().user.name, agent: 'LGA-PENDING', t: 't1' });
        // photos are not stored in localStorage (too large) — only kept for this session
        S().myListings[S().myListings.length - 1].img = null; Store.save();
        toast(T('✓ An saka kayanka a kasuwa', '✓ Your produce is on the market')); go('/kasuwa');
      };
    };
    root.querySelector('#sell').onclick = draw;
  }
});

/* 8 ─ BUYER DASHBOARD */
Views.buyer = () => {
  const O = S().orders.filter(o => o.step > 0);
  const col = (title, cls, arr, render) => `<div class="card ${cls} stack"><h3>${title}</h3>${arr.length ? arr.map(render).join('') : `<div class="muted">${T('Babu komai tukuna', 'Nothing yet')}</div>`}</div>`;
  const row = o => `<a class="card row" style="text-decoration:none;color:inherit;flex-wrap:nowrap" href="#/bibiya/${o.id}"><div class="grow"><b>${o.crop} · ${o.bags} ${T('buhu', 'bags')}</b><div class="muted">${o.id}</div></div><b style="color:var(--green)">${naira(o.fees.total)}</b></a>`;
  return {
    title: 'Mai Saye', auth: true,
    speech: T('Shafin mai saye. Za ka ga odar da ke kan hanya, kuɗi a escrow, da cinikin da aka kammala.', 'Buyer page. See orders on the way, money in escrow, and completed deals.'),
    html: `<div class="stack"><div class="row"><h1 style="margin:0">${T('Cinikayyata', 'My Orders')}</h1><div class="sp"></div><a class="btn sm" href="#/kasuwa">🛒 ${T('Sayi Wani', 'Buy more')}</a></div>
      <div class="grid g3">
        ${col('🚚 ' + T('Oda Kan Hanya', 'Orders on the way'), 'g', O.filter(o => o.step >= 2 && o.step < 4 && !o.disputed), row)}
        ${col('🔒 ' + T('Kuɗi a Escrow', 'Money in Escrow'), 'y', O.filter(o => o.step === 1 || o.disputed), row)}
        ${col('✓ ' + T('An Kammala', 'Completed'), '', O.filter(o => o.step === 4), o => row(o) + `<div class="row"><button class="btn sm" data-re="${o.listingId}">↻ ${T('Sake Oda', 'Reorder')}</button><a class="btn out sm" style="background:#fff" href="#/rasitoci/${o.id}">⬇ ${T('Rasitoci', 'Receipts')}</a></div>`)}
      </div>
      ${S().orders.some(o => o.step === 0) ? `<div class="note y">${T('Kana da odar da ba a biya ba:', 'You have unpaid orders:')} ${S().orders.filter(o => o.step === 0).map(o => `<a href="#/biya/${o.id}"><b>${o.id}</b></a>`).join(', ')}</div>` : ''}</div>`,
    init(root) { root.querySelectorAll('[data-re]').forEach(b => b.onclick = () => go('/kaya/' + b.dataset.re)); }
  };
};

/* 9 ─ INPUT SUPPLIER */
Views.supplier = () => ({
  title: 'Dillali', auth: true,
  speech: T('Shafin mai kayan noma. Yi amfani da alamar ƙari da ragi don sabunta kaya.', 'Supplier page. Use plus and minus to update stock.'),
  html: `<div class="stack"><h1>${T('Kaya a Sito', 'Warehouse Stock')}</h1>
    <div class="split"><div class="stack">${INPUTS.map(i => { const q = S().stock[i.id], low = q <= 10;
      return `<div class="card ${low ? 'y' : ''} row" style="flex-wrap:nowrap"><div class="grow"><b>${i.name}</b>${low ? `<div><span class="chip y">⚠ ${T('Kusan ƙarewa', 'Low stock')}</span></div>` : ''}<div class="bar" style="margin-top:8px"><b style="width:${Math.min(100, q / 1.5)}%"></b></div></div><div class="stepper"><button data-m="${i.id}">−</button><b>${q}</b><button class="plus" data-p="${i.id}">+</button></div></div>`; }).join('')}</div>
    <div class="stack"><h2>${T('Odar Rukunin Manoma', 'Farmer group orders')}</h2>${INPUTS.slice(0, 3).map(i => `<div class="card ${i.id === 1 ? 'y' : ''}"><b>${i.name}</b><div class="bar" style="margin:8px 0"><b style="width:${Math.round(S().group[i.id] / i.group.need * 100)}%"></b></div><div class="muted">${S().group[i.id]} / ${i.group.need} ${T('buhu', 'bags')}</div></div>`).join('')}</div></div></div>`,
  init(root) {
    root.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S().stock[b.dataset.m] = Math.max(0, S().stock[b.dataset.m] - 1); Store.save(); render(); });
    root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { S().stock[b.dataset.p]++; Store.save(); render(); });
  }
});

/* 10 ─ DRIVER */
Views.driver = () => {
  const st = S().job || 0, labels = [T('Karɓi Aiki', 'Accept Job'), T('Na Ɗauki Kaya', 'Picked Up Goods'), T('Na Sauke Kaya', 'Delivered')];
  return {
    title: 'Direba', auth: true,
    speech: T('Shafin direba. Danna babban maɓallin mai launin zinariya don ci gaba da aikin.', 'Driver page. Tap the big gold button to move the job forward.'),
    html: `<div class="stack" style="max-width:760px;margin:0 auto"><div class="card g stack"><div class="row"><b style="font-size:1.2rem">📍 Yola South → Kano</b><div class="sp"></div><span class="chip">#T-0912</span></div>
      <table><tr><td>${T('Nauyi', 'Weight')}</td><td class="r">2,500 kg · ${T('buhu', 'bags')} 50</td></tr><tr><td>${T('Kuɗin Mota', 'Truck fare')}</td><td class="r" style="color:var(--green);font-size:1.2rem">${naira(250000)}</td></tr><tr><td>${T('Harajin Hanya na Hukuma (a ware)', 'Official road levy (separate)')}</td><td class="r">${naira(18000)}</td></tr></table></div>
      <div class="steps">${[0, 1, 2].map(i => `<div class="dot ${i < st ? 'done' : i === st ? 'now' : ''}">${i < st ? '✓' : i + 1}</div>${i < 2 ? `<div class="line ${i < st ? 'done' : ''}"></div>` : ''}`).join('')}</div>
      ${st < 3 ? `<button class="btn gold" id="adv" style="min-height:80px;font-size:1.4rem">${labels[st]} ✓</button>` : `<div class="note">✓ ${T('An kammala aikin. Kuɗin mota zai shiga walat ɗinka.', 'Job done. Your fare will be paid to your wallet.')}</div><button class="btn out" id="rst">↻ ${T('Sake gwadawa', 'Restart demo')}</button>`}
      ${st === 2 ? `<div class="card"><label>${T('Lambar tabbaci ta mai karɓa (6)', 'Receiver confirmation code (6)')}</label>${pinBoxes(6, 'pin-in', 'dc')}<div class="muted" style="margin-top:6px">Demo: ${DEMO.deliveryCode}</div></div>` : ''}</div>`,
    init(root) {
      wirePins(root);
      const a = root.querySelector('#adv'), r = root.querySelector('#rst');
      if (a) a.onclick = () => {
        if (st === 2 && pinValue(root.querySelector('#dc')) !== DEMO.deliveryCode) return toast(T('Lambar ba daidai ba ce', 'Wrong code'), true);
        S().job = st + 1; Store.save(); render();
      };
      if (r) r.onclick = () => { S().job = 0; Store.save(); render(); };
    }
  };
};

/* 11 ─ CHECKOUT */
Views.checkout = p => {
  const o = orderById(p.id);
  if (!o) return { title: '404', speech: '', html: `<div class="card">${T('Ba a sami odar ba.', 'Order not found.')}</div>` };
  const f = o.fees;
  return {
    title: 'Biya', auth: true,
    speech: T(`Jimillar kuɗin da za ka biya shi ne ${f.total} Naira. Za a tsare shi a escrow har sai ka karɓi kaya.`, `Your total is ${f.total} naira. It will be held in escrow until you receive the goods.`),
    html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Biyan Kuɗi', 'Checkout')} · ${o.id}</h1></div>
      <div class="split even"><div class="card g stack"><h3>${o.crop} · ${o.bags} ${T('buhu', 'bags')}</h3><table>
        <tr><td>${T('Farashin kaya ga manomi (0% VAT)', 'Goods price to farmer (0% VAT)')}</td><td class="r">${naira(f.goods)}</td></tr>
        ${o.transport ? `<tr><td>${T('Kuɗin mota', 'Truck fare')}</td><td class="r">${naira(f.transport)}</td></tr>` : ''}
        <tr><td>${T('Ladan manhaja (1%)', 'Platform fee (1%)')}</td><td class="r">${naira(f.platform)}</td></tr>
        ${o.transport ? `<tr><td>${T('Ladan haɗa mota (5%)', 'Truck matching fee (5%)')}</td><td class="r">${naira(f.match)}</td></tr>` : ''}
        <tr><td>${T('Ladan escrow', 'Escrow fee')}</td><td class="r">${naira(f.escrow)}</td></tr>
        <tr class="tot"><td>${T('JIMILLA', 'TOTAL')}</td><td class="r">${naira(f.total)}</td></tr></table>
        <div class="note">${T('Babu ɓoyayyen caji. Duk abin da za ka biya yana nan.', 'No hidden charges. Everything you pay is shown here.')}</div></div>
      <div class="stack"><h3>${T('Zaɓi hanyar biya', 'Choose payment method')}</h3>
        ${[['bank', T('Tura kuɗi ta banki', 'Bank transfer'), 'Dedicated Virtual Account'], ['card', T('Katin ATM', 'ATM card'), 'Verve / Mastercard / Visa'], ['ussd', 'USSD', '*737*… / *901*…']].map((m, i) => `<div class="card opt ${i === 0 ? 'sel' : ''}" data-m="${m[0]}"><div class="dot ${i === 0 ? 'done' : ''}">${i === 0 ? '✓' : i + 1}</div><div><b>${m[1]}</b><div class="muted">${m[2]}</div></div></div>`).join('')}
        <div id="mdetail" class="note y"></div>
        <div class="card y row">🔒 <div><b>${T('Kuɗin yana tsare a Escrow', 'Money held in Escrow')}</b><div class="muted">${T('Sai an karɓi kaya ake sakin shi', 'Released only after delivery')}</div></div></div>
        <button class="btn" id="pay">${T('BIYA', 'PAY')} ${naira(f.total)}</button></div></div></div>`,
    init(root) {
      let m = 'bank';
      const info = { bank: () => `🏦 ${T('Tura', 'Transfer')} ${naira(f.total)} → <b>Wema Bank · 7${String(Math.abs(o.id.split('-')[2] * 7919)).padStart(9, '0').slice(0, 9)}</b> (FarBuy / ${o.id})`, card: () => '💳 ' + T('Za a nemi lambar kati a shafin tsaro (demo).', 'You will be asked for card details on a secure page (demo).'), ussd: () => '📱 ' + T('Danna', 'Dial') + ' <b>*737*000*' + f.total + '#</b>' };
      const show = () => root.querySelector('#mdetail').innerHTML = info[m]();
      root.querySelectorAll('[data-m]').forEach(c => c.onclick = () => { m = c.dataset.m; root.querySelectorAll('[data-m]').forEach(x => { x.classList.toggle('sel', x === c); x.querySelector('.dot').className = 'dot ' + (x === c ? 'done' : ''); x.querySelector('.dot').textContent = x === c ? '✓' : [...root.querySelectorAll('[data-m]')].indexOf(x) + 1; }); show(); });
      show();
      root.querySelector('#pay').onclick = e => {
        const b = e.target; b.disabled = true; b.textContent = '…';
        setTimeout(() => {
          o.step = 1; S().wallet.escrow += f.total; o.paidVia = m;
          Store.save(); toast(T('✓ An biya. Kuɗin yana a escrow.', '✓ Paid. Funds are in escrow.')); go('/bibiya/' + o.id);
        }, 1200);
      };
    }
  };
};

/* 12 ─ WALLET */
Views.wallet = () => ({
  title: 'Walat', auth: true,
  speech: T(`Kuɗin da za ka iya cirewa ${S().wallet.available} Naira. Kuɗin da ke escrow ${S().wallet.escrow} Naira.`, `Available ${S().wallet.available} naira. In escrow ${S().wallet.escrow} naira.`),
  html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Walat da Tarihin Kuɗi', 'Wallet & History')}</h1></div>
    <div class="grid g2"><div class="card g"><div class="muted">${T('Kuɗin da za a iya cirewa (Available)', 'Available to withdraw')}</div><div class="big">${naira(S().wallet.available)}</div></div><div class="card y"><div class="muted">${T('Kuɗin da ke tsare a Escrow (Pending)', 'Held in escrow (Pending)')}</div><div class="big" style="color:#8a5d06">${naira(S().wallet.escrow)}</div></div></div>
    <div class="grid g2"><a class="btn" href="#/walat/cire-kudi">${T('Cire Kuɗi / Withdraw', 'Withdraw')}</a><button class="btn gold" id="top">${T('Saka Kuɗi', 'Add money')}</button></div>
    <h2>${T('Tarihin ma’amala', 'Transactions')}</h2>
    <div class="stack">${S().ledger.map(t => `<div class="card tx"><div class="arrow ${t.in ? 'in' : 'out'}">${t.in ? '↑' : '↓'}</div><div class="grow"><b>${esc(t.t)}</b><div class="muted">${esc(t.d)}</div></div><b style="color:${t.in ? 'var(--green)' : '#8a5d06'}">${t.in ? '+' : '−'}${naira(t.a)}</b></div>`).join('')}</div></div>`,
  init(root) {
    root.querySelector('#top').onclick = () => {
      const v = +prompt(T('Nawa za ka saka? (₦)', 'Amount to add? (₦)'), '50000');
      if (v > 0) { S().wallet.available += v; S().ledger.unshift({ t: T('Saka kuɗi', 'Top-up'), d: new Date().toLocaleDateString('en-GB'), a: v, in: true }); Store.save(); render(); }
    };
  }
});

/* 13 ─ WITHDRAW */
Views.withdraw = () => ({
  title: 'Cire Kuɗi', auth: true,
  speech: T('Zaɓi asusun banki, shigar da adadin, sannan ka tabbatar da PIN da OTP.', 'Pick a bank account, enter the amount, then confirm with PIN and OTP.'),
  html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Cire Kuɗi Zuwa Banki', 'Withdraw to Bank')}</h1></div>
    <div class="split even"><div class="stack">
      <h3>1. ${T('Asusun banki', 'Bank account')}</h3>
      <div class="card g opt sel" id="saved"><div class="dot done">✓</div><div><b>${S().savedBank.bank} · ${S().savedBank.nuban}</b><div class="muted">${esc((S().user.name || '').toUpperCase())} ✓ ${T('an tabbatar (NUBAN)', 'verified (NUBAN)')}</div></div></div>
      <button class="btn out" id="newAcc">+ ${T('Ƙara sabon asusu', 'Add new account')}</button>
      <div class="card stack" id="accForm" hidden><select class="field" id="bk">${BANKS.map(b => `<option>${b}</option>`).join('')}</select><input class="field" id="nb" inputmode="numeric" maxlength="10" placeholder="NUBAN (10 ${T('lamba', 'digits')})"><div id="nm" class="muted"></div><button class="btn sm" id="verify">${T('Tantance suna', 'Verify name')}</button></div>
      <h3>2. ${T('Adadi', 'Amount')}</h3>
      <input class="field" id="amt" type="number" min="1000" placeholder="₦ 0" style="font-size:1.4rem;font-weight:700">
      <div class="grid g3"><button class="btn out" data-q="0.25">25%</button><button class="btn out" data-q="0.5">50%</button><button class="btn out" data-q="1">${T('Duka', 'All')}</button></div>
      <div class="muted">${T('Za a iya cirewa', 'Available')}: <b>${naira(S().wallet.available)}</b></div></div>
    <div class="stack"><h3>3. ${T('Lokacin biya', 'Payout speed')}</h3>
      <div class="card opt sel" data-sp="daily"><div class="dot done">✓</div><div><b>${T('Biyan Yau da Kullum', 'Daily payout')}</b><div class="muted">${T('Kyauta · cikin awanni 24', 'Free · within 24 hours')}</div></div></div>
      <div class="card y opt" data-sp="fast"><div class="dot">2</div><div><b>${T('Biyan Gaggawa', 'Instant payout')}</b><div class="muted">${T('Nan take bayan wakili ya tabbatar da kaya · caji 1%', 'Right after agent confirms goods · 1% fee')}</div></div></div>
      <h3>4. ${T('Tabbatarwa', 'Confirm')}</h3><div><label>PIN</label>${pinBoxes(4, 'pin-in', 'wp')}</div>
      <div class="row" style="flex-wrap:nowrap"><input class="field" id="otp" inputmode="numeric" maxlength="6" placeholder="OTP"><button class="btn out" id="sendOtp" style="width:auto;white-space:nowrap">💬 OTP</button></div>
      <div class="err" id="err"></div><button class="btn" id="go">${T('TURA KUƊI', 'SEND MONEY')}</button>
      <div class="note y">🧪 Demo: PIN <b>${esc(S().user.pin || '1234')}</b> · OTP <b>123456</b></div></div></div></div>`,
  init(root) {
    wirePins(root);
    let acct = { ...S().savedBank }, speed = 'daily', verified = true;
    const $ = s => root.querySelector(s);
    $('#newAcc').onclick = () => $('#accForm').hidden = !$('#accForm').hidden;
    $('#verify').onclick = () => { const nb = $('#nb').value; if (!/^\d{10}$/.test(nb)) return $('#nm').textContent = T('NUBAN dole ya zama lamba 10', 'NUBAN must be 10 digits'); acct = { bank: $('#bk').value, nuban: nb }; verified = true; $('#nm').innerHTML = `✓ <b>${esc((S().user.name || '').toUpperCase())}</b>`; $('#saved').innerHTML = `<div class="dot done">✓</div><div><b>${acct.bank} · ${acct.nuban}</b><div class="muted">${esc(S().user.name.toUpperCase())} ✓</div></div>`; };
    root.querySelectorAll('[data-q]').forEach(b => b.onclick = () => $('#amt').value = Math.floor(S().wallet.available * +b.dataset.q));
    root.querySelectorAll('[data-sp]').forEach(c => c.onclick = () => { speed = c.dataset.sp; root.querySelectorAll('[data-sp]').forEach(x => { const on = x === c; x.classList.toggle('sel', on); x.querySelector('.dot').className = 'dot ' + (on ? 'done' : ''); x.querySelector('.dot').textContent = on ? '✓' : (x.dataset.sp === 'daily' ? 1 : 2); }); });
    $('#sendOtp').onclick = () => toast(T('An aika OTP (demo: 123456)', 'OTP sent (demo: 123456)'));
    $('#go').onclick = () => {
      const amt = +$('#amt').value, err = $('#err');
      if (!(amt >= 1000)) return err.textContent = T('Mafi ƙarancin cirewa ₦1,000', 'Minimum withdrawal is ₦1,000');
      if (amt > S().wallet.available) return err.textContent = T('Adadin ya fi abin da ke walat', 'Amount exceeds your balance');
      if (!verified) return err.textContent = T('Tantance sunan asusu tukuna', 'Verify the account name first');
      if (pinValue($('#wp')) !== (S().user.pin || DEMO.pin)) return err.textContent = T('PIN ba daidai ba ne', 'Wrong PIN');
      if ($('#otp').value !== DEMO.otp) return err.textContent = T('OTP ba daidai ba ne', 'Wrong OTP');
      const fee = speed === 'fast' ? Math.round(amt * 0.01) : 0;
      S().wallet.available -= amt; S().savedBank = acct;
      S().ledger.unshift({ t: `${T('Cire kuɗi zuwa', 'Withdrawal to')} ${acct.bank}${fee ? ' (+' + naira(fee) + ')' : ''}`, d: new Date().toLocaleDateString('en-GB'), a: amt, in: false });
      Store.save(); toast(T('✓ An tura kuɗi zuwa banki', '✓ Money sent to your bank')); go('/walat');
    };
  }
});

/* 14 ─ RECEIPTS */
function invoiceHTML(o, kind) {
  const f = o.fees, rows = kind === 'goods'
    ? [[`${o.cropHa || o.crop} × ${o.bags} buhu`, f.goods], ['VAT (0% zero-rated)', 0]]
    : [['Ladan manhaja 1%', f.platform]].concat(o.transport ? [['Haɗa mota 5%', f.match]] : [], [['Ladan escrow', f.escrow]]);
  const total = kind === 'goods' ? f.goods : f.service;
  return `<!doctype html><meta charset="utf-8"><title>${o.id}-${kind}</title><body style="font-family:Arial;max-width:520px;margin:30px auto"><h2 style="color:#1B5E3A">FarBuy — ${kind === 'goods' ? 'Rasitin Amfanin Gona (0% VAT)' : 'Rasitin Ladan Hidimar Manhaja'}</h2><p>Ciniki: ${o.id}<br>Ranar biya: ${o.date}<br>Manomi: ${esc(o.farmer)} → Mai saye: ${esc(S().user.name)}</p><table style="width:100%;border-collapse:collapse">${rows.map(r => `<tr><td style="border-bottom:1px solid #ddd;padding:8px">${r[0]}</td><td style="border-bottom:1px solid #ddd;text-align:right">${naira(r[1])}</td></tr>`).join('')}<tr><td style="padding:8px"><b>Jimilla</b></td><td style="text-align:right"><b>${naira(total)}</b></td></tr></table><p style="color:#888;font-size:12px">Demo receipt — not a real tax document.</p></body>`;
}
Views.receipts = p => {
  const o = orderById(p.id);
  if (!o) return { title: '404', speech: '', html: `<div class="card">${T('Ba a sami odar ba.', 'Order not found.')}</div>` };
  const f = o.fees;
  const inv = (kind, title, tag, cls, rows, total) => `<div class="card ${cls} stack"><div class="row"><h3 class="grow">${title}</h3><span class="chip ${cls === 'y' ? 'y' : ''}">${tag}</span></div><table>${rows.map(r => `<tr><td>${r[0]}</td><td class="r">${naira(r[1])}</td></tr>`).join('')}<tr class="tot"><td>${T('Jimilla', 'Total')}</td><td class="r">${naira(total)}</td></tr></table><div class="grid g2"><button class="btn" data-dl="${kind}">⬇ PDF / HTML</button><button class="btn out" data-wa="${kind}">💬 WhatsApp</button></div></div>`;
  return {
    title: 'Rasitoci',
    speech: T('An raba rasitoci biyu. Ɗaya na amfanin gona mara haraji, ɗaya na ladan manhaja.', 'Two separate invoices. One for produce at zero VAT, one for the platform service fee.'),
    html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Rasitoci da Haraji', 'Receipts & Tax Invoices')}</h1></div>
      <div class="card"><b>${T('Ciniki', 'Deal')} #${o.id}</b><div class="muted">${o.date} · ${esc(o.farmer)} → ${esc(S().user ? S().user.name : '')}</div></div>
      <div class="split even">${inv('goods', '1. ' + T('Rasitin Amfanin Gona', 'Produce Invoice'), '0% VAT', 'g', [[`${o.crop} × ${o.bags}`, f.goods], [T('VAT (zero-rated, daga 1 Jan 2027)', 'VAT (zero-rated from 1 Jan 2027)'), 0]], f.goods)}
      ${inv('service', '2. ' + T('Rasitin Ladan Hidimar Manhaja', 'Platform Service Fee Invoice'), T('Dabam · NRS', 'Separate · NRS'), 'y', [[T('Ladan manhaja 1%', 'Platform fee 1%'), f.platform]].concat(o.transport ? [[T('Haɗa mota 5%', 'Truck matching 5%'), f.match]] : [], [[T('Escrow', 'Escrow'), f.escrow]]), f.service)}</div>
      <div class="note">${T('An raba rasitoci biyu don tsabtar lissafin haraji. Ba a haɗa su a layi ɗaya ba.', 'Two separate invoices keep tax records clean. They are never combined on one line.')}</div></div>`,
    init(root) {
      root.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => { const blob = new Blob([invoiceHTML(o, b.dataset.dl)], { type: 'text/html' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${o.id}-${b.dataset.dl}.html`; a.click(); toast(T('An sauke. Buɗe a browser ka buga PDF.', 'Downloaded. Open it and print to PDF.')); });
      root.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => { const amt = b.dataset.wa === 'goods' ? f.goods : f.service; window.open('https://wa.me/?text=' + encodeURIComponent(`FarBuy ${o.id} — ${b.dataset.wa === 'goods' ? 'Rasitin Amfanin Gona' : 'Rasitin Hidima'}: ${naira(amt)}`), '_blank'); });
    }
  };
};

/* 15 ─ TRACKING */
Views.tracking = p => {
  const o = orderById(p.id);
  if (!o) return { title: '404', speech: '', html: `<div class="card">${T('Ba a sami odar ba.', 'Order not found.')}</div>` };
  const step = o.step === 0 ? 1 : o.step;
  return {
    title: 'Bibiya', auth: true,
    speech: T('Wannan shafin yana nuna inda kayanka ya kai. Idan kaya sun iso, shigar da lambar tabbaci mai lamba shida.', 'This page shows where your goods are. When they arrive, enter the 6-digit code.'),
    html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Bin Diddigin Oda', 'Order Tracking')} · ${o.id}</h1>${o.disputed ? `<span class="chip r">⛔ ${T('An dakatar', 'Paused')}</span>` : ''}</div>
      ${o.step === 0 ? `<div class="note y">${T('Ba a biya ba tukuna.', 'Not paid yet.')} <a href="#/biya/${o.id}"><b>${T('Biya yanzu', 'Pay now')}</b></a></div>` : ''}
      ${stepsBar(step, TRACK_LABELS())}
      <div class="split even"><div class="map"><div style="font-size:1.1rem">📍 ${esc(o.from)} → ${esc(o.to)}</div><div class="road"></div><div class="truck" style="left:${[5, 20, 52, 82][step - 1]}%">🚚</div></div>
        <div class="stack"><div class="card"><b>${T('Direba', 'Driver')}: Sani Abdullahi</b><div class="muted">+234 803 111 2233</div><a class="btn sm" style="margin-top:8px" href="tel:+2348031112233">📞 ${T('Kira', 'Call')}</a></div>
          ${step === 3 && !o.disputed ? `<div class="card y"><label>${T('Lambar Tabbacin Karɓa (6)', 'Delivery confirmation code (6)')}</label>${pinBoxes(6, 'pin-in', 'dc')}<div class="muted" style="margin:6px 0">Demo: ${DEMO.deliveryCode}</div><button class="btn" id="rel">${T('SAKI KUƊI', 'RELEASE PAYMENT')}</button></div>` : ''}
          ${step === 4 ? `<div class="note">✓ ${T('An karɓa, an saki kuɗi.', 'Received. Payment released.')}</div><a class="btn" href="#/rasitoci/${o.id}">${T('Duba Rasitoci', 'View receipts')}</a>` : ''}
          ${o.step >= 1 && step < 4 && !o.disputed ? `<button class="btn out" id="adv">▶ ${T('Ci gaba (demo)', 'Advance (demo)')}</button>` : ''}
          ${o.step >= 1 && step < 4 && !o.disputed ? `<a class="btn danger" href="#/sabani/${o.id}">⛔ ${T('Kaya sun lalace? Dakatar', 'Problem? Stop payment')}</a>` : ''}</div></div></div>`,
    init(root) {
      wirePins(root);
      const adv = root.querySelector('#adv');
      if (adv) adv.onclick = () => { o.step = Math.min(3, (o.step || 1) + 1); Store.save(); render(); };
      const rel = root.querySelector('#rel');
      if (rel) rel.onclick = () => {
        if (pinValue(root.querySelector('#dc')) !== DEMO.deliveryCode) return toast(T('Lambar ba daidai ba ce', 'Wrong code'), true);
        releaseEscrow(o); Store.save(); toast(T('✓ An saki kuɗi ga manomi', '✓ Payment released to the farmer')); render();
      };
    }
  };
};
function releaseEscrow(o) {
  S().wallet.escrow = Math.max(0, S().wallet.escrow - o.fees.total);
  S().wallet.available += o.fees.goods;
  S().ledger.unshift({ t: `${o.cropHa || o.crop} · buhu ${o.bags}`, d: new Date().toLocaleDateString('en-GB'), a: o.fees.goods, in: true });
  o.step = 4;
}

/* 16 ─ DISPUTE */
Views.dispute = p => {
  const o = orderById(p.id);
  if (!o) return { title: '404', speech: '', html: `<div class="card">${T('Ba a sami odar ba.', 'Order not found.')}</div>` };
  const reasons = [['📦', T('Kaya sun lalace', 'Goods damaged')], ['⚖️', T('Nauyi bai cika ba', 'Short weight')], ['🔄', T('Ba irin da aka yi yarjejeniya ba', 'Not as agreed')], ['❓', T('Wani dalili', 'Other')]];
  const d = o.dispute;
  return {
    title: 'Saɓani', auth: true,
    speech: T('Idan kaya sun lalace, danna Dakatar da Sakin Kuɗi, zaɓi dalili, ka ɗora hoto ko murya.', 'If goods are bad, tap Stop Payment, pick a reason, and upload a photo or voice note.'),
    html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Warware Saɓani', 'Dispute Center')} · ${o.id}</h1></div>
      ${!o.disputed ? `<button class="btn danger" id="stop" style="min-height:68px;font-size:1.2rem">⛔ ${T('DAKATAR DA SAKIN KUƊI', 'STOP PAYMENT RELEASE')}</button>` : ''}
      <h3>${T('Zaɓi dalili', 'Choose a reason')}</h3><div class="grid g4">${reasons.map((r, i) => `<div class="card link ${d && d.reason === i ? 'g' : ''}" data-r="${i}" style="text-align:center"><div style="font-size:2rem">${r[0]}</div><b>${r[1]}</b></div>`).join('')}</div>
      <div class="split even"><div class="card stack"><b>${T('Ɗora shaida', 'Upload evidence')}</b><label class="btn out" style="cursor:pointer">📷 ${T('Hoto', 'Photo')}<input type="file" id="ev" accept="image/*" capture="environment" hidden></label><button class="btn out" id="rec">🎤 ${T('Murya', 'Voice')} 0:30</button><div class="muted" id="evn">${d && d.evidence ? '✓ ' + esc(d.evidence) : ''}</div></div>
      <div class="card y"><b>${T('Matsayin bincike', 'Investigation status')}</b>
        <div class="steps" style="flex-direction:column;align-items:flex-start;gap:10px;margin-top:10px">${[T('An karɓi korafi', 'Complaint received'), T('Wakili yana dubawa', 'Agent reviewing'), T('Hukunci / dawo da kuɗi', 'Decision / refund')].map((s, i) => { const cur = !o.disputed ? -1 : o.dispute.resolved ? 3 : 1; return `<div class="row"><div class="dot ${i < cur ? 'done' : i === cur ? 'now' : ''}">${i < cur ? '✓' : i + 1}</div>${s}</div>`; }).join('')}</div></div></div>
      ${o.disputed ? `<button class="btn" id="submit" ${d.resolved ? 'disabled' : ''}>${d.resolved ? '✓ ' + T('An warware', 'Resolved') : T('Aika korafi ga wakili', 'Send to agent')}</button>` : ''}</div>`,
    init(root) {
      let reason = d ? d.reason : 0;
      const stop = root.querySelector('#stop');
      if (stop) stop.onclick = () => { o.disputed = true; o.dispute = { reason, evidence: '', resolved: false, at: Date.now() }; Store.save(); toast(T('⛔ An dakatar da sakin kuɗi', '⛔ Payment release stopped')); render(); };
      root.querySelectorAll('[data-r]').forEach(c => c.onclick = () => { reason = +c.dataset.r; if (o.dispute) o.dispute.reason = reason; Store.save(); render(); });
      root.querySelector('#ev').onchange = e => { if (e.target.files[0] && o.dispute) { o.dispute.evidence = e.target.files[0].name; Store.save(); render(); } };
      root.querySelector('#rec').onclick = () => { if (o.dispute) { o.dispute.evidence = 'voice-note-0:30'; Store.save(); render(); } else toast(T('Danna Dakatar tukuna', 'Tap Stop first'), true); };
      const sub = root.querySelector('#submit'); if (sub) sub.onclick = () => { toast(T('✓ An aika. Wakili zai duba (ga demo: shafin /wakili).', '✓ Sent. An agent will review (demo: see /wakili page).')); };
    }
  };
};

/* 17 ─ ADMIN / LGA AGENT */
Views.agent = () => {
  const kyc = S().kyc = S().kyc || [{ n: 'Ibrahim Musa', d: 'NIN ✓ · Yola South' }, { n: 'Hauwa Bello', d: 'NIN · Girei' }, { n: 'Yusuf Danjuma', d: 'NIN · Numan' }];
  const hub = S().orders.filter(o => o.step === 1 && !o.disputed), disp = S().orders.filter(o => o.disputed && !o.dispute.resolved), rel = S().orders.filter(o => o.step >= 2 && o.step < 4 && !o.disputed);
  return {
    title: 'Wakili', auth: true,
    speech: T('Shafin wakilin ƙaramar hukuma. Tantance masu rajista, duba kaya a hub, da warware saɓani.', 'LGA agent page. Verify users, inspect goods at the hub, and resolve disputes.'),
    html: `<div class="stack"><h1>${T('Gudanarwa · Wakilin LGA', 'Admin · LGA Agent')}</h1><div class="grid g3">
      <div class="card g stack"><h3>${T('Masu Jiran Tantancewa', 'Pending verification')}</h3><div class="muted">KYC · NIN · ${T('Buhuna', 'Bags')}</div>${kyc.length ? kyc.map((k, i) => `<div class="card row" style="flex-wrap:nowrap"><div class="grow"><b>${k.n}</b><div class="muted">${k.d}</div></div><button class="btn sm" data-k="${i}">✓</button></div>`).join('') : `<div class="muted">✓ ${T('Babu mai jira', 'All clear')}</div>`}</div>
      <div class="card y stack"><h3>${T('Kaya a Hub', 'Goods at Hub')}</h3><div class="muted">${T('Dole a ɗora hoto kafin Tabbatar', 'Upload a photo before confirming')}</div>
        ${hub.length ? hub.map(o => `<div class="card stack"><b>${o.crop} · ${o.bags} ${T('buhu', 'bags')} (${o.id})</b><label class="btn out" style="min-height:44px;cursor:pointer">📷 ${T('Ɗora hoto', 'Upload photo')}<input type="file" accept="image/*" hidden data-ph="${o.id}"></label><button class="btn" style="min-height:48px" data-g="${o.id}" disabled>${T('Tabbatar Grade A', 'Confirm Grade A')}</button></div>`).join('') : `<div class="muted">${T('Babu kaya a jira', 'Nothing waiting')}</div>`}
        ${rel.map(o => `<button class="btn gold" style="min-height:48px" data-rel="${o.id}">${T('Saki Kuɗin Escrow', 'Release Escrow')} · ${o.id}</button>`).join('')}</div>
      <div class="card stack"><h3>${T('Saɓani / Korafe-korafe', 'Disputes')}</h3>${disp.length ? disp.map(o => `<div class="card r stack"><b>${o.id}</b><div class="muted">${T('Dalili', 'Reason')} #${o.dispute.reason + 1}</div><div class="grid g2"><button class="btn out" style="min-height:44px" data-ref="${o.id}">${T('Dawo da kuɗi', 'Refund')}</button><button class="btn" style="min-height:44px" data-rl="${o.id}">${T('Saki ga manomi', 'Pay farmer')}</button></div></div>`).join('') : `<div class="muted">${T('Babu korafi', 'No disputes')}</div>`}</div></div></div>`,
    init(root) {
      root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kyc.splice(+b.dataset.k, 1); Store.save(); toast('✓ KYC'); render(); });
      root.querySelectorAll('[data-ph]').forEach(i => i.onchange = () => { root.querySelector(`[data-g="${i.dataset.ph}"]`).disabled = !i.files.length; });
      root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { orderById(b.dataset.g).step = 2; Store.save(); toast('✓ Grade A'); render(); });
      root.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => { releaseEscrow(orderById(b.dataset.rel)); Store.save(); toast(T('✓ An saki kuɗi', '✓ Released')); render(); });
      root.querySelectorAll('[data-rl]').forEach(b => b.onclick = () => { const o = orderById(b.dataset.rl); o.dispute.resolved = true; o.disputed = false; releaseEscrow(o); Store.save(); render(); });
      root.querySelectorAll('[data-ref]').forEach(b => b.onclick = () => { const o = orderById(b.dataset.ref); o.dispute.resolved = true; S().wallet.escrow = Math.max(0, S().wallet.escrow - o.fees.total); S().wallet.available += o.fees.total; S().ledger.unshift({ t: T('Dawo da kuɗi ', 'Refund ') + o.id, d: new Date().toLocaleDateString('en-GB'), a: o.fees.total, in: true }); o.step = 4; Store.save(); toast(T('✓ An dawo da kuɗi', '✓ Refunded')); render(); });
    }
  };
};

/* 18 ─ LEGAL & SECURITY */
Views.legal = () => ({
  title: 'Dokoki', auth: false,
  speech: T('Mun kiyaye bayananka. Kuɗinka yana tsare a escrow har sai ka karɓi kaya. Za ka iya sauya PIN ko kulle asusunka idan waya ta ɓace.', 'Your data is protected. Your money is held in escrow until you receive goods. You can change your PIN or lock your account if your phone is lost.'),
  html: `<div class="stack"><div class="row">${backBtn()}<h1 style="margin:0">${T('Dokoki, Sirri da Tsaro', 'Legal, Privacy & Security')}</h1></div>
    <div class="split even"><div class="stack"><h2>${T('Dokoki da Sirri', 'Terms & Privacy')}</h2>
      <div class="card g"><b>Hausa</b><div class="muted">Mun kiyaye bayananka. Kuɗinka yana tsare a escrow har sai ka karɓi kaya. Muna raba rasitin kaya da na hidima.</div></div>
      <div class="card"><b>English</b><div class="muted">Your data is protected. Money stays in escrow until delivery. Produce and service invoices are issued separately.</div></div>
      <div class="card"><b>Fulfulde</b><div class="muted">[Fulfulde summary to be added by a native speaker]</div></div>
      <button class="btn out" id="say">🔊 ${T('Saurari', 'Listen')} (0:40)</button></div>
    <div class="stack"><h2>${T('Tsaron Asusu', 'Account Security')}</h2>
      <button class="btn" id="chPin">${T('Sauya PIN lamba 4', 'Change 4-digit PIN')}</button>
      <a class="btn out" href="#/walat/cire-kudi">${T('Gyara asusun bankin cire kuɗi', 'Edit withdrawal bank account')}</a>
      <button class="btn danger" id="lock">🔒 ${T('Kulle asusu (waya ta ɓace)', 'Lock account (phone lost)')}</button>
      <div class="card" id="pinBox" hidden><label>${T('Sabon PIN', 'New PIN')}</label>${pinBoxes(4, 'pin-in', 'np')}<button class="btn" style="margin-top:10px" id="savePin">${T('Ajiye', 'Save')}</button></div></div></div></div>`,
  init(root) {
    wirePins(root);
    root.querySelector('#say').onclick = () => speak(Views.legal().speech);
    root.querySelector('#chPin').onclick = () => { if (!S().user) { toast(T('Shiga tukuna', 'Log in first'), true); return go('/shiga'); } root.querySelector('#pinBox').hidden = false; };
    root.querySelector('#savePin').onclick = () => { const v = pinValue(root.querySelector('#np')); if (v.length !== 4) return toast(T('Shigar da lamba 4', 'Enter 4 digits'), true); S().user.pin = v; Store.save(); toast(T('✓ An sauya PIN', '✓ PIN changed')); };
    root.querySelector('#lock').onclick = () => { if (confirm(T('Kulle asusu? Za a fitar da kai.', 'Lock the account? You will be logged out.'))) { S().user = null; Store.save(); toast(T('🔒 An kulle asusun (demo)', '🔒 Account locked (demo)')); go('/'); } };
  }
});
