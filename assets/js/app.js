import { L, lang, rtl, setLang, esc, CATS, TOOLS, tool, tname, toast, modal, closeModal, ask, icon, today } from './core.js';
import * as S from './store.js';

{
new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } }).observe(document.documentElement, { childList: true, subtree: true });
const B = document.body.dataset.base || '';
const page = document.body.dataset.page;
document.documentElement.lang = lang; document.documentElement.dir = rtl ? 'rtl' : 'ltr';

const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#fff"/><circle cx="14.5" cy="15" r="8" fill="none" stroke="#0b4a57" stroke-width="3.2"/><path d="M13.5 15.5l3.3 3.3L26.5 9.5" fill="none" stroke="#c8402a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- header and footer ---------- */
const top = document.getElementById('top');
top.insertAdjacentHTML('afterbegin', `<div class="wrap bar"><a class="logo" href="${B}index.html">${LOGO}<span>Qualimor<small>${L('أدوات الجودة وسلامة الغذاء', 'Quality and food safety tools')}</small></span></a><nav class="nav" aria-label="${L('الرئيسية', 'Main')}"><a href="${B}index.html#tools"${page === 'home' ? ' aria-current="page"' : ''}>${L('الأدوات', 'Tools')}</a><a href="${B}exam.html"${page === 'exam' ? ' aria-current="page"' : ''}>${L('الاختبار', 'Exam')}</a><a href="${B}records.html"${page === 'records' ? ' aria-current="page"' : ''}>${L('سجلاتي', 'My records')}</a><button class="lng" id="lng" lang="${rtl ? 'en' : 'ar'}">${rtl ? 'English' : 'العربية'}</button><button class="acct" id="acct">${L('تسجيل الدخول', 'Sign in')}</button></nav></div>`);
document.getElementById('foot').innerHTML = `<div class="wrap"><span>© ${new Date().getFullYear()} Qualimor · ${L('أدوات الجودة وسلامة الغذاء', 'Quality and food safety tools')}</span><span>${L('النتائج للمساعدة في العمل؛ راجعها دائمًا مقابل المواصفة المعتمدة لديك.', 'Results support your work; always check them against the standard you are certified to.')}</span><span><a href="${B}index.html#tools">${L('الأدوات', 'Tools')}</a> · <a href="${B}records.html">${L('سجلاتي', 'My records')}</a></span></div>`;
document.getElementById('lng').onclick = () => setLang(rtl ? 'en' : 'ar');

const acct = document.getElementById('acct');
const paintAcct = u => { acct.textContent = u ? (u.displayName || u.email || '').split(/[ @]/)[0] || L('حسابي', 'Account') : L('تسجيل الدخول', 'Sign in'); };
S.onUser(paintAcct);
acct.onclick = async () => { await S.init(); S.currentUser() ? userMenu() : authDialog(); };
S.init();

function authErr(e) {
  const c = (e && e.code) || '';
  const m = {
    'auth/invalid-credential': L('البريد أو كلمة المرور غير صحيحة.', 'Email or password is incorrect.'),
    'auth/wrong-password': L('البريد أو كلمة المرور غير صحيحة.', 'Email or password is incorrect.'),
    'auth/user-not-found': L('لا يوجد حساب بهذا البريد.', 'No account uses this email.'),
    'auth/email-already-in-use': L('هذا البريد مسجل بالفعل. سجّل الدخول بدلًا من ذلك.', 'This email is already registered. Sign in instead.'),
    'auth/weak-password': L('كلمة المرور قصيرة؛ استخدم 8 أحرف على الأقل.', 'Password is too short; use at least 8 characters.'),
    'auth/invalid-email': L('صيغة البريد غير صحيحة.', 'The email address is not valid.'),
    'auth/popup-closed-by-user': L('تم إغلاق نافذة Google قبل الإكمال.', 'The Google window was closed before finishing.'),
    'auth/network-request-failed': L('تعذر الاتصال. تحقق من الإنترنت.', 'Could not connect. Check your connection.'),
    'auth/too-many-requests': L('محاولات كثيرة. حاول بعد قليل.', 'Too many attempts. Try again shortly.'),
    'auth/unauthorized-domain': L('هذا النطاق غير مضاف في إعدادات Firebase.', 'This domain is not authorised in Firebase settings.')
  };
  return m[c] || L('حدث خطأ غير متوقع. حاول مرة أخرى.', 'Something went wrong. Please try again.');
}

