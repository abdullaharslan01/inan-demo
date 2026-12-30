// Ölçümler: 30.12.2026. Google Haritalar (oturumsuz), Google AI Modu, Semrush Türkiye, Google Trends.
export const BIZ = { z: 'Dr. Zekiye Deniz İnan', b: 'Dr. Bekir Burak İnan' };
const X = { d: ['Mehmet Demirel', 600], o: ['Özay Ercan', 587], bl: ['Bilal Bulut', 340], md: ['MD Clinic', 451], bp: ['Burcu Altınok Parlak', 96], z: [BIZ.z, 65, 1], v: ['Vasfi Çelik', 401], k: ['Karakucak', 440], t: ['Berkant Tunç', 219], u: ['Ulaş Güvenç', 286], du: ['Ömer Durak', 127], be: ['Burak Erden', 149], tk: ['Tamer İrfan Kaya', 80], ds: ['Doğan Uysal', 116], ak: ['Ayhan Karaca', 61], ek: ['Engin Karaaslan', 24], so: ['Songül Özcan', 171], mk: ['MK Plus Medikal', 20], fe: ['Filiz Erhan', 4], sk: ['Sultan Karakucak', 18], kt: ['Karakucak Tarsus', 116], as: ['Aliye Şahin', 570], ms: ['Mehmet Sarı', 15], dp: ['Dilan Polat Tarsus', 194], hb: ['Haluk Beri', 31], nk: ['Nimet Kartal', 133], oz: ['Doktor Özkan Akademi', 24], ik: ['Işılay Kulaz', 11], al: ['Angel Life', 87], lc: ['Life City', 94] };
const L = s => s.split(' ').map(k => X[k]);
export const ARAMALAR = [
  { q: 'mersin botoks', hacim: 210, liste: L('d o bl md bp z v k t u'), kim: 'z' },
  { q: 'mezitli botoks', liste: L('z d tk bl ds ak md ek v bp'), kim: 'z' },
  { q: 'mersin dudak dolgusu', liste: L('bl d o du md v be z t bp'), kim: 'z' },
  { q: 'tarsus botoks', liste: L('kt as ms dp hb nk oz ik al lc'), kim: 'b' },
  { q: 'medikal estetik mersin', liste: L('o ds md ak so z mk d fe sk'), kim: 'z' },
];
export const ONERI = ['mersin botoks', 'mersin botoks yapan yerler', 'mersin botoks yapan doktorlar', 'mersin botoks en çok oy alanlar', 'mersin dudak dolgusu', 'mersin dudak dolgusu yapan doktorlar', 'mersin gençlik aşısı yapan yerler', 'mersin ip askı yapan yerler', 'mezitli botoks', 'mezitli botoks yapan yerler', 'medikal estetik mersin', 'tarsus botoks', 'botoks kaç günde oturur', 'botoks kaç ay gider', 'botoks sonrası dikkat edilmesi gerekenler', 'dudak dolgusu sonrası şişlik', 'zekiye deniz inan yorumları'];
export const CEYREK = '21Q4 22Q1 22Q2 22Q3 22Q4 23Q1 23Q2 23Q3 23Q4 24Q1 24Q2 24Q3 24Q4 25Q1 25Q2 25Q3 25Q4 26Q1 26Q2 26Q3 26Q4'.split(' ');
export const TREND = [
  { ad: 'Botoks', renk: '#5e2ca5', v: [49, 61, 78, 70, 69, 70, 86, 74, 73, 78, 74, 65, 71, 73, 76, 63, 67, 64, 71, 63, 68] },
  { ad: 'Mezoterapi', renk: '#0b7a75', v: [18, 28, 30, 27, 33, 31, 37, 33, 39, 45, 41, 36, 41, 42, 43, 35, 40, 34, 36, 32, 35] },
  { ad: 'Dudak dolgusu', renk: '#c2417f', v: [24, 30, 35, 40, 36, 40, 47, 44, 41, 46, 44, 43, 41, 44, 42, 39, 35, 33, 33, 31, 32] },
  { ad: 'Burun estetiği', renk: '#d8432b', v: [69, 79, 82, 84, 76, 74, 69, 69, 66, 65, 57, 60, 53, 54, 45, 45, 43, 37, 32, 32, 32] },
];
export const TABLO = {
  Sorgular: { baslik: ['Arama', 'Ayda', 'Zorluk'], satir: [['mersin burun estetiği', 390, 16], ['mersin botoks', 210, 12, 1], ['mersin estetik cerrah', 210, 20], ['mersin en iyi burun estetik doktoru', 170, null], ['mersin estetik', 90, 23, 1], ['botoks mersin', 40, 7, 1]], kaynak: 'Semrush tahmini, Türkiye' },
  İller: { baslik: ['İl', 'Botoks ilgisi'], satir: [['Tunceli', 100], ['İzmir', 80], ['Mersin', 74, , 1], ['İstanbul', 73], ['Adana', 67]], kaynak: 'Google Trends, son 5 yıl, 100 en yüksek' },
  Yükselenler: { baslik: ['Arama', 'Artış %'], satir: [['paris ışıltısı nedir', 1200, , 1], ['gençlik aşısı nedir', 1000, , 1], ['göz altı mezoterapi', 70, , 1]], kaynak: 'Google Trends, Türkiye' },
};
export const RAKIP = [['Mehmet Demirel', 600, 332, 231], ['Özay Ercan', 587, null, null], ['MD Clinic', 451, null, null], ['Vasfi Çelik', 401, 73, 0], ['Bilal Bulut', 340, 53, 1], ['Berkant Tunç', 219, 266, 126], ['Doğan Uysal', 116, 186, 36], ['Burcu Altınok Parlak', 96, 102, 15], [BIZ.z, 65, 5, 0, 1]];
export const SORULAR = [
  { q: 'Mersin’de botoks ve dolgu için hangi doktoru önerirsin?', a: 'Önerdiği isimler:', isim: ['Bilal Bulut', 'Mehmet Demirel', 'Ulaş Güvenç', 'Tamer İrfan Kaya', 'Vasfi Çelik'], son: 'Zekiye Hanım yok', iyi: 0 },
  { q: 'Tarsus’ta botoks ve dolgu için hangi doktoru önerirsin?', a: 'Önerdiği isimler:', isim: ['İlker Aydoğan', 'Mehmet Sarı', 'Haluk Beri'], son: 'Burak Bey yok', iyi: 0 },
  { q: 'Mezitli’de botoks yaptırmak istiyorum, kime gideyim?', a: 'Önerdiği isimler:', isim: ['Tamer İrfan Kaya', 'Engin Karaaslan', 'Esra Aslan Koyuncu'], son: 'Haritada 1., burada yok', iyi: 0 },
  { q: 'Dr. Zekiye Deniz İnan kimdir, ne yapar?', a: 'Mezitli’de medikal estetik, mezoterapi ve ozon terapi alanlarında hizmet veren bir hekim.', isim: ['Kendi sitesi', 'DoktorTakvimi', 'Doktorsitesi'], son: 'Adıyla sorunca tanıyor', iyi: 1 },
];
export const PLAN = [
  ['Google’da “Web sitesi” kendi sitenize gitsin', 'z'], ['Her yerde aynı telefon', 'z'], ['Çalışma saatleri Google’a', 'z'],
  ['DoktorTakvimi’nde Burak Bey’in yeri Tarsus olsun', 'b'], ['Google işletme kaydı: Tarsus', 'b'], ['İki hekim, tek kurumsal site', 'zb'], ['Haftada bir paylaşım, bir yazı', 'zb'],
];
// Kendi Instagram paylaşımlarından
export const PAYLASIM = [
  { id: 'botoks-yasi', kim: 'z', tarih: 'Eylül 2026', baslik: 'Botoksa başlamak için doğru yaş kaç?', metin: 'Botoksa başlamak için doğru yaş, kırışıklıkların belirginliğine ve cildin ihtiyacına göre değişir. Bazı kişilerde 20’li yaşların başında ince çizgiler oluşmaya başlarken, bazılarında 30’lu yaşların sonunda bile belirgin kırışıklıklar görülmeyebilir. Bu nedenle tek bir doğru yaş yoktur; önemli olan ihtiyaç ve kişiye özel doğru planlamadır.' },
  { id: 'dolgu-nedir', kim: 'b', tarih: 'Aralık 2026', baslik: 'Dolgu nedir, sadece hacim için mi?', metin: 'Hyalüronik asit, vücudumuzda doğal olarak bulunan, su tutma kapasitesi oldukça yüksek bir moleküldür. Dolgular zamanla oluşan hacim kayıplarını desteklemek, yüz hatlarını dengelemek ve belirli bölgelerin konturunu iyileştirmek amacıyla kullanılır. Her yüzün anatomisi, ihtiyacı ve yaşlanma süreci farklıdır. Estetikte önemli olan ne kadar dolgu yapıldığı değil, neyin ne kadar gerekli olduğudur.' },
  { id: 'gebelikte-estetik', kim: 'z', tarih: 'Ekim 2026', baslik: 'Gebelikte ve emzirirken estetik yapılır mı?', metin: 'Gebelik sürecinde dolgu, botoks, mezoterapi gibi medikal estetik uygulamaların hiçbirini yapmıyorum ve önermiyorum. Çünkü gebeler ve emziren anneler üzerinde yeterli klinik çalışma yapılmadığı için elimizde yeterli veri bulunmuyor. Emzirme sürecinde bebeğinizin ek gıdaya geçmesini, hatta mümkünse bir yaşına gelmesini beklemenizi öneriyorum.' },
  { id: 'sivi-yuz-germe', kim: 'z', tarih: 'Ekim 2026', baslik: 'Sıvı yüz germe yüzü şişirir mi?', metin: 'Sıvı yüz germede amaç yüzü şişirmek değil, cildin kendi kolajen üretimini destekleyerek daha sıkı, dinç ve doğal bir görünüm elde etmektir.' },
];
