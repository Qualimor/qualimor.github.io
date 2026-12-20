import { L, lang, esc, ask, toast } from './core.js';
import { EXAM_API, SIGNER } from './exam-config.js';

const main = document.getElementById('main'), top = document.getElementById('top');
const KEY = 'qm:exam';
const SERIES = 'How to Be a Quality Engineer';
let S = null, tick = 0, sending = false;
let info = { questions: 30, minutes: 30, passPercent: 70, maxAttempts: 3 };

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
const keep = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) {} };

async function api(body, tries = 1) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(EXAM_API, { method: 'POST', credentials: 'omit', body: JSON.stringify({ ...body, lang }) });
      return await r.json();
    } catch (e) {
      if (i + 1 >= tries) return { ok: false, net: true, error: L('تعذر الاتصال بالخادم. تحقق من الإنترنت وحاول مرة أخرى.', 'Could not reach the server. Check your connection and try again.') };
      await new Promise(f => setTimeout(f, 1500 * (i + 1)));
    }
  }
}

/* ---------- start ---------- */
top.insertAdjacentHTML('beforeend', `<div class="wrap thead xhead"><h1>${L('اختبار مهندس الجودة', 'Quality Engineer Exam')}</h1><p>${L('الاختبار النهائي لسلسلة الثلاثين يومًا، وشهادة اجتياز باسمك.', 'The final exam for the 30-day series, with a certificate in your name.')}</p></div>`);
const head = top.querySelector('.xhead');

function rules() {
  const a = info.maxAttempts;
  return [
    L(`${info.questions} سؤالًا، سؤال من كل يوم في السلسلة، وتختلف الأسئلة من شخص لآخر.`, `${info.questions} questions, one from each day of the series. Every candidate gets a different set.`),
    L(`المدة ${info.minutes} دقيقة، ويُسلَّم الاختبار تلقائيًا عند انتهائها.`, `You have ${info.minutes} minutes. The exam submits itself when time runs out.`),
    L(`درجة النجاح ${info.passPercent}%.`, `The pass mark is ${info.passPercent}%.`),
    a ? L(`لكل بريد إلكتروني ${a} محاولات، وتُحسب المحاولة بمجرد البدء.`, `Each email has ${a} attempts. An attempt counts once you start it.`) : '',
    info.langs ? L('الأسئلة متاحة بالعربية والإنجليزية.', 'Questions are available in Arabic and English.') : L('الأسئلة باللغة العربية.', 'Questions are in Arabic.')
  ].filter(Boolean).map(t => `<li>${t}</li>`).join('');
}

