import { L, esc, icon, observe, rtl } from '../core.js';

const CATS = () => [['man', L('الأفراد', 'Man')], ['machine', L('المعدات', 'Machine')], ['method', L('الطريقة', 'Method')], ['material', L('المواد', 'Material')], ['measure', L('القياس', 'Measurement')], ['env', L('البيئة', 'Environment')]];
const C = (t, likely = false) => ({ t, likely });

export default {
  blank: () => ({ problem: '', c: { man: [], machine: [], method: [], material: [], measure: [], env: [] } }),
  sample: () => ({ problem: L('شظايا بلاستيك في آيس كريم الفستق', 'Plastic fragments in pistachio ice cream'), c: {
    man: [C(L('عدم فحص الغربال بعد التنظيف', 'Sieve not checked after cleaning'), true), C(L('مشغل جديد بدون تدريب', 'New operator not trained'))],
    machine: [C(L('شفرة كاشط الخلاط متآكلة', 'Worn mixer scraper blade'), true), C(L('جهاز كشف المعادن لا يكشف البلاستيك', 'Metal detector does not see plastic'))],
    method: [C(L('لا توجد قائمة فحص لسلامة الأدوات البلاستيكية', 'No check of plastic tool integrity'))],
    material: [C(L('أغطية عبوات الفستق هشة', 'Brittle pistachio paste lids'))],
    measure: [C(L('فحص بصري فقط للمنتج النهائي', 'Visual check only on finished product'))],
    env: [C(L('أدوات بلاستيكية غير ملونة في المنطقة', 'Non-coloured plastic tools in the area'))]
  } }),
  render(el, ctx) {
    const st = ctx.st, CT = CATS();
    el.innerHTML = `<label class="f" style="max-width:720px"><span>${L('المشكلة (رأس السمكة)', 'Problem (fish head)')}</span><input id="fp" value="${esc(st.problem)}"></label>
    <div class="scroll sec"><div class="fig fishfig" dir="ltr"><svg id="fs"></svg></div></div>
    <p class="note">${L('الأسباب المظللة بالأحمر محددة كأسباب مرجحة للتحقق منها بتحليل لماذا الخمسة.', 'Causes in red are flagged as likely, to verify with a 5 Whys.')}</p>
    <section class="sec"><h2>${L('الأسباب حسب الفئة', 'Causes by category')}</h2><div class="cats6" id="fc"></div></section>`;
    const svg = el.querySelector('#fs'); let D = () => {};
    const draw = () => {
      D = (W, H) => {
        const head = 190, m = 18, y0 = H / 2, x0 = m, x1 = W - head - 10, flip = rtl;
        const X = x => flip ? W - x : x; // mirror for right-to-left reading
        const slots = [0, 1, 2].map(i => x0 + (x1 - x0) * (0.38 + i * 0.28));
        let s = `<line x1="${X(x0)}" x2="${X(x1)}" y1="${y0}" y2="${y0}" stroke="var(--ink)" stroke-width="3"/><path d="M${X(x1)} ${y0 - 9}L${X(x1 + 12)} ${y0}L${X(x1)} ${y0 + 9}z" fill="var(--ink)"/>`;
        s += `<rect x="${flip ? m : W - head - m + 18}" y="${y0 - 46}" width="${head - 18}" height="92" rx="10" fill="var(--brand)"/><foreignObject x="${flip ? m : W - head - m + 18}" y="${y0 - 46}" width="${head - 18}" height="92"><div xmlns="http://www.w3.org/1999/xhtml" class="fhead" dir="${rtl ? 'rtl' : 'ltr'}">${esc(st.problem || L('المشكلة', 'Problem'))}</div></foreignObject>`;
        CT.forEach(([k, lab], ci) => {
          const upper = ci < 3, sx = slots[ci % 3], ex = sx - (y0 - 40) * 0.55, ey = upper ? 40 : H - 40;
          s += `<line x1="${X(sx)}" y1="${y0}" x2="${X(ex)}" y2="${ey}" stroke="var(--brand2)" stroke-width="2"/><rect x="${X(ex) - 56}" y="${upper ? ey - 30 : ey + 2}" width="112" height="28" rx="6" fill="var(--brand2)"/><text x="${X(ex)}" y="${upper ? ey - 11 : ey + 21}" text-anchor="middle" style="fill:#fff;stroke:none;font-weight:600">${esc(lab)}</text>`;
          const list = st.c[k] || [], show = list.slice(0, 5);
          show.forEach((c, j) => {
            const f = (j + 1) / (show.length + 1), cy = ey + (y0 - ey) * f, cx = ex + (sx - ex) * f, left = ci % 3 ? slots[ci % 3 - 1] - Math.abs(y0 - cy) * 0.55 + 8 : x0, max = Math.max(8, Math.floor((cx - 18 - left) / 6.6));
            const t = c.t.length > max ? c.t.slice(0, max - 1) + '…' : c.t;
            s += `<line x1="${X(cx)}" x2="${X(cx - 14)}" y1="${cy}" y2="${cy}" stroke="var(--mute)"/><text x="${X(cx - 18)}" y="${cy + 4}" text-anchor="${flip ? 'start' : 'end'}" style="${c.likely ? 'fill:var(--red);font-weight:600' : 'fill:var(--ink)'}">${esc(t)}<title>${esc(c.t)}</title></text>`;
          });
          if (list.length > 5) s += `<text x="${X(sx + 8)}" y="${upper ? y0 - 10 : y0 + 20}" style="fill:var(--mute)">+${list.length - 5}</text>`;
        });
        svg.innerHTML = s;
      };
      D(svg.clientWidth, svg.clientHeight);
    };
    observe(svg, (w, h) => D(w, h));
    const fc = el.querySelector('#fc');
    const lists = () => {
      fc.innerHTML = CT.map(([k, lab]) => `<div class="panel" data-c="${k}"><h3>${esc(lab)}</h3><ul class="clist">${(st.c[k] || []).map((c, i) => `<li data-i="${i}"><input value="${esc(c.t)}" data-t aria-label="${esc(lab)} ${i + 1}"><label class="chk" title="${L('سبب مرجح', 'Likely cause')}"><input type="checkbox" data-l${c.likely ? ' checked' : ''}><span class="small">${L('مرجح', 'Likely')}</span></label><button class="btn sm ghost del" data-d aria-label="${L('حذف', 'Delete')}">${icon.del}</button></li>`).join('')}</ul><button class="btn sm noprint" data-a>${icon.plus}${L('سبب', 'Cause')}</button></div>`).join('');
    };
    fc.addEventListener('input', e => { const p = e.target.closest('[data-c]'), li = e.target.closest('li'); if (!p || !li) return; const c = st.c[p.dataset.c][+li.dataset.i]; if (e.target.hasAttribute('data-t')) c.t = e.target.value; if (e.target.hasAttribute('data-l')) c.likely = e.target.checked; ctx.changed(); draw(); });
    fc.addEventListener('click', e => { const p = e.target.closest('[data-c]'); if (!p) return; const k = p.dataset.c; if (e.target.closest('[data-a]')) { (st.c[k] = st.c[k] || []).push(C('')); lists(); ctx.changed(); draw(); p.parentNode.querySelector(`[data-c="${k}"] li:last-child input`).focus(); } const d = e.target.closest('[data-d]'); if (d) { st.c[k].splice(+d.closest('li').dataset.i, 1); lists(); ctx.changed(); draw(); } });
    el.querySelector('#fp').oninput = e => { st.problem = e.target.value; ctx.changed(); draw(); };
    lists(); draw();
  }
};
