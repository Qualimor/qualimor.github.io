// Qualimor core: language, tool registry, small UI kit, chart helpers
export const lang = (() => { try { return localStorage.getItem('qm:lang') || 'ar'; } catch (e) { return 'ar'; } })();
export const rtl = lang === 'ar';
export const L = (ar, en) => (lang === 'ar' ? ar : en);
export function setLang(l) { try { localStorage.setItem('qm:lang', l); } catch (e) {} location.reload(); }
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (x, d = 2) => (x === null || x === undefined || !isFinite(x)) ? '—' : Number(x).toLocaleString(lang === 'ar' ? 'en-US' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
export const num = v => { const x = parseFloat(String(v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.')); return isFinite(x) ? x : null; };
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const CATS = [
  { id: 'fs', ar: 'سلامة الغذاء', en: 'Food safety' },
  { id: 'st', ar: 'القياس والتحليل الإحصائي', en: 'Measurement and statistics' },
  { id: 'ps', ar: 'حل المشكلات والإجراءات التصحيحية', en: 'Problem solving and corrective action' },
  { id: 'au', ar: 'الفحص والتدقيق', en: 'Inspection and audit' }
];
export const TOOLS = [
  { id: 'haccp', ab: 'HACCP', cat: 'fs', ar: 'تحليل المخاطر وتحديد نقاط التحكم الحرجة', en: 'Hazard analysis and CCP determination', dar: 'تحليل المخاطر لكل خطوة، شجرة القرار، وخطة نقاط التحكم الحرجة.', den: 'Hazard analysis per step, the decision tree, and the CCP plan.', std: 'Codex CXC 1-1969 · ISO 22000:2018 §8.5' },
  { id: 'allergen', ab: 'ALG', cat: 'fs', ar: 'مصفوفة مسببات الحساسية', en: 'Allergen matrix', dar: 'المنتجات مقابل مسببات الحساسية الـ14، مع عبارات الملصق.', den: 'Products against the 14 allergens, with label statements.', std: 'EU 1169/2011 Annex II · Codex CXS 1-1985' },
  { id: 'sanitizer', ab: 'ppm', cat: 'fs', ar: 'حاسبة تخفيف المطهرات', en: 'Sanitizer dilution calculator', dar: 'كمية المركّز اللازمة للوصول إلى تركيز محدد بالـ ppm.', den: 'Stock needed to reach a target ppm, and the reverse.', std: 'C₁·V₁ = C₂·V₂' },
  { id: 'risk', ab: '5×5', cat: 'fs', ar: 'مصفوفة تقييم المخاطر', en: 'Risk assessment matrix', dar: 'تقييم الاحتمالية والشدة لمخاطر الغش والحماية والموردين.', den: 'Likelihood and severity for fraud, defence, supplier and PRP risks.', std: 'TACCP · VACCP · ISO 22000 §6.1' },
  { id: 'spc', ab: 'SPC', cat: 'st', ar: 'خرائط التحكم وقدرة العملية', en: 'Control charts and process capability', dar: 'خريطة I-MR، قواعد الإنذار، و Cp / Cpk / Pp / Ppk.', den: 'I-MR chart, run rules, and Cp / Cpk / Pp / Ppk.', std: 'Shewhart I-MR · Western Electric rules' },
  { id: 'pareto', ab: '80/20', cat: 'st', ar: 'تحليل باريتو', en: 'Pareto analysis', dar: 'ترتيب الأسباب وتحديد القليل الحيوي حتى 80%.', den: 'Rank causes and find the vital few up to 80%.', std: 'Pareto principle' },
  { id: 'fishbone', ab: '6M', cat: 'ps', ar: 'مخطط عظمة السمكة', en: 'Fishbone diagram', dar: 'الأسباب المحتملة في 6 فئات مع تحديد الأرجح.', den: 'Possible causes in six categories, likely ones flagged.', std: 'Ishikawa · 6M' },
  { id: 'whys', ab: '5W', cat: 'ps', ar: 'تحليل لماذا الخمسة', en: '5 Whys analysis', dar: 'سلسلة الأسباب بالدليل حتى السبب الجذري.', den: 'An evidence-backed why chain to the root cause.', std: '5 Whys · reverse "therefore" check' },
  { id: 'ncr', ab: 'NCR', cat: 'ps', ar: 'تقرير عدم المطابقة والإجراء التصحيحي', en: 'Nonconformity report and CAPA', dar: 'التسجيل، التصرف في المنتج، الإجراءات، والتحقق من الفاعلية.', den: 'Record, product disposition, actions and effectiveness check.', std: 'ISO 22000:2018 §8.9 · ISO 9001:2015 §10.2' },
  { id: 'eightd', ab: '8D', cat: 'ps', ar: 'تقرير الخطوات الثماني 8D', en: '8D report', dar: 'من تشكيل الفريق حتى منع التكرار والإغلاق.', den: 'From team formation to prevention and closure.', std: '8 Disciplines (D0–D8)' },
  { id: 'aql', ab: 'AQL', cat: 'au', ar: 'خطط المعاينة AQL', en: 'AQL sampling plans', dar: 'حجم العينة وأرقام القبول والرفض ومنحنى OC.', den: 'Sample size, accept and reject numbers, and the OC curve.', std: 'ISO 2859-1 · single sampling, normal inspection' },
  { id: 'audit', ab: 'AUD', cat: 'au', ar: 'قائمة التدقيق الداخلي', en: 'Internal audit checklist', dar: 'أسئلة بنود ISO 22000 مع تصنيف النتائج والملخص.', den: 'ISO 22000 clause questions, finding grades and summary.', std: 'ISO 22000:2018 · ISO 19011:2018' }
];
export const tool = id => TOOLS.find(t => t.id === id);
export const tname = t => L(t.ar, t.en);

/* ---------- small UI kit ---------- */
export const icon = {
  del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 7h14M10 11v6M14 11v6M7 7l1 12h8l1-12M9 7V4h6v3"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  csv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'
};

let toastT;
export function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
}

export function modal(html) {
  let m = document.getElementById('qm-modal');
  if (!m) { m = document.createElement('div'); m.id = 'qm-modal'; m.className = 'modal'; m.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"></div>'; document.body.append(m); m.addEventListener('click', e => { if (e.target === m) closeModal(); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); }); }
  m.firstChild.innerHTML = html; m.classList.add('on');
  const f = m.querySelector('input,button'); if (f) setTimeout(() => f.focus(), 30);
  return m.firstChild;
}
export function closeModal() { const m = document.getElementById('qm-modal'); if (m) m.classList.remove('on'); }
export function ask(msg, okLabel) {
  return new Promise(res => {
    const d = modal(`<h2>${esc(msg)}</h2><div class="acts"><button class="btn pri" data-y>${esc(okLabel || L('تأكيد', 'Confirm'))}</button><button class="btn" data-n>${L('إلغاء', 'Cancel')}</button></div>`);
    d.querySelector('[data-y]').onclick = () => { closeModal(); res(true); };
    d.querySelector('[data-n]').onclick = () => { closeModal(); res(false); };
  });
}

function control(c, v, attrs) {
  const val = v ?? '';
  if (c.type === 'select') return `<select ${attrs}>${c.opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(val) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
  if (c.type === 'area') return `<textarea ${attrs} rows="${c.rows || 2}" placeholder="${esc(c.ph || '')}">${esc(val)}</textarea>`;
  if (c.type === 'check') return `<input type="checkbox" ${attrs}${val ? ' checked' : ''}>`;
  const t = c.type === 'num' ? 'text" inputmode="decimal' : (c.type === 'date' ? 'date' : 'text');
  return `<input type="${t}" ${attrs} value="${esc(val)}" placeholder="${esc(c.ph || '')}">`;
}
function readVal(c, el) { if (c.type === 'check') return el.checked; if (c.type === 'num') { const x = num(el.value); return x === null ? '' : x; } return el.value; }

// Editable table. cols: {k,label,type,opts,w,calc(row,i)->html}
export function grid(host, o) {
  const { cols, rows, onChange } = o;
  const draw = () => {
    host.innerHTML = `<div class="scroll"><table class="g"><thead><tr><th>#</th>${cols.map(c => `<th${c.w ? ` style="min-width:${c.w}"` : ''}>${c.label}</th>`).join('')}<th class="noprint"></th></tr></thead><tbody>${rows.map((r, i) => `<tr data-i="${i}"><td class="rowno">${i + 1}</td>${cols.map(c => c.calc ? `<td class="${c.cls || 'c'}" data-calc="${c.k}">${c.calc(r, i)}</td>` : `<td${c.type === 'check' ? ' class="c"' : ''}>${control(c, r[c.k], `data-k="${c.k}" aria-label="${esc(c.label.replace(/<[^>]+>/g, ''))} ${i + 1}"`)}</td>`).join('')}<td class="noprint c"><button class="btn sm ghost del" data-del="${i}" aria-label="${L('حذف الصف', 'Delete row')} ${i + 1}">${icon.del}</button></td></tr>`).join('')}</tbody></table></div><div class="noprint" style="margin-top:10px"><button class="btn sm" data-add>${icon.plus}${o.add || L('إضافة صف', 'Add row')}</button></div>`;
  };
  const refresh = i => { const tr = host.querySelector(`tr[data-i="${i}"]`); if (!tr) return; cols.filter(c => c.calc).forEach(c => { tr.querySelector(`[data-calc="${c.k}"]`).innerHTML = c.calc(rows[i], i); }); };
  const refreshAll = () => rows.forEach((r, i) => refresh(i));
  host.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; const i = +e.target.closest('tr').dataset.i; const c = cols.find(x => x.k === k); rows[i][k] = readVal(c, e.target); refresh(i); onChange && onChange(i, k); });
  host.addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; const c = cols.find(x => x.k === k); if (c.type === 'check' || c.type === 'select') { const i = +e.target.closest('tr').dataset.i; rows[i][k] = readVal(c, e.target); refresh(i); onChange && onChange(i, k); } });
  host.addEventListener('click', e => {
    const d = e.target.closest('[data-del]'); if (d) { rows.splice(+d.dataset.del, 1); draw(); onChange && onChange(-1); return; }
    if (e.target.closest('[data-add]')) { rows.push(o.blank ? o.blank() : {}); draw(); onChange && onChange(-1); const last = host.querySelector('tbody tr:last-child input,tbody tr:last-child textarea'); last && last.focus(); }
  });
  draw();
  return { draw, refresh, refreshAll };
}