function authDialog(reason, mode = 'in') {
  if (S.configured && !S.cloudReady()) { modal(`<h2>${L('تعذر الاتصال بخدمة الحسابات', 'Could not reach the account service')}</h2><p class="mute" style="margin-top:8px">${L('تحقق من الاتصال بالإنترنت ثم أعد تحميل الصفحة. يمكنك الاستمرار في العمل؛ سيُحفظ السجل على هذا الجهاز.', 'Check your connection and reload the page. You can keep working; records will be saved on this device.')}</p><div class="acts"><button class="btn pri" data-x>${L('حسنًا', 'OK')}</button></div>`).querySelector('[data-x]').onclick = closeModal; return; }
  if (!S.configured) { modal(`<h2>${L('الحسابات غير مفعّلة بعد', 'Accounts are not active yet')}</h2><p class="mute" style="margin-top:8px">${L('أضف إعدادات Firebase في الملف assets/js/firebase-config.js لتفعيل تسجيل الدخول. حتى ذلك الحين تُحفظ السجلات على هذا الجهاز.', 'Add your Firebase settings in assets/js/firebase-config.js to turn on sign-in. Until then, records are saved on this device.')}</p><div class="acts"><button class="btn pri" data-x>${L('حسنًا', 'OK')}</button></div>`).querySelector('[data-x]').onclick = closeModal; return; }
  const up = mode === 'up', rs = mode === 'reset';
  const d = modal(`<h2>${rs ? L('استعادة كلمة المرور', 'Reset password') : up ? L('إنشاء حساب', 'Create account') : L('تسجيل الدخول', 'Sign in')}</h2>
  <p class="mute small" style="margin-top:6px">${esc(reason || L('احفظ سجلاتك وافتحها من أي جهاز.', 'Keep your records and open them on any device.'))}</p>
  ${rs ? '' : `<button class="btn" data-g style="width:100%;margin-top:16px"><svg viewBox="0 0 24 24"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9z"/><path fill="#EA4335" d="M12 4.8c1.7 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>${L('المتابعة بحساب Google', 'Continue with Google')}</button><div class="or">${L('أو بالبريد الإلكتروني', 'or with email')}</div>`}
  <form id="af" novalidate><div class="fields" style="margin-top:0">${up ? `<label class="f"><span>${L('الاسم', 'Name')}</span><input id="a-name" autocomplete="name"></label>` : ''}<label class="f"><span>${L('البريد الإلكتروني', 'Email')}</span><input id="a-mail" type="email" autocomplete="email" dir="ltr" required></label>${rs ? '' : `<label class="f"><span>${L('كلمة المرور', 'Password')}</span><input id="a-pw" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" dir="ltr" required></label>`}</div>
  <div class="err" id="a-err" role="alert"></div>
  <div class="acts"><button class="btn pri" type="submit">${rs ? L('إرسال رابط الاستعادة', 'Send reset link') : up ? L('إنشاء الحساب', 'Create account') : L('دخول', 'Sign in')}</button></div></form>
  <p class="small" style="margin-top:14px;display:flex;gap:16px;flex-wrap:wrap">${up || rs ? `<a href="#" data-m="in">${L('لديك حساب؟ سجّل الدخول', 'Have an account? Sign in')}</a>` : `<a href="#" data-m="up">${L('حساب جديد', 'Create an account')}</a><a href="#" data-m="reset">${L('نسيت كلمة المرور؟', 'Forgot password?')}</a>`}</p>`);
  const err = d.querySelector('#a-err');
  d.querySelectorAll('[data-m]').forEach(a => a.onclick = e => { e.preventDefault(); authDialog(reason, a.dataset.m); });
  const g = d.querySelector('[data-g]'); if (g) g.onclick = async () => { err.textContent = ''; try { await S.signInGoogle(); closeModal(); toast(L('تم تسجيل الدخول', 'Signed in')); } catch (e) { err.textContent = authErr(e); } };
  d.querySelector('#af').onsubmit = async e => {
    e.preventDefault(); err.textContent = '';
    const mail = d.querySelector('#a-mail').value.trim(), pw = d.querySelector('#a-pw')?.value || '';
    const btn = d.querySelector('[type=submit]'); btn.disabled = true;
    try {
      if (rs) { await S.resetPw(mail); err.style.color = 'var(--green)'; err.textContent = L('أرسلنا رابط الاستعادة إلى بريدك.', 'We sent a reset link to your email.'); }
      else if (up) { if (pw.length < 8) throw { code: 'auth/weak-password' }; await S.signUp(mail, pw, d.querySelector('#a-name').value.trim()); closeModal(); toast(L('تم إنشاء الحساب', 'Account created')); }
      else { await S.signIn(mail, pw); closeModal(); toast(L('تم تسجيل الدخول', 'Signed in')); }
    } catch (x) { err.style.color = ''; err.textContent = authErr(x); }
    btn.disabled = false;
  };
}
function userMenu() {
  const u = S.currentUser();
  const d = modal(`<h2>${esc(u.displayName || L('حسابي', 'My account'))}</h2><p class="mute" dir="ltr" style="text-align:${rtl ? 'right' : 'left'}">${esc(u.email || '')}</p><div class="acts"><a class="btn pri" href="${B}records.html">${L('سجلاتي', 'My records')}</a><button class="btn" data-o>${L('تسجيل الخروج', 'Sign out')}</button></div>`);
  d.querySelector('[data-o]').onclick = async () => { await S.signOut(); closeModal(); toast(L('تم تسجيل الخروج', 'Signed out')); if (page === 'records') location.reload(); };
}

/* ---------- home ---------- */
if (page === 'home') {
  const main = document.getElementById('main');
  top.insertAdjacentHTML('beforeend', `<div class="wrap hero"><div class="hl"><h1>${L('أدوات الجودة وسلامة الغذاء', 'Quality and food safety tools')}</h1><p class="sub">${L('HACCP، الحساسية، المعاينة، خرائط التحكم، والإجراءات التصحيحية في مكان واحد. اعمل مباشرة في المتصفح واحفظ سجلاتك في حسابك.', 'HACCP, allergens, sampling, control charts and corrective action in one place. Work in the browser and keep your records in your account.')}</p></div><div class="hr"><label class="find"><span class="sr">${L('ابحث عن أداة', 'Find a tool')}</span><input id="q" type="search" placeholder="${L('ابحث: HACCP، AQL، باريتو…', 'Search: HACCP, AQL, Pareto…')}" autocomplete="off"></label><span class="mute2">${L('الأكثر استخدامًا', 'Most used')}</span><div class="quick">${['haccp', 'aql', 'spc', 'ncr', 'eightd'].map(id => { const t = tool(id); return `<a href="tools/${id}.html">${esc(t.ab === '8D' ? '8D' : id === 'ncr' ? 'NCR / CAPA' : id === 'spc' ? 'SPC · Cpk' : t.ab)}</a>`; }).join('')}</div></div></div><div class="strip" aria-hidden="true"><svg id="strip"></svg></div>`);
  main.innerHTML = `<div class="wrap sheet" id="tools">${CATS.map(c => `<section class="cat" data-cat="${c.id}"><h2>${L(c.ar, c.en)}</h2><div class="cards">${TOOLS.filter(t => t.cat === c.id).map(t => `<a class="card" href="tools/${t.id}.html" data-s="${esc((t.ar + ' ' + t.en + ' ' + t.ab + ' ' + t.std).toLowerCase())}"><span class="ab${t.ab.length > 4 ? ' sm' : ''}" dir="ltr">${esc(t.ab)}</span><span class="tx"><b>${esc(tname(t))}</b><span>${esc(L(t.dar, t.den))}</span><small dir="ltr">${esc(t.std)}</small></span></a>`).join('')}</div></section>`).join('')}<p class="mute none" hidden>${L('لا توجد أداة بهذا الاسم.', 'No tool matches that search.')}</p>
  <section class="acctband"><div><h2>${L('سجلاتك محفوظة في حسابك', 'Your records stay in your account')}</h2><p class="mute">${L('سجّل الدخول بالبريد أو بحساب Google، واحفظ تحليل HACCP أو تقرير 8D أو قائمة التدقيق، ثم افتحها لاحقًا من أي جهاز. كل حساب يرى سجلاته فقط.', 'Sign in with email or Google, save a HACCP study, an 8D or an audit checklist, and reopen it from any device. Each account sees only its own records.')}</p></div><div class="acts2"><button class="btn pri" id="join">${L('إنشاء حساب مجاني', 'Create a free account')}</button><a class="btn" href="records.html">${L('سجلاتي', 'My records')}</a></div></section></div>`;
  document.getElementById('join').onclick = async () => { await S.init(); S.currentUser() ? location.href = 'records.html' : authDialog(null, 'up'); };
  const q = document.getElementById('q');
  q.oninput = () => { const v = q.value.trim().toLowerCase(); let any = 0; main.querySelectorAll('.card').forEach(c => { const ok = !v || c.dataset.s.includes(v); c.hidden = !ok; any += ok; }); main.querySelectorAll('.cat').forEach(s => s.hidden = ![...s.querySelectorAll('.card')].some(c => !c.hidden)); main.querySelector('.none').hidden = !!any; };
  // control-chart strip
  const sv = document.getElementById('strip');
  const pts = []; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 64; i++) { const g = (rnd() + rnd() + rnd() + rnd() - 2) * 1.25; pts.push(i === 46 ? 3.4 : g); }
  const draw = () => {
    const W = sv.clientWidth, H = sv.clientHeight, pad = 16, y = v => H / 2 - v / 4 * (H / 2 - 12), x = i => pad + i * (W - 2 * pad) / (pts.length - 1);
    sv.innerHTML = `<line x1="0" x2="${W}" y1="${y(3)}" y2="${y(3)}" stroke="rgba(255,255,255,.35)" stroke-dasharray="5 5"/><line x1="0" x2="${W}" y1="${y(-3)}" y2="${y(-3)}" stroke="rgba(255,255,255,.35)" stroke-dasharray="5 5"/><line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="rgba(255,255,255,.22)"/><polyline fill="none" stroke="#9ccfd9" stroke-width="1.6" points="${pts.map((p, i) => x(i) + ',' + y(p)).join(' ')}"/>${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p)}" r="${p > 3 ? 5 : 2.6}" fill="${p > 3 ? '#ef7a62' : '#d6ecf0'}"/>`).join('')}<circle cx="${x(46)}" cy="${y(3.4)}" r="10" fill="none" stroke="#ef7a62" stroke-width="1.5"/>`;
  };
  new ResizeObserver(draw).observe(sv);
}

