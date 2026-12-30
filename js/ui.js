export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const say = v => (Math.round(v * 100) / 100).toLocaleString('tr');
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
export function count(n, to, ms = 900) {
  const from = +n.dataset.v || 0; n.dataset.v = to; if (calm) return n.textContent = say(to);
  const t0 = performance.now(), dec = Number.isInteger(to) ? 0 : 10;
  const f = t => { if (+n.dataset.v !== to || !n.isConnected) return; const k = Math.min((t - t0) / ms, 1), v = from + (to - from) * (1 - (1 - k) ** 4); n.textContent = say(k === 1 ? to : dec ? Math.round(v * dec) / dec : Math.round(v)); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
const I = {
  ara: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>', grafik: '<path d="M3 20h18M5 15l5-5 4 3 6-8"/>', soz: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', yaris: '<path d="M4 6h15M4 12h9M4 18h5"/>', tik: '<path d="m4 12 5 6L20 6"/>',
  web: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01"/>', yazi: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><path d="M16.5 7.5h.01"/>', wp: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.800z"/><path d="M9 9c0 3 3 6 6 6"/>', takvim: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', hasta: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  yuz: '<path d="M12 3c5 0 7 3.500 7 8 0 6-4 10-7 10s-7-4-7-10c0-4.500 2-8 7-8z"/><path d="M9 11h.01M15 11h.01M10 16h4"/>', oncesi: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 3v18M8 10l-2 2 2 2M16 10l2 2-2 2"/>', kamera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>', mik: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', kalem: '<path d="m4 20 1-5L16 4l4 4L9 19z"/>', ayna: '<path d="M12 3v18M8 7 3 17h5zM16 7l5 10h-5z"/>', geri: '<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>', sil: '<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/>', yukle: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', saat: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>', arti: '<path d="M12 5v14M5 12h14"/>', eksi: '<path d="M5 12h14"/>', git: '<path d="M4 12 20 4l-5 16-3-7z"/>', cevir: '<path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2M20 4v4h-4M4 20v-4h4"/>', yazdir: '<path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z"/>'
};
export const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export function toast(t, iyi = 1) { let n = $('#toast'); n.textContent = t; n.className = iyi ? 'var iyi' : 'var'; clearTimeout(n._t); n._t = setTimeout(() => n.className = '', 2600); }
export const gun = (d, o = { day: 'numeric', month: 'long' }) => new Date(d).toLocaleDateString('tr', o);
export const iso = (d = 0, from = new Date()) => { const t = new Date(from); t.setDate(t.getDate() + d); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
export async function yaz(n, t, ms = 26) { const k = n._k = Symbol(); n.textContent = ''; if (calm) return n.textContent = t; for (const c of t) { if (n._k !== k || !n.isConnected) return false; n.textContent += c; await wait(ms); } return true; }
