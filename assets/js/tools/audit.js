import { L, esc, form, icon, today, downloadCSV } from '../core.js';

const Q = () => [
  ['4', '4.1', L('هل حُددت القضايا الداخلية والخارجية المؤثرة على نظام سلامة الغذاء وتُراجع دوريًا؟', 'Are internal and external issues affecting the FSMS identified and reviewed?')],
  ['4', '4.2', L('هل حُددت الأطراف المعنية ومتطلباتها ذات الصلة بسلامة الغذاء؟', 'Are interested parties and their food safety requirements identified?')],
  ['4', '4.3', L('هل النطاق موثق ويحدد المنتجات والعمليات ومواقع الإنتاج؟', 'Is the scope documented, naming products, processes and sites?')],
  ['5', '5.1', L('هل تُظهر الإدارة العليا التزامها وتوفر الموارد اللازمة؟', 'Does top management show commitment and provide resources?')],
  ['5', '5.2', L('هل سياسة سلامة الغذاء موثقة ومُبلغة ومفهومة على كل المستويات؟', 'Is the food safety policy documented, communicated and understood?')],
  ['5', '5.3', L('هل عُيّن قائد فريق سلامة الغذاء وحُددت صلاحياته ومسؤولياته؟', 'Is a food safety team leader appointed with defined authority?')],
  ['6', '6.1', L('هل حُددت المخاطر والفرص على مستوى النظام وخُطط للتعامل معها؟', 'Are system-level risks and opportunities identified and addressed?')],
  ['6', '6.2', L('هل أهداف سلامة الغذاء قابلة للقياس ولها خطط ومتابعة؟', 'Are food safety objectives measurable, planned and monitored?')],
  ['6', '6.3', L('هل تُخطط التغييرات على النظام وتُنفذ بطريقة مضبوطة؟', 'Are changes to the FSMS planned and controlled?')],
  ['7', '7.1', L('هل البنية التحتية وبيئة العمل مناسبتان ومُحافظ عليهما؟', 'Are infrastructure and work environment adequate and maintained?')],
  ['7', '7.1.6', L('هل يُقيَّم الموردون ومقدمو الخدمات الخارجية ويُراقبون؟', 'Are external suppliers and service providers evaluated and monitored?')],
  ['7', '7.2', L('هل الكفاءات محددة ومثبتة بسجلات تدريب وتقييم؟', 'Is competence defined and evidenced by training and evaluation records?')],
  ['7', '7.3', L('هل العاملون على وعي بالسياسة ودورهم وأثر عدم الالتزام؟', 'Are staff aware of the policy, their role and the effect of non-compliance?')],
  ['7', '7.4', L('هل الاتصال الداخلي والخارجي فعال، بما فيه المعلومات عبر السلسلة الغذائية؟', 'Is internal and external communication, including along the food chain, effective?')],
  ['7', '7.5', L('هل المعلومات الموثقة مضبوطة ومحدثة ومتاحة في أماكن الاستخدام؟', 'Is documented information controlled, current and available where used?')],
  ['8', '8.2', L('هل البرامج الأولية PRPs منفذة ومناسبة للموقع ومُتحقق منها؟', 'Are PRPs implemented, suited to the site and verified?')],
  ['8', '8.3', L('هل نظام التتبع يربط المواد الواردة بالمنتج النهائي وتم اختباره؟', 'Does traceability link inputs to finished product, and has it been tested?')],
  ['8', '8.4', L('هل الاستعداد للطوارئ والاستجابة لها مخطط ومختبر؟', 'Are emergency preparedness and response planned and tested?')],
  ['8', '8.5.1', L('هل خصائص المواد والمنتج ومخطط التدفق موثقة ومُتحقق منها في الموقع؟', 'Are material and product characteristics and flow diagrams documented and confirmed on site?')],
  ['8', '8.5.2', L('هل يغطي تحليل المخاطر كل الخطوات ويحدد المستويات المقبولة؟', 'Does the hazard analysis cover every step and set acceptable levels?')],
  ['8', '8.5.4', L('هل خطة الرقابة (CCP / OPRP) موثقة بحدود ومراقبة وإجراءات تصحيحية؟', 'Is the hazard control plan (CCP / OPRP) documented with limits, monitoring and corrections?')],
  ['8', '8.7', L('هل أجهزة المراقبة والقياس معايرة ومُتحقق منها؟', 'Are monitoring and measuring devices calibrated and verified?')],
  ['8', '8.8', L('هل أنشطة التحقق مخططة ونتائجها تُحلل؟', 'Are verification activities planned and their results analysed?')],
  ['8', '8.9', L('هل يُتعامل مع المنتجات غير المطابقة، وهل إجراء السحب والاستدعاء مختبر؟', 'Are nonconforming products handled, and is withdrawal / recall tested?')],
  ['9', '9.1', L('هل تُحلل نتائج المراقبة والقياس وتُقيّم أداء النظام؟', 'Are monitoring results analysed to evaluate FSMS performance?')],
  ['9', '9.2', L('هل التدقيق الداخلي مخطط ومنفذ بمدققين محايدين وتُتابع نتائجه؟', 'Are internal audits planned, done by impartial auditors and followed up?')],
  ['9', '9.3', L('هل تُجرى مراجعة الإدارة بمدخلات ومخرجات كاملة وموثقة؟', 'Is management review held with complete, recorded inputs and outputs?')],
  ['10', '10.1', L('هل تُعالج حالات عدم المطابقة بإجراءات تصحيحية فعالة؟', 'Are nonconformities handled with effective corrective action?')],
  ['10', '10.2', L('هل يُحسن النظام ويُحدث باستمرار؟', 'Is the FSMS continually improved and updated?')]
];
const CLN = () => ({ 4: L('سياق المنظمة', 'Context'), 5: L('القيادة', 'Leadership'), 6: L('التخطيط', 'Planning'), 7: L('الدعم', 'Support'), 8: L('العمليات', 'Operation'), 9: L('تقييم الأداء', 'Performance evaluation'), 10: L('التحسين', 'Improvement') });
const RES = () => [['', '—'], ['C', L('مطابق', 'Conforms')], ['OFI', L('فرصة تحسين', 'Opportunity')], ['MI', L('عدم مطابقة بسيطة', 'Minor NC')], ['MA', L('عدم مطابقة كبرى', 'Major NC')], ['NA', L('لا ينطبق', 'N/A')]];
const TAG = { C: 'green', OFI: '', MI: 'amber', MA: 'red', NA: '' };
const items = () => Q().map(q => ({ g: q[0], cl: q[1], q: q[2], r: '', ev: '' }));

