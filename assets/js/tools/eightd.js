import { L, esc, form, grid, today } from '../core.js';

const ISQ = () => [['what', L('ماذا', 'What')], ['where', L('أين', 'Where')], ['when', L('متى', 'When')], ['many', L('كم', 'How many')]];
const D7 = () => [['haccp', L('تحليل المخاطر / خطة HACCP', 'Hazard analysis / HACCP plan')], ['sop', L('إجراءات وتعليمات العمل', 'SOPs and work instructions')], ['prp', L('البرامج الأولية PRPs', 'Prerequisite programmes')], ['train', L('التدريب وتقييم الكفاءة', 'Training and competence')], ['fmea', L('FMEA / خطة الرقابة', 'FMEA / control plan')], ['similar', L('تطبيق على منتجات وخطوط مشابهة', 'Rolled out to similar products and lines')]];
const DN = () => [['D0', L('الاستجابة الطارئة', 'Emergency response')], ['D1', L('الفريق', 'Team')], ['D2', L('وصف المشكلة', 'Problem description')], ['D3', L('الاحتواء', 'Containment')], ['D4', L('السبب الجذري', 'Root cause')], ['D5', L('الإجراءات الدائمة', 'Permanent actions')], ['D6', L('التنفيذ والتحقق', 'Implement and validate')], ['D7', L('منع التكرار', 'Prevent recurrence')], ['D8', L('الإغلاق والتقدير', 'Close and recognise')]];

