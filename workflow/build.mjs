// Writes the workflow file that is opened in the Patram Playground: node workflow/build.mjs
import fs from 'node:fs';
export const T = { claim: 'Deceased claim form', death: 'Death certificate', id: 'Identity document of the claimant', account: 'Bank account sheet', indemnity: 'Bond of indemnity', disclaimer: 'Letter of disclaimer', heirs: 'Legal heir certificate or declaration', other: 'Any other paper' };
// The sort sees names only, so it also gets the titles printed on Hindi certificates. Without them it called a Hindi death certificate a legal heir certificate.
const HINDI = { death: 'मृत्यु प्रमाण पत्र', heirs: 'वारिस प्रमाण पत्र' }, names = (type) => [T[type], HINDI[type]].filter(Boolean);
const f = (key, kind, hint = '') => ({ key, kind, hint }), all = { mode: 'all', list: '' };
const FIRST = 'only the first word of that name, nothing after the first space, and not Shri, Smt., Late or Dr.';
const read = (id, type, title, fields) => ({ id, type: 'extract', title, doc: '@item', after: ['t0', 't1'], pages: all, fields, when: { block: '', mode: 'any', items: [...names(type).map((value) => ({ block: 't0', field: 'kind', op: 'equals', value })), { block: 't1', field: 'label', op: 'equals', value: T[type] }] } });

