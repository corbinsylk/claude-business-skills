#!/usr/bin/env node
// Saves a page's words, headings, contact details and images so the new site starts from the real facts.
// node save-site.mjs <url> <folder>      No installs needed, Node 18 or newer.
import fs from 'node:fs';
import path from 'node:path';
const [input, out] = process.argv.slice(2);
const stop = m => { console.error(m); process.exit(1); };
if (!input || !out) stop('Use: node save-site.mjs <url> <folder>');
const MAX_IMAGES = 30, MAX_BYTES = 8e6;
const get = u => fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; save-site)' } });

let url; try { url = new URL(/^https?:\/\//.test(input) ? input : 'https://' + input); } catch { stop(`"${input}" is not a website address.`); }
let res; try { res = await get(url); } catch (e) { stop(`Could not open ${url}: ${e.cause?.code || e.message}`); }
if (!res.ok) stop(`${url} answered with error ${res.status}. The site may block automated visits, so open it in a browser instead.`);
if (!/html/.test(res.headers.get('content-type') || '')) stop(`${url} is not a web page.`);
const html = await res.text(), base = res.url;
fs.mkdirSync(path.join(out, 'images'), { recursive: true });
fs.writeFileSync(path.join(out, 'page.html'), html);

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', copy: '©', bull: '•', pound: '£', euro: '€' };
const code = n => n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
const decode = s => s.replace(/&#x([0-9a-f]+);/gi, (_, n) => code(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => code(+n)).replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
const plain = s => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const title = plain((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|svg|head|template)\b[\s\S]*?<\/\1>/gi, '');
const words = decode(body.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, t) => `\n\n${'#'.repeat(+n)} ${plain(t)}\n`)
  .replace(/<li\b[^>]*>/gi, '\n- ').replace(/<(br|\/p|\/div|\/li|\/tr|\/section|\/a|\/button)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' '))
  .split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter((l, i, all) => (l && l !== '-') || (all[i - 1] ?? '') !== '').join('\n').replace(/\n{3,}/g, '\n\n').trim();
const attrs = (re) => [...body.matchAll(re)].map(m => decode(m[1]).trim());
const phones = [...new Set(attrs(/href\s*=\s*["']tel:([^"']+)/gi))], emails = [...new Set(attrs(/href\s*=\s*["']mailto:([^"'?]+)/gi))];
const links = [...new Set(attrs(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)["']/gi).map(h => { try { return new URL(h, base).href; } catch { return ''; } }).filter(h => /^https?:/.test(h)))];

const srcs = [...new Set([...attrs(/<img\b[^>]*?\ssrc\s*=\s*["']([^"']+)/gi), ...attrs(/<img\b[^>]*?data-(?:lazy-)?src\s*=\s*["']([^"']+)/gi), ...attrs(/url\(\s*["']?([^"')]+)/gi)]
  .map(s => { try { return new URL(s, base).href; } catch { return ''; } }).filter(s => /^https?:/.test(s)))].slice(0, MAX_IMAGES);
const saved = [];
for (const [i, s] of srcs.entries()) {
  try {
    const r = await get(s), type = (r.headers.get('content-type') || '').split(';')[0];
    if (!r.ok || !type.startsWith('image/') || +(r.headers.get('content-length') || 0) > MAX_BYTES) continue;
    const data = Buffer.from(await r.arrayBuffer()); if (data.length > MAX_BYTES) continue;
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif' }[type]; if (!ext) continue;
    const file = `${String(i + 1).padStart(2, '0')}.${ext}`; fs.writeFileSync(path.join(out, 'images', file), data); saved.push(`- images/${file} from ${s}`);
  } catch { /* one broken image never stops the rest */ }
}
fs.writeFileSync(path.join(out, 'words.md'), `Saved from ${base} on ${new Date().toISOString().slice(0, 10)}\nTitle: ${title || 'none'}\nPhone links: ${phones.join(', ') || 'none'}\nEmail links: ${emails.join(', ') || 'none'}\n\n---\n\n${words}\n\n---\n\nImages\n${saved.join('\n') || 'none'}\n\nLinks\n${links.map(l => '- ' + l).join('\n') || 'none'}\n`);
const count = words.split(/\s+/).filter(Boolean).length;
console.log(`Saved ${count} words and ${saved.length} images to ${out}`);
if (count < 60) console.log('Very little text found. This page is probably built by scripts, so open it in a browser to read it.');
