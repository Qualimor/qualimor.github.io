import { L, form, fmt, num } from '../core.js';

export default {
  blank: () => ({ chem: '', stock: '', target: '', vol: '', rStock: '', rDose: '', rVol: '' }),
  sample: () => ({ chem: L('هيبوكلوريت الصوديوم', 'Sodium hypochlorite'), stock: 12.5, target: 200, vol: 20, rStock: 12.5, rDose: 40, rVol: 25 }),
  render(el, ctx) {
    const st = ctx.st;
    el.innerHTML = `<div class="cols r"><div><div class="panel" id="sf"></div><div class="presets noprint"><span class="mute small">${L('تركيزات شائعة', 'Common targets')}:</span>${[50, 100, 200].map(p => `<button class="btn sm" data-p="${p}">${p} ppm</button>`).join('')}</div>
    <p class="note">${L('للأسطح الملامسة للغذاء دون شطف، يحدد ملصق المطهر والتشريع المحلي الحد الأقصى؛ للكلور يُستخدم عادة حتى 200 ppm. افترضنا أن نسبة المركّز وزن/حجم، وتحقق بشرائط القياس بعد التحضير.', 'For no-rinse food-contact surfaces, the product label and local regulation set the maximum; chlorine is commonly used up to 200 ppm. Stock strength is taken as w/v; confirm with test strips after mixing.')}</p></div>
    <div class="res"><div class="vessel"><svg id="sv" viewBox="0 0 220 260" aria-hidden="true"></svg></div><div class="big"><span class="mute">${L('أضف من المركّز', 'Add stock')}</span><b id="s1">—</b><span class="mute" id="s2"></span><div class="kpis" style="margin-top:16px" id="sk"></div></div></div></div>
    <section class="sec"><h2>${L('احسب التركيز الفعلي', 'Check the concentration you made')}</h2><p class="lead">${L('إذا كانت الكمية المضافة معروفة، احسب التركيز الناتج.', 'If you know how much was added, work out the resulting strength.')}</p><div class="cols"><div class="panel" id="rf"></div><div class="big2"><span class="mute">${L('التركيز الناتج', 'Resulting strength')}</span><b id="r1" dir="ltr">—</b><span id="r2"></span></div></div></section>`;
    const fs = [{ k: 'chem', label: L('المادة الفعالة', 'Active chemical') }, { k: 'stock', label: L('تركيز المركّز (%)', 'Stock strength (%)'), type: 'num' }, { k: 'target', label: L('التركيز المطلوب (ppm)', 'Target strength (ppm)'), type: 'num' }, { k: 'vol', label: L('حجم المحلول النهائي (لتر)', 'Final solution volume (L)'), type: 'num' }];
    form(el.querySelector('#sf'), fs, st, () => { ctx.changed(); calc(); });
    form(el.querySelector('#rf'), [{ k: 'rStock', label: L('تركيز المركّز (%)', 'Stock strength (%)'), type: 'num' }, { k: 'rDose', label: L('كمية المركّز المضافة (مل)', 'Stock added (mL)'), type: 'num' }, { k: 'rVol', label: L('الحجم النهائي (لتر)', 'Final volume (L)'), type: 'num' }], st, () => { ctx.changed(); calc(); });
    el.querySelector('.presets').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; st.target = +b.dataset.p; el.querySelector('#sf [data-k=target]').value = st.target; ctx.changed(); calc(); });
    function vessel(frac) {
      const top = 40, bot = 236, h = bot - top, fill = h * 0.86, sh = Math.max(4, Math.min(fill * 0.5, fill * frac * 8));
      return `<path d="M30 ${top}h160v${h - 14}q0 14-14 14H44q-14 0-14-14z" fill="var(--panel)" stroke="var(--line)" stroke-width="2"/><rect x="32" y="${bot - fill}" width="156" height="${fill - 2}" rx="12" fill="color-mix(in srgb,var(--brand2) 22%,var(--bg))"/><rect x="32" y="${bot - fill}" width="156" height="${sh}" fill="var(--amber)" opacity=".75"/><text x="110" y="${bot - fill + sh / 2 + 5}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${L('مركّز', 'Stock')}</text><text x="110" y="${bot - 40}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${L('ماء', 'Water')}</text><path d="M86 ${top - 30}h48l-8 22h-32z" fill="var(--brand)"/>`;
    }
    function calc() {
      const s = num(st.stock), t = num(st.target), v = num(st.vol), sv = el.querySelector('#sv');
      if (s > 0 && t > 0 && v > 0) {
        const c1 = s * 10000, ml = t * v * 1000 / c1, water = v * 1000 - ml;
        el.querySelector('#s1').textContent = ml >= 1000 ? fmt(ml / 1000, 2) + ' ' + L('لتر', 'L') : fmt(ml, ml < 10 ? 1 : 0) + ' ' + L('مل', 'mL');
        el.querySelector('#s2').textContent = L(`من ${st.chem || 'المركّز'} ${fmt(s, 1)}% ثم أكمل بالماء إلى ${fmt(v, 1)} لتر`, `of ${st.chem || 'stock'} at ${fmt(s, 1)}%, then top up with water to ${fmt(v, 1)} L`);
        el.querySelector('#sk').innerHTML = `<div class="kpi"><b>${fmt(water / 1000, 2)}</b><span>${L('ماء تقريبًا (لتر)', 'Water, approx. (L)')}</span></div><div class="kpi"><b>${fmt(ml / v, 1)}</b><span>${L('مل لكل لتر', 'mL per litre')}</span></div><div class="kpi"><b>1:${fmt(c1 / t, 0)}</b><span>${L('نسبة التخفيف', 'Dilution ratio')}</span></div>`;
        sv.innerHTML = vessel(ml / (v * 1000));
      } else { el.querySelector('#s1').textContent = '—'; el.querySelector('#s2').textContent = L('أدخل التركيزين والحجم.', 'Enter both strengths and the volume.'); el.querySelector('#sk').innerHTML = ''; sv.innerHTML = vessel(0); }
      const rs = num(st.rStock), rd = num(st.rDose), rv = num(st.rVol);
      if (rs > 0 && rd > 0 && rv > 0) { const ppm = rs * 10000 * (rd / 1000) / rv; el.querySelector('#r1').textContent = fmt(ppm, 0) + ' ppm'; const ok = ppm <= 200; el.querySelector('#r2').innerHTML = `<span class="tag ${ok ? 'green' : 'red'}">${ok ? L('ضمن 200 ppm', 'Within 200 ppm') : L('أعلى من 200 ppm: يلزم الشطف أو التخفيف', 'Above 200 ppm: rinse or dilute')}</span>`; }
      else { el.querySelector('#r1').textContent = '—'; el.querySelector('#r2').textContent = ''; }
    }
    calc();
  }
};