// 1. What Patram reads. Each paper is read alone, so a hole in one is never filled from another.
const papers = [
  { id: 't0', type: 'check', title: 'Which paper is this', after: [], rules: [{ id: 'kind', label: 'Kind of paper', calc: '@item.type', key: 'kind', op: 'present', severity: 'flag' }], when: null },
  // a paper the sort could not name gets a second look on its own, with a description of each kind
  { id: 't1', type: 'classify', title: 'Second look', doc: '@item', after: ['t0'], pages: { mode: 'first', list: '' }, labels: Object.values(T), descriptions: [
    'the family\'s application to the bank for the deposit of a customer who has died', 'a paper titled Death Certificate, मृत्यु प्रमाण पत्र or मृत्यू प्रमाणपत्र, from a Registrar of Births and Deaths; it may also name the parents and the spouse', 'Aadhaar, PAN card, voter ID, driving licence, passport or another card with a name and photo', 'a bank\'s own sheet or statement: account holder, account number, nomination and a table of transactions',
    'a bond of indemnity on stamp paper', 'a letter where legal heirs give up their claim', 'a paper titled Legal Heir Certificate or वारिस प्रमाण पत्र, or a declaration about who the legal heirs are; never a paper titled death certificate', 'anything else, such as a hospital paper or a bill'], when: { block: '', mode: 'any', items: [{ block: 't0', field: 'kind', op: 'missing', value: '' }, { block: 't0', field: 'kind', op: 'equals', value: T.other }] } },
  read('e1', 'claim', 'Read the claim form', [
    f('c_form', 'str', 'which form this is: "Annex I-A" (nomination or survivorship) or "Annex I-B" (no nomination)'),
    f('c_deceased', 'str', 'full name of the deceased customer, exactly as written'), f('c_deceased_first', 'str', `the deceased customer: ${FIRST}`),
    f('c_claimant', 'str', 'full name of the person making the claim, exactly as written'), f('c_claimant_first', 'str', `the person making the claim: ${FIRST}`),
    f('c_dod', 'date', 'date of death written on this form'),
    f('c_account', 'code', 'account number in the table of deposits claimed, digit by digit; not the account for the payment'),
    f('c_date', 'date', 'date of the form, top right'),
    f('c_signed', 'bool', 'true only if there is a handwritten signature or thumb impression in the signature box at the end; false if that box is empty'),
    f('c_will', 'bool', 'true only if the box about the last Will left behind is ticked; false if "there is no Will" is ticked'),
  ]),
  // the form shows two account numbers that look alike. With the whole form in view Patram blended them; asked one thing about one page, it did not
  { ...read('e0', 'claim', 'Read the account number alone', [f('c_account_alone', 'code', 'the number under "Account No.", digit by digit')]), pages: { mode: 'first', list: '' } },
  // copy first, convert second: asked for English straight away, Patram misread Hindi digits; asked to copy them first, it did not
  read('e2', 'death', 'Read the death certificate', [
    f('d_print', 'str', 'how the printed text looks, one word: clear, faint or unreadable'),
    f('d_name_printed', 'str', 'name of the deceased, copied letter by letter in the script it is printed in'),
    f('d_dod_printed', 'str', 'date of death, copied digit by digit in the digits it is printed in'),
    f('d_age_printed', 'str', 'age at death, copied in the digits it is printed in'),
    f('d_reg', 'str', 'registration number, copied digit by digit in the digits it is printed in'),
    f('d_registered_printed', 'str', 'date of registration, copied digit by digit in the digits it is printed in'),
    f('d_name', 'str', 'the same name of the deceased in English letters'), f('d_first', 'str', `the deceased in English letters: ${FIRST}`),
    f('d_dod', 'date', 'the same date of death'), f('d_age', 'num', 'the same age in years'), f('d_registered', 'date', 'the same date of registration'),
    f('d_issuer', 'str', 'who issued this paper, one of: Registrar of Births and Deaths, hospital, cremation or burial ground, other'),
  ]),
  read('e3', 'id', 'Read the identity document', [
    f('i_kind', 'str', 'one of: passport, driving licence, Aadhaar, voter ID, NREGA job card, National Population Register letter, PAN card, other'),
    f('i_name', 'str', 'full name of the holder, in English'), f('i_first', 'str', `the holder: ${FIRST}`), f('i_dob', 'date', 'date of birth'), f('i_valid_till', 'date', 'last date of validity, only if printed'),
  ]),
  read('e4', 'account', 'Read the bank\'s account sheet', [
    f('a_bank', 'str', 'kind of bank printed at the top right: scheduled commercial bank or co-operative bank'),
    f('a_holder', 'str', 'account holder'), f('a_joint', 'str', 'joint holder, only if printed'), f('a_dob', 'date', 'date of birth of the account holder'), f('a_number', 'code', 'account number'),
    f('a_mode', 'str', 'mode of operation'), f('a_nomination', 'str', 'nomination registered: YES or NO'), f('a_nominee', 'str', 'nominee name, only if there is one'), f('a_nominee_dob', 'date', 'date of birth of the nominee, only if there is one'),
    f('a_lien', 'str', 'court order or lien on the account'), f('a_payable_printed', 'str', 'the balance payable printed under the transactions, copied exactly with its commas and paise'), f('a_balance', 'money', 'the same balance payable'),
  ]),
  read('e5', 'indemnity', 'Read the bond of indemnity', [f('b_claimant', 'str', 'the claimant who gives the bond'), f('b_signed', 'bool', 'true only if there is a handwritten signature; false if the place is empty')]),
  read('e6', 'disclaimer', 'Read the letter of disclaimer', [f('l_names', 'str', 'names of the legal heirs in the table, separated by commas'), f('l_signed', 'num', 'how many rows of the table have a handwritten signature')]),
  read('e7', 'heirs', 'Read who the legal heirs are', [f('h_names', 'str', 'names of all legal heirs in the table, separated by commas'), f('h_count', 'num', 'how many legal heirs are in the table')]),
];
const statement = { id: 'e8', type: 'extract', title: 'Read the transactions', doc: 'd1', after: ['fe'], pages: all, fields: [], when: null,
  tables: [{ key: 'txns', hint: 'the table of transactions on the bank account sheet: every row in order, with the opening balance row first', columns: [f('date', 'date'), f('particulars', 'str'), f('withdrawal', 'money', 'empty if there is none'), f('deposit', 'money', 'empty if there is none'), f('balance', 'money')] }] };

