import { L, esc, downloadCSV, icon } from '../core.js';

const AL = () => [
  ['gluten', L('حبوب تحتوي الغلوتين', 'Cereals with gluten')], ['crust', L('القشريات', 'Crustaceans')], ['egg', L('البيض', 'Eggs')], ['fish', L('الأسماك', 'Fish')],
  ['peanut', L('الفول السوداني', 'Peanuts')], ['soy', L('فول الصويا', 'Soybeans')], ['milk', L('الحليب', 'Milk')], ['nuts', L('المكسرات', 'Tree nuts')],
  ['celery', L('الكرفس', 'Celery')], ['mustard', L('الخردل', 'Mustard')], ['sesame', L('السمسم', 'Sesame')], ['sulph', L('الكبريتيت ≥10 ملغ/كغ', 'Sulphites ≥10 mg/kg')],
  ['lupin', L('الترمس', 'Lupin')], ['moll', L('الرخويات', 'Molluscs')]
];
const P = (name, c = [], m = []) => { const cells = {}; c.forEach(k => cells[k] = 'c'); m.forEach(k => cells[k] = 'm'); return { name, cells }; };

export default {
  blank: () => ({ products: [P('')] }),
  sample: () => ({ products: [
    P(L('آيس كريم فانيليا', 'Vanilla ice cream'), ['milk', 'egg']),
    P(L('آيس كريم شوكولاتة بالبندق', 'Chocolate hazelnut ice cream'), ['milk', 'nuts', 'soy'], ['peanut']),
    P(L('آيس كريم فستق', 'Pistachio ice cream'), ['milk', 'nuts'], ['peanut']),
    P(L('سوربيه مانجو', 'Mango sorbet'), [], ['milk']),
    P(L('كوكيز آند كريم', 'Cookies and cream'), ['milk', 'gluten', 'soy'], ['egg', 'nuts'])
  ] }),
  render(el, ctx) {
    const st = ctx.st, A = AL();
    el.innerHTML = `<div class="kpis" id="ak"></div>
    <section class="sec"><h2>${L('المصفوفة', 'Matrix')}</h2><p class="lead">${L('اضغط على الخلية للتبديل: فارغ ← يحتوي ← قد يحتوي (تلامس عرضي).', 'Tap a cell to switch: blank → contains → may contain (cross-contact).')}</p>
    <p class="legend"><span class="cell c">C</span> ${L('يحتوي كمكوّن', 'Contains as ingredient')} <span class="cell m">M</span> ${L('قد يحتوي / تلامس عرضي', 'May contain / cross-contact')}</p>
    <div class="scroll"><table class="g amx" id="am"></table></div><p class="noprint" style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn sm" id="aadd">${icon.plus}${L('إضافة منتج', 'Add product')}</button><button class="btn sm" id="acsv">${icon.csv}${L('تنزيل CSV', 'Download CSV')}</button></p></section>
    <div class="cols sec"><section><h2>${L('عبارات الملصق', 'Label statements')}</h2><p class="lead">${L('للمراجعة قبل الاعتماد؛ أبرز مسببات الحساسية داخل قائمة المكونات أيضًا.', 'Review before approval; also emphasise allergens inside the ingredient list.')}</p><div id="al"></div></section>
    <section><h2>${L('انتشار كل مسبب', 'How widely each allergen is used')}</h2><p class="lead">${L('عدد المنتجات التي تحتويه أو قد تحتويه؛ يفيد في تخطيط تسلسل الإنتاج والتنظيف.', 'Products that contain or may contain it; useful for run order and cleaning plans.')}</p><div id="ab" class="bars"></div></section></div>`;
    const am = el.querySelector('#am');
    const drawM = () => {
      am.innerHTML = `<thead><tr><th style="min-width:180px">${L('المنتج', 'Product')}</th>${A.map(a => `<th class="vh"><span>${a[1]}</span></th>`).join('')}<th class="noprint"></th></tr></thead><tbody>${st.products.map((p, i) => `<tr data-i="${i}"><td><input data-n value="${esc(p.name)}" aria-label="${L('اسم المنتج', 'Product name')}"></td>${A.map(a => { const v = p.cells[a[0]] || ''; return `<td class="c"><button class="cell ${v}" data-a="${a[0]}" aria-label="${esc(a[1])}">${v === 'c' ? 'C' : v === 'm' ? 'M' : ''}</button></td>`; }).join('')}<td class="noprint c"><button class="btn sm ghost del" data-d="${i}" aria-label="${L('حذف', 'Delete')}">${icon.del}</button></td></tr>`).join('')}</tbody>`;
    };
    const out = () => {
      const named = st.products.filter(p => p.name.trim());
      const cnt = A.map(a => [a, st.products.filter(p => p.cells[a[0]] === 'c').length, st.products.filter(p => p.cells[a[0]] === 'm').length]);
      const used = cnt.filter(x => x[1] + x[2]).length;
      el.querySelector('#ak').innerHTML = `<div class="kpi"><b>${st.products.length}</b><span>${L('منتجات', 'Products')}</span></div><div class="kpi red"><b>${used}</b><span>${L('مسببات موجودة في الموقع', 'Allergens on site')}</span></div><div class="kpi green"><b>${st.products.filter(p => !Object.values(p.cells).some(Boolean)).length}</b><span>${L('منتجات خالية تمامًا', 'Allergen-free products')}</span></div><div class="kpi amber"><b>${st.products.filter(p => Object.values(p.cells).includes('m')).length}</b><span>${L('منتجات بتحذير تلامس', 'With cross-contact warning')}</span></div>`;
      el.querySelector('#al').innerHTML = named.length ? named.map(p => { const c = A.filter(a => p.cells[a[0]] === 'c').map(a => a[1]), m = A.filter(a => p.cells[a[0]] === 'm').map(a => a[1]); return `<div class="lbl"><b>${esc(p.name)}</b>${c.length ? `<p>${L('يحتوي على', 'Contains')}: <strong>${esc(c.join(L('، ', ', ')))}</strong>.</p>` : ''}${m.length ? `<p>${L('قد يحتوي على آثار من', 'May contain traces of')}: ${esc(m.join(L('، ', ', ')))}.</p>` : ''}${!c.length && !m.length ? `<p class="mute">${L('لا يحتوي على أي من مسببات الحساسية المدرجة.', 'Contains none of the listed allergens.')}</p>` : ''}</div>`; }).join('') : `<p class="mute">${L('أضف أسماء المنتجات.', 'Add product names.')}</p>`;
      const mx = Math.max(1, st.products.length);
      el.querySelector('#ab').innerHTML = cnt.sort((a, b) => (b[1] + b[2]) - (a[1] + a[2])).map(([a, c, m]) => `<div class="br"><span class="bl">${a[1]}</span><span class="bt"><i style="width:${c / mx * 100}%;background:var(--red)"></i><i style="width:${m / mx * 100}%;background:var(--amber)"></i></span><span class="bv num">${c}${m ? ' + ' + m : ''}</span></div>`).join('');
    };
    am.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (b) { const p = st.products[+b.closest('tr').dataset.i], k = b.dataset.a, v = p.cells[k] || ''; p.cells[k] = v === '' ? 'c' : v === 'c' ? 'm' : ''; b.className = 'cell ' + p.cells[k]; b.textContent = p.cells[k] === 'c' ? 'C' : p.cells[k] === 'm' ? 'M' : ''; ctx.changed(); out(); return; }
      const d = e.target.closest('[data-d]'); if (d) { st.products.splice(+d.dataset.d, 1); drawM(); out(); ctx.changed(); }
    });
    am.addEventListener('input', e => { if (e.target.hasAttribute('data-n')) { st.products[+e.target.closest('tr').dataset.i].name = e.target.value; ctx.changed(); out(); } });
    el.querySelector('#aadd').onclick = () => { st.products.push(P('')); drawM(); out(); ctx.changed(); am.querySelector('tbody tr:last-child input').focus(); };
    el.querySelector('#acsv').onclick = () => downloadCSV('allergen-matrix', [L('المنتج', 'Product'), ...A.map(a => a[1])], st.products.map(p => [p.name, ...A.map(a => p.cells[a[0]] === 'c' ? 'C' : p.cells[a[0]] === 'm' ? 'M' : '')]));
    drawM(); out();
  }
};
