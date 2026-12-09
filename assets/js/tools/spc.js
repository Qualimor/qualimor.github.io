import { L, esc, form, fmt, num, niceTicks, observe } from '../core.js';

const Phi = z => { const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2); return z >= 0 ? (1 + y) / 2 : (1 - y) / 2; };
export const parse = s => String(s || '').split(/[\s,;،]+/).map(num).filter(x => x !== null);

export function stats(x, lsl, usl) {
  const n = x.length; if (n < 2) return null;
  const mean = x.reduce((a, b) => a + b, 0) / n;
  const mr = x.slice(1).map((v, i) => Math.abs(v - x[i])), mrb = mr.reduce((a, b) => a + b, 0) / mr.length;
  const sw = mrb / 1.128, so = Math.sqrt(x.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
  const r = { n, mean, mr, mrb, sw, so, ucl: mean + 2.66 * mrb, lcl: mean - 2.66 * mrb, mrucl: 3.267 * mrb, min: Math.min(...x), max: Math.max(...x) };
  const hasL = lsl !== null && lsl !== '' && isFinite(lsl), hasU = usl !== null && usl !== '' && isFinite(usl);
  if (hasL && hasU) { r.cp = (usl - lsl) / (6 * sw); r.pp = (usl - lsl) / (6 * so); }
  const k = (s) => Math.min(hasU ? (usl - mean) / (3 * s) : Infinity, hasL ? (mean - lsl) / (3 * s) : Infinity);
  if (hasL || hasU) { r.cpk = k(sw); r.ppk = k(so); r.ppm = ((hasL ? Phi((lsl - mean) / sw) : 0) + (hasU ? 1 - Phi((usl - mean) / sw) : 0)) * 1e6; r.out = x.filter(v => (hasL && v < lsl) || (hasU && v > usl)).length; }
  // Western Electric rules on the individuals chart
  const z = x.map(v => (v - mean) / sw), f = x.map(() => new Set());
  z.forEach((v, i) => {
    if (Math.abs(v) > 3) f[i].add(1);
    if (i >= 2) { const w = z.slice(i - 2, i + 1); [1, -1].forEach(sg => { if (w.filter(q => q * sg > 2).length >= 2 && v * sg > 2) f[i].add(2); }); }
    if (i >= 4) { const w = z.slice(i - 4, i + 1); [1, -1].forEach(sg => { if (w.filter(q => q * sg > 1).length >= 4 && v * sg > 1) f[i].add(3); }); }
    if (i >= 7) { const w = z.slice(i - 7, i + 1); if (w.every(q => q > 0) || w.every(q => q < 0)) f[i].add(4); }
  });
  r.flags = f.map(s => [...s]);
  return r;
}

function lineChart(svg, vals, o) {
  return (W, H) => {
    if (!vals.length) { svg.innerHTML = ''; return; }
    const m = { l: 52, r: W < 520 ? 44 : 70, t: 14, b: 28 };
    const ext = [...vals, o.ucl, o.lcl, o.cl, o.lsl, o.usl].filter(v => v !== undefined && v !== null && isFinite(v));
    let lo = Math.min(...ext), hi = Math.max(...ext); const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
    const X = i => m.l + (vals.length < 2 ? 0 : i * (W - m.l - m.r) / (vals.length - 1)), Y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
    const ticks = niceTicks(lo, hi, W < 520 ? 4 : 6), every = Math.ceil(vals.length / (W < 520 ? 6 : 12));
    let s = ticks.map(t => `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${Y(t) + 4}" text-anchor="end">${+t.toFixed(4)}</text>`).join('');
    vals.forEach((v, i) => { if (i % every === 0 || i === vals.length - 1) s += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${i + 1}</text>`; });
    const ln = (v, lab, col, dash) => (v === undefined || v === null || !isFinite(v)) ? '' : `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${col}" stroke-width="1.5"${dash ? ' stroke-dasharray="6 4"' : ''}/><text x="${W - m.r + 6}" y="${Y(v) + 4}" style="fill:${col};font-weight:600">${lab}</text>`;
    s += ln(o.usl, 'USL', 'var(--red)') + ln(o.lsl, 'LSL', 'var(--red)') + ln(o.ucl, 'UCL', 'var(--brand2)', 1) + ln(o.lcl, o.lcl !== undefined && o.lcl > lo ? 'LCL' : '', 'var(--brand2)', 1) + ln(o.cl, W < 520 ? 'CL' : 'X̄', 'var(--mute)');
    s += `<polyline fill="none" stroke="var(--ink)" stroke-width="1.6" points="${vals.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/>`;
    s += vals.map((v, i) => { const bad = o.flags && o.flags[i] && o.flags[i].length; return `<circle cx="${X(i)}" cy="${Y(v)}" r="${bad ? 5 : 3}" fill="${bad ? 'var(--red)' : 'var(--ink)'}"><title>${i + 1}: ${v}${bad ? ' · ' + L('قاعدة', 'rule') + ' ' + o.flags[i].join(',') : ''}</title></circle>`; }).join('');
    svg.innerHTML = s;
  };
}
function histo(svg, x, r, lsl, usl) {
  return (W, H) => {
    if (!r) { svg.innerHTML = ''; return; }
    const m = { l: 40, r: 16, t: 22, b: 28 };
    const ext = [r.min, r.max, lsl, usl].filter(v => v !== null && v !== '' && isFinite(v)); let lo = Math.min(...ext), hi = Math.max(...ext); const pd = (hi - lo) * .06 || 1; lo -= pd; hi += pd;
    const k = Math.max(5, Math.ceil(Math.log2(r.n) + 1)), bw = (r.max - r.min) / k || 1, bins = Array(k).fill(0);
    x.forEach(v => bins[Math.min(k - 1, Math.floor((v - r.min) / bw))]++);
    const top = Math.max(...bins, r.n * bw / (r.so * Math.sqrt(2 * Math.PI))), X = v => m.l + (v - lo) / (hi - lo) * (W - m.l - m.r), Y = c => H - m.b - c / top * (H - m.t - m.b) * .9;
    let s = bins.map((c, i) => `<rect x="${X(r.min + i * bw) + 1}" y="${Y(c)}" width="${Math.max(1, X(r.min + (i + 1) * bw) - X(r.min + i * bw) - 2)}" height="${H - m.b - Y(c)}" fill="color-mix(in srgb,var(--brand2) 55%,var(--bg))"/>`).join('');
    const pts = []; for (let i = 0; i <= 80; i++) { const v = lo + (hi - lo) * i / 80, d = Math.exp(-(((v - r.mean) / r.so) ** 2) / 2) / (r.so * Math.sqrt(2 * Math.PI)); pts.push(X(v) + ',' + (H - m.b - d * r.n * bw / top * (H - m.t - m.b) * .9)); }
    s += `<polyline fill="none" stroke="var(--ink)" stroke-width="1.5" points="${pts.join(' ')}"/>`;
    [[lsl, 'LSL'], [usl, 'USL']].forEach(([v, t]) => { if (v !== null && v !== '' && isFinite(v)) s += `<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H - m.b}" stroke="var(--red)" stroke-width="2"/><text x="${X(v)}" y="${m.t - 6}" text-anchor="middle" style="fill:var(--red);font-weight:600">${t}</text>`; });
    niceTicks(lo, hi, W < 420 ? 3 : 5).forEach(t => { s += `<text x="${X(t)}" y="${H - 8}" text-anchor="middle">${+t.toFixed(4)}</text>`; });
    svg.innerHTML = s;
  };
}

export default {
  blank: () => ({ name: '', unit: '', lsl: '', usl: '', data: '' }),
  sample: () => {
    let s = 11; const rn = () => { let a = 0; for (let i = 0; i < 6; i++) a += (s = s * 16807 % 2147483647) / 2147483647; return a - 3; };
    const d = []; for (let i = 0; i < 40; i++) d.push((252 + rn() * 0.7 * 1.41 + (i >= 31 ? 0.9 : 0)).toFixed(1));
    return { name: L('الوزن الصافي لعبوة 250 غ', 'Net weight, 250 g pack'), unit: L('غ', 'g'), lsl: 250, usl: 256, data: d.join(' ') };
  },
  render(el, ctx) {
    const st = ctx.st;
    el.innerHTML = `<div class="kpis" id="pk"></div><p class="verdict" id="pv"></p>
    <section class="sec"><div class="chead"><h2>${L('خريطة القيم الفردية', 'Individuals chart')} (I)</h2><span class="mute small" id="pn"></span></div><div class="fig" dir="ltr" style="min-height:300px"><svg id="ci"></svg></div></section>
    <div class="cols sec"><section><h2>${L('خريطة المدى المتحرك', 'Moving range chart')} (MR)</h2><div class="fig" dir="ltr" style="min-height:220px"><svg id="cm"></svg></div></section><section><h2>${L('التوزيع مقابل المواصفة', 'Distribution against specification')}</h2><div class="fig" dir="ltr" style="min-height:220px"><svg id="ch"></svg></div></section></div>
    <div class="cols sec"><section><h2>${L('البيانات', 'Data')}</h2><div class="panel" id="pf"></div></section><section><h2>${L('إشارات خارج التحكم', 'Out-of-control signals')}</h2><div id="pr"></div><p class="note">${L('القاعدة 1: نقطة خارج ±3σ. القاعدة 2: نقطتان من 3 بعد 2σ في نفس الجهة. القاعدة 3: 4 من 5 بعد 1σ في نفس الجهة. القاعدة 4: 8 نقاط متتالية في جهة واحدة من الخط المركزي.', 'Rule 1: a point beyond ±3σ. Rule 2: 2 of 3 beyond 2σ on one side. Rule 3: 4 of 5 beyond 1σ on one side. Rule 4: 8 in a row on one side of the centre line.')}</p></section></div>`;
    form(el.querySelector('#pf'), [{ k: 'name', label: L('الخاصية', 'Characteristic') }, { k: 'unit', label: L('الوحدة', 'Unit') }, { k: 'lsl', label: L('الحد الأدنى للمواصفة LSL', 'Lower spec LSL'), type: 'num' }, { k: 'usl', label: L('الحد الأعلى للمواصفة USL', 'Upper spec USL'), type: 'num' }, { k: 'data', label: L('القراءات بالترتيب الزمني (افصل بمسافة أو سطر أو فاصلة)، أو الصق عمودًا من Excel', 'Readings in time order (space, line or comma separated), or paste a column from Excel'), type: 'area', rows: 7, wide: true }], st, () => { ctx.changed(); run(); });
    const ci = el.querySelector('#ci'), cm = el.querySelector('#cm'), ch = el.querySelector('#ch');
    let dI = () => {}, dM = () => {}, dH = () => {};
    observe(ci, (w, h) => dI(w, h)); observe(cm, (w, h) => dM(w, h)); observe(ch, (w, h) => dH(w, h));
    function run() {
      const x = parse(st.data), lsl = num(st.lsl), usl = num(st.usl), r = stats(x, lsl, usl), u = st.unit ? ' ' + st.unit : '';
      el.querySelector('#pn').textContent = st.name ? `${st.name}${st.unit ? ' (' + st.unit + ')' : ''} · n = ${x.length}` : `n = ${x.length}`;
      if (!r) { el.querySelector('#pk').innerHTML = ''; el.querySelector('#pv').innerHTML = `<span class="mute">${L('أدخل قراءتين على الأقل؛ يُفضّل 25 قراءة أو أكثر.', 'Enter at least two readings; 25 or more is better.')}</span>`; dI = dM = dH = () => { ci.innerHTML = cm.innerHTML = ch.innerHTML = ''; }; dI(); el.querySelector('#pr').innerHTML = ''; return; }
      const sig = r.flags.map((f, i) => [i, f]).filter(([, f]) => f.length);
      const cls = v => v === undefined ? '' : v >= 1.33 ? 'green' : v >= 1 ? 'amber' : 'red';
      el.querySelector('#pk').innerHTML = [[fmt(r.mean, 2), L('المتوسط', 'Mean') + (st.unit ? ` (${esc(st.unit)})` : ''), ''], [fmt(r.sw, 3), L('σ داخلي', 'σ within'), ''], [fmt(r.cp), 'Cp', cls(r.cp)], [fmt(r.cpk), 'Cpk', cls(r.cpk)], [fmt(r.pp), 'Pp', cls(r.pp)], [fmt(r.ppk), 'Ppk', cls(r.ppk)], [r.ppm === undefined ? '—' : fmt(r.ppm, 0), L('PPM متوقع خارج المواصفة', 'Expected PPM out of spec'), r.ppm > 2700 ? 'red' : ''], [sig.length, L('نقاط بإشارة', 'Points signalling'), sig.length ? 'red' : 'green']].map(k => `<div class="kpi ${k[2]}"><b dir="ltr">${k[0]}</b><span>${k[1]}</span></div>`).join('');
      const cpk = r.cpk;
      el.querySelector('#pv').innerHTML = cpk === undefined ? `<span class="mute">${L('أدخل حدود المواصفة لحساب قدرة العملية.', 'Enter specification limits to calculate capability.')}</span>` : `<span class="tag ${cls(cpk)}">${cpk >= 1.33 ? L('العملية قادرة', 'Process capable') : cpk >= 1 ? L('قدرة حدّية', 'Marginal capability') : L('العملية غير قادرة', 'Process not capable')}</span> ${sig.length ? L('· العملية ليست في حالة تحكم إحصائي، لذا تُقرأ مؤشرات القدرة بحذر حتى إزالة الأسباب الخاصة.', '· The process is not in statistical control, so read capability with caution until special causes are removed.') : L('· لا إشارات خارج التحكم.', '· No out-of-control signals.')}`;
      dI = lineChart(ci, x, { cl: r.mean, ucl: r.ucl, lcl: r.lcl, lsl, usl, flags: r.flags });
      dM = lineChart(cm, [null, ...r.mr].slice(1), { cl: r.mrb, ucl: r.mrucl, lcl: 0, flags: r.mr.map(v => v > r.mrucl ? [1] : []) });
      dH = histo(ch, x, r, lsl, usl);
      [[ci, dI], [cm, dM], [ch, dH]].forEach(([s, d]) => d(s.clientWidth, s.clientHeight));
      el.querySelector('#pr').innerHTML = sig.length ? `<div class="scroll"><table class="g"><thead><tr><th>${L('النقطة', 'Point')}</th><th>${L('القيمة', 'Value')}</th><th>${L('القواعد', 'Rules')}</th></tr></thead><tbody>${sig.map(([i, f]) => `<tr><td class="num">${i + 1}</td><td class="n">${x[i]}${esc(u)}</td><td>${f.map(n => `<span class="tag red">${L('قاعدة', 'Rule')} ${n}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel"><span class="tag green">${L('مستقرة', 'Stable')}</span> ${L('كل النقاط ضمن حدود التحكم ولا أنماط غير عشوائية.', 'All points within control limits with no non-random patterns.')}</div>`;
    }
    run();
  }
};
