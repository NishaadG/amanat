// Draws every paper of a claim file as A4 pages. All people, banks, offices and numbers are invented.
const inr = (n) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });
const MARK = '<div class="mark">SYNTHETIC SAMPLE: every name and number is invented<br>Not a real document</div>';
const page = (body, foot = '', cls = '') => `<section class="page ${cls}">${MARK}${body}<div class="foot"><span>${foot}</span><span>Synthetic test file</span></div></section>`;
const BANKS = {
  smk: { name: 'Suryamukhi Bank Ltd.', kind: 'Scheduled Commercial Bank', branch: 'Kesarpur Main Branch', cls: '' },
  coop: { name: 'Chandrakor Nagarik Sahakari Bank Ltd.', kind: 'Urban Co-operative Bank', branch: 'Station Road Branch, Kesarpur', cls: 'coop' },
};
const pen = (c) => ({ 1: 'fill hand1', 2: 'fill hand2', 3: 'fill hand3', t: 'type' })[c.claim.pen || 1];
const F = (c, v, w = 60) => `<span class="f ${pen(c)}" style="min-width:${w}px">${v ?? '&nbsp;'}</span>`;
const tick = (on) => `<span class="box">${on ? '✓' : ''}</span>`;
const sign = (n, on = true) => (on ? `<span class="sig">${n}</span>` : '<span style="display:inline-block;width:150px">&nbsp;</span>');