function intro() {
  head.hidden = false;
  main.innerHTML = `<div class="wrap xwrap sheet"><div class="xintro"><section><h2>${L('قبل أن تبدأ', 'Before you start')}</h2><ul class="xrules">${rules()}</ul></section>
  <form class="panel xform" novalidate><label class="f"><span>${L('الاسم الكامل كما سيظهر على الشهادة', 'Full name as it should appear on the certificate')}</span><input name="name" autocomplete="name" maxlength="60"></label>
  <label class="f"><span>${L('البريد الإلكتروني', 'Email')}</span><input name="email" type="email" autocomplete="email" dir="ltr" maxlength="120"></label>
  <fieldset class="xlang"${info.langs ? '' : ' hidden'}><legend>${L('لغة الأسئلة', 'Question language')}</legend>${[['ar', 'العربية'], ['en', 'English']].map(([v, n]) => `<label lang="${v}"><input type="radio" name="ql" value="${v}"${v === lang ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
  <button class="btn pri" type="submit">${L('ابدأ الاختبار', 'Start the exam')}</button><div class="err" role="alert"></div></form></div>
  <section class="xverify"><h2>${L('التحقق من شهادة', 'Verify a certificate')}</h2><form novalidate><input name="cert" dir="ltr" placeholder="QM-XXXXXXXX" aria-label="${L('رقم الشهادة', 'Certificate number')}"><button class="btn">${L('تحقق', 'Verify')}</button></form><output></output></section></div>`;
  const f = main.querySelector('.xform'), err = f.querySelector('.err'), v = main.querySelector('.xverify form'), out = main.querySelector('.xverify output');
  const key = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  f.onsubmit = async e => {
    e.preventDefault();
    const b = f.querySelector('button'), label = b.textContent; b.disabled = true; b.textContent = L('جارٍ تجهيز الأسئلة…', 'Preparing your questions…'); err.textContent = '';
    const r = await api({ action: 'start', name: f.elements.name.value, email: f.elements.email.value, key }, 3);
    b.disabled = false; b.textContent = label;
    if (!r.ok) { err.textContent = r.error; return; }
    S = { id: r.id, q: r.questions, a: r.questions.map(() => -1), i: 0, lang: f.elements.ql.value, ui: lang, end: Date.now() + r.seconds * 1000 };
    keep(S); run();
  };
  const check = async cert => {
    out.textContent = L('جارٍ التحقق…', 'Checking…');
    const r = await api({ action: 'verify', cert }, 2);
    out.innerHTML = r.ok ? `<span class="tag green">${L('شهادة صحيحة', 'Valid certificate')}</span> <bdi>${esc(r.name)}</bdi>، <span dir="ltr">${r.score}/${r.total}</span>، <span dir="ltr">${esc(r.date)}</span>` : `<span class="err">${esc(r.error)}</span>`;
  };
  v.onsubmit = e => { e.preventDefault(); check(v.cert.value); };
  const c = new URLSearchParams(location.search).get('verify');
  if (c) { v.cert.value = c; check(c); }
}

/* ---------- run ---------- */
const left = () => Math.max(0, Math.round((S.end - Date.now()) / 1000));
function run() {
  head.hidden = true;
  main.innerHTML = `<div class="xbar"><div class="wrap xwrap"><span id="xn"></span><span class="xtime" role="timer" aria-label="${L('الوقت المتبقي', 'Time left')}"></span></div><div class="xprog"><i></i></div></div>
  <div class="wrap xwrap sheet xrun"><section class="xq"></section><aside class="xmap"><h3></h3><div class="xdots">${S.q.map((_, i) => `<button type="button" data-i="${i}">${i + 1}</button>`).join('')}</div><button class="btn" data-end>${L('تسليم الاختبار', 'Submit exam')}</button></aside></div>`;
  main.querySelector('.xdots').onclick = e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); };
  main.querySelector('[data-end]').onclick = finish;
  question(); clock(); clearInterval(tick); tick = setInterval(clock, 500);
  window.scrollTo(0, 0);
}
function clock() {
  const s = left(), t = main.querySelector('.xtime'); if (!t) return;
  t.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  t.classList.toggle('low', s <= 120);
  if (!s) submit();
}
function go(i) { S.i = i; keep(S); question(); main.querySelector('.xq h2').focus({ preventScroll: true }); if (main.querySelector('.xq').getBoundingClientRect().top < 60) window.scrollTo(0, 0); }
function paint() {
  const done = S.a.filter(x => x >= 0).length;
  main.querySelector('#xn').textContent = L(`سؤال ${S.i + 1} من ${S.q.length}`, `Question ${S.i + 1} of ${S.q.length}`);
  main.querySelector('.xprog i').style.width = `${done / S.q.length * 100}%`;
  main.querySelector('.xmap h3').textContent = L(`أجبت عن ${done} من ${S.q.length}`, `${done} of ${S.q.length} answered`);
  main.querySelectorAll('.xdots button').forEach((b, i) => { b.classList.toggle('on', S.a[i] >= 0); i === S.i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
}
function question() {
  const raw = S.q[S.i], en = S.lang === 'en' && raw.te, q = en ? { t: raw.te, o: raw.oe } : raw, last = S.i === S.q.length - 1, host = main.querySelector('.xq');
  host.innerHTML = `<h2 tabindex="-1" id="xt" lang="${en ? 'en' : 'ar'}" dir="${en ? 'ltr' : 'rtl'}">${esc(q.t)}</h2><div class="xo" lang="${en ? 'en' : 'ar'}" dir="${en ? 'ltr' : 'rtl'}" role="radiogroup" aria-labelledby="xt">${q.o.map((o, i) => `<label><input type="radio" name="o" value="${i}"${S.a[S.i] === i ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>
  <div class="xnav"><button class="btn" data-p${S.i ? '' : ' disabled'}>${L('السابق', 'Previous')}</button><button class="btn pri" data-n>${last ? L('تسليم الاختبار', 'Submit exam') : L('التالي', 'Next')}</button></div>`;
  host.querySelector('.xo').onchange = e => { S.a[S.i] = +e.target.value; keep(S); paint(); };
  host.querySelector('[data-p]').onclick = () => go(S.i - 1);
  host.querySelector('[data-n]').onclick = () => last ? finish() : go(S.i + 1);
  paint();
}
async function finish() {
  const miss = S.a.filter(x => x < 0).length;
  if (await ask(miss ? L(`بقي ${miss} بدون إجابة. هل تريد التسليم؟`, `${miss} still unanswered. Submit anyway?`) : L('هل تريد تسليم الاختبار؟', 'Submit the exam?'), L('تسليم', 'Submit'))) submit();
}
async function submit() {
  if (sending) return; sending = true; clearInterval(tick);
  document.getElementById('qm-modal')?.classList.remove('on');
  main.innerHTML = `<div class="wrap xwrap sheet"><p role="status">${L('جارٍ تصحيح الاختبار…', 'Marking your exam…')}</p></div>`;
  const r = await api({ action: 'submit', id: S.id, answers: S.a }, 4); sending = false;
  if (r.ok) { keep(null); S = null; return result(r); }
  main.innerHTML = `<div class="wrap xwrap sheet"><h2>${L('لم يكتمل التسليم', 'Your exam was not submitted')}</h2><p class="err">${esc(r.error)}</p><p>${L('إجاباتك محفوظة على هذا الجهاز.', 'Your answers are saved on this device.')}</p><div class="xacts"><button class="btn pri" data-r>${L('إعادة التسليم', 'Submit again')}</button>${r.net ? '' : `<button class="btn" data-x>${L('العودة إلى البداية', 'Back to start')}</button>`}</div></div>`;
  main.querySelector('[data-r]').onclick = submit;
  const x = main.querySelector('[data-x]'); if (x) x.onclick = () => { keep(null); S = null; intro(); };
}

/* ---------- result and certificate ---------- */
async function result(r) {
  head.hidden = true;
  const title = r.passed ? L('مبروك، اجتزت الاختبار', 'Congratulations, you passed') : r.late ? L('وصل التسليم بعد انتهاء الوقت', 'Your exam arrived after time ran out') : L('لم تجتز الاختبار هذه المرة', 'You did not pass this time');
  main.innerHTML = `<div class="wrap xwrap sheet"><div class="xres"><div class="xscore ${r.passed ? 'ok' : 'no'}">${r.score}<small> / ${r.total}</small></div><div><h2 tabindex="-1">${title}</h2><p class="mute" style="margin-top:8px">${L(`نسبتك ${r.percent}%، ودرجة النجاح ${r.passPercent}%.`, `You scored ${r.percent}%. The pass mark is ${r.passPercent}%.`)}</p></div></div>
  ${r.passed ? `<section class="xcert"><canvas width="2480" height="1754" role="img" aria-label="${L('شهادة اجتياز باسم', 'Certificate for')} ${esc(r.name)}"></canvas><div class="xacts"><button class="btn pri" data-d>${L('تنزيل الشهادة', 'Download certificate')}</button><button class="btn" data-p>${L('طباعة أو حفظ PDF', 'Print or save as PDF')}</button></div></section>` : ''}
  ${r.review.length ? `<section class="xrev"><h2>${L('راجع هذه الأيام', 'Review these days')}</h2><p class="mute">${L('أيام السلسلة التي أخطأت في أسئلتها أو تركتها.', 'Days of the series where you missed the question.')}</p><ul>${r.review.map(d => `<li><b>${L('اليوم', 'Day')} ${d.day}</b><span>${esc(L(d.title, d.titleEn || d.title))}</span></li>`).join('')}</ul></section>` : ''}
  <div class="xacts"><button class="btn" data-x>${L('العودة إلى صفحة الاختبار', 'Back to the exam page')}</button></div></div>`;
  window.scrollTo(0, 0); main.querySelector('h2').focus({ preventScroll: true });
  main.querySelector('[data-x]').onclick = () => { history.replaceState(null, '', location.pathname); intro(); };
  if (!r.passed) return;
  const c = main.querySelector('canvas'); await certificate(c, r);
  main.querySelector('[data-d]').onclick = () => c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `QUALIMOR-${r.cert}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast(L('تم تنزيل الشهادة', 'Certificate downloaded')); }, 'image/png');
  main.querySelector('[data-p]').onclick = () => window.print();
}

export async function certificate(c, r) {
  const F = "'IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif", petrol = '#0b4a57', red = '#c8402a', ink = '#0f1c22', mute = '#55656c';
  try { await Promise.all(['400', '500', '600', '700'].map(w => document.fonts.load(`${w} 60px 'IBM Plex Sans Arabic'`, 'شهادة Aa'))); } catch (e) {}
  const x = c.getContext('2d'), W = 2480, H = 1754, R = 2180;
  const text = (s, px, py, size, weight, color, align = 'center', dir = 'rtl') => { x.font = `${weight} ${size}px ${F}`; x.fillStyle = color; x.textAlign = align; x.direction = dir; x.fillText(s, px, py); };
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.fillStyle = petrol; x.fillRect(0, 0, W, 300);
  x.strokeStyle = petrol; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
  // logo
  x.save(); x.translate(300, 86); x.scale(4, 4); x.lineCap = x.lineJoin = 'round'; x.lineWidth = 3.2;
  x.strokeStyle = '#fff'; x.beginPath(); x.arc(14.5, 15, 8, 0, 7); x.stroke();
  x.strokeStyle = '#ef7a62'; x.beginPath(); x.moveTo(13.5, 15.5); x.lineTo(16.8, 18.8); x.lineTo(26.5, 9.5); x.stroke(); x.restore();
  text('QUALIMOR', 440, 178, 92, 700, '#fff', 'left', 'ltr');
  text('شهادة اجتياز', R, 150, 76, 700, '#fff', 'right');
  text('Certificate of Achievement', R, 220, 42, 400, '#b9d7dd', 'right', 'ltr');
  text('تشهد QUALIMOR بأن', W / 2, 460, 50, 400, mute);
  let size = 150; do { size -= 4; x.font = `700 ${size}px ${F}`; } while (x.measureText(r.name).width > 1860 && size > 60);
  text(r.name, W / 2, 660, size, 700, ink);
  x.fillStyle = red; x.fillRect(W / 2 - 110, 728, 220, 8);
  text('اجتاز بنجاح الاختبار النهائي لسلسلة مهندس الجودة وسلامة الغذاء', W / 2, 860, 54, 500, ink);
  text(`has passed the final exam of the series “${SERIES}”`, W / 2, 940, 42, 400, mute, 'center', 'ltr');
  // score, date, number
  const cells = [['الدرجة', 'Score', `${r.score} / ${r.total}`], ['التاريخ', 'Date', r.date], ['رقم الشهادة', 'Certificate ID', r.cert]];
  cells.forEach((k, i) => { const cx = W - 300 - 313 - i * 627; text(`${k[0]}  ·  ${k[1]}`, cx, 1120, 36, 400, mute); text(k[2], cx, 1200, 66, 600, petrol, 'center', 'ltr'); });
  x.fillStyle = '#d9e2e4'; x.fillRect(300, 1030, W - 600, 3); x.fillRect(300, 1260, W - 600, 3);
  text(SIGNER.ar, R, 1430, 56, 600, ink, 'right'); text(SIGNER.en, R, 1496, 40, 400, mute, 'right', 'ltr'); text('إعداد السلسلة والاختبار', R, 1556, 36, 400, mute, 'right');
  const url = location.hostname && !/^(localhost|127)/.test(location.hostname) ? location.host : 'qualimor.github.io';
  text('للتحقق من الشهادة  ·  Verify at', 300, 1430, 36, 400, mute, 'left'); text(`${url}/exam.html?verify=${r.cert}`, 300, 1490, 38, 500, petrol, 'left', 'ltr');
}

/* ---------- boot ---------- */
(async () => {
  if (!EXAM_API) { head.hidden = false; main.innerHTML = `<div class="wrap xwrap sheet"><h2>${L('الاختبار غير متاح الآن', 'The exam is not available yet')}</h2><p class="mute" style="margin-top:8px">${L('سيُفتح قريبًا.', 'It will open soon.')}</p></div>`; return; }
  S = load();
  if (S && S.q && S.a && S.ui && S.ui !== lang) { S.lang = S.ui = lang; keep(S); }
  if (S && S.q && S.a) return left() ? run() : submit();
  S = null; intro();
  const r = await api({ action: 'info' }, 2);
  if (r.ok) { info = r; const u = main.querySelector('.xrules'); if (u) u.innerHTML = rules(); const g = main.querySelector('.xlang'); if (g) g.hidden = !info.langs; }
})();
