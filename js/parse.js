// "Alına dört nokta ikişer ünite, dudağa iki nokta 0,2 ml, iki hafta sonra kontrol" -> kayıt
const lower = s => s.toLocaleLowerCase('tr').replace(/[“”"!?;]/g, ' ');
const ONES = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9 }, TENS = { on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50 };
const EACH = { birer: 1, ikişer: 2, üçer: 3, dörder: 4, beşer: 5, altışar: 6, yedişer: 7, sekizer: 8, dokuzar: 9, onar: 10 };
const PLACES = [['masseter', /masseter|masetere?|çene kas/], ['kas', /kaş ara|kaşlar|glabella/], ['goz', /kaz aya|göz kenar|göz çevre/], ['nazo', /nazolabial|burun kenar|gülme çizgi/], ['dudak', /duda[kğ]/], ['yanak', /yana[kğ]/], ['cene', /çene/], ['alin', /al[ıi]n/]];

function numbers(text) {
  const out = [];
  for (const m of text.matchAll(/(\d+(?:[.,]\d+)?)('?(?:er|ar|şer|şar))?|[a-zçğıöşü]+/g)) {
    const w = m[0], prev = out.at(-1);
    if (m[1]) out.push({ i: m.index, e: m.index + w.length, v: +m[1].replace(',', '.'), each: !!m[2] });
    else if (EACH[w]) out.push({ i: m.index, e: m.index + w.length, v: EACH[w], each: true });
    else if (TENS[w]) out.push({ i: m.index, e: m.index + w.length, v: TENS[w], ten: true });
    else if (ONES[w]) { if (prev?.ten && m.index - prev.e < 2) { prev.v += ONES[w]; prev.e = m.index + w.length; prev.ten = false; } else out.push({ i: m.index, e: m.index + w.length, v: ONES[w] }); }
  }
  return out;
}
const before = (text, re) => { const m = re.exec(text); if (!m) return null; const n = numbers(text.slice(0, m.index)).at(-1); return n && m.index - n.e < 4 ? n : null; };

export function parse(raw) {
  let text = lower(raw).replace(/yarım/g, '0,5').replace(/(\S+) buçuk/g, (_, w) => `${(ONES[w] ?? +w) + .5}`.replace('.', ','));
  const items = [], next = /(?:(\d+|[a-zçğıöşü]+) )(gün|hafta|ay) sonra/.exec(text); let kontrol = null;
  if (next) { const v = +next[1] || ONES[next[1]] || TENS[next[1]]; if (v) kontrol = v * { gün: 1, hafta: 7, ay: 30 }[next[2]]; text = text.replace(next[0], ' '); }
  const hits = []; let rest = text;
  for (const [id, re] of PLACES) { const g = new RegExp(re.source, 'g'); rest = rest.replace(g, (m, off) => { hits.push({ id, i: off }); return '#'.repeat(m.length); }); }
  hits.sort((a, b) => a.i - b.i);
  hits.forEach((h, k) => {
    const part = rest.slice(k ? h.i : 0, hits[k + 1]?.i ?? rest.length);
    const count = before(part, /nokta/), unit = before(part, /ünite|ml|mililitre|cc/), ml = /ml|mililitre|cc/.test(part);
    let n = Math.min(count?.v || 0, 12), dose = unit?.v ?? null;
    const each = unit?.each || /her (nokta|bir)/.test(part);
    if (!n) n = dose && !each && !ml && dose >= 4 ? Math.min(Math.round(dose / 2), 5) : ml ? 2 : 1;
    if (dose && !each && count) dose = dose / n; else if (dose && !each && !count) dose = dose / n;
    items.push({ bolge: h.id, n, doz: Math.round((dose ?? (ml ? .1 : 2)) * 100) / 100, birim: ml ? 'ml' : 'ünite', dozVar: dose != null });
  });
  return { items, kontrol };
}
