import { L, esc, grid, fmt, form, observe, downloadCSV, icon } from '../core.js';

export default {
  blank: () => ({ title: '', cut: 80, rows: [{ cat: '', n: '' }] }),
  sample: () => ({ title: L('شكاوى العملاء – الربع الثالث', 'Customer complaints, Q3'), cut: 80, rows: [
    { cat: L('جسم غريب', 'Foreign matter'), n: 46 }, { cat: L('تسريب العبوة', 'Pack leak'), n: 31 }, { cat: L('خطأ طباعة التاريخ', 'Date code error'), n: 18 },
    { cat: L('طعم غير طبيعي', 'Off taste'), n: 12 }, { cat: L('ذوبان وإعادة تجميد', 'Melted and refrozen'), n: 9 }, { cat: L('نقص الوزن', 'Short weight'), n: 6 }, { cat: L('أخرى', 'Other'), n: 4 }
  ] }),
  render(el, ctx) {
    const st = ctx.st;
    el.innerHTML = `<p class="finding" id="pf"></p><div class="fig" dir="ltr" style="min-height:340px"><svg id="pc"></svg></div>
    <div class="cols sec"><section><h2>${L('الفئات', 'Categories')}</h2><div class="panel" id="pt" style="margin-bottom:14px"></div><div id="pg"></div></section><section><h2>${L('الترتيب والنسب', 'Ranking and shares')}</h2><div id="ps"></div><p class="noprint" style="margin-top:10px"><button class="btn sm" id="pcsv">${icon.csv}${L('تنزيل CSV', 'Download CSV')}</button></p></section></div>`;
    form(el.querySelector('#pt'), [{ k: 'title', label: L('العنوان', 'Title') }, { k: 'cut', label: L('حد القليل الحيوي (%)', 'Vital-few cut-off (%)'), type: 'num' }], st, () => { ctx.changed(); run(); });
    grid(el.querySelector('#pg'), { rows: st.rows, blank: () => ({ cat: '', n: '' }), add: L('إضافة فئة', 'Add category'), onChange: () => { ctx.changed(); run(); }, cols: [{ k: 'cat', label: L('الفئة', 'Category'), w: '170px' }, { k: 'n', label: L('العدد', 'Count'), type: 'num', w: '90px' }] });
    const svg = el.querySelector('#pc'); let d = () => {}; observe(svg, (w, h) => d(w, h));
    let sorted = [];
    function run() {
      const cut = st.cut || 80, rows = st.rows.filter(r => r.cat && r.n > 0), tot = rows.reduce((a, r) => a + r.n, 0);
      let c = 0; sorted = rows.slice().sort((a, b) => b.n - a.n).map(r => { const p = r.n / tot * 100, prev = c; c += p; return { ...r, p, cum: c, vital: prev < cut }; });
      const v = sorted.filter(r => r.vital);
      el.querySelector('#pf').innerHTML = sorted.length ? `${L(`${v.length} من ${sorted.length} فئات تمثل`, `${v.length} of ${sorted.length} categories account for`)} <b>${fmt(v.length ? v[v.length - 1].cum : 0, 0)}%</b> ${L('من الإجمالي', 'of the total')} (${tot}): ${esc(v.map(r => r.cat).join(L('، ', ', ')))}.` : `<span class="mute">${L('أضف الفئات وأعدادها.', 'Add categories and counts.')}</span>`;
      el.querySelector('#ps').innerHTML = sorted.length ? `<div class="scroll"><table class="g"><thead><tr><th>${L('الفئة', 'Category')}</th><th style="text-align:end">${L('العدد', 'Count')}</th><th style="text-align:end">%</th><th style="text-align:end">${L('التراكمي', 'Cumulative')}</th></tr></thead><tbody>${sorted.map(r => `<tr><td>${r.vital ? '<b>' + esc(r.cat) + '</b>' : esc(r.cat)}</td><td class="n">${r.n}</td><td class="n">${fmt(r.p, 1)}</td><td class="n">${fmt(r.cum, 1)}</td></tr>`).join('')}</tbody></table></div>` : '';
      d = (W, H) => {
        if (!sorted.length) { svg.innerHTML = ''; return; }
        const m = { l: 44, r: 46, t: 16, b: W < 560 ? 30 : 56 }, n = sorted.length, bw = (W - m.l - m.r) / n, top = sorted[0].n;
        const Y = v => m.t + (1 - v / top) * (H - m.t - m.b), P = p => m.t + (1 - p / 100) * (H - m.t - m.b);
        let s = [0, 25, 50, 75, 100].map(p => `<line x1="${m.l}" x2="${W - m.r}" y1="${P(p)}" y2="${P(p)}" stroke="var(--line)"/><text x="${W - m.r + 6}" y="${P(p) + 4}">${p}%</text>`).join('');
        s += [0, .5, 1].map(f => `<text x="${m.l - 8}" y="${Y(top * f) + 4}" text-anchor="end">${Math.round(top * f)}</text>`).join('');
        s += sorted.map((r, i) => `<rect x="${m.l + i * bw + bw * .14}" y="${Y(r.n)}" width="${bw * .72}" height="${H - m.b - Y(r.n)}" fill="${r.vital ? 'var(--brand2)' : 'color-mix(in srgb,var(--mute) 35%,var(--bg))'}"/>${bw > 34 ? `<text x="${m.l + (i + .5) * bw}" y="${Y(r.n) - 6}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${r.n}</text>` : ''}<text x="${m.l + (i + .5) * bw}" y="${H - m.b + 18}" text-anchor="middle">${W < 560 ? i + 1 : esc(r.cat.length > Math.floor(bw / 8) ? r.cat.slice(0, Math.max(3, Math.floor(bw / 8) - 1)) + '…' : r.cat)}</text>`).join('');
        s += `<line x1="${m.l}" x2="${W - m.r}" y1="${P(st.cut || 80)}" y2="${P(st.cut || 80)}" stroke="var(--red)" stroke-dasharray="6 4"/><polyline fill="none" stroke="var(--red)" stroke-width="2" points="${sorted.map((r, i) => (m.l + (i + .5) * bw) + ',' + P(r.cum)).join(' ')}"/>${sorted.map((r, i) => `<circle cx="${m.l + (i + .5) * bw}" cy="${P(r.cum)}" r="3.5" fill="var(--red)"/>`).join('')}`;
        svg.innerHTML = s;
      };
      d(svg.clientWidth, svg.clientHeight);
    }
    el.querySelector('#pcsv').onclick = () => downloadCSV('pareto', [L('الفئة', 'Category'), L('العدد', 'Count'), '%', L('التراكمي', 'Cumulative')], sorted.map(r => [r.cat, r.n, r.p.toFixed(1), r.cum.toFixed(1)]));
    run();
  }
};
