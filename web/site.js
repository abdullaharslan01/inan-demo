(() => {
  const kok = new URL('.', document.currentScript.src).href, $ = s => document.querySelector(s), el = (t, x, c) => { const n = document.createElement(t); if (x) n.textContent = x; if (c) n.className = c; return n; };
  const HEK = { z: ['Dr. Zekiye Deniz İnan', 'img/zekiye.jpg', 'hekimler/zekiye-deniz-inan/'], b: ['Dr. Bekir Burak İnan', 'img/burak.jpg', 'hekimler/bekir-burak-inan/'] };
  // Soru kutusu: cevaplar sitenin içinden gelir, dışarıya istek gitmez
  const s = $('#s'), c = $('#cevap');
  if (s) {
    const sade = t => t.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !['nedir', 'için', 'mersin', 'nasıl', 'bir', 've'].includes(w)); let veri;
    const ara = async () => { const k = sade(s.value); if (!k.length) return c.replaceChildren(); veri ||= await (await fetch(kok + 'sorular.json')).json(); const p = veri.map(v => { const q = sade(v.q), a = sade(v.a); return [k.reduce((n, w) => n + (q.some(x => x.startsWith(w.slice(0, 5))) ? 3 : a.some(x => x.startsWith(w.slice(0, 5))) ? 1 : 0), 0), v]; }).sort((a, b) => b[0] - a[0])[0], d = el('div'); if (p[0] < 1) d.append(el('p', 'Bunu hekime sorun: Mezitli 0535 924 46 26, Tarsus 0533 134 36 72.')); else { const l = el('a', 'Devamı'); l.href = kok + p[1].y; d.append(el('b', p[1].q), el('p', p[1].a), l); } if (c.textContent !== d.textContent) c.replaceChildren(d); };
    let t; s.addEventListener('input', () => { clearTimeout(t); t = setTimeout(ara, 180); }); s.form.addEventListener('submit', e => { e.preventDefault(); ara(); });
  }
  // Uygulamadan eklenen yazılar (yalnız bu tarayıcıda, önizleme)
  let y = []; try { y = JSON.parse(localStorage.getItem('inan-yazilar') || '[]'); } catch { }
  const l = $('#yazilar'); if (l) for (const p of [...y].reverse()) { const h = HEK[p.kim] || HEK.b; const eski = l.querySelector(`a[href$="/${CSS.escape(p.id)}/"]`)?.closest('li'); eski?.remove(); const li = el('li', '', 'yeni'), a = el('a'), i = el('img'), sp = el('span'); a.href = kok + 'blog/onizleme/?y=' + encodeURIComponent(p.id); i.src = kok + h[1]; i.alt = ''; sp.append(el('b', p.baslik), el('small', h[0])); a.append(i, sp); li.append(a); l.prepend(li); }
  const o = $('#oniz'), p = o && y.find(x => x.id === new URLSearchParams(location.search).get('y'));
  if (p) { const h = HEK[p.kim] || HEK.b, oz = el('p', p.ozet, 'ozet'), a = el('a', '', 'yazar'), i = el('img'), sp = el('span'); oz.dataset.ozet = ''; a.href = kok + h[2]; i.src = kok + h[1]; i.alt = ''; sp.append(el('b', h[0])); a.append(i, sp); const b = el('h1', p.baslik); b.dataset.soru = ''; o.replaceChildren(b, oz, ...(p.govde ? [el('p', p.govde)] : []), a); document.title = p.baslik + ' | ' + h[0]; const ld = el('script'); ld.type = 'application/ld+json'; ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'BlogPosting', headline: p.baslik, description: p.ozet, dateModified: p.tarih, author: { '@type': 'Physician', name: h[0] } }, { '@type': 'Physician', name: h[0] }] }); document.head.append(ld); }
})();
