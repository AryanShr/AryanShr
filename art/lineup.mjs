// Draws the police lineup at the top of my profile.
//
// A small Isolation Forest goes through every day I pushed code in public and scores how odd each one looks.
// The oddest days get called in, and so does the latest one. Every stripe on a jumper is one commit.
// Tired eyes mean I was still up after midnight. The oddest day of all puts its hands up.
//
//   node art/lineup.mjs                 asks GitHub for my public commits (needs GITHUB_TOKEN)
//   node art/lineup.mjs commits.json    reads them from a file instead: [["2026-12-24T01:08:54.000+05:30", "repo"], ...]

import { readFileSync, writeFileSync } from 'node:fs';
import { BARE, burglar, dice, GOLD, INK, r, RED, text } from './draw.mjs';

const LOGIN = 'AryanShr';

/** Where I was on a day the model might pick. */
const ALIBIS = {
  '2023-12-27': 'at the HackAI finals, which we won.',
  '2026-12-24': 'putting my new website live.',
};

// ---------------------------------------------------------------- the evidence

async function askGitHub() {
  const found = new Map(); // by hash, because a copied repo holds the same commits again
  for (let page = 1; page <= 10; page++) { // GitHub stops at 1,000 results, newest first
    const res = await fetch(`https://api.github.com/search/commits?q=author:${LOGIN}&sort=author-date&order=desc&per_page=100&page=${page}`, {
      headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const { items } = await res.json();
    for (const { sha, commit, repository } of items) if (!repository.private) found.set(sha, [commit.author.date, repository.name]);
    if (items.length < 100) break;
  }
  return [...found.values()];
}

/** One row per day: how many commits, when the first one was, how long it went on, and whether it was a weekend. */
function perDay(commits) {
  const days = new Map();
  for (const [when, repo] of commits) {
    const date = when.slice(0, 10); // the clock where I was sitting
    if (!days.has(date)) days.set(date, []);
    days.get(date).push({ time: when.slice(11, 16), repo });
  }
  return [...days].sort(([a], [b]) => (a < b ? -1 : 1)).map(([date, all]) => {
    const times = all.map((c) => c.time).sort();
    const hour = (t) => Number(t.slice(0, 2)) + Number(t.slice(3)) / 60;
    const repos = [...new Set(all.map((c) => c.repo))].sort((a, b) => all.filter((c) => c.repo === b).length - all.filter((c) => c.repo === a).length);
    const weekend = new Date(`${date}T00:00:00Z`).getUTCDay() % 6 === 0;
    const first = hour(times[0]);
    return { date, count: all.length, repos, first: times[0], late: first < 5, row: [all.length, first, hour(times.at(-1)) - first, weekend ? 1 : 0] };
  });
}

// ---------------------------------------------------------------- the model
// Isolation Forest (Liu, Ting and Zhou, 2008). Each tree keeps cutting the days in two at random until every day
// stands alone. A cut is a yes or no question, like "more than 6 commits?". An odd day stands alone after a few
// questions and an ordinary one takes many, so fewer means odder.

const usual = (n) => (n <= 1 ? 0 : n === 2 ? 1 : 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n);

function grow(rows, depth, limit, roll) {
  if (depth >= limit || rows.length <= 1) return { left: rows.length };
  const open = rows[0].map((_, f) => f).filter((f) => rows.some((row) => row[f] !== rows[0][f]));
  if (!open.length) return { left: rows.length };
  const f = open[Math.floor(roll() * open.length)];
  const values = rows.map((row) => row[f]);
  const lo = Math.min(...values);
  const cut = lo + roll() * (Math.max(...values) - lo);
  return {
    f, cut,
    under: grow(rows.filter((row) => row[f] <= cut), depth + 1, limit, roll),
    over: grow(rows.filter((row) => row[f] > cut), depth + 1, limit, roll),
  };
}

function cuts(tree, row) {
  let node = tree;
  let n = 0;
  while (node.f !== undefined) { node = row[node.f] <= node.cut ? node.under : node.over; n++; }
  return n + usual(node.left);
}

function investigate(days, { trees = 300, sample = 256 } = {}) {
  const roll = dice(2008);
  const n = Math.min(sample, days.length);
  const forest = Array.from({ length: trees }, () => {
    const rows = days.map((d) => d.row);
    for (let i = 0; i < n; i++) {
      const j = i + Math.floor(roll() * (rows.length - i));
      [rows[i], rows[j]] = [rows[j], rows[i]];
    }
    return grow(rows.slice(0, n), 0, Math.ceil(Math.log2(n)), roll);
  });
  for (const d of days) {
    d.cuts = forest.reduce((sum, tree) => sum + cuts(tree, d.row), 0) / trees;
    d.score = 2 ** (-d.cuts / usual(n));
  }
  return [...days].sort((a, b) => a.cuts - b.cuts);
}

// ---------------------------------------------------------------- the lineup

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const read = (date) => { const d = new Date(`${date}T00:00:00Z`); return { day: d.getUTCDate(), year: d.getUTCFullYear(), month: MONTHS[d.getUTCMonth()], weekday: DAYS[d.getUTCDay()] }; };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const THEMES = {
  light: { wall: '#f0a3b5', line: '#e2899f', mark: '#a8475f', floor: '#0f3a2e', skirt: '#fff3dc', name: '#0f3a2e', under: '#fff3dc', beam: '#fff3dc', glow: 0.5, card: '#fff3dc', ink: INK, note: '#7c3a26' },
  dark: { wall: '#123f33', line: '#1f5747', mark: '#7fb29f', floor: '#0a271f', skirt: '#f0a3b5', name: '#fff3dc', under: '#c5341f', beam: '#ffe9a8', glow: 0.26, card: '#fff3dc', ink: INK, note: '#7c3a26' },
};
const FEET = 14; // they stand a little in front of the wall
const LAYOUTS = {
  wide: { w: 1200, h: 690, floor: 588, head: 206, count: 7, from: 118, to: 1082, name: [['Aryan Shrivastav', 90, 48, 122]], card: [806, 30, 346] },
  narrow: { w: 720, h: 1130, floor: 1012, head: 606, count: 4, from: 128, to: 592, name: [['Aryan', 128, 40, 138], ['Shrivastav', 128, 40, 262]], card: [44, 312, 632] },
};

function draw(ranked, layout, theme) {
  const L = LAYOUTS[layout];
  const c = THEMES[theme];
  const culprit = ranked[0];
  const latest = ranked.reduce((a, b) => (a.date > b.date ? a : b));
  const suspects = [latest, ...ranked.filter((d) => d !== latest)].slice(0, L.count).sort((a, b) => (a.date < b.date ? -1 : 1));
  const most = Math.max(...suspects.map((d) => d.count));
  const stripe = Math.min(24, (L.floor + FEET - L.head - BARE) / most);
  const at = (i) => (suspects.length === 1 ? (L.from + L.to) / 2 : L.from + ((L.to - L.from) * i) / (suspects.length - 1));
  const guilty = suspects.indexOf(culprit);

  // The height chart. A bobble that touches the line for 10 had 10 commits.
  const step = [1, 2, 5, 10, 20, 50, 100, 200].find((s) => s * stripe >= 34) ?? 500;
  const chart = [];
  for (let n = step; n <= most + step * 0.6; n += step) {
    const y = L.floor + FEET - BARE - n * stripe;
    chart.push(`<path d="M0 ${r(y)}H${L.w}" stroke="${c.line}" stroke-width="3"/>`);
    chart.push(text('bold', String(n), 20, 16, y - 7, c.mark).svg, text('bold', String(n), 20, L.w - 16, y - 7, c.mark, { anchor: 1 }).svg);
  }

  const cast = suspects.map((d, i) => {
    const caught = i === guilty;
    const b = burglar({ stripes: d.count, stripe, look: caught ? 0 : Math.sign(guilty - i), caught, sleepy: d.late, blink: i + 1 });
    const { day, month, year } = read(d.date);
    const tent = `<path d="M-41 0l8 -44h66l8 44z" fill="${GOLD}"/><path d="M33 -44l8 44h9l-10 -44z" fill="#b87a06"/>${text('bold', `${day} ${month.slice(0, 3)}`, 20, 0, -23, INK, { anchor: 0.5 }).svg}${text('anek', String(year), 16, 0, -7, INK, { anchor: 0.5 }).svg}`;
    return `<g transform="translate(${r(at(i))} ${L.floor + FEET})">${b.svg}</g><g transform="translate(${r(at(i))} ${L.floor + 72})">${tent}</g>`;
  });

  // The torch tries a few of the others first, then settles on the odd one.
  const beam = (x) => `translateX(${r(x)}px)`;
  const others = suspects.map((_, i) => i).filter((i) => i !== guilty);
  const tour = [others[0], others[Math.floor(others.length / 2)], others[others.length - 1]].filter((i) => i !== undefined);
  const stops = tour.map((i, n) => `${n * 12}%,${n * 12 + 8}%{transform:${beam(at(i))}}`).join('');
  const half = layout === 'wide' ? 92 : 100;

  // The charge sheet
  const [cx, cy, cw] = L.card;
  const { day, month, year, weekday } = read(culprit.date);
  const ordinary = [...ranked].sort((a, b) => a.cuts - b.cuts)[Math.floor(ranked.length / 2)].cuts;
  const facts = [
    `${plural(culprit.count, 'commit')}, the first at ${culprit.first}.`,
    `Singled out in ${Math.round(culprit.cuts)} questions. Most days take ${Math.round(ordinary)}.`,
    ...(ALIBIS[culprit.date] ? [`Alibi: ${ALIBIS[culprit.date]}`] : []),
  ];
  const big = layout === 'wide' ? 1 : 1.62;
  const card = `<g transform="translate(${cx} ${cy})"><rect width="${cw}" height="${r((82 + 20 * facts.length) * big)}" rx="8" fill="${c.card}"/>`
    + `<circle cx="${cw / 2}" cy="0" r="8" fill="${RED}"/>`
    + text('bold', 'Least like me', 15 * big, 18 * big, 31 * big, RED).svg
    + text('rozha', `${day} ${month} ${year}`, 25 * big, 18 * big, 61 * big, c.ink).svg
    + facts.map((fact, i) => text(i < 2 ? 'anek' : 'bold', fact, 14.5 * big, 18 * big, (84 + 20 * i) * big, c.ink).svg).join('') + '</g>';

  const name = L.name.map(([word, size, x, y]) => text('rozha', word, size, x + 4, y + 5, c.under).svg + text('rozha', word, size, x, y, c.name).svg).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.w} ${L.h}" role="img">
<title>Aryan Shrivastav. A police lineup of ${suspects.length} days I pushed code. The one with its hands up is ${weekday} ${day} ${month} ${year}: ${facts.join(' ')}</title>
<style>
.beam{transform:${beam(at(guilty))};animation:search 14s cubic-bezier(.6,0,.3,1) infinite}
.up{animation:up 14s step-end infinite}.down{opacity:0;animation:down 14s step-end infinite}
.sweat{animation:sweat 14s linear infinite}.late{animation-name:late}
.blink{animation:blink 5.3s linear infinite}
@keyframes search{${stops}42%,100%{transform:${beam(at(guilty))}}}
@keyframes up{0%{opacity:0}43%{opacity:1}}
@keyframes down{0%{opacity:1}43%{opacity:0}}
@keyframes sweat{0%,46%{opacity:0;transform:none}48%{opacity:1}56%{opacity:0;transform:translateY(34px)}66%{opacity:0;transform:none}68%{opacity:1}76%,100%{opacity:0;transform:translateY(34px)}}
@keyframes late{0%,54%{opacity:0;transform:none}56%{opacity:1}64%{opacity:0;transform:translateY(34px)}76%{opacity:0;transform:none}78%{opacity:1}86%,100%{opacity:0;transform:translateY(34px)}}
@keyframes blink{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<clipPath id="wall"><rect width="${L.w}" height="${L.h}" rx="22"/></clipPath>
<linearGradient id="light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.beam}" stop-opacity="${r(c.glow * 0.3)}"/><stop offset="1" stop-color="${c.beam}" stop-opacity="${c.glow}"/></linearGradient>
<g clip-path="url(#wall)">
<rect width="${L.w}" height="${L.h}" fill="${c.wall}"/>
${chart.join('')}
<rect y="${L.floor - 12}" width="${L.w}" height="12" fill="${c.skirt}"/><rect y="${L.floor}" width="${L.w}" height="${L.h - L.floor}" fill="${c.floor}"/>
<g class="beam"><path d="M-22 -10H22L${half} ${L.floor + FEET}H${-half}z" fill="url(#light)"/><ellipse cy="${L.floor + FEET}" rx="${half}" ry="17" fill="${c.beam}" opacity="${c.glow}"/></g>
${name}
${cast.join('\n')}
${card}
</g></svg>
`;
}

// ---------------------------------------------------------------- the night shift

const commits = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : await askGitHub();
if (!commits.length) throw new Error('No commits, no lineup');
const ranked = investigate(perDay(commits));
for (const layout of Object.keys(LAYOUTS)) for (const theme of Object.keys(THEMES)) {
  writeFileSync(new URL(`lineup-${layout}-${theme}.svg`, import.meta.url), draw(ranked, layout, theme));
}
console.log(`${commits.length} commits on ${ranked.length} days`);
for (const d of ranked.slice(0, 8)) console.log(d.date, String(d.count).padStart(3), 'commits from', d.first, 'to', d.repos.join(', '), '| score', d.score.toFixed(2));
