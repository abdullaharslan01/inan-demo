import * as F from './face.js'; import { parse } from './parse.js'; import { $, $$, ic, say, count, toast, esc, iso, gun, wait, calm } from './ui.js'; import { db, aktif, ORNEK, kaydet, kimlik, hasta } from './db.js';
const W = 900, H = 1200, PR = { t: ['Toksin', 'ünite', 1, 2], d: ['Dolgu', 'ml', .1, .2], m: ['Mezo', 'ml', .1, .1] };
const imgs = {}; export const img = src => imgs[src] ??= new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = no; i.src = src; });
const tuval = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
const faces = {}; export async function yuzu(src) { return faces[src] ??= (async () => { const c = tuval(); c.getContext('2d').drawImage(await img(src), 0, 0, W, H); return F.detect(c).catch(() => null); })(); }
// Yüzü sahneye ortalayan kare (kaynak piksel)
function kare(L, w, h) { const [x0, y0, x1, y1] = F.bbox(L), fh = (y1 - y0) * h, hh = fh * 1.7, ww = hh * .75; return [(x0 + x1) / 2 * w - ww / 2, (y0 + y1) / 2 * h - hh * .53, ww, hh]; }
// kareyi görüntünün içinde tutar, kenarda boşluk kalmaz
function sigdir([x, y, w, h], W0, H0) { const k = Math.min(1, W0 / w, H0 / h), nw = w * k, nh = h * k; return [Math.min(Math.max(x + (w - nw) / 2, 0), W0 - nw), Math.min(Math.max(y + (h - nh) / 2, 0), H0 - nh), nw, nh]; }
let stop = () => { };
export const kapat = () => stop();