// 2. What the rules check. A figure is "ok" or says what is wrong, so the list of figures reads like a clerk's checklist.
const p = (type, key) => `first(fe.items[*].${key})`, has = (type, key) => `count(fe.items[*].${key}) > 0`, no = (type, key) => `count(fe.items[*].${key}) == 0`;
const inFile = (type) => [...names(type).map((n) => `howmany(sp.items[*].type == "${n}")`), `howmany(fe.items[*].second_look == "${T[type]}")`].join(' + ');
const lists = { fail: [], flag: [] };
const figure = (key, label, calc) => ({ id: key, label, calc, key, op: 'present', severity: 'flag' });
const rule = (severity) => (key, label, problem, word = 'missing') => { lists[severity].push(key); return { id: key, label, calc: `if(${problem}, "${word}", "ok")`, key, op: 'equals', value: 'ok', severity }; };
const family = rule('fail'), officer = rule('flag');
// two names are the same person's when the first name and the surname of one are both in the other: initials, order and a dropped middle name do not matter
const differs = (first, full, other) => `count(${first}) > 0 && count(${full}) > 0 && count(${other}) > 0 && not(has(${other}, ${first}) && has(${other}, lastword(${full})))`;
// a Hindi certificate has no English spelling to compare, only Patram's own, so there the first two letters of the name and the first three of the surname must agree
const differsLoosely = (full, other) => `count(${full}) > 0 && count(${other}) > 0 && not(has(mid(${other}, 1, 2), mid(${full}, 1, 2)) && has(${other}, mid(lastword(${full}), 1, 3)))`;
const inEnglish = `has(${p('death', 'd_name_printed')}, "a", "e", "i", "o", "u")`, clear = 'c1.certificate_print == "clear"';
const heirs = 'c1.path == "no nominee"', nominee = 'c1.path == "nominee or survivor"', txn = (k) => `e8.txns[*].${k}`;