function claimForm(c) {
  const N = c.route === 'N', b = BANKS[c.bank], k = c.claim, d = c.deceased, x = c.death;
  const rows = k.accounts || [{ kind: 'SB', no: k.acct, amount: k.amount }];
  const fillRow = (cells) => `<tr>${cells.map((v) => `<td class="${pen(c)}">${v ?? ''}</td>`).join('')}</tr>`;
  const p1 = page(`
    <p class="r b">${N ? 'Annex I-A' : 'Annex I-B'}</p>
    <h1>Application Form for Settlement of Claim in Deposit Accounts<br>kept by Deceased Customer</h1>
    <p class="c">(${N ? 'cases with Nomination or Joint Account with survivorship clause' : 'cases other than Nomination or Joint Account with survivorship clause'})</p>
    <table><tr><td>The Branch Manager<br><b>${b.name}</b><br>${b.branch}</td><td class="r">Date: ${F(c, k.date, 110)}</td></tr></table>
    <p>Madam/ Dear Sir,</p>
    <p>I/ We ${F(c, k.name, 230)} (${N ? 'Nominee(s)/ Survivor(s)' : 'Claimant(s)'}) hereby declare that I am/ we are the ${N ? `*Nominee(s)/ Survivor(s)/ appointed as Guardian of a Minor Nominee` : 'claimant(s)'} in the Deposit Accounts kept by Shri/ Smt./ Kum. ${F(c, k.deceased || d.name, 230)} (Name of Deceased Customer) who expired on ${F(c, k.dod || x.date, 110)}.</p>
    ${N ? `<p>Claiming as: ${tick(k.as === 'Nominee')} Nominee &nbsp;&nbsp; ${tick(k.as === 'Survivor')} Survivor &nbsp;&nbsp; ${tick(k.as === 'Guardian')} Guardian of a Minor Nominee</p>` : ''}
    <h2>2. Information about the deceased customer</h2>
    <p>(a) Date and Place of Death: ${F(c, `${k.dod || x.date}, ${x.place}`, 330)}</p>
    <p>(b) Death Certificate No. ${F(c, k.certNo || x.reg, 170)} dated ${F(c, x.issued, 100)}<br>&nbsp;&nbsp;&nbsp;&nbsp; Authority ${F(c, x.authority, 260)}</p>
    <p>(c) Age (as on the date of death): ${F(c, k.age || x.age, 50)} Yrs. &nbsp;&nbsp; (d) Marital Status: ${F(c, d.marital, 90)}</p>
    <p>(e) Address: ${F(c, d.addr, 460)}</p>
    ${N ? '' : `<p>(f) Religion / law of succession: ${F(c, d.law || 'Hindu', 110)}</p>
    <p>(g) Name, Relation and Age of the legal heir(s) of the deceased:</p>
    <table class="g"><tr><th>Sr.</th><th>Name</th><th>Age</th><th>Relation</th><th>Signing Letter of Disclaimer (Yes/ No)</th></tr>${k.heirs.map((h, i) => fillRow([i + 1, h.name, h.age, h.rel, h.signs])).join('')}</table>`}
    <h2>3. Claim for payment of the balance with accrued interest in</h2>
    <table class="g"><tr><th>Sr. No.</th><th>Nature of Deposits (SB/ CA/ TD)</th><th>Account No.</th><th>Amount (Rs.)</th></tr>
      ${rows.map((r, i) => fillRow([i + 1, r.kind, r.no, inr(r.amount)])).join('')}${N ? fillRow(['&nbsp;']) .replace('</tr>', '<td></td><td></td><td></td></tr>') : ''}</table>
    ${N ? `<h2>4. Details of Nominee(s)/ Survivor(s) and account for the payment</h2>${payout(c)}` : ''}`,
  `${N ? 'Annex I-A' : 'Annex I-B'} &nbsp; Page 1 of 2`);
  const p2 = page(`
    <p class="r b">${N ? 'Annex I-A' : 'Annex I-B'} (continued)</p>
    ${N ? `<h2>4.3 For a minor nominee: name of the natural/ legal guardian</h2><table class="g"><tr><th>Name of the Minor Nominee</th><th>Date of Birth</th><th>Name of the Guardian</th><th>Relationship with Minor</th></tr>${fillRow(k.minor ? [k.minor.name, k.minor.dob, k.minor.guardian, k.minor.rel] : ['&nbsp;', '', '', ''])}</table>`
      : `<h2>4.2 I/ We declare that</h2><p>${tick(!k.will)} there is no Will left behind by the Deceased to the best of my/ our knowledge and belief.</p><p>${tick(k.will)} The Will submitted by me/ us is the last Will left behind by the Deceased and the same is not the subject matter of any dispute.</p>
         <h2>5.1 Account of the claimant(s) for the payment</h2>${payout(c)}`}
    <h2>5. I/ We undertake that</h2>
    <p>(i) I/ We shall hold/ receive the aforesaid amount in a fiduciary capacity as a trustee of the rightful beneficiary(ies) and any settlement made to me/ us shall not affect their rights.</p>
    <p>(ii) The aforesaid accounts are not the subject matter of any dispute and that there is no Court order restraining me/ us from claiming or the bank from settling the claim in my/ our favour or otherwise.</p>
    <p>(iii) I/ We authorise the bank to exercise its right to lien and set-off and to deduct the outstanding dues which are payable to the bank by the Deceased.</p>
    <h2>6. Documents attached</h2>
    <p>${tick(true)} Death certificate (of deceased customer)</p>
    <p>${tick(true)} Officially Valid Document<sup>1</sup> in support of the identity and address of the ${N ? 'Nominee(s)/ Survivor(s)' : 'Claimant(s)'}</p>
    ${N ? '' : `<p>${tick(true)} Legal Heir Certificate / Declaration regarding the legal heir(s)</p><p>${tick(true)} Bond of indemnity signed by Claimant(s)</p><p>${tick(true)} Letter of disclaimer/ no objection from non-claimant legal heir(s)</p>`}
    <p>7. The facts stated above are true and correct to the best of my/ our knowledge and belief.</p>
    <h2>8. Name and signature of the ${N ? 'nominee(s)/ survivor(s) who will receive the balance' : 'claimant(s)'}</h2>
    <table class="g"><tr><th style="width:40px">Sr.</th><th>Name</th><th style="width:270px">Signature/ Thumb impression</th></tr><tr style="height:62px"><td class="${pen(c)}">1</td><td class="${pen(c)}">${k.name}</td><td>${sign(k.name, k.signed !== false)}</td></tr></table>
    ${k.note ? `<p class="${pen(c)}" style="margin-top:18px">${k.note}</p>` : ''}
    <p class="s" style="position:absolute;bottom:52px;left:56px;right:56px;border-top:1px solid #777;padding-top:6px"><sup>1</sup> "Officially Valid Document" (OVD) means the passport, the driving licence, proof of possession of Aadhaar number, the Voter's Identity Card issued by the Election Commission of India, job card issued by NREGA duly signed by an officer of the State Government and letter issued by the National Population Register containing details of name and address.</p>
    ${k.received ? `<div class="rect" style="right:70px;bottom:150px">RECEIVED<br>${k.received}<br>${b.branch.split(',')[0]}</div>` : ''}`,
  `${N ? 'Annex I-A' : 'Annex I-B'} &nbsp; Page 2 of 2`);
  return [p1, p2];
}
const payout = (c) => `<table class="g"><tr><th>Name</th><th>Mobile Number</th><th>Bank Name, Account Type &amp; Number</th><th>IFSC</th></tr><tr>${[c.claim.payName || c.claim.name, c.claim.mobile, `${c.claim.payBank}, SB ${c.claim.payAcct}`, c.claim.ifsc].map((v) => `<td class="${pen(c)}">${v}</td>`).join('')}</tr></table>`;

