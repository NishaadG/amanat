// The live runs made while the workflow was being built: node results/early.mjs -> results/early-runs.md
// Every value Patram read and every check of these runs is in results/dev/early-runs.json.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), json = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const cases = json('../cases/cases.json'), saved = json('dev/early-runs.json');
const WORD = { PAY: 'READY TO PAY', ASK: 'ASK THE FAMILY', OFFICER: 'OFFICER LOOKS', BOTH: 'OFFICER LOOKS, FAMILY SENDS' };
const NOTE = {
  18: 'Patram read the claimant\'s own account number as the customer\'s, so a correct form was called different. The officer was still called in.',
  19: 'Right decision, wrong reason: the bank\'s account sheet was not recognised, so the officer was called for a missing sheet and not for the ₹5 lakh limit.',
  20: 'Patram mixed the two account numbers on the form (one digit), so a correct form was called different. The officer was still called in.',
  21: 'Right decision, one point too many: the account number was misread here as well, so the letter would also have asked about a number that was correct.',
  29: 'The certificate in Hindi was taken for a legal heir certificate, so the family would have been asked for a paper they had sent.',
};
const rows = cases.map((c) => ({ ...c, run: saved.amanat_runs_v1[c.id] ?? saved.amanat_runs[c.id] })).filter((c) => c.run).map((c) => ({ ...c, ok: c.run.decision === WORD[c.expect] }));
const bad = rows.filter((r) => r.expect !== 'PAY'), clean = rows.filter((r) => r.expect === 'PAY');
const all = Object.entries(saved).flatMap(([k, runs]) => (k === 'amanat_runs' ? Object.entries(runs).filter(([id]) => !saved.amanat_runs_v2[id]) : Object.entries(runs)).map(([, r]) => r)), mid = (a) => a.sort((x, y) => x - y)[a.length >> 1];
export const sum = { files: rows.length, right: rows.filter((r) => r.ok).length, clean: clean.length, cleanHeld: clean.filter((r) => !r.ok).length, problems: bad.length, problemsPaid: bad.filter((r) => r.run.decision === WORD.PAY).length, runs: all.length, seconds: Math.round(mid(all.map((r) => r.ms)) / 1000), credits: [Math.min(...all.map((r) => r.credits)), Math.max(...all.map((r) => r.credits))] };
export { rows, WORD, NOTE };
const table = ['| Case | What is in the file | Expected | Decision in the live run | Same | What happened |', '|---|---|---|---|---|---|', ...rows.map((r) => `| ${r.id} | ${r.title} | ${WORD[r.expect]} | ${r.run.decision} | ${r.ok ? 'yes' : '**no**'} | ${NOTE[Number(r.id)] ?? ''} |`)].join('\n');
fs.writeFileSync(path.join(here, 'early-runs.md'), `${table}\n`); console.log(table); console.log(sum);