export default {
  blank: () => ({ i: { site: '', area: '', auditor: '', auditee: '', date: today() }, items: items() }),
  sample: () => { const it = items(); const set = { '4.1': ['C', ''], '4.3': ['C', ''], '5.2': ['OFI', L('السياسة غير معلقة في منطقة الإنتاج', 'Policy not posted in production')], '7.2': ['MI', L('لا يوجد سجل تدريب لمشغلين جدد على خط 2', 'No training record for two new line-2 operators')], '7.5': ['C', ''], '8.2': ['C', ''], '8.3': ['MA', L('آخر اختبار تتبع منذ 18 شهرًا ولم يكتمل', 'Last trace test was 18 months ago and incomplete')], '8.5.2': ['C', ''], '8.5.4': ['C', ''], '8.7': ['MI', L('ميزان المعمل متجاوز موعد المعايرة', 'Lab balance past calibration date')], '9.2': ['C', ''], '10.1': ['OFI', L('لا يُقاس زمن إغلاق الإجراءات', 'Time to close actions is not measured')] }; it.forEach(x => { if (set[x.cl]) [x.r, x.ev] = set[x.cl]; }); return { i: { site: L('مصنع الآيس كريم', 'Ice cream plant'), area: L('الإنتاج والمخازن والمعمل', 'Production, stores and lab'), auditor: L('م. سارة علي', 'Eng. Sara Ali'), auditee: L('مدير الإنتاج', 'Production manager'), date: today() }, items: it }; },
  render(el, ctx) {
    const st = ctx.st, CN = CLN();
    el.innerHTML = `<div class="cols r"><div><div class="kpis" id="uk"></div><div class="bars sec" id="ub" style="margin-top:20px"></div></div><div class="panel" id="ui"></div></div>
    <section class="sec"><h2>${L('أسئلة التدقيق', 'Audit questions')}</h2><p class="lead">${L('صنّف كل بند واكتب الدليل الموضوعي: ما رأيته أو قرأته أو سمعته.', 'Grade each item and write the objective evidence: what you saw, read or heard.')}</p><div id="ul"></div><p class="noprint" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn sm" id="uadd">${icon.plus}${L('إضافة سؤال', 'Add question')}</button><button class="btn sm" id="ucsv">${icon.csv}${L('تنزيل CSV', 'Download CSV')}</button></p></section>
    <section class="sec"><h2>${L('ملخص النتائج', 'Findings summary')}</h2><div id="us"></div></section>`;
    form(el.querySelector('#ui'), [{ k: 'site', label: L('الموقع', 'Site') }, { k: 'area', label: L('النطاق / الأقسام', 'Scope / areas') }, { k: 'auditor', label: L('المدقق', 'Auditor') }, { k: 'auditee', label: L('ممثل الجهة', 'Auditee') }, { k: 'date', label: L('التاريخ', 'Date'), type: 'date' }], st.i, () => ctx.changed());
    const ul = el.querySelector('#ul');
    const list = () => {
      let last = '';
      ul.innerHTML = st.items.map((x, k) => { const h = x.g !== last ? `<h3 class="ug">${esc(x.g)} · ${esc(CN[x.g] || L('أسئلة إضافية', 'Additional'))}</h3>` : ''; last = x.g; return `${h}<div class="aq" data-k="${k}"><span class="acl" dir="ltr">${esc(x.cl)}</span>${x.custom ? `<input data-f="q" value="${esc(x.q)}" placeholder="${L('اكتب السؤال', 'Write the question')}">` : `<p>${esc(x.q)}</p>`}<select data-f="r" class="r-${x.r}" aria-label="${L('النتيجة', 'Result')}">${RES().map(o => `<option value="${o[0]}"${o[0] === x.r ? ' selected' : ''}>${o[1]}</option>`).join('')}</select><input data-f="ev" value="${esc(x.ev)}" placeholder="${L('الدليل الموضوعي', 'Objective evidence')}">${x.custom ? `<button class="btn sm ghost del" data-d aria-label="${L('حذف', 'Delete')}">${icon.del}</button>` : ''}</div>`; }).join('');
    };
    const sum = () => {
      const c = { C: 0, OFI: 0, MI: 0, MA: 0, NA: 0, '': 0 }; st.items.forEach(x => c[x.r]++);
      const applic = c.C + c.OFI + c.MI + c.MA, score = applic ? Math.round((c.C + c.OFI) / applic * 100) : 0;
      el.querySelector('#uk').innerHTML = `<div class="kpi ${score >= 90 ? 'green' : score >= 75 ? 'amber' : 'red'}"><b>${applic ? score + '%' : '—'}</b><span>${L('نسبة المطابقة', 'Conformity')}</span></div><div class="kpi red"><b>${c.MA}</b><span>${L('كبرى', 'Major NC')}</span></div><div class="kpi amber"><b>${c.MI}</b><span>${L('بسيطة', 'Minor NC')}</span></div><div class="kpi"><b>${c.OFI}</b><span>${L('فرص تحسين', 'Opportunities')}</span></div><div class="kpi"><b>${c['']}</b><span>${L('لم تُقيّم', 'Not graded')}</span></div>`;
      const groups = [...new Set(st.items.map(x => x.g))];
      el.querySelector('#ub').innerHTML = `<h3 style="margin-bottom:10px">${L('المطابقة حسب البند', 'Conformity by clause')}</h3>` + groups.map(g => { const xs = st.items.filter(x => x.g === g), a = xs.filter(x => ['C', 'OFI', 'MI', 'MA'].includes(x.r)), ok = a.filter(x => x.r === 'C' || x.r === 'OFI').length, p = a.length ? ok / a.length * 100 : 0; return `<div class="br"><span class="bl">${esc(g)} · ${esc(CN[g] || '')}</span><span class="bt"><i style="width:${p}%;background:${a.some(x => x.r === 'MA') ? 'var(--red)' : a.some(x => x.r === 'MI') ? 'var(--amber)' : 'var(--green)'}"></i></span><span class="bv num">${a.length ? Math.round(p) + '%' : '—'}</span></div>`; }).join('');
      const f = st.items.filter(x => ['MA', 'MI', 'OFI'].includes(x.r)).sort((a, b) => ['MA', 'MI', 'OFI'].indexOf(a.r) - ['MA', 'MI', 'OFI'].indexOf(b.r));
      el.querySelector('#us').innerHTML = f.length ? `<table class="g stack"><thead><tr><th>${L('البند', 'Clause')}</th><th>${L('التصنيف', 'Grade')}</th><th>${L('المتطلب', 'Requirement')}</th><th>${L('الدليل', 'Evidence')}</th></tr></thead><tbody>${f.map(x => `<tr><td class="nowrap" dir="ltr">${esc(x.cl)}</td><td><span class="tag ${TAG[x.r]} nowrap">${RES().find(o => o[0] === x.r)[1]}</span></td><td>${esc(x.q)}</td><td>${esc(x.ev) || '<span class="mute">—</span>'}</td></tr>`).join('')}</tbody></table>` : `<p class="mute">${L('لا توجد نتائج تحتاج متابعة.', 'No findings to follow up.')}</p>`;
    };
    ul.addEventListener('input', e => { const k = e.target.closest('[data-k]'), f = e.target.dataset.f; if (!k || !f) return; st.items[+k.dataset.k][f] = e.target.value; if (f === 'r') e.target.className = 'r-' + e.target.value; ctx.changed(); sum(); });
    ul.addEventListener('click', e => { if (e.target.closest('[data-d]')) { st.items.splice(+e.target.closest('[data-k]').dataset.k, 1); list(); sum(); ctx.changed(); } });
    el.querySelector('#uadd').onclick = () => { st.items.push({ g: 'X', cl: '+', q: '', r: '', ev: '', custom: true }); list(); sum(); ctx.changed(); ul.querySelector('.aq:last-child input').focus(); };
    el.querySelector('#ucsv').onclick = () => downloadCSV('internal-audit', [L('البند', 'Clause'), L('السؤال', 'Question'), L('النتيجة', 'Result'), L('الدليل', 'Evidence')], st.items.map(x => [x.cl, x.q, RES().find(o => o[0] === x.r)[1], x.ev]));
    list(); sum();
  }
};
