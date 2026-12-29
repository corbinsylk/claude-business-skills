#!/usr/bin/env node
// Keeps leads.csv: one row per business. No installs needed, Node 18 or newer.
import fs from 'node:fs';
const FILE = 'leads.csv';
const COLS = ['slug', 'name', 'website', 'problem', 'form', 'link', 'status', 'sent', 'takedown'];
const STATUS = ['found', 'built', 'sent', 'replied', 'won', 'no', 'skip', 'down'];
const HELP = `leads.mjs add <name> <website> <problem> [contact form link]
leads.mjs set <slug> <column> <value>     columns: ${COLS.slice(1).join(', ')}
leads.mjs sent <slug> <takedown YYYY-MM-DD>
leads.mjs due                              pages coming down tomorrow, and pages to take down now
leads.mjs list`;
const stop = m => { console.error(m); process.exit(1); };
const pad = n => String(n).padStart(2, '0');
const today = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

function parse(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
function load() {
  if (!fs.existsSync(FILE)) return [];
  const [head, ...rows] = parse(fs.readFileSync(FILE, 'utf8').replace(/^\uFEFF/, ''));
  if (!head || COLS.some(c => !head.includes(c))) stop(`${FILE} is missing a column. It needs: ${COLS.join(', ')}`);
  return rows.filter(r => r.some(Boolean)).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
// A leading = + - @ would run as a formula when the file is opened in a spreadsheet
const cell = v => { let s = String(v ?? '').replace(/\r?\n/g, ' '); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
const save = rows => fs.writeFileSync(FILE, [COLS, ...rows.map(r => COLS.map(c => r[c]))].map(r => r.map(cell).join(',')).join('\n') + '\n');
const host = u => { try { return new URL(/^https?:/.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, ''); } catch { return ''; } };

const [cmd, ...a] = process.argv.slice(2), rows = load();
const find = s => rows.find(r => r.slug === s) || stop(`No business called "${s}". Run: leads.mjs list`);
const show = list => console.log(list.length ? list.map(r => [r.slug, r.status, r.takedown && 'down on ' + r.takedown, r.link || r.website].filter(Boolean).join(' | ')).join('\n') : 'Nothing here.');

if (cmd === 'add') {
  const [name, website, problem, form = ''] = a;
  if (!name || !website || !problem) stop('Needs a name, a website and the problem you saw.');
  if (!host(website)) stop(`"${website}" is not a website address.`);
  const old = rows.find(r => host(r.website) === host(website));
  if (old) stop(`Already in the list as "${old.slug}" (${old.status}).`);
  const base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'business';
  let slug = base, n = 2; while (rows.some(r => r.slug === slug)) slug = `${base}-${n++}`;
  rows.push({ slug, name, website, problem, form, link: '', status: 'found', sent: '', takedown: '' });
  save(rows); console.log(`Added ${slug}`);
} else if (cmd === 'set') {
  const [slug, col, value] = a, r = find(slug);
  if (!COLS.slice(1).includes(col) || value === undefined) stop(HELP);
  if (col === 'status' && !STATUS.includes(value)) stop(`Status is one of: ${STATUS.join(', ')}`);
  if (['sent', 'takedown'].includes(col) && !isDate(value)) stop('Dates look like 2027-01-15.');
  r[col] = value; if (col === 'link' && r.status === 'found') r.status = 'built';
  save(rows); console.log(`${slug}: ${col} is now ${value}`);
} else if (cmd === 'sent') {
  const [slug, date] = a, r = find(slug);
  if (['no', 'skip'].includes(r.status)) stop(`${slug} is marked "${r.status}". Do not contact them.`);
  if (r.sent) stop(`${slug} already had a message on ${r.sent}.`);
  if (!r.link) stop(`${slug} has no preview link yet.`);
  if (!isDate(date) || date <= today()) stop('Give a takedown date in the future, like 2027-01-15.');
  Object.assign(r, { status: 'sent', sent: today(), takedown: date }); save(rows); console.log(`${slug}: sent today, comes down on ${date}`);
} else if (cmd === 'due') {
  const open = rows.filter(r => r.status === 'sent' && r.takedown);
  console.log('Comes down tomorrow, one follow-up is fine:'); show(open.filter(r => r.takedown === today(1)));
  console.log('\nTake down now:'); show(open.filter(r => r.takedown <= today()));
}
else if (cmd === 'list') show(rows);
else { console.log(HELP); if (cmd) process.exit(1); }
