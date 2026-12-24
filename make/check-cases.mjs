// Finds slips in the test set itself: ages, balances, dates and names that should agree.
import { cases } from './cases.mjs';
const day = (s) => { const [d, m, y] = s.split('/').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }; const bad = [];
for (const c of cases) {
  const say = (t) => bad.push(`${c.id}: ${t}`), bal = Math.round((c.acct.opening + c.acct.txns.reduce((s, t) => s + (t.cr || 0) - (t.dr || 0), 0)) * 100) / 100;
  if (c.id !== '09' && c.trueAge !== c.death.age) say(`age on the certificate ${c.death.age}, by dates ${c.trueAge}`);
  if (bal !== c.claim.amount && c.id !== '28') say(`balance ${bal}, claimed ${c.claim.amount}`);
  if (!(day(c.death.date) <= day(c.death.registered) && day(c.death.registered) <= day(c.death.issued) && day(c.death.issued) <= day(c.claim.date))) say('dates out of order');
  if (c.id !== '07' && c.claim.acct !== c.acct.no) say('account numbers differ');
  if (day(c.acct.to) !== day(c.claim.date)) say('sheet printed on another day');
  let last = day(c.acct.from); for (const t of c.acct.txns) { if (day(t.d) < last || day(t.d) > day(c.acct.to)) say(`transaction ${t.d} out of order`); last = day(t.d); }
  const after = c.acct.txns.filter((t) => t.dr && day(t.d) > day(c.death.date) && !/CHARGE|INT/.test(t.n)); if (after.length && !['08', '24'].includes(c.id)) say(`withdrawal after death: ${after.map((t) => t.n)}`);
  if (c.route === 'H' && c.id !== '17') { const h = (a) => a.map((x) => x.name + x.age).sort().join(); if (h(c.claim.heirs) !== h(c.heirs.list)) say('heir lists differ'); }
}
console.log(bad.length ? bad.join('\n') : `${cases.length} cases agree with themselves`); const n = {}; cases.forEach((c) => (n[c.expect] = (n[c.expect] || 0) + 1)); console.log(n);
