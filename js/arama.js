import { ARAMALAR, ONERI, CEYREK, TREND, TABLO, RAKIP, SORULAR, PLAN, BIZ } from './data.js'; import { $, $$, ic, count, yaz, wait, esc, calm } from './ui.js'; import { db, kaydet } from './db.js';

export function arama(root) {
  root.innerHTML = `<div class="ara"><form class="kutu" id="f">${ic('ara')}<input id="q" autocomplete="off" aria-label="Ara"><ul id="on" hidden></ul></form><div class="cip" id="cip">${ARAMALAR.map((a, i) => `<button data-i="${i}">${a.q}</button>`).join('')}</div>
  <div class="sonuc"><div class="kart buyuk" id="sira"><span id="kim"></span><div class="no"><b data-v="0">0</b><i>.</i></div><p id="alt"></p></div><ol id="liste"></ol></div><p class="kay">Google Haritalar, 30.12.2026, oturumsuz ölçüm</p></div>`;
  const q = $('#q'), on = $('#on'), li = $('#liste'); let tur = 0;
  async function goster(i, yazdir = true) {
    const my = ++tur, a = ARAMALAR[i]; on.hidden = true; $$('#cip button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); li.classList.add('git'); $('#sira').classList.add('git');
    if (yazdir) { q.value = ''; for (const c of a.q) { if (my !== tur || !q.isConnected) return; q.value += c; await wait(38); } } await wait(260); if (my !== tur || !li.isConnected) return;
    const s = a.liste.findIndex(x => x[2]) + 1; li.innerHTML = a.liste.map((x, k) => `<li class="${x[2] ? 'biz' : ''}" style="--n:${k}"><b>${k + 1}</b><span>${x[0]}</span><i style="--w:${Math.max(x[1] / 6, 1.5)}%"></i><em>${x[1]}${k ? "" : "<small> yorum</small>"}</em></li>`).join('') + (s ? '' : `<li class="biz yok" style="--n:10"><b>?</b><span>${BIZ[a.kim]}</span><em>ilk 10’da yok</em></li>`);
    li.classList.remove('git'); const k = $('#sira'); k.classList.remove('git'); k.classList.toggle('kotu', s !== 1); $('#kim').textContent = BIZ[a.kim]; const n = $('.no b'); n.dataset.v = 0; if (s) { count(n, s, 900); $('.no i').textContent = '.'; } else { n.dataset.v = '-'; n.textContent = '10'; $('.no i').textContent = '+'; } $('.no').classList.toggle('uzun', !s);
    $('#alt').textContent = a.hacim ? `ayda ${a.hacim} arama` : 'haritadaki sıra';
  }
  const oner = () => { const t = q.value.toLocaleLowerCase('tr').trim(), l = t ? ONERI.filter(x => x.includes(t)).slice(0, 6) : []; on.innerHTML = l.map(x => `<li><button type="button">${ic('ara')}${x}</button></li>`).join(''); on.hidden = !l.length; };
  const sec = t => { t = t.toLocaleLowerCase('tr').trim(); const i = ARAMALAR.findIndex(a => a.q === t); q.value = t; if (i >= 0) goster(i, false); else { const k = ARAMALAR.findIndex(a => t.includes(a.q) || t.includes('tarsus') && a.q.startsWith('tarsus')); if (k >= 0) goster(k); else oner(); } };
  q.oninput = () => { tur++; oner(); }; $('#f').onsubmit = e => { e.preventDefault(); sec(q.value); }; on.onclick = e => { const b = e.target.closest('button'); if (b) sec(b.textContent); }; $('#cip').onclick = e => { const b = e.target.closest('button'); if (b) goster(+b.dataset.i); }; goster(0);
}

export function performans(root) {
  const acik = new Set([0, 3]); let tab = 'Sorgular';
  root.innerHTML = `<div class="perf"><div class="olcu" id="olcu">${TREND.map((t, i) => `<button data-i="${i}" style="--c:${t.renk}"><span>${t.ad}</span><b data-v="0">0</b><small>${t.v.at(-1) >= t.v[0] ? '▲' : '▼'} 2021 sonu ${t.v[0]}</small></button>`).join('')}</div><div class="kart grafik"><svg id="g" viewBox="0 0 1000 300" preserveAspectRatio="none" role="img" aria-label="Beş yıllık arama ilgisi"></svg><div id="ip" hidden></div><div class="yil">${[2022, 2023, 2024, 2025, 2026].map(y => `<span>${y}</span>`).join('')}</div></div>
  <div class="kart tablo"><div class="sekme" id="sek">${Object.keys(TABLO).map(k => `<button data-k="${k}">${k}</button>`).join('')}</div><div id="tb"></div></div></div>`;
  const X = i => i / 20 * 1000, Y = v => 290 - v * 2.8, yol = v => 'M' + v.map((p, i) => i ? `C${X(i - .5)} ${Y(v[i - 1])} ${X(i - .5)} ${Y(p)} ${X(i)} ${Y(p)}` : `${X(0)} ${Y(p)}`).join('');
  $('#g').innerHTML = [0, 25, 50, 75, 100].map(v => `<line x1="0" x2="1000" y1="${Y(v)}" y2="${Y(v)}"/>`).join('') + TREND.map((t, i) => `<g data-i="${i}" style="--c:${t.renk}"><path class="al" d="${yol(t.v)}L1000 290L0 290Z"/><path class="ci" pathLength="1" d="${yol(t.v)}"/></g>`).join('') + '<line id="im" y1="0" y2="290" visibility="hidden"/>';
  const ciz = () => { $$('#olcu button').forEach((b, i) => b.setAttribute('aria-pressed', acik.has(i))); $$('#g g').forEach((g, i) => g.classList.toggle('ac', acik.has(i))); }; const tablo = () => { const t = TABLO[tab], mx = Math.max(...t.satir.map(s => s[1])); $$('#sek button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === tab)); $('#tb').innerHTML = `<table><thead><tr>${t.baslik.map(b => `<th>${b}</th>`).join('')}</tr></thead><tbody>${t.satir.map((s, n) => `<tr class="${s[3] ? 'biz' : ''}" style="--n:${n}"><td><i style="--w:${s[1] / mx * 100}%"></i><span>${s[0]}</span></td><td>${s[1].toLocaleString('tr')}</td>${t.baslik[2] ? `<td>${s[2] ?? '–'}</td>` : ''}</tr>`).join('')}</tbody></table><p class="kay">${t.kaynak}</p>`; };
  $('#olcu').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; acik.has(i) ? acik.delete(i) : acik.add(i); ciz(); }; $('#sek').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) { tab = k; tablo(); } };
  const g = $('#g'), ip = $('#ip'); g.onpointermove = e => { const b = g.getBoundingClientRect(), i = Math.max(0, Math.min(20, Math.round((e.clientX - b.left) / b.width * 20))), c = CEYREK[i]; $('#im').setAttribute('x1', X(i)); $('#im').setAttribute('x2', X(i)); $('#im').setAttribute('visibility', 'visible'); ip.hidden = false; ip.style.left = Math.min(Math.max(i / 20 * 100, 9), 91) + '%'; ip.innerHTML = `<b>20${c.slice(0, 2)}, ${c[3]}. çeyrek</b>` + TREND.filter((_, k) => acik.has(k)).map(t => `<span style="--c:${t.renk}">${t.ad}<em>${t.v[i]}</em></span>`).join(''); }; g.onpointerleave = () => { ip.hidden = true; $('#im').setAttribute('visibility', 'hidden'); };
  ciz(); tablo(); $$('#olcu b').forEach((b, i) => count(b, TREND[i].v.at(-1), 1100));
}

