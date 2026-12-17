// Tiny state store persisted in localStorage. "Reset demo" in the footer clears it.
const KEY = 'farbuy-demo-v1';
const defaults = () => ({
  lang: 'ha',
  user: null,            // { name, phone, role, pin, state, lga }
  pendingRole: null,
  wallet: { available: 2850000, escrow: 0 },
  ledger: [
    { t: 'Masara · buhu 50',       d: '15 Dis 2026', a: 3000000, in: true },
    { t: 'Cire kuɗi zuwa GTBank',  d: '14 Dis 2026', a: 500000,  in: false },
    { t: 'Shinkafa · buhu 30',     d: '12 Dis 2026', a: 2500000, in: true }
  ],
  orders: [],
  stock: Object.fromEntries(INPUTS.map(i => [i.id, i.stock])),
  group: Object.fromEntries(INPUTS.map(i => [i.id, i.group.have])),
  savedBank: { bank: 'GTBank', nuban: '0123456789' },
  nextOrder: 482
});
const Store = {
  s: null,
  load() { try { this.s = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { this.s = defaults(); } return this.s; },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch (e) {} },
  reset() { try { localStorage.removeItem(KEY); } catch (e) {} this.s = defaults(); }
};
Store.load();