const rules = [
  figure('path', 'Which procedure applies', `if(if(${no('account', 'a_number')}, has(${p('claim', 'c_form')}, "i-b"), not(has(${p('account', 'a_nomination')}, "yes") || has(${p('account', 'a_mode')}, "survivor"))), "no nominee", "nominee or survivor")`),
  figure('entitled', 'Who the bank may pay', `if(has(${p('account', 'a_mode')}, "survivor") && ${has('account', 'a_joint')}, ${p('account', 'a_joint')}, if(has(${p('account', 'a_nomination')}, "yes") && ${has('account', 'a_nominee')}, ${p('account', 'a_nominee')}, "the legal heirs"))`),
  figure('limit', 'RBI limit without a nominee (Rs.)', `if(has(${p('account', 'a_bank')}, "co-op", "coop", "co op", "sahakari"), 500000, 1500000)`),
  figure('certificate_print', 'Print of the death certificate', `if(count(fe.items[*].d_print) > 0 && has(${p('death', 'd_print')}, "faint", "unread", "illeg", "blur"), "faint", "clear")`),
  // a faint copy is never used against anyone: then the date on the form counts, and the family is asked for a clear copy
  figure('died_on', 'Date of death used', `if(${clear} && ${has('death', 'd_dod')}, ${p('death', 'd_dod')}, ${p('claim', 'c_dod')})`),
  figure('transactions_total', 'Balance worked out from the transactions (Rs.)', `if(count(${txn('balance')}) > 1, first(${txn('balance')}) + sum(${txn('deposit')}) - sum(${txn('withdrawal')}), ${p('account', 'a_balance')})`),
  // for the family: every point here goes into one letter
  family('claim_form', 'Claim form', no('claim', 'c_claimant')),
  family('signature', 'Claimant\'s signature on the claim form', `${has('claim', 'c_claimant')} && howmany(fe.items[*].c_signed) == 0`),
  family('death_certificate', 'Death certificate', `(${inFile('death')}) == 0`),
  family('certificate_readable', 'Death certificate can be read', `(${inFile('death')}) > 0 && (count(${p('death', 'd_name')}, ${p('death', 'd_dod')}, ${p('death', 'd_reg')}) < 3 || (c1.certificate_print == "faint" && (has(${p('death', 'd_print')}, "unread", "illeg") || ${p('claim', 'c_dod')} != ${p('death', 'd_dod')} || (${differs(p('death', 'd_first'), p('death', 'd_name'), p('account', 'a_holder'))}))))`, 'too faint, a clear copy is needed'),
  family('certificate_issuer', 'Death certificate is from the Registrar (not a hospital or a cremation ground)', `${has('death', 'd_issuer')} && has(${p('death', 'd_issuer')}, "hospital", "nursing", "clinic", "cremat", "burial", "ground")`, 'not the registered certificate'),
  family('identity_document', 'Claimant\'s identity document', `(${inFile('id')}) == 0`),
  // the family may send several identity papers: one from RBI's list is enough
  family('identity_on_rbi_list', 'Identity document is on RBI\'s list (a PAN card is not)', `count(fe.items[*].i_kind) > 0 && howmany(has(fe.items[*].i_kind, "passport", "driv", "aadhaar", "aadhar", "voter", "elector", "epic", "nrega", "job card", "population")) == 0`, 'not on the list'),
  family('identity_in_date', 'Identity document is still valid', `${has('id', 'i_valid_till')} && ${has('claim', 'c_date')} && ${p('id', 'i_valid_till')} < ${p('claim', 'c_date')}`, 'expired'),
  // the form shows two account numbers that look alike, so the number is read twice and is wrong only if both readings say so
  family('account_number', 'Account number on the form is the bank\'s', `${has('claim', 'c_account')} && ${has('account', 'a_number')} && digits(first(fe.items[*].c_account_alone, fe.items[*].c_account)) != digits(${p('account', 'a_number')}) && digits(first(fe.items[*].c_account, fe.items[*].c_account_alone)) != digits(${p('account', 'a_number')})`, 'different'),
  family('date_of_death', 'Date of death is the same on the form and the certificate', `${clear} && ${has('claim', 'c_dod')} && ${has('death', 'd_dod')} && ${p('claim', 'c_dod')} != ${p('death', 'd_dod')}`, 'different'),
  family('indemnity_bond', 'Bond of indemnity, signed (only without a nominee)', `${heirs} && howmany(fe.items[*].b_signed) == 0`),
  family('legal_heir_paper', 'Legal heir certificate or declaration (only without a nominee)', `${heirs} && ${no('heirs', 'h_count')}`),
  family('all_heirs_signed', 'Every other legal heir signed the disclaimer (only without a nominee)', `${heirs} && ${has('heirs', 'h_count')} && ${p('heirs', 'h_count')} > 1 + sum(fe.items[*].l_signed)`, 'someone has not signed'),
  // for an officer: nothing here is the family's to fix
  officer('account_sheet', 'Bank\'s own account sheet', no('account', 'a_number')),
  officer('name_on_certificate', 'Name on the death certificate is the account holder\'s', `${clear} && if(${inEnglish}, ${differs(p('death', 'd_first'), p('death', 'd_name'), p('account', 'a_holder'))}, ${differsLoosely(p('death', 'd_name'), p('account', 'a_holder'))})`, 'another name'),
  officer('name_on_form', 'Name on the claim form is the account holder\'s', differs(p('claim', 'c_deceased_first'), p('claim', 'c_deceased'), p('account', 'a_holder')), 'another name'),
  officer('age_at_death', 'Age on the certificate fits the account holder', `${clear} && ${has('death', 'd_age')} && ${has('death', 'd_dod')} && ${has('account', 'a_dob')} && abs(floor(days(${p('account', 'a_dob')}, ${p('death', 'd_dod')}) / 365.25) - ${p('death', 'd_age')}) > 2`, 'too far apart'),
  officer('registration_date', 'Death was registered after it happened', `${clear} && ${has('death', 'd_registered')} && ${has('death', 'd_dod')} && ${p('death', 'd_registered')} < ${p('death', 'd_dod')}`, 'registered before the death'),
  officer('name_on_identity', 'Identity document is the claimant\'s', differs(p('id', 'i_first'), p('id', 'i_name'), p('claim', 'c_claimant')), 'another name'),
  officer('withdrawals_after_death', 'Nobody took money out after the death (interest and bank charges are fine)', `howmany(${txn('date')} > c1.died_on && ${txn('withdrawal')} > 0 && not(has(${txn('particulars')}, "charge", "chrg", "interest", "gst", "tds"))) > 0`, 'money was taken out'),
  officer('sheet_adds_up', 'Account sheet adds up', `${has('account', 'a_balance')} && count(${txn('balance')}) > 1 && abs(c1.transactions_total - ${p('account', 'a_balance')}) > 1 && abs(c1.transactions_total * 100 - digits(first(fe.items[*].a_payable_printed, 0))) > 100 && abs(c1.transactions_total - digits(first(fe.items[*].a_payable_printed, 0))) > 1`, 'the figures do not add up'),
  officer('court_order_or_lien', 'No court order or lien on the account', `${has('account', 'a_lien')} && not(has(${p('account', 'a_lien')}, "none", "nil", "no "))`, 'there is one'),
  officer('claimant_on_record', 'Claimant is the nominee or survivor on record', `${nominee} && ${differs(p('claim', 'c_claimant_first'), p('claim', 'c_claimant'), 'c1.entitled')}`, 'someone else is claiming'),
  officer('claimant_date_of_birth', 'Claimant\'s date of birth is the nominee\'s', `${nominee} && ${has('account', 'a_nominee_dob')} && ${has('id', 'i_dob')} && ${p('account', 'a_nominee_dob')} != ${p('id', 'i_dob')}`, 'different'),
  officer('nominee_adult', 'Nominee is an adult', `${nominee} && ${has('account', 'a_nominee_dob')} && ${has('claim', 'c_date')} && days(${p('account', 'a_nominee_dob')}, ${p('claim', 'c_date')}) < 6574`, 'a child, so the guardian must be checked'),
  officer('within_limit', 'Amount is within RBI\'s limit (only without a nominee)', `${heirs} && c1.transactions_total > c1.limit`, 'over the limit'),
  officer('no_will', 'No Will (only without a nominee)', `${heirs} && howmany(fe.items[*].c_will) > 0`, 'the family says there is one'),
];
const wrong = (keys) => keys.map((k) => `howmany(c1.${k} != "ok")`).join(' + ');
const decide = [
  figure('for_the_family', 'Points for the family', wrong(lists.fail)), figure('for_an_officer', 'Points for an officer', wrong(lists.flag)),
  figure('decision', 'Decision', 'if(c2.for_an_officer > 0 && c2.for_the_family > 0, "OFFICER LOOKS, FAMILY SENDS", if(c2.for_an_officer > 0, "OFFICER LOOKS", if(c2.for_the_family > 0, "ASK THE FAMILY", "READY TO PAY")))'),
];
const when = (field, op, value) => ({ block: 'c2', field, op, value });

