// Mock data (real Nigerian places, Naira prices). Replace with API calls later.
const LISTINGS = [
  { id: 1, crop: 'Masara',   cropEn: 'Maize',   icon: '🌽', bags: 120, price: 60000,  kg: 50, grade: 'A', lga: 'Yola South', state: 'Adamawa', hub: 'Yola South Hub', farmer: 'Ibrahim Musa',  agent: 'LGA-0231', t: 't0' },
  { id: 2, crop: 'Shinkafa', cropEn: 'Rice',    icon: '🌾', bags: 80,  price: 85000,  kg: 50, grade: 'A', lga: 'Girei',      state: 'Adamawa', hub: 'Girei Hub',      farmer: 'Hauwa Bello',   agent: 'LGA-0232', t: 't1' },
  { id: 3, crop: 'Wake',     cropEn: 'Beans',   icon: '🫘', bags: 50,  price: 120000, kg: 50, grade: 'B', lga: 'Numan',      state: 'Adamawa', hub: 'Numan Hub',      farmer: 'Yusuf Danjuma', agent: 'LGA-0240', t: 't2' },
  { id: 4, crop: 'Gyada',    cropEn: 'Groundnut', icon: '🥜', bags: 65, price: 95000,  kg: 50, grade: 'A', lga: 'Kano Municipal', state: 'Kano', hub: 'Kano Hub',       farmer: 'Aminu Sani',    agent: 'LGA-0310', t: 't3' },
  { id: 5, crop: 'Masara',   cropEn: 'Maize',   icon: '🌽', bags: 200, price: 58500,  kg: 50, grade: 'B', lga: 'Ikorodu',    state: 'Lagos',   hub: 'Ikorodu Hub',    farmer: 'Tunde Bakare',  agent: 'LGA-0415', t: 't0' },
  { id: 6, crop: 'Dawa',     cropEn: 'Sorghum', icon: '🌾', bags: 90,  price: 52000,  kg: 50, grade: 'A', lga: 'Girei',      state: 'Adamawa', hub: 'Girei Hub',      farmer: 'Zainab Umar',   agent: 'LGA-0232', t: 't2' }
];

const INPUTS = [
  { id: 1, name: 'Taki NPK 15-15-15',   company: 'Dangote Fertilizer', expiry: '12/2027', price: 24500, group: { have: 38, need: 50 }, stock: 140 },
  { id: 2, name: 'Iri Masara (Hybrid)', company: 'Premier Seed',       expiry: '03/2027', price: 9800,  group: { have: 20, need: 50 }, stock: 8 },
  { id: 3, name: 'Taki Urea',           company: 'Indorama',           expiry: '08/2027', price: 26000, group: { have: 12, need: 50 }, stock: 95 },
  { id: 4, name: 'Maganin Ciyawa',      company: 'Syngenta',           expiry: '05/2028', price: 7500,  group: { have: 5,  need: 50 }, stock: 6 }
];

const BANKS = ['GTBank', 'Access Bank', 'First Bank', 'UBA', 'Zenith Bank', 'Opay', 'Moniepoint', 'Palmpay'];
const STATES = {
  'Adamawa': ['Yola South', 'Yola North', 'Girei', 'Numan', 'Mubi North'],
  'Kano': ['Kano Municipal', 'Nasarawa', 'Fagge', 'Dala'],
  'Lagos': ['Ikorodu', 'Epe', 'Ikeja', 'Badagry']
};

const DEMO = { pin: '1234', otp: '123456', deliveryCode: '482916', transportPerBag: 5000, escrowFee: 5000 };

// Fee rules from the spec: 1% platform, 5% transport matching, flat escrow fee. Raw produce is 0% VAT.
function calcFees(goods, withTransport, bags) {
  const transport = withTransport ? bags * DEMO.transportPerBag : 0;
  const platform = Math.round(goods * 0.01);
  const match = Math.round(transport * 0.05);
  const escrow = DEMO.escrowFee;
  return { goods, transport, platform, match, escrow, service: platform + match + escrow, total: goods + transport + platform + match + escrow };
}
const naira = n => '₦' + Number(n).toLocaleString('en-NG');