/* ---------- records ---------- */
if (page === 'records') {
  const main = document.getElementById('main');
  top.insertAdjacentHTML('beforeend', `<div class="wrap thead"><div class="crumb"><a href="index.html">Qualimor</a></div><h1>${L('سجلاتي', 'My records')}</h1><p class="std" id="who"></p></div>`);
  main.innerHTML = `<div class="wrap sheet"><div class="rfil noprint"><label class="f"><span>${L('بحث', 'Search')}</span><input id="rq" type="search"></label><label class="f"><span>${L('الأداة', 'Tool')}</span><select id="rt"><option value="">${L('كل الأدوات', 'All tools')}</option>${TOOLS.map(t => `<option value="${t.id}">${esc(tname(t))}</option>`).join('')}</select></label></div><div id="rl" class="sec"><p class="mute">${L('جارٍ التحميل…', 'Loading…')}</p></div></div>`;
  let all = [];
  const who = document.getElementById('who'), rl = document.getElementById('rl');
  const paint = () => {
    const v = document.getElementById('rq').value.trim().toLowerCase(), tt = document.getElementById('rt').value;
    const list = all.filter(r => (!tt || r.tool === tt) && (!v || (r.title || '').toLowerCase().includes(v)));
    if (!all.length) { rl.innerHTML = `<div class="panel"><h3>${L('لا توجد سجلات بعد', 'No records yet')}</h3><p class="mute" style="margin-top:6px">${L('افتح أي أداة، أكمل البيانات، ثم اضغط «حفظ».', 'Open any tool, fill it in, then press Save.')}</p><p style="margin-top:14px"><a class="btn pri" href="index.html#tools">${L('تصفح الأدوات', 'Browse tools')}</a></p></div>`; return; }
    rl.innerHTML = `<table class="g stack"><thead><tr><th>${L('السجل', 'Record')}</th><th>${L('الأداة', 'Tool')}</th><th>${L('مكان الحفظ', 'Saved in')}</th><th>${L('آخر تعديل', 'Last edited')}</th><th></th></tr></thead><tbody>${list.map(r => { const t = tool(r.tool); return `<tr><td><a href="tools/${esc(r.tool)}.html?r=${encodeURIComponent(r.id)}"><b>${esc(r.title || L('بدون عنوان', 'Untitled'))}</b></a></td><td>${t ? esc(tname(t)) : esc(r.tool)}</td><td><span class="tag ${r.where === 'cloud' ? 'green' : ''}">${r.where === 'cloud' ? L('حسابك', 'Your account') : L('هذا الجهاز', 'This device')}</span></td><td class="nowrap num">${new Date(r.updatedAt).toLocaleString(rtl ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</td><td class="c"><button class="btn sm ghost del" data-d="${esc(r.id)}" aria-label="${L('حذف', 'Delete')}">${icon.del}</button></td></tr>`; }).join('')}</tbody></table>${list.length ? '' : `<p class="mute" style="margin-top:12px">${L('لا نتائج مطابقة.', 'Nothing matches.')}</p>`}`;
  };
  const load = async () => {
    const u = S.currentUser();
    who.innerHTML = u ? `${L('مسجل باسم', 'Signed in as')} <span dir="ltr">${esc(u.email)}</span>` : `${L('السجلات أدناه محفوظة على هذا الجهاز فقط.', 'The records below are saved on this device only.')} <a href="#" id="si" style="color:#fff">${L('سجّل الدخول لحفظها في حسابك.', 'Sign in to keep them in your account.')}</a>`;
    const si = document.getElementById('si'); if (si) si.onclick = e => { e.preventDefault(); authDialog(); };
    try { all = await S.listRecords(); } catch (e) { all = []; rl.innerHTML = `<p class="err">${L('تعذر تحميل السجلات.', 'Could not load records.')}</p>`; return; }
    paint();
  };
  document.getElementById('rq').oninput = paint; document.getElementById('rt').onchange = paint;
  rl.addEventListener('click', async e => { const b = e.target.closest('[data-d]'); if (!b) return; if (!await ask(L('حذف هذا السجل نهائيًا؟', 'Delete this record permanently?'), L('حذف', 'Delete'))) return; await S.deleteRecord(b.dataset.d); all = all.filter(r => r.id !== b.dataset.d); paint(); toast(L('تم الحذف', 'Deleted')); });
  S.onUser(() => load());
}

/* ---------- tool page ---------- */
if (page === 'tool') {
  const id = document.body.dataset.tool, T = tool(id), cat = CATS.find(c => c.id === T.cat);
  document.title = `${tname(T)} · Qualimor`;
  top.insertAdjacentHTML('beforeend', `<div class="wrap thead"><div class="crumb"><a href="${B}index.html#tools">${L('الأدوات', 'Tools')}</a> / ${esc(L(cat.ar, cat.en))}</div><h1>${esc(tname(T))}</h1><p class="std" dir="auto">${esc(L(T.dar, T.den))} <span dir="ltr">${esc(T.std)}</span></p>
  <div class="tbar"><label class="sr" for="rtitle">${L('اسم السجل', 'Record name')}</label><input id="rtitle" placeholder="${L('اسم السجل', 'Record name')}"><button class="btn pri" id="bsave">${icon.save}${L('حفظ', 'Save')}</button><button class="btn" id="bnew">${icon.plus}${L('سجل جديد', 'New')}</button><button class="btn" id="bprint">${icon.print}${L('طباعة / PDF', 'Print / PDF')}</button><span class="svst" id="svst"></span></div></div>`);
  const main = document.getElementById('main');
  main.innerHTML = `<div class="wrap sheet"><div class="phead"><b>Qualimor</b><span id="ph"></span></div><div id="tool"></div></div>`;
  const host = document.getElementById('tool'), titleEl = document.getElementById('rtitle'), st8 = document.getElementById('svst');
  const DK = 'qm:draft:' + id;
  let mod, state, rec = { tool: id, id: null, title: '' }, dirty = false, tmr;
  const setStatus = t => { st8.textContent = t; };
  const ph = () => { document.getElementById('ph').textContent = `${tname(T)} — ${rec.title || ''} — ${today()}`; };
  const saveDraft = () => { try { localStorage.setItem(DK, JSON.stringify({ rec: { id: rec.id, title: rec.title }, state })); } catch (e) {} };
  const ctx = {
    get st() { return state; },
    changed() { dirty = true; if (state.__sample) { state.__sample = false; const n = host.querySelector('.sample'); n && n.remove(); } setStatus(L('تعديلات غير محفوظة', 'Unsaved changes')); clearTimeout(tmr); tmr = setTimeout(saveDraft, 400); },
    title: () => rec.title || tname(T)
  };
  const mount = () => { host.innerHTML = ''; if (state.__sample) host.insertAdjacentHTML('afterbegin', `<p class="sample">${L('بيانات توضيحية لتجربة الأداة. اضغط «سجل جديد» للبدء من الصفر.', 'Example data to show the tool working. Press New to start from scratch.')}</p>`); const box = document.createElement('div'); host.append(box); mod.render(box, ctx); titleEl.value = rec.title; ph(); };
  titleEl.oninput = () => { rec.title = titleEl.value; ph(); ctx.changed(); };
  document.getElementById('bsave').onclick = async () => {
    if (!rec.title.trim()) { rec.title = `${tname(T)} ${today()}`; titleEl.value = rec.title; }
    await S.init();
    if (S.configured && S.cloudReady() && !S.currentUser() && !rec.id) { authDialog(L('سجّل الدخول ليُحفظ هذا السجل في حسابك.', 'Sign in to keep this record in your account.')); return; }
    try {
      const st = JSON.parse(JSON.stringify(state)); delete st.__sample;
      const r = await S.saveRecord({ id: rec.id, tool: id, title: rec.title, state: st });
      rec.id = r.id; dirty = false; saveDraft();
      history.replaceState(null, '', location.pathname + '?r=' + encodeURIComponent(r.id) + location.hash);
      setStatus(r.where === 'cloud' ? L('محفوظ في حسابك', 'Saved to your account') : L('محفوظ على هذا الجهاز', 'Saved on this device'));
      toast(r.where === 'cloud' ? L('تم الحفظ في حسابك', 'Saved to your account') : L('تم الحفظ على هذا الجهاز', 'Saved on this device'));
    } catch (e) { toast(L('تعذر الحفظ. تحقق من الاتصال وحاول مرة أخرى.', 'Could not save. Check your connection and try again.')); }
  };
  document.getElementById('bnew').onclick = async () => {
    if (dirty && !await ask(L('بدء سجل جديد؟ التعديلات غير المحفوظة ستُفقد.', 'Start a new record? Unsaved changes will be lost.'), L('سجل جديد', 'New record'))) return;
    state = mod.blank(); rec = { tool: id, id: null, title: '' }; dirty = false; saveDraft(); history.replaceState(null, '', location.pathname); setStatus(''); mount();
  };
  document.getElementById('bprint').onclick = () => { try { window.print(); } catch (e) { toast(L('الطباعة غير متاحة هنا', 'Printing is not available here')); } };
  window.addEventListener('beforeunload', e => { if (dirty) saveDraft(); });

  (async () => {
    mod = (await import(`./tools/${id}.js`)).default;
    const rid = new URLSearchParams(location.search).get('r');
    if (rid) {
      await S.init();
      let r = null; try { r = await S.getRecord(rid); } catch (e) {}
      if (r) { state = r.state; rec = { tool: id, id: r.id, title: r.title }; setStatus(r.id.startsWith('l_') ? L('محفوظ على هذا الجهاز', 'Saved on this device') : L('محفوظ في حسابك', 'Saved to your account')); }
      else toast(L('تعذر فتح السجل. سجّل الدخول بالحساب الذي حفظه.', 'Could not open the record. Sign in with the account that saved it.'));
    }
    if (!state) { try { const d = JSON.parse(localStorage.getItem(DK) || 'null'); if (d && d.state) { state = d.state; rec = { tool: id, id: d.rec.id, title: d.rec.title || '' }; } } catch (e) {} }
    if (!state) { state = mod.sample(); state.__sample = true; }
    mount();
  })();
}
}