export const workflow = {
  name: 'Amanat: settle a deceased customer\'s bank deposit', version: 2,
  blocks: [
    { id: 'd1', type: 'document', title: 'Claim file', expected: 'A bank deposit claim file of a deceased customer, scanned as one PDF', verify: false, onMismatch: 'stop', sample: null, fileName: null, after: [] },
    { id: 'sp', type: 'split', title: 'Sort the papers', doc: 'd1', after: ['d1'], method: 'types', types: [T.claim, T.death, HINDI.death, T.id, T.account, T.indemnity, T.disclaimer, T.heirs, HINDI.heirs, T.other], perDocument: 1 },
    { id: 'fe', type: 'foreach', title: 'Read each paper on its own', source: 'sp', after: ['sp'], cap: 8, body: papers },
    statement,
    { id: 'c1', type: 'check', title: 'Compare the papers', after: ['e8'], rules },
    { id: 'c2', type: 'check', title: 'Decide', after: ['c1'], rules: decide },
    { id: 'v1', type: 'review', title: 'Officer looks into it', after: ['c2'], instruction: 'Something in this file does not fit. Open the papers for every point marked for review and approve only if you can explain each one. Do not blame the family in writing.', editable: true, ports: true, when: when('for_an_officer', 'at_least', '1') },
    { id: 'v2', type: 'review', title: 'Write to the family once', after: ['c2'], instruction: 'Send one letter with every failed point in it: RBI asks the bank to list all missing and wrong papers. Never ask a nominee for a succession certificate, a bond or a surety.', editable: true, ports: true, when: when('for_the_family', 'at_least', '1') },
    { id: 'v3', type: 'review', title: 'Approve the payment', after: ['c2'], instruction: 'Every point is ok. Compare the signature and the amount, then approve. RBI gives the bank 15 calendar days from the day the last paper came in.', editable: true, ports: true, when: when('decision', 'equals', 'READY TO PAY') },
  ],
  real: ['Pay into the claimant\'s own account', 'Mark the account as settled in core banking', 'Post or message the letter to the family', 'Start the 15-day clock on the day the last paper comes in'],
};
if (process.argv[1]?.endsWith('build.mjs')) { fs.writeFileSync(new URL('./amanat.workflow.json', import.meta.url), JSON.stringify({ id: 'amanat', ...workflow, savedAt: '2026-12-25T00:00:00.000Z' }, null, 2)); console.log(lists.fail.length, 'rules for the family,', lists.flag.length, 'for an officer'); }
