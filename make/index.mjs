// Writes cases/cases.json (what was expected, fixed before the first run) from cases.mjs
import { cases } from './cases.mjs'; import fs from 'node:fs';
fs.writeFileSync(new URL('../cases/cases.json', import.meta.url), JSON.stringify(cases.map((c) => ({ id: c.id, title: c.title, expect: c.expect, why: c.why, papers: c.papers, scan: c.scan })), null, 1));