const HI = {
  Maharashtra: ['महाराष्ट्र शासन', 'आरोग्य विभाग', 'मृत्यू प्रमाणपत्र', 'मृताचे नाव', 'मृत्यूचा दिनांक', 'मृत्यूचे ठिकाण', 'नोंदणी क्रमांक', 'नोंदणी दिनांक', 'लिंग'],
  default: ['राज्य सरकार', 'स्वास्थ्य विभाग', 'मृत्यु प्रमाण पत्र', 'मृतक का नाम', 'मृत्यु की तिथि', 'मृत्यु का स्थान', 'पंजीकरण संख्या', 'पंजीकरण की तिथि', 'लिंग'],
};
function deathCert(c) {
  const x = c.death, d = c.deceased, h = HI[x.state] || HI.default, hi = (t) => `<span class="hi">${t}</span>`;
  const row = (en, hin, v) => `<tr><td>${en}${hin ? ` / ${hi(hin)}` : ''}</td><td class="b" style="font-family:'Courier New';font-size:14px">${v}</td></tr>`;
  return [page(`<div class="cert">
    <p class="s">FORM No. 6 <span style="float:right">Certificate No.: ${x.certNo || x.reg.replace('D-', 'DC/')}</span></p>
    <h1 style="margin-top:10px">GOVERNMENT OF ${x.state.toUpperCase()}<br>${hi(h[0])}</h1>
    <p class="c">DEPARTMENT OF HEALTH / ${hi(h[1])}<br><b>${x.authority}</b></p>
    <h1 style="font-size:24px;margin:14px 0 4px">DEATH CERTIFICATE</h1><p class="c" style="font-size:18px;margin-top:0">${hi(h[2])}</p>
    <p class="s c">(Issued under Section 12/17 of the Registration of Births and Deaths Act, 1969)</p>
    <p class="s">This is to certify that the following information has been taken from the original record of death which is the register for ${x.authority}, District ${x.district}, State ${x.state}.</p>
    <table class="kv">
      ${row('Name of Deceased', h[3], x.name || d.name)}${row('Sex', h[8], d.sex)}${row('Age', '', `${x.age} YEARS`)}${row('Date of Death', h[4], x.dateCert || x.date)}${row('Place of Death', h[5], x.placeFull || x.place)}
      ${row('Name of Mother', '', d.mother)}${row('Name of Father', '', d.father)}${row('Name of Husband/ Wife', '', x.spouse || d.spouse || '-')}
      ${row('Permanent address of the deceased', '', x.addr || d.addr)}${row('Registration Number', h[6], x.reg)}${row('Date of Registration', h[7], x.registered)}${row('Date of Issue', '', x.issued)}${row('Remarks', '', x.remarks || 'NIL')}
    </table>
    <p class="r" style="position:absolute;right:40px;bottom:36px"><span class="sig" style="font-size:18px">${x.registrar || 'V. S. Kelkar'}</span><br>Signature of the issuing authority<br><b>Registrar (Births and Deaths)</b><br>${x.authority}</p>
    <div class="stamp" style="left:60px;bottom:40px">${x.authority.toUpperCase()}<br>REGISTRAR<br>BIRTHS &amp; DEATHS</div></div>`, 'Form No. 6')];
}
const KIND = {
  voter: ['ELECTION COMMISSION OF INDIA', 'भारत निर्वाचन आयोग', 'ELECTOR PHOTO IDENTITY CARD', 'EPIC No.'],
  aadhaar: ['GOVERNMENT OF INDIA', 'भारत सरकार', 'AADHAAR (MASKED)', 'Aadhaar No.'],
  dl: ['UNION OF INDIA', 'भारत संघ', 'DRIVING LICENCE', 'DL No.'],
  passport: ['REPUBLIC OF INDIA', 'भारत गणराज्य', 'PASSPORT', 'Passport No.'],
  pan: ['INCOME TAX DEPARTMENT', 'आयकर विभाग', 'PERMANENT ACCOUNT NUMBER CARD', 'PAN'],
};
function idPage(c, i = c.idc) {
  const [a, h, t, n] = KIND[i.kind];
  return [page(`<div style="height:24px"></div>
    <div class="card ${i.kind}"><div class="c b">${a} / <span class="hi">${h}</span></div><div class="c b" style="font-size:14px;margin-bottom:8px">${t}</div><div class="spec">SPECIMEN</div><div class="photo"></div>
    <div style="width:310px">Name / <span class="hi">नाम</span><br><b style="font-size:15px">${i.name}</b><br>${i.kind === 'pan' ? "Father's Name" : i.rel || "Father's / Husband's Name"}: <b>${i.relName}</b><br>Date of Birth / <span class="hi">जन्म तिथि</span>: <b>${i.dob}</b><br>${i.valid ? `Valid till: <b>${i.valid}</b><br>` : ''}</div>
    <div style="position:absolute;left:18px;bottom:16px;font-size:17px">${n}: <b style="letter-spacing:1px">${i.no}</b></div></div>
    ${i.kind === 'pan' ? '' : `<div class="card ${i.kind}" style="height:190px"><div class="c b" style="margin-bottom:10px">${t} (reverse side)</div><div class="spec" style="top:70px">SPECIMEN</div>Address / <span class="hi">पता</span>:<br><b>${i.addr}</b><br><br>Date of issue: ${i.issued || '14/08/2019'}</div>`}
    <p style="margin:40px 60px">Self attested<br><span class="sig">${i.signer || c.claim.name}</span><br><span class="fill hand1">${c.claim.date}</span></p>`)];
}
function accountSheet(c) {
  const b = BANKS[c.bank], a = c.acct, d = c.deceased; let bal = a.opening;
  const rows = a.txns.map((t) => { bal = Math.round((bal + (t.cr || 0) - (t.dr || 0)) * 100) / 100; return `<tr><td>${t.d}</td><td>${t.n}</td><td class="r">${t.dr ? inr(t.dr) : ''}</td><td class="r">${t.cr ? inr(t.cr) : ''}</td><td class="r">${inr(bal)}</td></tr>`; }).join('');
  c.acct.closing = bal;
  const kv = (k, v) => `<tr><td style="width:190px">${k}</td><td class="b">${v}</td></tr>`;
  return [page(`<div class="bank ${b.cls}"><div><span class="logo"></span><b>${b.name}</b></div><div class="r">${b.kind}<br>${b.branch}</div></div>
    <h1 style="font-family:Arial">ACCOUNT SHEET (branch copy for claim processing)</h1>
    <table class="g mono" style="margin-top:10px">${kv('Account holder', a.holder || d.name.toUpperCase())}${a.joint ? kv('Joint holder', a.joint.toUpperCase()) : ''}${kv('Father/ Husband name', a.rel || (d.sex === 'FEMALE' ? d.spouse : d.father))}${kv('Date of birth', d.dob)}${kv('Address', d.addr)}${kv('Account number', a.no)}${kv('Account type', a.type || 'SAVINGS BANK')}${kv('Mode of operation', a.mode || 'SELF')}${kv('Nomination registered', a.nominee ? 'YES' : 'NO')}${kv('Nominee name', a.nominee ? a.nominee.name.toUpperCase() : '-')}${kv('Relationship/ Nominee date of birth', a.nominee ? `${a.nominee.rel} / ${a.nominee.dob}` : '-')}${kv('Court order/ lien on account', a.lien || 'NONE')}</table>
    <h2 style="font-family:Arial">Transactions, ${a.from} to ${a.to}</h2>
    <table class="g mono"><tr><th>Date</th><th>Particulars</th><th>Withdrawal</th><th>Deposit</th><th>Balance</th></tr><tr><td>${a.from}</td><td>OPENING BALANCE</td><td></td><td></td><td class="r">${inr(a.opening)}</td></tr>${rows}</table>
    <p class="mono" style="margin-top:12px">Balance payable including accrued interest: <b>Rs. ${inr(a.printed ?? bal)}</b></p>
    <p class="mono">Printed on ${a.to} by user KSP-07. This is a computer generated sheet.</p>
    <div class="rect" style="right:70px;bottom:70px">${b.name.toUpperCase()}<br>${b.branch.split(',')[0].toUpperCase()}</div>`, 'KSP-07')];
}
function indemnity(c) {
  const b = BANKS[c.bank], k = c.claim;
  return [page(`<p class="r b">Annex I-C</p><div class="esp">NON-JUDICIAL STAMP (SPECIMEN)<br><span style="font-size:15px">Rs. 500</span></div>
    <h1>BOND OF INDEMNITY</h1>
    <p>To, The Branch Manager, <b>${b.name}</b>, ${b.branch}</p>
    <p>In consideration of the Bank paying to me/ us the balance of Rs. <b>${inr(k.amount)}</b> standing in Account No. <b>${c.acct.no}</b> in the name of the deceased <b>${c.deceased.name}</b>, without production of a Succession Certificate or Letter of Administration, I/ we, <b>${k.name}</b>, the claimant(s), hereby agree and undertake to indemnify the Bank and keep it harmless against all claims, demands, proceedings, losses, damages, charges and expenses which may be raised against or incurred by the Bank by reason of the said payment.</p>
    <p>I/ We further declare that the deceased died on <b>${c.death.date}</b> and that the legal heirs named in the claim form are the only legal heirs of the deceased.</p>
    <p>Signed on ${k.date} at Kesarpur.</p>
    <table style="margin-top:60px"><tr><td>Name of the claimant: <b>${k.name}</b></td><td class="r">${sign(k.name)}<br>Signature of the claimant</td></tr></table>`, 'Annex I-C')];
}
function disclaimer(c) {
  const b = BANKS[c.bank], L = c.disclaimer;
  return [page(`<p class="r b">Annex I-D</p><h1>LETTER OF DISCLAIMER/ NO OBJECTION</h1>
    <p>To, The Branch Manager, <b>${b.name}</b>, ${b.branch}</p><p class="r">Date: <span class="fill hand1">${L.date || c.claim.date}</span></p>
    <p>I/ We, the undersigned legal heir(s) of the late <b>${c.deceased.name}</b>, holder of Account No. <b>${c.acct.no}</b>, have no objection to the balance in the account being paid to <b>${c.claim.name}</b>. I/ We give up my/ our claim to the said balance and confirm that payment made to the above person shall be a valid discharge of the Bank.</p>
    <table class="g" style="margin-top:26px"><tr><th>Sr.</th><th>Name of the legal heir</th><th>Relation with the deceased</th><th>Age</th><th style="width:200px">Signature</th></tr>${L.signers.map((s, i) => `<tr style="height:58px"><td>${i + 1}</td><td class="fill hand1">${s.name}</td><td class="fill hand1">${s.rel}</td><td class="fill hand1">${s.age}</td><td>${sign(s.name.split(' ')[0] + ' ' + s.name.split(' ').pop()[0] + '.', s.signed !== false)}</td></tr>`).join('')}</table>
    <p style="margin-top:50px">Witness: <span class="fill hand1">${L.witness || 'Prakash Bhide'}</span>, neighbour, Kesarpur</p>`, 'Annex I-D')];
}
function heirCert(c) {
  const H = c.heirs;
  if (H.by === 'tahsildar') return [page(`<div class="cert"><h1>OFFICE OF THE TAHSILDAR, KESARPUR<br><span class="hi">तहसीलदार कार्यालय, केसरपूर</span></h1><p class="c">District Kesarpur, Maharashtra</p>
    <h1 style="font-size:22px;margin:20px 0 4px">LEGAL HEIR CERTIFICATE</h1><p class="c hi" style="font-size:16px">वारस प्रमाणपत्र</p>
    <table style="margin:16px 0"><tr><td>Certificate No.: <b>${H.no}</b></td><td class="r">Date: <b>${H.date}</b></td></tr></table>
    <p>This is to certify that <b>${c.deceased.name}</b>, resident of ${c.deceased.addr}, died on <b>${c.death.date}</b>, and that on enquiry the following persons are the legal heirs of the deceased:</p>
    <table class="g" style="margin-top:14px"><tr><th>Sr.</th><th>Name of the legal heir</th><th>Relation with the deceased</th><th>Age</th></tr>${H.list.map((h, i) => `<tr><td>${i + 1}</td><td><b>${h.name}</b></td><td>${h.rel}</td><td>${h.age}</td></tr>`).join('')}</table>
    <p>This certificate is issued on the application of the family for the settlement of dues of the deceased.</p>
    <p class="r" style="position:absolute;right:40px;bottom:46px"><span class="sig">M. R. Gokhale</span><br><b>Tahsildar, Kesarpur</b></p><div class="stamp" style="left:60px;bottom:50px">TAHSILDAR<br>KESARPUR</div></div>`)];
  return [page(`<p class="r b">Annex I-E</p><h1>DECLARATION REGARDING THE LEGAL HEIR(S)</h1><p class="c">(by an independent person well known to the family of the deceased)</p>
    <p>I, <b>${H.declarant}</b>, aged ${H.declarantAge} years, ${H.work}, residing at ${H.addr}, declare that I have known the family of the late <b>${c.deceased.name}</b>, who died on <b>${c.death.date}</b>, for ${H.years} years. I am not related to the deceased and I am not a party to the claim.</p>
    <p>To the best of my knowledge the following are the only legal heirs of the deceased:</p>
    <table class="g" style="margin-top:14px"><tr><th>Sr.</th><th>Name of the legal heir</th><th>Relation with the deceased</th><th>Age</th></tr>${H.list.map((h, i) => `<tr><td>${i + 1}</td><td class="fill hand1">${h.name}</td><td class="fill hand1">${h.rel}</td><td class="fill hand1">${h.age}</td></tr>`).join('')}</table>
    <p style="margin-top:40px">Date: <span class="fill hand1">${H.date}</span></p><p class="r">${sign(H.declarant)}<br>Signature of the declarant</p>${H.sworn ? '<div class="stamp" style="left:70px;bottom:120px">SWORN BEFORE ME<br>NOTARY PUBLIC<br>KESARPUR</div>' : ''}`, 'Annex I-E')];
}
const DEV = (t) => String(t).replace(/\d/g, (n) => '०१२३४५६७८९'[n]);
function hindiCert(c) { // some offices print the certificate in Hindi only, with Devanagari digits
  const x = c.death, h = x.hindi, row = (k, v) => `<tr><td>${k}</td><td class="b" style="font-size:15px">${v}</td></tr>`;
  return [page(`<div class="cert hi" style="font-size:14px"><p class="s">प्रपत्र संख्या ६ <span style="float:right">प्रमाण पत्र संख्या: ${DEV(x.reg.replace('D-', ''))}</span></p>
    <h1 style="margin-top:12px;font-size:20px">मध्य प्रदेश शासन</h1><p class="c">योजना, आर्थिक एवं सांख्यिकी विभाग<br><b>${h.authority}</b></p>
    <h1 style="font-size:28px;margin:18px 0 6px">मृत्यु प्रमाण पत्र</h1><p class="s c">(जन्म मृत्यु रजिस्ट्रीकरण अधिनियम, १९६९ की धारा १२/१७ के अंतर्गत जारी)</p>
    <table class="kv" style="margin-top:14px">${row('मृतक का नाम', h.name)}${row('लिंग', h.sex)}${row('आयु', `${DEV(x.age)} वर्ष`)}${row('मृत्यु की तिथि', DEV(x.date))}${row('मृत्यु का स्थान', h.place)}${row('पिता का नाम', h.father)}${row('माता का नाम', h.mother)}${row('पति / पत्नी का नाम', h.spouse)}${row('मृतक का स्थायी पता', h.addr)}${row('पंजीकरण संख्या', DEV(x.reg.replace('D-', '')))}${row('पंजीकरण की तिथि', DEV(x.registered))}${row('जारी करने की तिथि', DEV(x.issued))}${row('टिप्पणी', 'निरंक')}</table>
    <p class="r" style="position:absolute;right:40px;bottom:40px"><span class="sig" style="font-size:18px">${x.registrar}</span><br>जारीकर्ता प्राधिकारी के हस्ताक्षर<br><b>रजिस्ट्रार (जन्म एवं मृत्यु)</b></p><div class="stamp hi" style="left:60px;bottom:40px">${h.authority}<br>रजिस्ट्रार<br>जन्म एवं मृत्यु</div></div>`, 'प्रपत्र ६')];
}
function hospitalPaper(c) {
  const x = c.death, d = c.deceased;
  return [page(`<div class="bank" style="border-color:#7a2f55"><div><b style="color:#7a2f55">Shanti Nursing Home</b><br>Station Road, Kesarpur &nbsp; 24 hours emergency</div><div class="r">IPD No. SNH/26/4471<br>Ward: ICU 2</div></div>
    <h1 style="font-size:20px;margin-top:22px">DEATH SUMMARY</h1>
    <table class="kv" style="margin-top:14px"><tr><td>Patient name</td><td class="b">${d.name}</td></tr><tr><td>Age / Sex</td><td class="b">${x.age} Years / ${d.sex}</td></tr><tr><td>Date of admission</td><td class="b">${x.admitted}</td></tr><tr><td>Date and time of death</td><td class="b">${x.date}, 04:35 AM</td></tr><tr><td>Consultant</td><td class="b">Dr. R. S. Bhagwat</td></tr><tr><td>Condition at admission</td><td class="b">Breathlessness, low oxygen</td></tr><tr><td>Body handed over to</td><td class="b">${c.claim.name} (${c.acct.nominee.rel.toLowerCase()})</td></tr></table>
    <p style="margin-top:30px">Relatives are asked to register the death at the Municipal Council within 21 days and collect the death certificate there.</p>
    <p class="r" style="margin-top:70px"><span class="sig">R. S. Bhagwat</span><br>Resident Medical Officer</p><div class="stamp" style="left:70px;bottom:150px;border-color:#7a2f55;color:#7a2f55">SHANTI<br>NURSING HOME<br>KESARPUR</div>`, 'SNH/MR/12')];
}
const DRAW = { hindi: hindiCert, hospital: hospitalPaper, id2: (c) => idPage(c, { name: c.claim.name, addr: c.deceased.addr, ...c.id2 }), claim: claimForm, death: deathCert, id: idPage, account: accountSheet, indemnity, disclaimer, heirs: heirCert };
window.drawCase = (c) => { document.body.innerHTML = c.papers.map((p) => DRAW[p](c).join('')).join(''); return { pages: document.querySelectorAll('.page').length, closing: c.acct?.closing, over: [...document.querySelectorAll('.page')].map((p, i) => [i + 1, p.scrollHeight]).filter((x) => x[1] > 1125) }; };