const blank = () => ({ m: { no: '', customer: '', product: '', opened: today() }, d0: '', team: [{ name: '', role: '', dept: '' }], d2: { desc: '', is: {}, not: {} }, d3: [], d4: { occ: '', esc: '', ok: false }, d5: [], d6: { impl: '', valid: '' }, d7: { c: {}, note: '' }, d8: { date: '', rec: '', by: '' } });
export default {
  blank,
  sample: () => { const s = blank(); Object.assign(s, {
    m: { no: '8D-' + new Date().getFullYear() + '-007', customer: L('سلسلة متاجر', 'Retail chain'), product: L('آيس كريم فستق 1 لتر', 'Pistachio ice cream 1 L'), opened: today() },
    d0: L('إيقاف شحن الدفعة 1123-P وإبلاغ العميل خلال 24 ساعة.', 'Stopped shipment of batch 1123-P; customer informed within 24 h.'),
    team: [{ name: L('م. سارة علي', 'Eng. Sara Ali'), role: L('قائد الفريق', 'Team leader'), dept: L('الجودة', 'Quality') }, { name: L('أحمد حسن', 'Ahmed Hassan'), role: L('عضو', 'Member'), dept: L('الإنتاج', 'Production') }, { name: L('محمود سمير', 'Mahmoud Samir'), role: L('عضو', 'Member'), dept: L('الصيانة', 'Maintenance') }],
    d2: { desc: L('قطعة بلاستيك بيضاء 6 مم داخل عبوة واحدة لدى العميل.', 'One 6 mm white plastic piece found in a tub at the customer.'), is: { what: L('بلاستيك أبيض صلب', 'Hard white plastic'), where: L('خط التعبئة 2', 'Filling line 2'), when: L('دفعة 1123-P', 'Batch 1123-P'), many: L('قطعة واحدة', 'One piece') }, not: { what: L('معدن أو زجاج', 'Metal or glass'), where: L('الخطان 1 و3', 'Lines 1 and 3'), when: L('الدفعات قبل 1121', 'Batches before 1121'), many: L('لم ترد شكاوى أخرى', 'No other complaints') } },
    d3: [{ action: L('حجز 3 دفعات وفحصها بالأشعة السينية', 'Hold 3 batches and X-ray them'), owner: L('الجودة', 'Quality'), date: today(), result: L('دفعتان سليمتان، إتلاف 1123-P', 'Two passed; 1123-P destroyed') }],
    d4: { occ: L('شفرة كاشط الخلاط تآكلت وانكسرت.', 'The mixer scraper blade wore and broke.'), esc: L('فحص ما قبل التشغيل لا يشمل الكاشط، وجهاز كشف المعادن لا يكشف البلاستيك.', 'The pre-start check skips the scraper and the metal detector cannot see plastic.'), ok: true },
    d5: [{ action: L('شفرات ملونة قابلة للكشف', 'Coloured detectable blades'), owner: L('المشتريات', 'Purchasing'), due: '', verify: L('اختبار الكشف بقطعة معيارية', 'Detection test with a reference piece') }, { action: L('إضافة فحص الكاشط قبل التشغيل', 'Add scraper to pre-start check'), owner: L('الإنتاج', 'Production'), due: '', verify: L('مراجعة السجلات لمدة شهر', 'One month of records reviewed') }],
    d6: { impl: L('تم التركيب والتدريب.', 'Installed and trained.'), valid: '' }, d7: { c: { haccp: true, sop: true, train: true }, note: '' }
  }); return s; },
  render(el, ctx) {
    const st = ctx.st, up = () => { ctx.changed(); rail(); };
    el.innerHTML = `<div class="rail d8" id="er"></div>
    <section class="sec"><div class="panel" id="em"></div></section>
    <section class="sec"><h2>D0 · ${L('الاستجابة الطارئة', 'Emergency response')}</h2><textarea id="e0" rows="2" aria-label="D0">${esc(st.d0)}</textarea></section>
    <section class="sec"><h2>D1 · ${L('الفريق', 'Team')}</h2><div id="e1"></div></section>
    <section class="sec"><h2>D2 · ${L('وصف المشكلة', 'Problem description')}</h2><div class="panel" id="e2"></div><div class="scroll" style="margin-top:14px"><table class="g isnot"><thead><tr><th></th><th>${L('هو', 'Is')}</th><th>${L('ليس هو', 'Is not')}</th></tr></thead><tbody>${ISQ().map(q => `<tr><th scope="row">${q[1]}</th><td><input data-s="is" data-q="${q[0]}" value="${esc(st.d2.is[q[0]] || '')}"></td><td><input data-s="not" data-q="${q[0]}" value="${esc(st.d2.not[q[0]] || '')}"></td></tr>`).join('')}</tbody></table></div></section>
    <section class="sec"><h2>D3 · ${L('إجراءات الاحتواء المؤقتة', 'Interim containment')}</h2><div id="e3"></div></section>
    <section class="sec"><h2>D4 · ${L('السبب الجذري', 'Root cause')}</h2><div class="panel" id="e4"></div></section>
    <section class="sec"><h2>D5 · ${L('الإجراءات التصحيحية الدائمة', 'Permanent corrective actions')}</h2><div id="e5"></div></section>
    <section class="sec"><h2>D6 · ${L('التنفيذ والتحقق من الفاعلية', 'Implementation and validation')}</h2><div class="panel" id="e6"></div></section>
    <section class="sec"><h2>D7 · ${L('منع التكرار: المستندات المحدثة', 'Prevent recurrence: documents updated')}</h2><div class="panel"><div class="checks" id="e7"></div><div id="e7n" style="margin-top:14px"></div></div></section>
    <section class="sec"><h2>D8 · ${L('الإغلاق وتقدير الفريق', 'Closure and team recognition')}</h2><div class="panel" id="e8"></div></section>`;
    form(el.querySelector('#em'), [{ k: 'no', label: L('رقم التقرير', 'Report no.') }, { k: 'customer', label: L('العميل', 'Customer') }, { k: 'product', label: L('المنتج', 'Product') }, { k: 'opened', label: L('تاريخ الفتح', 'Opened'), type: 'date' }], st.m, up);
    el.querySelector('#e0').oninput = e => { st.d0 = e.target.value; up(); };
    grid(el.querySelector('#e1'), { rows: st.team, blank: () => ({ name: '', role: '', dept: '' }), add: L('إضافة عضو', 'Add member'), onChange: up, cols: [{ k: 'name', label: L('الاسم', 'Name'), w: '180px' }, { k: 'role', label: L('الدور', 'Role'), w: '140px' }, { k: 'dept', label: L('القسم', 'Department'), w: '140px' }] });
    form(el.querySelector('#e2'), [{ k: 'desc', label: L('بيان المشكلة', 'Problem statement'), type: 'area', wide: true }], st.d2, up);
    el.querySelector('.isnot').addEventListener('input', e => { const t = e.target; st.d2[t.dataset.s][t.dataset.q] = t.value; up(); });
    grid(el.querySelector('#e3'), { rows: st.d3, blank: () => ({ action: '', owner: '', date: '', result: '' }), add: L('إضافة إجراء', 'Add action'), onChange: up, cols: [{ k: 'action', label: L('الإجراء', 'Action'), type: 'area', w: '220px' }, { k: 'owner', label: L('المسؤول', 'Owner'), w: '120px' }, { k: 'date', label: L('التاريخ', 'Date'), type: 'date', w: '150px' }, { k: 'result', label: L('النتيجة', 'Result'), type: 'area', w: '200px' }] });
    form(el.querySelector('#e4'), [{ k: 'occ', label: L('سبب الحدوث', 'Why it occurred'), type: 'area', wide: true }, { k: 'esc', label: L('سبب عدم الاكتشاف', 'Why it escaped'), type: 'area', wide: true }, { k: 'ok', label: L('تم التحقق من السبب بالتجربة أو الدليل', 'Cause verified by test or evidence'), type: 'check' }], st.d4, up);
    grid(el.querySelector('#e5'), { rows: st.d5, blank: () => ({ action: '', owner: '', due: '', verify: '' }), add: L('إضافة إجراء', 'Add action'), onChange: up, cols: [{ k: 'action', label: L('الإجراء', 'Action'), type: 'area', w: '220px' }, { k: 'owner', label: L('المسؤول', 'Owner'), w: '120px' }, { k: 'due', label: L('الموعد', 'Due'), type: 'date', w: '150px' }, { k: 'verify', label: L('طريقة التحقق', 'How it will be verified'), type: 'area', w: '200px' }] });
    form(el.querySelector('#e6'), [{ k: 'impl', label: L('ما تم تنفيذه', 'What was implemented'), type: 'area', wide: true }, { k: 'valid', label: L('دليل الفاعلية', 'Evidence it worked'), type: 'area', wide: true }], st.d6, up);
    el.querySelector('#e7').innerHTML = D7().map(d => `<label class="chk"><input type="checkbox" data-c="${d[0]}"${st.d7.c[d[0]] ? ' checked' : ''}> ${d[1]}</label>`).join('');
    el.querySelector('#e7').addEventListener('change', e => { st.d7.c[e.target.dataset.c] = e.target.checked; up(); });
    form(el.querySelector('#e7n'), [{ k: 'note', label: L('ملاحظات', 'Notes'), type: 'area', wide: true }], st.d7, up);
    form(el.querySelector('#e8'), [{ k: 'date', label: L('تاريخ الإغلاق', 'Closure date'), type: 'date' }, { k: 'by', label: L('اعتمد بواسطة', 'Approved by') }, { k: 'rec', label: L('تقدير الفريق والدروس المستفادة', 'Team recognition and lessons learned'), type: 'area', wide: true }], st.d8, up);
    function rail() {
      const f = v => (typeof v === 'string' ? v.trim() !== '' : !!v);
      const done = [f(st.d0), st.team.filter(t => f(t.name)).length >= 2, f(st.d2.desc) && Object.values(st.d2.is).some(f), st.d3.some(a => f(a.action)), f(st.d4.occ) && f(st.d4.esc) && st.d4.ok, st.d5.some(a => f(a.action)), f(st.d6.impl) && f(st.d6.valid), Object.values(st.d7.c).filter(Boolean).length >= 2, f(st.d8.date) && f(st.d8.by)];
      el.querySelector('#er').innerHTML = DN().map((d, k) => `<div class="rs ${done[k] ? 'done' : ''}"><span class="rd">${d[0]}</span><span>${d[1]}</span></div>`).join('') + `<div class="rsum"><b>${done.filter(Boolean).length}/9</b> ${L('مكتملة', 'complete')}</div>`;
    }
    rail();
  }
};