export function yapay(root) {
  root.innerHTML = `<div class="soh"><div class="cip" id="cip">${['Mersin', 'Tarsus', 'Mezitli', 'Adıyla'].map((t, i) => `<button data-i="${i}">${t}</button>`).join('')}</div><div class="kart akis" id="ak" aria-live="polite"></div><p class="kay">ChatGPT, 30.12.2026, her soru bir kez soruldu. Cevaplar değişebilir.</p></div>`; let tur = 0;
  async function sor(i) { const my = ++tur, s = SORULAR[i], ak = $('#ak'); $$('#cip button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); ak.innerHTML = '<p class="soru"></p>'; await yaz($('.soru', ak), s.q, 24); if (my !== tur || !ak.isConnected) return; ak.insertAdjacentHTML('beforeend', '<div class="dus"><i></i><i></i><i></i></div>'); await wait(900); if (my !== tur || !ak.isConnected) return; $('.dus', ak).remove(); ak.insertAdjacentHTML('beforeend', '<p class="cev"></p>'); await yaz($('.cev', ak), s.a, 18); if (my !== tur || !ak.isConnected) return; ak.insertAdjacentHTML('beforeend', `<ul class="isim">${s.isim.map((n, k) => `<li style="--n:${k}">${n}</li>`).join('')}</ul><div class="huk ${s.iyi ? 'iyi' : ''}" style="--n:${s.isim.length + 2}">${s.son}</div>`); }
  $('#cip').onclick = e => { const b = e.target.closest('button'); if (b) sor(+b.dataset.i); }; sor(0);
}

export function rakip(root) {
  const O = [['Yorum', 1], ['Site sayfası', 2], ['Mersin sayfası', 3]]; let o = 1;
  root.innerHTML = `<div class="rak"><div class="cip" id="cip">${O.map(([a, k]) => `<button data-k="${k}">${a}</button>`).join('')}</div><ul class="kart yar" id="y">${RAKIP.map((r, i) => `<li data-i="${i}" class="${r[4] ? 'biz' : ''}"><span>${r[0]}</span><i></i><b data-v="0">0</b></li>`).join('')}</ul><p class="kay">Google yorumları ve site haritaları, 30.12.2026</p></div>`;
  const ciz = () => { $$('#cip button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === o)); const s = RAKIP.map((r, i) => [i, r[o]]).sort((a, b) => (b[1] ?? -1) - (a[1] ?? -1)), mx = s[0][1]; s.forEach(([i, v], y) => { const e = $(`#y [data-i="${i}"]`); e.style.setProperty('--y', y); e.style.setProperty('--w', (v ?? 0) / mx * 100 + '%'); const b = $('b', e); if (v == null) { b.dataset.v = '-'; b.textContent = 'ölçülmedi'; } else { if (b.dataset.v === '-') b.dataset.v = 0; count(b, v, 900); } }); };
  $('#cip').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) { o = +k; ciz(); } }; requestAnimationFrame(() => requestAnimationFrame(ciz));
}

export function plan(root) {
  root.innerHTML = `<div class="pla"><div class="halka"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="d" cx="60" cy="60" r="52" pathLength="100"/></svg><div><b data-v="0">0</b><span>/ ${PLAN.length}</span></div></div><ul class="kart gorev">${PLAN.map(([t, k], i) => `<li><label><input type="checkbox" data-i="${i}" ${db.plan[i] ? 'checked' : ''}><i>${ic('tik')}</i><span>${t}</span>${[...k].map(x => `<em class="${x}">${x === 'z' ? 'Zekiye' : 'Burak'}</em>`).join('')}</label></li>`).join('')}</ul></div>`;
  const c = () => { const n = PLAN.filter((_, i) => db.plan[i]).length; $('.d', root).style.strokeDashoffset = 100 - n / PLAN.length * 100; count($('.halka b', root), n, 500); }; root.querySelector('.gorev').onchange = e => { db.plan[e.target.dataset.i] = e.target.checked; kaydet(); c(); }; requestAnimationFrame(c);
}
