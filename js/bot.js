// Randevu botu: kural tabanlı, dışarıya bağlanmaz. Tıbbi tavsiye ve fiyat vermez.
const low = s => s.toLocaleLowerCase('tr');
const SAAT = ['10:00', '11:30', '14:00', '15:30', '17:00'];
const YER = { Mezitli: { hekim: 'Dr. Zekiye Deniz İnan', adres: 'Yeni Mah. Ofisium 34 İş Merkezi, Mezitli' }, Tarsus: { hekim: 'Dr. Bekir Burak İnan', adres: 'Öğretmenler Mah. Tasgül Moment İş Merkezi No 6/27, Tarsus' } };
const GUN = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
const p2 = n => String(n).padStart(2, '0');
export const isoGun = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const ek = (d, n) => { const t = new Date(d); t.setDate(t.getDate() + n); return t; };
const ad = (d, now) => { const k = Math.round((new Date(isoGun(d)) - new Date(isoGun(now))) / 864e5); return k === 0 ? 'Bugün' : k === 1 ? 'Yarın' : d.toLocaleDateString('tr', { weekday: 'long', day: 'numeric', month: 'long' }); };

export function bot({ now = () => new Date(), dolu = () => [], kaydet = () => { } } = {}) {
  let r = {};
  const bos = tarih => { const n = now(), bugun = tarih === isoGun(n), simdi = `${p2(n.getHours())}:${p2(n.getMinutes())}`; return SAAT.filter(s => !dolu().some(x => x.tarih === tarih && x.saat === s && x.yer === r.yer) && (!bugun || s > simdi)); };
  const gunler = () => { const o = []; for (let i = 0; o.length < 3 && i < 21; i++) { const d = ek(now(), i); if (d.getDay() % 6 && bos(isoGun(d)).length) o.push(d); } return o; };
  const oku = t => {
    if (/mezitli|zekiye/.test(t)) r.yer = 'Mezitli'; if (/tarsus|burak/.test(t)) r.yer = 'Tarsus';
    const k = [['Botoks', /boto[ksx]/], ['Dolgu', /dolgu/], ['Mezoterapi', /mezo/], ['Ön görüşme', /ön görüşme|bilmiyorum|kararsız|muayene/]].find(x => x[1].test(t)); if (k) r.konu = k[0];
    let d = null; const n = now();
    if (/bugün/.test(t)) d = n; else if (/yarın/.test(t)) d = ek(n, 1);
    else { const m = /(\d{1,2}) (ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)/.exec(t); if (m) { const ay = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'].indexOf(m[2]); d = new Date(n.getFullYear(), ay, +m[1]); if (isoGun(d) < isoGun(n)) d.setFullYear(d.getFullYear() + 1); } else { const i = GUN.findIndex((g, k) => new RegExp(`(^|\\s)${g}(?![a-zçğıöşü])`).test(t) && k >= 0); if (i >= 0) d = ek(n, (i - n.getDay() + 7) % 7 || 7); } }
    let uyari = ''; if (d) { if (d.getDay() % 6 === 0) uyari = 'Hafta sonu kapalıyız.'; else { r.tarih = isoGun(d); r.saat = null; } }
    const s = /(?:saat\s*)?(\d{1,2})(?::|\.)(\d{2})/.exec(t) || /saat\s*(\d{1,2})/.exec(t) || /(\d{1,2})\s?'?(?:te|ta|de|da)(?![a-zçğıöşü])/.exec(t);
    if (s) { let h = +s[1]; if (h < 8) h += 12; r.istenen = `${p2(h)}:${s[2] || '00'}`; }
    return uyari;
  };
  const sor = (on = '') => {
    const m = (t, c = []) => ({ mesaj: [on, t].filter(Boolean).join(' '), secenek: c });
    if (!r.yer) return m('Hangi muayenehane size yakın?', ['Mezitli', 'Tarsus']);
    if (!r.konu) return m('Hangi konuda görüşmek istersiniz?', ['Botoks', 'Dolgu', 'Mezoterapi', 'Ön görüşme']);
    if (r.tarih && !bos(r.tarih).length) { r.tarih = null; on = [on, 'O gün dolu.'].filter(Boolean).join(' '); }
    if (!r.tarih) return m('Hangi gün uygun?', gunler().map(d => ad(d, now())));
    if (r.istenen && !r.saat) { if (bos(r.tarih).includes(r.istenen)) r.saat = r.istenen; else on = [on, `${r.istenen} uygun değil.`].filter(Boolean).join(' '); r.istenen = null; }
    if (!r.saat) return m('Boş saatler:', bos(r.tarih));
    if (!r.ad) { r.bekle = 'ad'; return m('Adınız soyadınız?'); }
    r.bekle = 'onay'; return m(`${r.ad}, ${ad(new Date(r.tarih + 'T12:00'), now()).replace('Bugün', 'bugün').replace('Yarın', 'yarın')} ${r.saat}, ${r.yer}, ${r.konu}. Onaylıyor musunuz?`, ['Onaylıyorum', 'Değiştir']);
  };
  return {
    basla: () => { r = {}; return { mesaj: 'Merhaba, ben İnan muayenehanelerinin randevu asistanıyım. Hangi muayenehane size yakın?', secenek: ['Mezitli', 'Tarsus'] }; },
    yanit(girdi) {
      const t = low(girdi).trim();
      if (/şiş|ağrı|kızar|morar|acil|göremiyorum|nefes|düştü/.test(t)) return { mesaj: `Bunu hekiminizin görmesi gerekir. Lütfen muayenehaneyi hemen arayın. Nefes darlığı ya da görme kaybı varsa 112.`, secenek: ['Randevu al'], devret: true };
      if (/fiyat|ücret|kaç para|ne kadar tut|kaç tl/.test(t)) return { ...sor('Ücret muayenede, yapılacak işleme göre hekimle konuşulur.') };
      if (/gebe|hamile|emzir/.test(t)) return { mesaj: 'Bu dönemde estetik uygulama önermiyoruz. Sorularınız için hekiminizle görüşebilirsiniz.', secenek: ['Ön görüşme'], devret: true };
      if (/adres|nerede|konum/.test(t)) { oku(t); const y = r.yer ? [r.yer] : Object.keys(YER); return { mesaj: y.map(k => `${k}: ${YER[k].adres}`).join('\n'), secenek: ['Randevu al'] }; }
      if (/insan|yetkili|sekreter|görevli/.test(t)) return { mesaj: 'Tamam, mesajınızı muayenehaneye ilettim. Mesai içinde dönüş yapılır.', secenek: [], devret: true };
      if (/iptal/.test(t)) { r = {}; return sor('Tamam, sildim.'); }
      if (r.bekle === 'onay') { r.bekle = null; if (/onay|evet|tamam|olur/.test(t)) { const k = { ad: r.ad, tarih: r.tarih, saat: r.saat, konu: r.konu, yer: r.yer }; if (!bos(k.tarih).includes(k.saat)) { r.saat = null; return sor('O saat az önce doldu.'); } kaydet(k); const y = YER[k.yer]; r = {}; return { mesaj: `Randevunuz hazır ✓\n${y.hekim}\n${y.adres}`, secenek: [], bitti: k }; } if (/değiş|hayır/.test(t)) { r.tarih = r.saat = null; return sor(); } }
      if (r.bekle === 'ad') { const a = girdi.trim().replace(/\s+/g, ' '); if (/^[\p{L}.' ]{3,40}$/u.test(a)) { r.ad = a.split(' ').map(w => w[0].toLocaleUpperCase('tr') + w.slice(1).toLocaleLowerCase('tr')).join(' '); r.bekle = null; return sor(); } return { mesaj: 'Adınızı ve soyadınızı yazar mısınız?', secenek: [] }; }
      return sor(oku(t));
    },
  };
}
