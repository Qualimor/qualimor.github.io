import { L, esc, form, icon } from '../core.js';

const W = (a, ev = '', ok = false) => ({ a, ev, ok });
export default {
  blank: () => ({ problem: '', whys: [W('')], root: '', action: '', owner: '', due: '' }),
  sample: () => ({
    problem: L('ارتفاع العد الكلي للبكتيريا في دفعة آيس كريم الفانيليا 0412', 'High total plate count in vanilla ice cream batch 0412'),
    whys: [
      W(L('الخليط تلوث بعد البسترة', 'The mix was contaminated after pasteurisation'), L('عينة ما بعد البسترة سليمة، وعينة خزان الإنضاج مرتفعة', 'Post-pasteuriser sample clean, ageing tank sample high'), true),
      W(L('خزان الإنضاج رقم 2 لم يكن نظيفًا', 'Ageing tank 2 was not clean'), L('مسحة ATP للخزان 850 RLU (الحد 150)', 'ATP swab 850 RLU (limit 150)'), true),
      W(L('دورة التنظيف المكاني CIP لم تكتمل', 'The CIP cycle did not complete'), L('سجل CIP: مرحلة القلوي 4 دقائق بدل 15', 'CIP log: caustic step 4 min instead of 15'), true),
      W(L('المشغل أوقف الدورة يدويًا لبدء الإنتاج', 'The operator stopped the cycle manually to start production'), L('مقابلة المشغل + سجل الإنذارات', 'Operator interview + alarm log'), true),
      W(L('نظام CIP يسمح بالإيقاف اليدوي دون اعتماد أو إنذار', 'The CIP system allows a manual stop with no approval or alarm'), L('مراجعة إعدادات PLC', 'PLC settings review'), true)
    ],
    root: L('نظام CIP يسمح بإيقاف الدورة يدويًا دون اعتماد، ولا يمنع تشغيل الخزان بعد دورة ناقصة', 'The CIP system allows a manual stop without approval and does not block a tank after an incomplete cycle'),
    action: L('قفل برمجي يمنع استخدام الخزان قبل اكتمال الدورة، واعتماد المشرف لأي إيقاف', 'Software interlock blocking the tank until the cycle completes; supervisor approval for any stop'),
    owner: L('مدير الصيانة', 'Maintenance manager'), due: ''
  }),
  render(el, ctx) {
    const st = ctx.st;
    el.innerHTML = `<label class="f" style="max-width:760px"><span>${L('المشكلة كما لوحظت', 'Problem as observed')}</span><textarea id="wp" rows="2">${esc(st.problem)}</textarea></label>
    <div class="cols r sec"><section><h2>${L('سلسلة الأسباب', 'Why chain')}</h2><p class="lead">${L('كل إجابة يجب أن يدعمها دليل. توقف عندما تصل إلى سبب في النظام يمكن إصلاحه.', 'Back each answer with evidence. Stop at a cause in the system that you can fix.')}</p><div id="wl"></div><p class="noprint" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn sm" id="wadd">${icon.plus}${L('لماذا التالية', 'Next why')}</button></p></section>
    <section><h2>${L('اختبار «لذلك» العكسي', 'Reverse "therefore" check')}</h2><p class="lead">${L('اقرأ السلسلة من الجذر إلى المشكلة؛ إذا لم تبدُ كل جملة منطقية فالسلسلة ضعيفة.', 'Read from the root to the problem; if a step does not follow, the chain is weak.')}</p><ol class="rev" id="wr"></ol></section></div>
    <section class="sec"><h2>${L('السبب الجذري والإجراء', 'Root cause and action')}</h2><div class="panel" id="wf"></div></section>`;
    const wl = el.querySelector('#wl');
    const chain = () => {
      wl.innerHTML = st.whys.map((w, i) => `<div class="why" data-i="${i}"><div class="wq"><span class="wn">${i + 1}</span><span>${L('لماذا', 'Why did')} <b>${esc(i ? st.whys[i - 1].a || '…' : st.problem || L('المشكلة', 'the problem'))}</b>${L('؟', ' happen?')}</span></div><div class="fields"><label class="f wide"><span>${L('لأن', 'Because')}</span><textarea rows="2" data-k="a">${esc(w.a)}</textarea></label><label class="f"><span>${L('الدليل', 'Evidence')}</span><input data-k="ev" value="${esc(w.ev)}"></label><label class="chk"><input type="checkbox" data-k="ok"${w.ok ? ' checked' : ''}> ${L('تم التحقق', 'Verified')}</label></div>${i === st.whys.length - 1 && i > 0 ? `<button class="btn sm ghost del noprint" data-del>${icon.del}${L('حذف', 'Remove')}</button>` : ''}</div>`).join('');
      el.querySelector('#wadd').disabled = st.whys.length >= 7;
    };
    const rev = () => {
      const a = st.whys.map(w => w.a).filter(Boolean);
      el.querySelector('#wr').innerHTML = a.length ? [...a].reverse().map((x, i, arr) => `<li>${esc(x)}${i < arr.length - 1 ? ` <span class="mute">${L('← لذلك', '→ therefore')}</span>` : ` <span class="mute">${L('← لذلك', '→ therefore')}</span> <b>${esc(st.problem)}</b>`}</li>`).join('') : `<li class="mute">${L('أكمل السلسلة أولًا.', 'Complete the chain first.')}</li>`;
      const unv = st.whys.filter(w => w.a && !w.ok).length;
      el.querySelector('#wr').insertAdjacentHTML('beforeend', unv ? `<li class="warn"><span class="tag amber">${unv} ${L('إجابة بدون تحقق', 'unverified answer(s)')}</span></li>` : '');
    };
    wl.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; const i = +e.target.closest('.why').dataset.i; st.whys[i][k] = k === 'ok' ? e.target.checked : e.target.value; ctx.changed(); rev(); if (k === 'a') { const nx = wl.querySelector(`.why[data-i="${i + 1}"] .wq b`); if (nx) nx.textContent = e.target.value || '…'; } });
    wl.addEventListener('click', e => { if (e.target.closest('[data-del]')) { st.whys.pop(); chain(); rev(); ctx.changed(); } });
    el.querySelector('#wadd').onclick = () => { if (st.whys.length < 7) { st.whys.push(W('')); chain(); rev(); ctx.changed(); wl.querySelector('.why:last-child textarea').focus(); } };
    el.querySelector('#wp').oninput = e => { st.problem = e.target.value; ctx.changed(); rev(); const b = wl.querySelector('.why[data-i="0"] .wq b'); if (b) b.textContent = st.problem || L('المشكلة', 'the problem'); };
    form(el.querySelector('#wf'), [{ k: 'root', label: L('السبب الجذري', 'Root cause'), type: 'area', wide: true }, { k: 'action', label: L('الإجراء التصحيحي', 'Corrective action'), type: 'area', wide: true }, { k: 'owner', label: L('المسؤول', 'Owner') }, { k: 'due', label: L('الموعد', 'Due date'), type: 'date' }], st, () => ctx.changed());
    chain(); rev();
  }
};
