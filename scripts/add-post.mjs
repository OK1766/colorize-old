#!/usr/bin/env node
/** Queue one guide: node scripts/add-post.mjs <file.html> <slug> <YYYY-MM-DD>
 *  Guards (rulebook C18 / Google gates): date not in the past (no backdating), html carries datePublished == date,
 *  no "kapps" brand text, unique slug, at most 10 pending (future-dated) posts, slug is [a-z0-9-]. */
import fs from 'node:fs';
const [file, slug, date] = process.argv.slice(2);
if (!file || !slug || !/^\d{4}-\d\d-\d\d$/.test(date || '')) { console.error('usage: add-post.mjs <file.html> <slug> <YYYY-MM-DD>'); process.exit(2); }
if (!/^[a-z0-9-]+$/.test(slug)) { console.error('bad slug'); process.exit(2); }
const sgtToday = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
if (date < sgtToday) { console.error('refused: date ' + date + ' is before today ' + sgtToday + ' (no backdating)'); process.exit(3); }
const html = fs.readFileSync(file, 'utf8');
if (!html.includes('"datePublished":"' + date + '"')) { console.error('refused: html must contain datePublished ' + date); process.exit(3); }
if (/kapps/i.test(html)) { console.error('refused: brand text not allowed'); process.exit(3); }
let w = fs.readFileSync('_worker.js', 'utf8');
const path = '/' + slug;
if (w.includes("path: '" + path + "'")) { console.error('refused: slug exists'); process.exit(3); }
const b = w.indexOf('/* CZ_POSTS_BEGIN */'), e = w.indexOf('/* CZ_POSTS_END */');
const pending = (w.slice(b, e).match(/date: '(\d{4}-\d\d-\d\d)'/g) || []).filter((m) => m.slice(7, 17) > sgtToday).length;
if (pending >= 10) { console.error('refused: 10 pending posts already (batch cap)'); process.exit(3); }
const entry = "  { path: '" + path + "', date: '" + date + "', html: " + JSON.stringify(html) + " },\n";
w = w.slice(0, e) + entry + w.slice(e);
fs.writeFileSync('_worker.js', w);
console.log('queued ' + path + ' for ' + date + ' (pending now ' + (pending + (date > sgtToday ? 1 : 0)) + ')');
