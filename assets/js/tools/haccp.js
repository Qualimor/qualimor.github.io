import { L, esc, form, grid, downloadCSV, icon, today } from '../core.js';

const TYPES = () => [['B', L('بيولوجي', 'Biological')], ['C', L('كيميائي', 'Chemical')], ['P', L('فيزيائي', 'Physical')], ['A', L('مسبب حساسية', 'Allergen')], ['R', L('إشعاعي', 'Radiological')]];
const SC = () => [1, 2, 3, 4, 5].map(n => [n, String(n)]);
const PLAN = () => [['cl', L('الحد الحرج', 'Critical limit')], ['mon', L('المراقبة: ماذا وكيف', 'Monitoring: what and how')], ['freq', L('التكرار', 'Frequency')], ['who', L('المسؤول', 'Responsibility')], ['ca', L('الإجراء التصحيحي', 'Corrective action')], ['ver', L('التحقق', 'Verification')], ['rec', L('السجلات', 'Records')]];

function verdict(r) {
  if (!r.q1) return 'pend';
  if (r.q1 === 'n') return !r.q1b ? 'pend' : r.q1b === 'y' ? 'mod' : 'no';
  if (!r.q2) return 'pend'; if (r.q2 === 'y') return 'ccp';
  if (!r.q3) return 'pend'; if (r.q3 === 'n') return 'no';
  if (!r.q4) return 'pend'; return r.q4 === 'y' ? 'no' : 'ccp';
}
const VTXT = () => ({ ccp: [L('نقطة تحكم حرجة', 'CCP'), 'red'], no: [L('ليست CCP · تُدار بـ PRP / OPRP', 'Not a CCP · managed by PRP / OPRP'), 'green'], mod: [L('عدّل الخطوة أو العملية أو المنتج', 'Modify the step, process or product'), 'amber'], pend: [L('أكمل الأسئلة', 'Answer the questions'), ''] });
const QS = () => ({
  q1: L('هل توجد إجراءات تحكم لهذا الخطر في هذه الخطوة أو في خطوة لاحقة؟', 'Do control measures exist for this hazard at this step or a later step?'),
  q1b: L('هل التحكم في هذه الخطوة ضروري لسلامة الغذاء؟', 'Is control at this step necessary for safety?'),
  q2: L('هل صُممت هذه الخطوة خصيصًا لإزالة الخطر أو خفضه إلى مستوى مقبول؟', 'Is the step specifically designed to eliminate or reduce the hazard to an acceptable level?'),
  q3: L('هل يمكن أن يحدث التلوث أو يزيد إلى مستوى غير مقبول؟', 'Could contamination occur, or increase, to an unacceptable level?'),
  q4: L('هل ستزيل خطوة لاحقة الخطر أو تخفضه إلى مستوى مقبول؟', 'Will a later step eliminate the hazard or reduce it to an acceptable level?')
});
const path = r => { const p = ['q1']; if (r.q1 === 'n') p.push('q1b'); if (r.q1 === 'y') { p.push('q2'); if (r.q2 === 'n') { p.push('q3'); if (r.q3 === 'y') p.push('q4'); } } return p; };

const row = (step, type, hazard, cause, l, s, control, q = {}, plan = {}) => ({ step, type, hazard, cause, l, s, control, q1: '', q1b: '', q2: '', q3: '', q4: '', ...q, ...plan });

