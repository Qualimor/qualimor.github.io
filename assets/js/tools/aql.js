import { L, esc, form, fmt, num, observe, niceTicks } from '../core.js';

// ISO 2859-1 Table 1 (code letters) and Table 2-A (single sampling, normal inspection)
const LOTS = [8, 15, 25, 50, 90, 150, 280, 500, 1200, 3200, 10000, 35000, 150000, 500000, Infinity];
const LV = { S1: 'AAAAABBBCCCCDDD', S2: 'AAAABBBCCCDDDEE', S3: 'AABBCCDDEEFFGGH', S4: 'AABCCDEEFGGHJJK', I: 'AABCCDEFGHJKLMN', II: 'ABCDEFGHJKLMNPQ', III: 'BCDEFGHJKLMNPQR' };
const LET = 'ABCDEFGHJKLMNPQR', N = [2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800, 1250, 2000];
export const AQLS = ['0.010', '0.015', '0.025', '0.040', '0.065', '0.10', '0.15', '0.25', '0.40', '0.65', '1.0', '1.5', '2.5', '4.0', '6.5', '10'];
const AC = [0, 1, 2, 3, 5, 7, 10, 14, 21];
// Cells sit on diagonals of the table: letter index + AQL index = 14 gives Ac 0, 15 is an up arrow, 16 a down arrow, 17.. gives Ac 1..21
export function plan(lot, level, aql) {
  const li = LOTS.findIndex(x => lot <= x), letter = LV[level][li];
  let i = LET.indexOf(letter);
  if (aql === '0') return { letter, n: N[i], ac: 0, re: 1, i, from: letter };
  const j = AQLS.indexOf(aql); if (j < 0) return { letter, n: N[i], ac: 0, re: 1, i, from: letter }; let guard = 0;
  while (guard++ < 40) {
    const d = i + j;
    if (d < 14 || d === 16) { if (i < 15) i++; else i--; continue; }
    else if (d === 15 || d > 24) { if (i > 0) { i--; continue; } i++; continue; }
    const ac = d === 14 ? 0 : AC[d - 16];
    return { letter, n: N[i], ac, re: ac + 1, i, from: LET[i] };
  }
  return null;
}
export function pa(n, c, p) { let s = 0, t = Math.pow(1 - p, n); for (let k = 0; k <= c; k++) { s += t; t = t * (n - k) / (k + 1) * p / (1 - p); } return Math.min(1, s); }

