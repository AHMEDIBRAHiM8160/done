// Three-language helper: T(hausa, english, fulfulde)
// Fulfulde strings are OPTIONAL — if you leave the 3rd argument out, Hausa is shown.
// Ask a native Fulfulde speaker to fill them in (search for "T(" in js/views.js).
function T(h, e, f) {
  const l = Store.s.lang;
  if (l === 'en') return e;
  if (l === 'ff') return f || FULFULDE[h] || h;
  return h;
}

const FULFULDE = {
  'Barka da zuwa FarBuy': 'A jaaraama e FarBuy',
  'Shiga': 'Naatugo',
  'Shiga / Login': 'Naatugo',
  'Lambar Waya': 'Lammorde telefon',
  'PIN Lamba 4': 'PIN diiwaan 4',
  'SHIGA': 'NAATU',
  'Taimako': 'Ballal',
  'Fita': 'Yaltu',
  'Duba Kasuwa': 'Janngu Suuki',
  'Shagon Kayan Noma': 'Suuki Tati-Nanaango',
  'MANOMI': 'NANAANGO',
  'MAI SAYE': 'SOODOOJO',
  'KAYAN NOMA': 'TAATOLI NANANGO',
  'MOTAR KAYA': 'SUTUURDO',
  'Kasuwar Amfanin Gona': 'Suuki Natagol',
  'Kasuwar Kayan Noma': 'Suuki Tati-Nanaango',
  'Biyan Kuɗi': 'Joɓgol',
  'Walat': 'Kaneewa',
  'Cire Kuɗi': 'Jaltin Njaru',
  'Rajista': 'Binnditagol',
  'Ba ka da asusu?': 'A alaa konte?',
  'Yi rajista a nan': 'Binnditoɗa ɗoo',
  'Sake farawa': 'Fuɗɗita',
  'An shiga lafiya ✓': 'Naatugo ɓenni ✓',
  'Bayanan gwaji ne, ba kuɗi na gaske ba': 'Keɓe pamarol, ɓiɗaari goonga',
  'Tarihin ma’amala': 'Jaɓɓitere jarbi',
  'Oda Kan Hanya': 'Lammorde e laawol',
  'Kuɗi a Escrow': 'Kaali e escrow',
  'An Kammala': 'Gasii',
  'Duba': 'Janngu',
  'Sayi Yanzu': 'Soodoo Jooni',
  'CI GABA': 'YAHOWO',
  'CIGABA': 'YAHOWO',
  'An dakatar': 'Dartiima',
  'An karɓa, an saki kuɗi': 'Keɓii, kaali cellii',
  'Duba Rasitoci': 'Janngu resit'
};

// Reads text aloud with the browser's built-in speech engine (works offline in most browsers).
function speak(text) {
  if (!('speechSynthesis' in window)) { toast('Browser ɗinka ba ya goyon bayan murya', true); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = Store.s.lang === 'en' ? 'en-NG' : 'ha-NG';   // falls back to a default voice if Hausa is not installed
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}