export async function harita(root) {
  let prod = 't', amt = 2, mir = true, pen = false, pts = [], ink = [], sel = null, L = null, prevL = null, live = false, past = [], stream = null, raf = 0, foto = null, kontrol = null, token = 0, alive = true, n = 0;
  root.innerHTML = `<div class="harita"><div class="sahne" id="sahne"><canvas id="cv" width="${W}" height="${H}"></canvas><canvas id="gh" width="${W}" height="${H}"></canvas><canvas id="ms" width="${W}" height="${H}"></canvas><svg id="ink" viewBox="0 0 900 1200"></svg><div id="dots"></div><div id="pop" hidden><button data-a="-" aria-label="Azalt">${ic('eksi')}</button><b></b><button data-a="+" aria-label="Artır">${ic('arti')}</button><button data-a="x" aria-label="Noktayı sil">${ic('sil')}</button></div><div id="durum" role="status"></div><button id="cek" hidden aria-label="Fotoğraf çek"><i></i></button></div>
  <div class="yan"><div class="kaynak" id="kaynak"><button data-k="live" class="canli">${ic('kamera')}<span>Canlı</span></button>${Object.entries(ORNEK).map(([k, v]) => `<button data-k="${k}"><img src="${v.foto}" alt=""><span>${v.ad}</span></button>`).join('')}<label tabindex="0">${ic('yukle')}<span>Yükle</span><input type="file" accept="image/*" id="yuk"></label></div>
  <div class="urun" id="urun">${Object.entries(PR).map(([k, v]) => `<button data-p="${k}" class="p-${k}"><b data-v="0">0</b><span>${v[0]}<small>${v[1]}</small></span></button>`).join('')}</div>
  <div class="doz"><button id="az" aria-label="Azalt">${ic('eksi')}</button><b id="amt"></b><button id="cok" aria-label="Artır">${ic('arti')}</button></div>
  <div class="alet"><button id="mir" title="Ayna">${ic('ayna')}<span>Ayna</span></button><button id="pen" title="Kalem">${ic('kalem')}<span>Kalem</span></button><button id="ger" title="Geri al">${ic('geri')}<span>Geri</span></button><button id="tem" title="Temizle">${ic('sil')}<span>Temizle</span></button></div>
  <form class="ses" id="ses"><button type="button" id="mik" aria-label="Sesle anlat">${ic('mik')}</button><input id="soz" autocomplete="off" aria-label="Söyleyin ya da yazın" placeholder="Alına dört nokta ikişer ünite"><button aria-label="Yerleştir">${ic('git')}</button></form>
  <div class="son"><button id="gecen">Geçen seans</button><button id="kay" class="ana">Kaydet</button></div></div></div>`;
  const cv = $('#cv'), cx = cv.getContext('2d', { willReadFrequently: false }), gh = $('#gh'), ms = $('#ms').getContext('2d'), box = $('#dots'), pop = $('#pop'), durum = $('#durum'), sahne = $('#sahne');
  const pos = p => L && p.a ? F.at(L, p.a) : [p.x, p.y];
  const snap = () => { past.push(JSON.stringify([pts, ink])); if (past.length > 80) past.shift(); };
  const bagla = p => { if (L) p.a = F.anchor(L, p.x, p.y); return p; };
  const yap = (x, y, p = prod, d = amt) => bagla({ id: ++n, x, y, p, d });

  function yerles() { // her karede çalışır
    for (const p of pts) { const e = $(`[data-i="${p.id}"]`, box); if (!e) continue; const [x, y] = pos(p); p.x = x; p.y = y; e.style.left = x * 100 + '%'; e.style.top = y * 100 + '%'; }
    if (ink.length) $$('polyline', $('#ink')).forEach((e, i) => ink[i] && e.setAttribute('points', ink[i].map(p => pos(p)).map(q => `${q[0] * 900},${q[1] * 1200}`).join(' ')));
    const s = pts.find(p => p.id === sel); pop.hidden = !s; if (s) { pop.style.left = Math.min(Math.max(s.x * 100, 26), 74) + '%'; pop.style.top = (s.y > .16 ? s.y * 100 : s.y * 100 + 17) + '%'; $('b', pop).textContent = say(s.d) + ' ' + PR[s.p][1]; }
  }
  function ciz() {
    const ids = new Set(pts.map(p => String(p.id))); $$('.nokta', box).forEach(e => ids.has(e.dataset.i) || e.remove());
    for (const p of pts) { let e = $(`[data-i="${p.id}"]`, box); if (!e) { e = document.createElement('button'); e.dataset.i = p.id; box.append(e); } e.className = `nokta p-${p.p}${p.id === sel ? ' sec' : ''}`; e.textContent = say(p.d); e.setAttribute('aria-label', `${PR[p.p][0]} ${say(p.d)} ${PR[p.p][1]}`); }
    $('#ink').innerHTML = ink.map(() => '<polyline/>').join(''); yerles();
    for (const k in PR) { const t = Math.round(pts.filter(p => p.p === k).reduce((s, p) => s + p.d, 0) * 100) / 100, b = $(`#urun [data-p=${k}] b`); if (+b.dataset.v !== t) count(b, t, 500); $(`#urun [data-p=${k}]`).setAttribute('aria-pressed', k === prod); }
    $('#amt').innerHTML = `${say(amt)}<small> ${PR[prod][1]}</small>`; $('#mir').setAttribute('aria-pressed', mir); $('#pen').setAttribute('aria-pressed', pen); sahne.classList.toggle('kalemli', pen);
    $('#gecen').hidden = !gecenSeans();
  }
  const gecenSeans = () => hasta(aktif.hasta)?.seans.filter(s => s.pts?.length).at(-1);
  let dokNo = 0; async function dok(list) { const no = dokNo; snap(); for (const p of list) { if (!alive || no !== dokNo) return; pts.push({ id: ++n, ...p }); ciz(); await wait(110); } }

  function tara(K) { // yüz ağı yukarıdan aşağı parlar
    if (calm || !K) return; const t0 = performance.now(), my = token; const f = t => { if (my !== token || !alive) return ms.clearRect(0, 0, W, H); const k = (t - t0) / 1300; ms.clearRect(0, 0, W, H); if (k > 1.25) return; ms.lineWidth = 1.6; for (const e of F.EDGES) { const a = K[e.start], b = K[e.end], d = Math.abs((a[1] - .1) / .85 - k); if (d > .24) continue; ms.strokeStyle = `rgba(255,255,255,${(1 - d / .24) * .9})`; ms.beginPath(); ms.moveTo(a[0] * W, a[1] * H); ms.lineTo(b[0] * W, b[1] * H); ms.stroke(); } requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  function kes() { live = false; cancelAnimationFrame(raf); stream?.getTracks().forEach(t => t.stop()); stream = null; $('#cek') && ($('#cek').hidden = true); gh.getContext('2d').clearRect(0, 0, W, H); durum.textContent = ''; durum.className = ''; }
  const sec = k => $$('#kaynak [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));

  async function ac(src, noktalar = [], { kirp = false, k = '' } = {}) {
    kes(); const my = ++token; dokNo++; sec(k); pts = []; ink = []; past = []; sel = null; L = null; kontrol = null; foto = src; ciz(); sahne.classList.add('bekle');
    let i; try { i = await img(src); } catch { return toast('Fotoğraf açılamadı', 0); } if (my !== token) return;
    const iw = i.naturalWidth, ih = i.naturalHeight; let r = iw / ih > .75 ? [(iw - ih * .75) / 2, 0, ih * .75, ih] : [0, (ih - iw / .75) / 2, iw, iw / .75];
    const bas = () => { cx.fillStyle = '#e9dfe4'; cx.fillRect(0, 0, W, H); cx.drawImage(i, ...r, 0, 0, W, H); };
    bas(); sahne.classList.remove('gir'); void sahne.offsetWidth; sahne.classList.add('gir');
    let K = null; try {
      await F.ready(); if (my !== token) return;
      if (kirp) { const s = Math.min(1, 1400 / Math.max(iw, ih)), t = Object.assign(document.createElement('canvas'), { width: iw * s, height: ih * s }); t.getContext('2d').drawImage(i, 0, 0, t.width, t.height); const Q = await F.detect(t); if (Q) { r = sigdir(kare(Q, iw, ih), iw, ih); bas(); } }
      K = await F.detect(cv);
    } catch (e) { console.warn('yüz tanıma', e); }
    if (my !== token || !alive) return; L = K; sahne.classList.remove('bekle');
    if (!K) toast('Yüz bulunamadı, elle işaretleyin', 0); else { if (k === 's') F.keepPairs(K); tara(K); await wait(650); }
    if (my === token) await dok(noktalar.map(p => bagla({ ...p }))); past = [];
  }

  async function canli() {
    kes(); const my = ++token; dokNo++; sec('live'); pts = []; ink = []; past = []; sel = null; L = null; foto = null; ciz(); sahne.classList.add('bekle');
    const v = Object.assign(document.createElement('video'), { playsInline: true, muted: true }); let det;
    try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } } }); if (my !== token || !alive) return s.getTracks().forEach(t => t.stop()); stream = s; v.srcObject = s; await v.play(); det = await F.videoMode(); }
    catch (e) { sahne.classList.remove('bekle'); toast(e.name === 'NotAllowedError' ? 'Kameraya izin verin' : 'Kamera açılamadı', 0); if (my === token) ac(ORNEK.z.foto, ORNEK.z.pts, { k: 'z' }); return; }
    if (my !== token) return; sahne.classList.remove('bekle'); live = true; $('#cek').hidden = false; let gordu = false;
    // hayalet: önceki seansın aynı kadraja alınmış hâli
    const g = gecenSeans(); prevL = null; if (g) { const G = await yuzu(g.foto); if (G && my === token) { const [a, b, w, h] = kare(G, W, H); gh.getContext('2d').drawImage(await img(g.foto), a / W * 900, b / H * 1200, w, h, 0, 0, W, H); prevL = G.map(p => [(p[0] * W - a) / w, (p[1] * H - b) / h, p[2] * W / w]); } }
    if (my !== token) return; let r = null, son = -1; const yol = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k);
    const don = () => {
      if (my !== token || !live) return; raf = requestAnimationFrame(don); const vw = v.videoWidth, vh = v.videoHeight; if (!vw || v.currentTime === son) return; son = v.currentTime;
      const tam = vw / vh > .75 ? [(vw - vh * .75) / 2, 0, vh * .75, vh] : [0, (vh - vw / .75) / 2, vw, vw / .75]; r ??= tam;
      cx.fillStyle = '#1d0b1c'; cx.fillRect(0, 0, W, H); cx.drawImage(v, ...r, 0, 0, W, H);
      let K = null; try { K = det(cv, performance.now()); } catch { } if (K === undefined) return yerles();
      if (K) {
        const P = K.map(p => [(r[0] + p[0] * r[2]) / vw, (r[1] + p[1] * r[3]) / vh]); const h = sigdir(kare(P, vw, vh), vw, vh); r = yol(r, h, .12);
        const ziplama = !L || Math.hypot(K[1][0] - L[1][0], K[1][1] - L[1][1]) > .05; L = ziplama ? K : K.map((p, i) => yol(L[i], p, .6)); if (!gordu) { gordu = true; tara(L); }
      } else r = yol(r, tam, .05);
      yerles(); hiza(!!K);
    }; don();
  }
  function hiza(var_) {
    if (!var_) { durum.textContent = 'Yüzünüzü gösterin'; durum.className = 'var'; return; }
    if (!prevL) { durum.className = ''; return; }
    const ids = [33, 263, 1, 61, 291, 152, 10, 234, 454], d = ids.reduce((s, i) => s + Math.hypot(L[i][0] - prevL[i][0], (L[i][1] - prevL[i][1]) * 4 / 3), 0) / ids.length, puan = Math.round(Math.max(0, 100 - d * 700));
    const yon = K => (K[1][0] - (K[234][0] + K[454][0]) / 2) / (K[454][0] - K[234][0]), egim = K => (K[1][1] - K[10][1]) / (K[152][1] - K[10][1]), dy = yon(L) - yon(prevL), de = egim(L) - egim(prevL);
    durum.className = puan >= 84 ? 'var tamam' : 'var'; durum.textContent = puan >= 84 ? `Hizalandı %${puan}` : Math.abs(dy) > .05 ? (dy > 0 ? 'Sağınıza dönün' : 'Solunuza dönün') : Math.abs(de) > .04 ? (de > 0 ? 'Çenenizi kaldırın' : 'Çenenizi indirin') : `Az kaldı %${puan}`;
  }

  // dokunma
  const at = e => { const b = sahne.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; }; let tut = null, cizgi = null;
  sahne.onpointerdown = e => {
    if (e.target.closest('#pop,#cek')) return; e.preventDefault(); const [x, y] = at(e); try { sahne.setPointerCapture(e.pointerId); } catch { }
    if (pen) { snap(); cizgi = [bagla({ x, y })]; ink.push(cizgi); ciz(); return; }
    const d = e.target.closest('.nokta'); if (d) { tut = { p: pts.find(p => p.id === +d.dataset.i), x, y, oynadi: false }; return; }
    if (sel) { sel = null; ciz(); return; }
    snap(); const p = yap(x, y); pts.push(p);
    if (mir && L) { const a = F.mirror(L, p.a), q = F.at(L, a); if (Math.hypot(q[0] - x, q[1] - y) > .05) pts.push({ id: ++n, x: q[0], y: q[1], a, p: prod, d: amt }); }
    else if (mir && !L && Math.abs(x - .5) > .04) pts.push(yap(1 - x, y));
    dalga(x, y); ciz();
  };
  sahne.onpointermove = e => { const [x, y] = at(e); if (cizgi) { const s = cizgi.at(-1); if (Math.hypot(s.x - x, s.y - y) > .006) { cizgi.push(bagla({ x, y })); yerles(); } } else if (tut) { if (!tut.oynadi && Math.hypot(tut.x - x, tut.y - y) > .012) { snap(); tut.oynadi = true; sel = null; } if (tut.oynadi) { Object.assign(tut.p, { x, y }); bagla(tut.p); yerles(); } } };
  sahne.onpointerup = sahne.onpointercancel = () => { if (tut && !tut.oynadi) sel = sel === tut.p.id ? null : tut.p.id; if (tut) ciz(); tut = cizgi = null; };
  const dalga = (x, y) => { const e = document.createElement('i'); e.className = 'dalga p-' + prod; e.style.cssText = `left:${x * 100}%;top:${y * 100}%`; sahne.append(e); setTimeout(() => e.remove(), 700); };
  pop.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a, p = pts.find(q => q.id === sel); if (!a || !p) return; snap(); if (a === 'x') { pts = pts.filter(q => q !== p); sel = null; } else { const s = PR[p.p][2]; p.d = Math.round(Math.min(50, Math.max(s, p.d + (a === '+' ? s : -s))) * 100) / 100; } ciz(); };
  box.onkeydown = e => { const d = e.target.closest('.nokta'); if (!d) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = +d.dataset.i; ciz(); } if (e.key === 'Delete' || e.key === 'Backspace') { snap(); pts = pts.filter(p => p.id !== +d.dataset.i); sel = null; ciz(); } };

  $('#urun').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { prod = b.dataset.p; amt = PR[prod][3]; pen = false; ciz(); } };
  const adim = s => { const k = PR[prod][2]; amt = Math.round(Math.min(50, Math.max(k, amt + s * k)) * 100) / 100; ciz(); }; $('#az').onclick = () => adim(-1); $('#cok').onclick = () => adim(1);
  $('#mir').onclick = () => { mir = !mir; ciz(); }; $('#pen').onclick = () => { pen = !pen; sel = null; ciz(); };
  $('#ger').onclick = () => { dokNo++; if (past.length) { [pts, ink] = JSON.parse(past.pop()); sel = null; ciz(); } }; $('#tem').onclick = () => { dokNo++; if (pts.length || ink.length) { snap(); pts = []; ink = []; sel = null; ciz(); } };
  $('#kaynak').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; if (k === 'live') canli(); else ac(ORNEK[k].foto, ORNEK[k].pts, { k }); };
  $('#yuk').onchange = e => { const f = e.target.files[0]; if (f) ac(URL.createObjectURL(f), [], { kirp: true }); e.target.value = ''; };
  $('#cek').onclick = () => { const s = cv.toDataURL('image/jpeg', .86), eski = pts, cz = ink, K = L; sahne.classList.add('flas'); setTimeout(() => sahne.classList.remove('flas'), 450); kes(); token++; foto = s; pts = eski; ink = cz; L = K; sec(''); ciz(); toast('Çekildi'); };
  $('#gecen').onclick = async () => { const s = gecenSeans(); if (!s) return; if (!L) return toast('Önce bir yüz gerekli', 0); const G = await yuzu(s.foto); if (!G) return toast('Önceki yüz okunamadı', 0); snap(); pts = []; ciz(); await dok(s.pts.map(p => { const a = F.anchor(G, p.x, p.y), [x, y] = F.at(L, a); return { x, y, a, p: p.p, d: p.d }; })); toast(`${gun(s.tarih)} seansı bu yüze taşındı`); };

  async function anlat(t) {
    const r = parse(t); if (r.kontrol) kontrol = iso(r.kontrol); if (!r.items.length) return toast(r.kontrol ? `Kontrol: ${gun(kontrol)}` : 'Bölge söyleyin: alın, kaş arası, dudak…', !!r.kontrol);
    if (!L) return toast('Önce bir yüz gerekli', 0);
    for (const i of r.items) { const b = F.REGIONS[i.bolge], p = i.birim === 'ml' ? 'd' : 't'; toast(`${b.ad}: ${i.n} × ${say(i.doz)} ${i.birim}`); await dok(b.yer(i.n).map(a => { const [x, y] = F.at(L, a); return { x, y, a, p, d: i.doz }; })); await wait(500); }
    if (kontrol) toast(`Kontrol: ${gun(kontrol)}`);
  }
  $('#ses').onsubmit = e => { e.preventDefault(); const i = $('#soz'); anlat(i.value || i.placeholder); i.value = ''; };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let dinle = null;
  $('#mik').onclick = () => { if (dinle) return dinle.stop(); if (!SR) { $('#soz').focus(); return toast('Bu tarayıcı dinleyemiyor, yazın', 0); } const s = dinle = new SR; s.lang = 'tr-TR'; s.interimResults = true; let son = ''; $('#ses').classList.add('acik'); s.onresult = e => { son = [...e.results].map(r => r[0].transcript).join(' '); $('#soz') && ($('#soz').value = son); }; s.onerror = e => toast(e.error === 'not-allowed' ? 'Mikrofona izin verin' : 'Duyamadım, tekrar deneyin', 0); s.onend = () => { dinle = null; if (!alive) return; $('#ses').classList.remove('acik'); $('#soz').value = ''; if (son) anlat(son); }; s.start(); };

  $('#kay').onclick = () => {
    if (!pts.length && !ink.length) return toast('Önce nokta koyun', 0); if (live) $('#cek').click(); const h = hasta(aktif.hasta), kul = Object.keys(PR).filter(k => pts.some(p => p.p === k)), d = $('#pencere');
    d.innerHTML = `<form method="dialog"><h2>Seansı kaydet</h2><label>Hasta<input name="ad" list="hl" required maxlength="40" value="${esc(h?.ad)}" autocomplete="off"></label><datalist id="hl">${db.hastalar.map(x => `<option>${esc(x.ad)}`).join('')}</datalist>${kul.map(k => `<label class="p-${k}"><span><i class="bn"></i>${PR[k][0]} lot no</span><input name="lot-${k}" maxlength="20" autocomplete="off"></label>`).join('')}<label>Kontrol<input type="date" name="kontrol" value="${kontrol || iso(14)}"></label><div class="son"><button value="yok" formnovalidate>Vazgeç</button><button value="ok" class="ana">Kaydet</button></div></form>`;
    d.showModal(); d.onclose = () => { if (d.returnValue !== 'ok') return; const f = new FormData($('form', d)), ad = f.get('ad').trim(); if (!ad) return; let x = db.hastalar.find(q => q.ad.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr')); if (!x) db.hastalar.unshift(x = { id: kimlik(), ad, alerji: '', seans: [] });
      const lot = {}; kul.forEach(k => { const v = f.get('lot-' + k).trim(); if (v) lot[k] = v; }); yerles();
      x.seans.push({ id: kimlik(), tarih: iso(0), foto: foto && !foto.startsWith('blob:') ? foto : cv.toDataURL('image/jpeg', .86), pts: pts.map(p => ({ x: p.x, y: p.y, p: p.p, d: p.d })), ink: ink.map(s => s.map(q => ({ x: q.x, y: q.y }))), lot, kontrol: f.get('kontrol') }); aktif.hasta = x.id; kaydet(); toast('Kaydedildi'); location.hash = 'hastalar'; };
  };

  stop = () => { alive = false; token++; kes(); dinle?.abort?.(); stop = () => { }; };
  sahne.dataset.hazir = 1; window.__h = () => ({ pts, L, live, mir, ink, durum: durum.textContent }); ciz();
  const h = hasta(aktif.hasta), s = h?.seans.at(-1); s ? ac(s.foto, [], {}) : ac(ORNEK.z.foto, ORNEK.z.pts, { k: 'z' });
}