const CL = () => [['cr', L('حرجة', 'Critical'), 'var(--red)'], ['ma', L('كبرى', 'Major'), 'var(--brand2)'], ['mi', L('بسيطة', 'Minor'), 'var(--amber)']];
export default {
  blank: () => ({ lot: '', level: 'II', cr: '0', ma: '2.5', mi: '4.0', fcr: '', fma: '', fmi: '', item: '' }),
  sample: () => ({ lot: 3000, level: 'II', cr: '0', ma: '2.5', mi: '4.0', fcr: 0, fma: 3, fmi: 9, item: L('عبوات آيس كريم 1 لتر – دفعة 1123', '1 L ice cream tubs, batch 1123') }),
  render(el, ctx) {
    const st = ctx.st, opt = [['0', L('صفر (لا يُقبل أي عيب)', 'Zero (no defect accepted)')], ...AQLS.map(a => [a, a])];
    el.innerHTML = `<div class="cols r"><div class="panel" id="af"></div><div><div class="aqlbig" id="ab"></div><div class="aqlc" id="ac"></div></div></div>
    <section class="sec"><h2>${L('منحنى خاصية التشغيل OC', 'Operating characteristic (OC) curve')}</h2><p class="lead">${L('احتمال قبول الدفعة مقابل نسبة العيوب الفعلية فيها.', 'Probability of accepting the lot against its true percent defective.')}</p><div class="fig" dir="ltr" style="min-height:300px"><svg id="ao"></svg></div></section>
    <p class="note">${L('خطة معاينة مفردة، فحص عادي حسب جدولي ISO 2859-1. عند تحريك السهم في الجدول يتغير حجم العينة تبعًا لذلك. راجع النتيجة مع نسختك المعتمدة من المواصفة.', 'Single sampling, normal inspection, from ISO 2859-1 tables. Where the table arrow points to another row, the sample size changes with it. Check against your controlled copy of the standard.')}</p>`;
    form(el.querySelector('#af'), [{ k: 'item', label: L('الصنف / الدفعة', 'Item / lot'), wide: true }, { k: 'lot', label: L('حجم الدفعة', 'Lot size'), type: 'num' }, { k: 'level', label: L('مستوى الفحص', 'Inspection level'), type: 'select', opts: [['I', L('عام I', 'General I')], ['II', L('عام II (الافتراضي)', 'General II (default)')], ['III', L('عام III', 'General III')], ['S1', 'S-1'], ['S2', 'S-2'], ['S3', 'S-3'], ['S4', 'S-4']] }, { k: 'cr', label: 'AQL ' + L('حرجة', 'critical'), type: 'select', opts: opt }, { k: 'ma', label: 'AQL ' + L('كبرى', 'major'), type: 'select', opts: opt }, { k: 'mi', label: 'AQL ' + L('بسيطة', 'minor'), type: 'select', opts: opt }, { k: 'fcr', label: L('عيوب حرجة وُجدت', 'Critical found'), type: 'num' }, { k: 'fma', label: L('عيوب كبرى وُجدت', 'Major found'), type: 'num' }, { k: 'fmi', label: L('عيوب بسيطة وُجدت', 'Minor found'), type: 'num' }], st, () => { ctx.changed(); run(); });
    const svg = el.querySelector('#ao'); let D = () => {}; observe(svg, (w, h) => D(w, h));
    function run() {
      const lot = num(st.lot);
      if (!(lot >= 2)) { el.querySelector('#ab').innerHTML = `<p class="mute">${L('أدخل حجم دفعة 2 أو أكثر.', 'Enter a lot size of 2 or more.')}</p>`; el.querySelector('#ac').innerHTML = ''; D = () => { svg.innerHTML = ''; }; D(); return; }
      const ps = CL().map(c => [c, plan(lot, st.level, st[c[0]])]);
      const nMax = Math.max(...ps.map(p => p[1].n)), all = nMax >= lot;
      const anyRej = ps.some(([c, p]) => { const f = num(st['f' + c[0]]); return f !== null && f >= p.re; }), anyIn = ps.some(([c]) => num(st['f' + c[0]]) !== null);
      el.querySelector('#ab').innerHTML = `<div><span class="mute">${L('حرف الكود', 'Code letter')}</span><b>${ps[0][1].letter}</b></div><div><span class="mute">${L('افحص', 'Inspect')}</span><b class="num">${all ? lot : nMax}</b><span class="mute">${all ? L('فحص 100% (العينة ≥ الدفعة)', '100% inspection (sample ≥ lot)') : L('وحدة من الدفعة', 'units from the lot')}</span></div>${anyIn ? `<div class="dec ${anyRej ? 'rej' : 'acc'}"><span>${L('القرار', 'Decision')}</span><b>${anyRej ? L('رفض الدفعة', 'Reject lot') : L('قبول الدفعة', 'Accept lot')}</b></div>` : ''}`;
      el.querySelector('#ac').innerHTML = ps.map(([c, p]) => { const f = num(st['f' + c[0]]), ok = f === null ? null : f < p.re; return `<div class="ac" style="--c:${c[2]}"><b>${c[1]}</b><span class="mute small">AQL ${st[c[0]] === '0' ? '0' : esc(st[c[0]])} · n = ${Math.min(p.n, lot)}${p.from !== p.letter ? ` (${L('سهم إلى', 'arrow to')} ${p.from})` : ''}</span><div class="acre"><span>Ac <b>${p.ac}</b></span><span>Re <b>${p.re}</b></span></div>${ok === null ? '' : `<span class="tag ${ok ? 'green' : 'red'}">${f} ${L('عيب', 'found')} · ${ok ? L('مقبول', 'Accept') : L('مرفوض', 'Reject')}</span>`}</div>`; }).join('');
      D = (W, H) => {
        const m = { l: 46, r: 16, t: 14, b: 34 }, pmax = Math.max(0.02, ...ps.map(([, p]) => { let x = 0; while (x < 1 && pa(p.n, p.ac, x) > 0.03) x += 0.002; return x; }));
        const X = p => m.l + p / pmax * (W - m.l - m.r), Y = v => m.t + (1 - v) * (H - m.t - m.b);
        let s = [0, .25, .5, .75, 1].map(v => `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${v * 100}%</text>`).join('');
        s += niceTicks(0, pmax * 100, W < 520 ? 4 : 6).map(t => `<text x="${X(t / 100)}" y="${H - 12}" text-anchor="middle">${t}%</text>`).join('');
        ps.forEach(([c, p], k) => { const pts = []; for (let i = 0; i <= 100; i++) { const x = pmax * i / 100; pts.push(X(x) + ',' + Y(pa(p.n, p.ac, x))); } s += `<polyline fill="none" stroke="${c[2]}" stroke-width="2.4" points="${pts.join(' ')}"/>`; const lx = pmax * (0.05 + k * 0.1); s += `<text x="${X(lx) + 6}" y="${Y(pa(p.n, p.ac, lx)) - 8}" style="fill:${c[2]};font-weight:600">${c[1]}</text>`; });
        svg.innerHTML = s;
      };
      D(svg.clientWidth, svg.clientHeight);
    }
    run();
  }
};