// Simple form bound to an object. fields: {k,label,type,opts,wide,ph}
export function form(host, fields, obj, onChange) {
  host.innerHTML = `<div class="fields">${fields.map(f => f.type === 'check' ? `<label class="chk${f.wide ? ' wide' : ''}">${control(f, obj[f.k], `data-k="${f.k}"`)} ${f.label}</label>` : `<label class="f${f.wide ? ' wide' : ''}"><span>${f.label}</span>${control(f, obj[f.k], `data-k="${f.k}"`)}</label>`).join('')}</div>`;
  const h = e => { const k = e.target.dataset.k; if (!k) return; const f = fields.find(x => x.k === k); obj[k] = readVal(f, e.target); onChange && onChange(k); };
  host.addEventListener('input', h); host.addEventListener('change', h);
}

export function downloadCSV(name, header, rows) {
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '﻿' + [header, ...rows].map(r => r.map(q).join(',')).join('\r\n');
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name + '.csv'; document.body.append(a); a.click(); a.remove(); } catch (e) { toast(L('تعذر التنزيل هنا', 'Download is blocked here')); }
}

/* ---------- chart helpers ---------- */
export const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
export function niceTicks(min, max, n = 5) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0)), r = step0 / mag;
  const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag;
  const out = []; for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
}
export function observe(svg, draw) { const ro = new ResizeObserver(() => draw(svg.clientWidth, svg.clientHeight)); ro.observe(svg); return ro; }
