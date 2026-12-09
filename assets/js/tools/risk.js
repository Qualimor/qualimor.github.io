import { L, esc, grid, downloadCSV, icon } from '../core.js';

const CAT = () => [['vaccp', L('غش غذائي (VACCP)', 'Food fraud (VACCP)')], ['taccp', L('حماية الغذاء (TACCP)', 'Food defence (TACCP)')], ['sup', L('مورد', 'Supplier')], ['prp', L('برنامج أولي PRP', 'PRP')], ['proc', L('عملية', 'Process')], ['other', L('أخرى', 'Other')]];
const SC = () => [1, 2, 3, 4, 5].map(n => [n, String(n)]);
export const level = v => v >= 20 ? ['crit', L('حرج', 'Critical'), 'red'] : v >= 10 ? ['high', L('مرتفع', 'High'), 'red'] : v >= 5 ? ['med', L('متوسط', 'Medium'), 'amber'] : ['low', L('منخفض', 'Low'), 'green'];
const R = (risk, cat, l, s, control, owner) => ({ risk, cat, l, s, control, owner });

export default {
  blank: () => ({ rows: [R('', 'vaccp', 1, 1, '', '')] }),
  sample: () => ({ rows: [
    R(L('غش العسل بالشراب السكري', 'Honey adulterated with sugar syrup'), 'vaccp', 3, 4, L('تحليل C4 لكل دفعة من مورد جديد', 'C4 sugar test on each new-supplier lot'), L('الجودة', 'Quality')),
    R(L('استبدال الفستق بفول سوداني ملون', 'Pistachio substituted with dyed peanuts'), 'vaccp', 2, 5, L('فحص بصري + اختبار حساسية سريع', 'Visual check + rapid allergen test'), L('المعمل', 'Lab')),
    R(L('خلط زيت الزيتون بزيوت أرخص', 'Olive oil diluted with cheaper oils'), 'vaccp', 3, 3, L('شهادة تحليل + فحص دوري خارجي', 'CoA + periodic external testing'), L('المشتريات', 'Purchasing')),
    R(L('عبث متعمد في مخزن المواد الخام', 'Deliberate tampering in raw material store'), 'taccp', 1, 5, L('أقفال وكاميرات وسجل دخول', 'Locks, CCTV, access log'), L('الأمن', 'Security')),
    R(L('انتهاء شهادة مورد الفانيليا', 'Vanilla supplier certificate expired'), 'sup', 2, 2, L('متابعة صلاحية الشهادات شهريًا', 'Monthly certificate expiry check'), L('الجودة', 'Quality'))
  ] }),
  render(el, ctx) {
    const st = ctx.st;
    el.innerHTML = `<div class="cols r"><div><h2>${L('خريطة المخاطر', 'Risk map')}</h2><p class="lead mute" style="margin:6px 0 14px">${L('كل رقم داخل الخلية يشير إلى رقم الخطر في الجدول.', 'Numbers in a cell refer to rows in the register.')}</p><div class="hm" id="rm"></div></div><div><div class="kpis" id="rk"></div><div class="panel" style="margin-top:16px"><h3>${L('سلم التقييم', 'Scale')}</h3><p class="small" style="margin-top:6px"><span class="tag green">1–4 ${L('منخفض', 'Low')}</span> <span class="tag amber">5–9 ${L('متوسط', 'Medium')}</span> <span class="tag red">10–16 ${L('مرتفع', 'High')}</span> <span class="tag red">20–25 ${L('حرج', 'Critical')}</span></p><p class="note">${L('المرتفع والحرج يحتاجان إجراء تخفيف موثق ومالكًا وموعدًا.', 'High and critical need a documented mitigation, an owner and a date.')}</p></div></div></div>
    <section class="sec"><h2>${L('سجل المخاطر', 'Risk register')}</h2><div id="rg"></div><p class="noprint" style="margin-top:10px"><button class="btn sm" id="rcsv">${icon.csv}${L('تنزيل CSV', 'Download CSV')}</button></p></section>`;
    const map = () => {
      const cells = {}; st.rows.forEach((r, i) => { const k = r.l + '-' + r.s; (cells[k] = cells[k] || []).push(i + 1); });
      let h = `<div class="ya">${L('الاحتمالية', 'Likelihood')} ↑</div><div class="grid5">`;
      for (let l = 5; l >= 1; l--) { h += `<span class="ax">${l}</span>`; for (let s = 1; s <= 5; s++) { const v = l * s, lv = level(v)[0], n = cells[l + '-' + s] || []; h += `<div class="hc ${lv}" title="${l}×${s}=${v}"><span class="hv">${v}</span>${n.length ? `<span class="hn">${n.join(' ')}</span>` : ''}</div>`; } }
      h += `<span></span>${[1, 2, 3, 4, 5].map(s => `<span class="ax">${s}</span>`).join('')}</div><div class="xa">${L('الشدة', 'Severity')} →</div>`;
      el.querySelector('#rm').innerHTML = h;
      const c = { low: 0, med: 0, high: 0, crit: 0 }; st.rows.forEach(r => c[level(r.l * r.s)[0]]++);
      el.querySelector('#rk').innerHTML = `<div class="kpi"><b>${st.rows.length}</b><span>${L('مخاطر', 'Risks')}</span></div><div class="kpi red"><b>${c.crit + c.high}</b><span>${L('مرتفع أو حرج', 'High or critical')}</span></div><div class="kpi amber"><b>${c.med}</b><span>${L('متوسط', 'Medium')}</span></div><div class="kpi green"><b>${c.low}</b><span>${L('منخفض', 'Low')}</span></div>`;
    };
    grid(el.querySelector('#rg'), { rows: st.rows, blank: () => R('', 'vaccp', 1, 1, '', ''), add: L('إضافة خطر', 'Add risk'), onChange: () => { ctx.changed(); map(); }, cols: [
      { k: 'risk', label: L('الخطر', 'Risk'), type: 'area', w: '220px' }, { k: 'cat', label: L('الفئة', 'Category'), type: 'select', opts: CAT(), w: '150px' },
      { k: 'l', label: L('الاحتمالية', 'Likelihood'), type: 'select', opts: SC(), w: '78px' }, { k: 's', label: L('الشدة', 'Severity'), type: 'select', opts: SC(), w: '78px' },
      { k: 'lv', label: L('المستوى', 'Level'), calc: r => { const v = (r.l || 0) * (r.s || 0), x = level(v); return `<span class="tag ${x[2]} nowrap">${v} · ${x[1]}</span>`; } },
      { k: 'control', label: L('إجراء التخفيف', 'Mitigation'), type: 'area', w: '200px' }, { k: 'owner', label: L('المسؤول', 'Owner'), w: '120px' }
    ] });
    el.querySelector('#rcsv').onclick = () => downloadCSV('risk-register', [L('الخطر', 'Risk'), L('الفئة', 'Category'), 'L', 'S', L('الدرجة', 'Score'), L('المستوى', 'Level'), L('إجراء التخفيف', 'Mitigation'), L('المسؤول', 'Owner')], st.rows.map(r => [r.risk, CAT().find(c => c[0] === r.cat)?.[1], r.l, r.s, r.l * r.s, level(r.l * r.s)[1], r.control, r.owner]));
    map();
  }
};
