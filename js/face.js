// Yüz tanıma: noktaları yüzdeki üçgenlere bağlar, böylece yüz hareket edince noktalar da hareket eder.
import { FaceLandmarker, FilesetResolver } from '../vendor/mediapipe/vision_bundle.mjs';

const R = 4 / 3; // sahne oranı 3:4, y ekseni gerçek uzunluğa çevrilir
const url = p => new URL('../vendor/mediapipe/' + p, import.meta.url).href;
let task, mode = 'IMAGE';

export const ready = () => task ??= (async () => {
  const files = await FilesetResolver.forVisionTasks(url('wasm'));
  const make = delegate => FaceLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: url('face_landmarker.task'), delegate }, runningMode: 'IMAGE', numFaces: 1 });
  try { return await make('GPU'); } catch { return make('CPU'); }
})();

const setMode = async (t, m) => { if (mode !== m) { mode = m; await t.setOptions({ runningMode: m }); } };
const pack = r => r?.faceLandmarks?.[0]?.map(p => [p.x, p.y, p.z]) || null;

// Fotoğraf ve canlı görüntü aynı motoru kullanır; mod değişimleri sıraya girer ki canlı takip kopmasın
let sira = Promise.resolve(), mesgul = 0;
const sirala = is => { mesgul++; const p = sira.then(is).finally(() => mesgul--); sira = p.catch(() => { }); return p; };
export const detect = img => sirala(async () => { const t = await ready(); await setMode(t, 'IMAGE'); return pack(t.detect(img)); });
export async function videoMode() {
  const t = await ready(), gec = () => sirala(() => setMode(t, 'VIDEO')); await gec();
  return (c, ts) => { if (mesgul) return undefined; if (mode !== 'VIDEO') { gec(); return undefined; } return pack(t.detectForVideo(c, ts)); };
}

const EDGES = FaceLandmarker.FACE_LANDMARKS_TESSELATION;
export const TRIS = Array.from({ length: EDGES.length / 3 | 0 }, (_, i) => [EDGES[i * 3].start, EDGES[i * 3].end, EDGES[i * 3 + 1].end]);
export { EDGES };

// (x,y) noktasını en yakın üçgene göre ağırlıkla tarif eder
export function anchor(L, x, y) {
  let best = -1e9, out = null; const Y = y * R;
  for (const t of TRIS) {
    const [a, b, c] = t.map(i => L[i]), ax = a[0], ay = a[1] * R, bx = b[0], by = b[1] * R, cx = c[0], cy = c[1] * R;
    const D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(D) < 1e-7) continue;
    const u = ((by - cy) * (x - cx) + (cx - bx) * (Y - cy)) / D, v = ((cy - ay) * (x - cx) + (ax - cx) * (Y - cy)) / D, w = 1 - u - v;
    const A = Math.abs(D), d = Math.min(u * A / Math.hypot(bx - cx, by - cy), v * A / Math.hypot(ax - cx, ay - cy), w * A / Math.hypot(ax - bx, ay - by));
    if (d > best) { best = d; out = { t, w: [u, v, w] }; }
  }
  return out;
}
export const at = (L, a) => [0, 1].map(k => a.t.reduce((s, i, n) => s + L[i][k] * a.w[n], 0));

// Sağ-sol eşleşmesi: yüzün orta düzlemine göre her noktanın karşılığı
let pairs;
export function mirrorPairs(L) {
  if (pairs) return pairs;
  const P = L.map(p => [p[0], p[1] * R, p[2]]), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  let n = sub(P[454], P[234]); const len = Math.hypot(...n); n = n.map(v => v / len);
  const m = [10, 151, 9, 168, 6, 152, 200].map(i => P[i]), c = [0, 1, 2].map(k => m.reduce((s, p) => s + p[k], 0) / m.length);
  const map = P.map(p => { const d = dot(sub(p, c), n), q = p.map((v, i) => v - 2 * d * n[i]); let b = 0, bd = 9; P.forEach((r, i) => { const e = Math.hypot(...sub(q, r)); if (e < bd) { bd = e; b = i; } }); return b; });
  return map;
}
export const keepPairs = L => pairs = mirrorPairs(L);
export const mirror = (L, a) => { const m = mirrorPairs(L); return { t: a.t.map(i => m[i]), w: a.w }; };

// Sesli kayıtta geçen bölgeler -> yüz üzerindeki yerleri
const on = i => ({ t: [i, i, i], w: [1, 0, 0] });
const mid = (a, b, f) => ({ t: [a, b, b], w: [1 - f, f, 0] });
const along = (row, n) => Array.from({ length: n }, (_, i) => { const p = n === 1 ? (row.length - 1) / 2 : i * (row.length - 1) / (n - 1), k = Math.min(p | 0, row.length - 2); return mid(row[k], row[k + 1], p - k); });
const list = (...ids) => n => Array.from({ length: n }, (_, i) => on(ids[i % ids.length]));
export const REGIONS = {
  alin: { ad: 'Alın', p: 't', yer: n => along([104, 69, 108, 151, 337, 299, 333], n) },
  kas: { ad: 'Kaş arası', p: 't', yer: n => n > 5 ? along([105, 107, 8, 336, 334], n) : [[8], [107, 336], [107, 8, 336], [107, 8, 336, 9], [105, 107, 8, 336, 334]][n - 1].map(on) },
  goz: { ad: 'Göz kenarı', p: 't', yer: list(34, 264, 156, 383, 116, 345, 143, 372) },
  dudak: { ad: 'Dudak', p: 'd', yer: list(37, 267, 84, 314, 40, 270, 91, 321, 0, 17) },
  nazo: { ad: 'Burun kenarı çizgisi', p: 'd', yer: list(203, 423, 206, 426, 216, 436) },
  yanak: { ad: 'Yanak', p: 'd', yer: list(50, 280, 187, 411, 205, 425) },
  cene: { ad: 'Çene ucu', p: 'd', yer: list(199, 175, 208, 428) },
  masseter: { ad: 'Çene kası', p: 't', yer: list(215, 435, 138, 367, 58, 288) },
};
export const bbox = L => { const xs = L.map(p => p[0]), ys = L.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