export default {
  blank: () => ({ info: { product: '', scope: '', leader: '', date: today(), th: 8 }, rows: [row('', 'B', '', '', 1, 1, '')] }),
  sample: () => ({
    info: { product: L('آيس كريم فانيليا 1 لتر', 'Vanilla ice cream 1 L'), scope: L('من استلام الحليب الخام حتى التخزين المجمد', 'From raw milk receiving to frozen storage'), leader: L('مدير الجودة', 'Quality manager'), date: today(), th: 8 },
    rows: [
      row(L('استلام الحليب الخام', 'Raw milk receiving'), 'B', L('بكتيريا ممرضة (سالمونيلا، ليستيريا)', 'Pathogens (Salmonella, Listeria)'), L('حليب خام ملوث من المزرعة', 'Contaminated raw milk from the farm'), 4, 5, L('موردون معتمدون؛ البسترة لاحقًا', 'Approved suppliers; pasteurisation later'), { q1: 'y', q2: 'n', q3: 'y', q4: 'y' }),
      row(L('استلام الحليب الخام', 'Raw milk receiving'), 'C', L('متبقيات مضادات حيوية', 'Antibiotic residues'), L('أبقار تحت العلاج', 'Cows under treatment'), 2, 4, L('اختبار سريع لكل تنك', 'Rapid test on every tanker'), { q1: 'y', q2: 'y' }, { cl: L('نتيجة سلبية لاختبار بيتا لاكتام', 'Negative beta-lactam rapid test'), mon: L('شريط اختبار سريع من كل تنك', 'Rapid test strip from each tanker'), freq: L('كل تنك', 'Every tanker'), who: L('فني المعمل', 'Lab technician'), ca: L('رفض التنك وإبلاغ المورد', 'Reject the tanker and inform the supplier'), ver: L('مراجعة أسبوعية + اختبار عينة ضابطة', 'Weekly review + control sample test'), rec: L('سجل استلام الحليب', 'Milk receiving log') }),
      row(L('الخلط', 'Mixing'), 'P', L('شوائب من عبوات المكونات', 'Foreign matter from ingredient packs'), L('فتح الأكياس', 'Opening bags'), 2, 2, L('غربال 2 مم، فتح العبوات بأدوات مخصصة', '2 mm sieve, dedicated bag cutters')),
      row(L('البسترة', 'Pasteurisation'), 'B', L('بقاء البكتيريا الممرضة', 'Survival of pathogens'), L('حرارة أو زمن غير كافٍ', 'Insufficient temperature or time'), 3, 5, L('بسترة HTST مع صمام تحويل', 'HTST with flow diversion valve'), { q1: 'y', q2: 'y' }, { cl: L('≥ 80°م لمدة ≥ 25 ثانية', '≥ 80 °C for ≥ 25 s'), mon: L('مسجل حرارة مستمر وصمام تحويل آلي', 'Continuous temperature recorder, automatic diversion'), freq: L('مستمر، ومراجعة كل ساعة', 'Continuous, checked hourly'), who: L('مشغل البسترة', 'Pasteuriser operator'), ca: L('تحويل المنتج وإعادة بسترته، وحجز المنتج منذ آخر قراءة سليمة', 'Divert and re-pasteurise; hold product since last good reading'), ver: L('مراجعة يومية للمخطط، معايرة الحساسات كل 6 أشهر', 'Daily chart review; sensor calibration every 6 months'), rec: L('مخطط البسترة، سجل المعايرة', 'Pasteurisation chart, calibration log') }),
      row(L('الكشف عن المعادن', 'Metal detection'), 'P', L('شظايا معدنية', 'Metal fragments'), L('تآكل أجزاء المعدات', 'Equipment wear'), 3, 4, L('جهاز كشف معادن مع رفض آلي', 'Metal detector with auto-reject'), { q1: 'y', q2: 'y' }, { cl: L('رفض قطع الاختبار Fe 1.5 / Non-Fe 2.0 / SS 2.5 مم', 'Reject test pieces Fe 1.5 / Non-Fe 2.0 / SS 2.5 mm'), mon: L('تمرير قطع الاختبار الثلاث', 'Pass the three test pieces'), freq: L('بداية التشغيل وكل ساعة ونهايته', 'Start, hourly and end of run'), who: L('مشغل خط التعبئة', 'Filling line operator'), ca: L('إيقاف الخط وإعادة فحص المنتج منذ آخر اختبار ناجح', 'Stop line; re-check product since last good test'), ver: L('مراجعة السجل يوميًا', 'Daily record review'), rec: L('سجل جهاز كشف المعادن', 'Metal detector log') }),
      row(L('التصليد والتخزين', 'Hardening and storage'), 'B', L('نمو ميكروبي بسبب ذوبان جزئي', 'Microbial growth from partial thawing'), L('ارتفاع حرارة المخزن', 'Store temperature rise'), 1, 3, L('تخزين عند −18°م أو أقل مع مراقبة', 'Storage at −18 °C or below, monitored'))
    ]
  }),
  render(el, ctx) {
    const st = ctx.st, V = VTXT(), Q = QS();
    const sig = r => (r.l || 0) * (r.s || 0) >= (st.info.th || 8);
    el.innerHTML = `<div class="kpis" id="hk"></div>
    <section class="sec"><h2>${L('مسار العملية', 'Process flow')}</h2><p class="lead">${L('الخطوات بترتيب ورودها في تحليل المخاطر. الخطوات الحمراء بها نقطة تحكم حرجة.', 'Steps in the order they appear in the hazard analysis. Red steps hold a CCP.')}</p><ol class="flow" id="hf"></ol></section>
    <section class="sec"><h2>${L('بيانات الدراسة', 'Study details')}</h2><div class="panel" id="hi"></div></section>
    <section class="sec"><h2>${L('تحليل المخاطر', 'Hazard analysis')}</h2><p class="lead">${L('الدرجة = الاحتمالية × الشدة (من 1 إلى 5). الخطر جوهري إذا بلغت الدرجة حد الجوهرية أو تجاوزته.', 'Score = likelihood × severity (1 to 5 each). A hazard is significant when the score reaches the threshold.')}</p><div id="hg"></div></section>
    <section class="sec"><h2>${L('شجرة القرار للمخاطر الجوهرية', 'Decision tree for significant hazards')}</h2><p class="lead">${L('أجب عن كل سؤال؛ يظهر السؤال التالي حسب إجابتك.', 'Answer each question; the next one appears from your answer.')}</p><div id="ht" class="trees"></div></section>
    <section class="sec"><h2>${L('خطة HACCP', 'HACCP plan')}</h2><p class="lead">${L('تُنشأ تلقائيًا لكل نقطة تحكم حرجة. أكمل الحدود الحرجة والمراقبة والإجراءات.', 'Built for every CCP. Fill in limits, monitoring and actions.')}</p><div id="hp"></div><p class="noprint" style="margin-top:14px"><button class="btn sm" id="hcsv">${icon.csv}${L('تنزيل CSV', 'Download CSV')}</button></p></section>`;
    form(el.querySelector('#hi'), [
      { k: 'product', label: L('المنتج', 'Product') }, { k: 'scope', label: L('نطاق الدراسة', 'Scope') }, { k: 'leader', label: L('قائد فريق سلامة الغذاء', 'Food safety team leader') }, { k: 'date', label: L('التاريخ', 'Date'), type: 'date' }, { k: 'th', label: L('حد الجوهرية (من 25)', 'Significance threshold (of 25)'), type: 'num' }
    ], st.info, k => { ctx.changed(); if (k === 'th') { g.refreshAll(); after(); } });
    const g = grid(el.querySelector('#hg'), {
      rows: st.rows, blank: () => row('', 'B', '', '', 1, 1, ''), add: L('إضافة خطر', 'Add hazard'),
      cols: [
        { k: 'step', label: L('الخطوة', 'Step'), w: '150px' }, { k: 'type', label: L('النوع', 'Type'), type: 'select', opts: TYPES(), w: '120px' },
        { k: 'hazard', label: L('الخطر', 'Hazard'), type: 'area', w: '190px' }, { k: 'cause', label: L('السبب / المصدر', 'Cause / source'), type: 'area', w: '170px' },
        { k: 'l', label: L('الاحتمالية', 'Likelihood'), type: 'select', opts: SC(), w: '78px' }, { k: 's', label: L('الشدة', 'Severity'), type: 'select', opts: SC(), w: '78px' },
        { k: 'sc', label: L('الدرجة', 'Score'), calc: r => { const v = (r.l || 0) * (r.s || 0); return `<span class="tag ${sig(r) ? 'red' : ''}">${v} · ${sig(r) ? L('جوهري', 'Significant') : L('غير جوهري', 'Not significant')}</span>`; } },
        { k: 'control', label: L('إجراء التحكم', 'Control measure'), type: 'area', w: '190px' }
      ],
      onChange: (i, k) => { ctx.changed(); if (i < 0 || ['step', 'hazard', 'l', 's', 'type'].includes(k)) after(); else kpi(); }
    });
    const tr = el.querySelector('#ht'), hp = el.querySelector('#hp');
    function kpi() {
      const s = st.rows.filter(sig), c = st.rows.filter(r => sig(r) && verdict(r) === 'ccp');
      el.querySelector('#hk').innerHTML = [[new Set(st.rows.map(r => r.step.trim()).filter(Boolean)).size, L('خطوات', 'Steps'), ''], [st.rows.length, L('مخاطر محللة', 'Hazards analysed'), ''], [s.length, L('مخاطر جوهرية', 'Significant'), 'amber'], [c.length, L('نقاط تحكم حرجة', 'CCPs'), 'red'], [s.filter(r => verdict(r) === 'pend').length, L('بانتظار القرار', 'Awaiting decision'), '']].map(k => `<div class="kpi ${k[2]}"><b>${k[0]}</b><span>${k[1]}</span></div>`).join('');
      const steps = [], ccpAt = {}; let n = 0;
      st.rows.forEach(r => { const s0 = r.step.trim(); if (!s0) return; if (!steps.includes(s0)) steps.push(s0); if (sig(r) && verdict(r) === 'ccp') (ccpAt[s0] = ccpAt[s0] || []).push(++n); });
      el.querySelector('#hf').innerHTML = steps.length ? steps.map((s0, i) => `<li class="${ccpAt[s0] ? 'ccp' : ''}"><span class="no">${i + 1}</span><span class="nm">${esc(s0)}</span>${ccpAt[s0] ? `<span class="mk">${ccpAt[s0].map(x => 'CCP ' + x).join(' · ')}</span>` : ''}</li>`).join('') : `<li class="empty">${L('أضف خطوات في تحليل المخاطر.', 'Add steps in the hazard analysis.')}</li>`;
      let m = 0;
      hp.innerHTML = c.length ? `<div class="scroll"><table class="g plan"><thead><tr><th>CCP</th><th>${L('الخطوة والخطر', 'Step and hazard')}</th>${PLAN().map(p => `<th>${p[1]}</th>`).join('')}</tr></thead><tbody>${st.rows.map((r, i) => (sig(r) && verdict(r) === 'ccp') ? `<tr><td class="c"><span class="tag red nowrap">CCP ${++m}</span></td><td style="min-width:160px"><b>${esc(r.step)}</b><br><span class="mute small">${esc(r.hazard)}</span></td>${PLAN().map(p => `<td style="min-width:170px"><textarea rows="2" data-i="${i}" data-p="${p[0]}" aria-label="${esc(p[1])}">${esc(r[p[0]] || '')}</textarea></td>`).join('')}</tr>` : '').join('')}</tbody></table></div>` : `<div class="panel mute">${L('لا توجد نقاط تحكم حرجة بعد. أجب عن أسئلة شجرة القرار.', 'No CCPs yet. Answer the decision tree questions.')}</div>`;
    }
    function trees() {
      const list = st.rows.map((r, i) => [r, i]).filter(([r]) => sig(r));
      tr.innerHTML = list.length ? list.map(([r, i]) => { const v = verdict(r); return `<div class="tree panel" data-i="${i}"><div class="th"><div><b>${esc(r.step || L('خطوة بدون اسم', 'Unnamed step'))}</b><span class="mute small"> · ${esc(TYPES().find(t => t[0] === r.type)?.[1] || '')}</span><p>${esc(r.hazard)}</p></div><span class="tag ${V[v][1]}" data-v>${V[v][0]}</span></div>${path(r).map(q => `<div class="q"><span>${Q[q]}</span><span class="yn" role="group">${['y', 'n'].map(a => `<button class="btn sm${r[q] === a ? ' pri' : ''}" data-q="${q}" data-a="${a}" aria-pressed="${r[q] === a}">${a === 'y' ? L('نعم', 'Yes') : L('لا', 'No')}</button>`).join('')}</span></div>`).join('')}</div>`; }).join('') : `<div class="panel mute">${L('لا توجد مخاطر جوهرية حسب الحد الحالي.', 'No significant hazards at the current threshold.')}</div>`;
    }
    function after() { trees(); kpi(); }
    tr.addEventListener('click', e => {
      const b = e.target.closest('[data-q]'); if (!b) return; const r = st.rows[+b.closest('.tree').dataset.i], q = b.dataset.q;
      r[q] = r[q] === b.dataset.a ? '' : b.dataset.a;
      const order = ['q1', 'q1b', 'q2', 'q3', 'q4'], keep = path(r); order.forEach(k => { if (!keep.includes(k)) r[k] = ''; });
      ctx.changed(); after();
    });
    hp.addEventListener('input', e => { const t = e.target; if (t.dataset.p) { st.rows[+t.dataset.i][t.dataset.p] = t.value; ctx.changed(); } });
    el.querySelector('#hcsv').onclick = () => downloadCSV('HACCP-' + (st.info.product || 'study'), [L('الخطوة', 'Step'), L('النوع', 'Type'), L('الخطر', 'Hazard'), L('السبب', 'Cause'), 'L', 'S', L('الدرجة', 'Score'), L('إجراء التحكم', 'Control'), L('القرار', 'Decision'), ...PLAN().map(p => p[1])], st.rows.map(r => [r.step, r.type, r.hazard, r.cause, r.l, r.s, r.l * r.s, r.control, sig(r) ? V[verdict(r)][0] : L('غير جوهري', 'Not significant'), ...PLAN().map(p => r[p[0]] || '')]));
    after();
  }
};
