// Kayıtlar yalnız bu cihazın tarayıcısında durur (IndexedDB). Hiçbir sunucuya gitmez.
import { iso } from './ui.js';
const open = () => new Promise((ok, no) => { const r = indexedDB.open('klinik', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const kv = async (mode, fn) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction('kv', mode), r = fn(t.objectStore('kv')); t.oncomplete = () => { ok(r.result); d.close(); }; t.onerror = () => no(t.error); }); };
const P = (s, p = 't', d = 2) => s.split(' ').map(q => { const [x, y, dd] = q.split(',').map(Number); return { x: x / 100, y: y / 100, p, d: dd || d }; });
export const ORNEK = {
  z: { ad: 'Dr. Zekiye', foto: 'img/zekiye.jpg', pts: [...P('32.2,25 40.4,22.6 49.8,22.6 59.2,24.4 43.3,34.4,4 36.9,31.5,4 51,30.9,4'), ...P('40.4,56.7,.2 49.8,56.4,.2', 'd')] },
  b: { ad: 'Dr. Burak', foto: 'img/erkek.jpg', pts: P('33.3,18.3 44.4,16.7 57.4,16.7 69.3,18.9 51.1,29.7,4 43.3,26.1,4 59.3,26.4,4 17.4,35.6 84.4,36.9') },
  s: { ad: 'Sanal hasta', foto: 'img/sanal-1.jpg', pts: [...P('39,24.5 45.8,23 55.6,23 62.5,24.5 51,36,4 44.6,35,4 57,35,4'), ...P('46,62.2,.2 56,62.2,.2', 'd')] },
};
const seed = () => ({
  hastalar: [
    { id: 'h1', ad: 'Ayşe Örnek', alerji: 'Lidokain', seans: [
      { id: 's1', tarih: iso(-201), foto: 'img/sanal-1.jpg', pts: ORNEK.s.pts.slice(0, 5), lot: { t: 'A0912' } },
      { id: 's2', tarih: iso(-14), foto: 'img/sanal-2.jpg', pts: ORNEK.s.pts, lot: { t: 'A1234', d: 'F5678' }, kontrol: iso(0) }] },
    { id: 'h2', ad: 'Selin Örnek', alerji: '', seans: [] }, { id: 'h3', ad: 'Mert Örnek', alerji: '', seans: [] }],
  randevu: [
    { id: 'r1', ad: 'Ayşe Örnek', tarih: iso(0), saat: '10:00', konu: 'Kontrol', yer: 'Mezitli' }, { id: 'r2', ad: 'Selin Örnek', tarih: iso(0), saat: '11:30', konu: 'Dolgu', yer: 'Mezitli' },
    { id: 'r3', ad: 'Mert Örnek', tarih: iso(0), saat: '14:00', konu: 'Botoks', yer: 'Tarsus' }, { id: 'r4', ad: 'Deniz Örnek', tarih: iso(1), saat: '10:00', konu: 'Mezoterapi', yer: 'Tarsus' }],
  plan: {}, arandi: {},
});
export let db = seed(), aktif = { hasta: null };
export async function yukle() { try { db = await kv('readonly', s => s.get('db')) || db; } catch { } }
export const kaydet = () => kv('readwrite', s => s.put(JSON.parse(JSON.stringify(db)), 'db')).catch(() => { });
export async function sifirla() { db = seed(); aktif.hasta = null; try { localStorage.removeItem('inan-yazilar'); } catch { } await kaydet(); }
export const kimlik = () => Math.random().toString(36).slice(2, 9);
export const hasta = id => db.hastalar.find(h => h.id === id);
