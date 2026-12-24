// Draws the police lineup at the top of my profile.
//
// A small Isolation Forest goes through my last year on GitHub, one row per day, and scores how odd each day looks.
// The oddest days get called in. Every stripe on a jumper is one contribution. The sleepy ones came back after a month
// or more away. The oddest day of all puts its hands up.
//
//   node art/lineup.mjs              asks GitHub for my year (needs GITHUB_TOKEN)
//   node art/lineup.mjs year.json    reads it from a file instead: [["2026-12-24", 3], ...]

import { readFileSync, writeFileSync } from 'node:fs';
import { BARE, burglar, clamp, CREAM, dice, GOLD, INK, r, RED, text } from './draw.mjs';

const LOGIN = 'AryanShr';

// ---------------------------------------------------------------- the evidence

async function askGitHub() {
  const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
    weeks { contributionDays { date contributionCount } } } } } }`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}` },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  const weeks = (await res.json()).data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!weeks) throw new Error(`GitHub answered ${res.status} without a calendar`);
  return weeks.flatMap((w) => w.contributionDays.map((d) => [d.date, d.contributionCount]));
}

/** What the model sees of each day: how much I did, how long I had been quiet, and whether it was a weekend. */
function look(year) {
  let quiet = 0;
  return year.map(([date, count]) => {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    const day = { date, count, quiet, weekend: weekday % 6 === 0 };
    day.row = [count, quiet, day.weekend ? 1 : 0];
    quiet = count ? 0 : quiet + 1;
    return day;
  });
}

// ---------------------------------------------------------------- the model
// Isolation Forest (Liu, Ting and Zhou, 2008). Each tree keeps cutting the days in two at random until every day
// stands alone. A cut is a yes or no question, like "more than 6 contributions?". An odd day stands alone after a few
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
const read = (date) => { const d = new Date(`${date}T00:00:00Z`); return { day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()], weekday: DAYS[d.getUTCDay()] }; };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const THEMES = {
  light: { wall: '#f0a3b5', line: '#e2899f', mark: '#a8475f', floor: '#0f3a2e', skirt: '#fff3dc', name: '#0f3a2e', under: '#fff3dc', beam: '#fff3dc', glow: 0.5, card: '#fff3dc', ink: INK, note: '#7c3a26' },
  dark: { wall: '#123f33', line: '#1f5747', mark: '#7fb29f', floor: '#0a271f', skirt: '#f0a3b5', name: '#fff3dc', under: '#c5341f', beam: '#ffe9a8', glow: 0.26, card: '#fff3dc', ink: INK, note: '#7c3a26' },
};
const FEET = 14; // they stand a little in front of the wall
const LAYOUTS = {
  wide: { w: 1200, h: 690, floor: 588, head: 206, count: 7, from: 118, to: 1082, name: [['Aryan Shrivastav', 90, 48, 122]], card: [806, 40, 346] },
  narrow: { w: 720, h: 1120, floor: 1002, head: 590, count: 4, from: 128, to: 592, name: [['Aryan', 128, 40, 138], ['Shrivastav', 128, 40, 262]], card: [44, 318, 632] },
};

function draw(ranked, layout, theme) {
  const L = LAYOUTS[layout];
  const c = THEMES[theme];
  const culprit = ranked.find((d) => d.count);
  const suspects = ranked.filter((d) => d.count).slice(0, L.count).sort((a, b) => (a.date < b.date ? -1 : 1));
  const most = Math.max(...suspects.map((d) => d.count));
  const stripe = Math.min(24, (L.floor + FEET - L.head - BARE) / most);
  const at = (i) => (suspects.length === 1 ? (L.from + L.to) / 2 : L.from + ((L.to - L.from) * i) / (suspects.length - 1));
  const guilty = suspects.indexOf(culprit);

  // The height chart. A hat that touches the line for 10 had 10 contributions.
  const step = [1, 2, 5, 10, 20, 50, 100, 200].find((s) => s * stripe >= 30) ?? 500;
  const chart = [];
  for (let n = step; n <= most + step * 0.6; n += step) {
    const y = L.floor + FEET - BARE - n * stripe;
    chart.push(`<path d="M0 ${r(y)}H${L.w}" stroke="${c.line}" stroke-width="3"/>`);
    chart.push(text('bold', String(n), 20, 16, y - 7, c.mark).svg, text('bold', String(n), 20, L.w - 16, y - 7, c.mark, { anchor: 1 }).svg);
  }

  const cast = suspects.map((d, i) => {
    const caught = i === guilty;
    const b = burglar({ stripes: d.count, stripe, look: caught ? 0 : Math.sign(guilty - i), caught, sleepy: d.quiet >= 30, blink: i + 1 });
    const { day, month } = read(d.date);
    const tent = `<path d="M-41 0l8 -44h66l8 44z" fill="${GOLD}"/><path d="M33 -44l8 44h9l-10 -44z" fill="#b87a06"/>${text('bold', String(day), 27, 0, -20, INK, { anchor: 0.5 }).svg}${text('bold', month.slice(0, 3), 15, 0, -5, INK, { anchor: 0.5 }).svg}`;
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
  const { day, month, weekday } = read(culprit.date);
  const ordinary = [...ranked].sort((a, b) => a.cuts - b.cuts)[Math.floor(ranked.length / 2)].cuts;
  const facts = [
    `${plural(culprit.count, 'contribution')}${culprit.quiet > 1 ? `, after ${culprit.quiet} quiet days` : ''}.`,
    `Singled out in ${Math.round(culprit.cuts)} questions. Most days take ${Math.round(ordinary)}.`,
  ];
  const big = layout === 'wide' ? 1 : 1.62;
  const card = `<g transform="translate(${cx} ${cy})"><rect width="${cw}" height="${r(122 * big)}" rx="8" fill="${c.card}"/>`
    + `<circle cx="${cw / 2}" cy="0" r="8" fill="${RED}"/>`
    + text('bold', 'Least like me', 15 * big, 18 * big, 31 * big, RED).svg
    + text('rozha', `${weekday} ${day} ${month}`, 25 * big, 18 * big, 61 * big, c.ink).svg
    + text('anek', facts[0], 14.5 * big, 18 * big, 84 * big, c.ink).svg
    + text('anek', facts[1], 14.5 * big, 18 * big, 104 * big, c.ink).svg + '</g>';

  const name = L.name.map(([word, size, x, y]) => text('rozha', word, size, x + 4, y + 5, c.under).svg + text('rozha', word, size, x, y, c.name).svg).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.w} ${L.h}" role="img">
<title>Aryan Shrivastav. A police lineup of my ${suspects.length} oddest days on GitHub. The model picks ${weekday} ${day} ${month}: ${facts.join(' ')}</title>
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

const year = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : await askGitHub();
const ranked = investigate(look(year));
for (const layout of Object.keys(LAYOUTS)) for (const theme of Object.keys(THEMES)) {
  writeFileSync(new URL(`lineup-${layout}-${theme}.svg`, import.meta.url), draw(ranked, layout, theme));
}
for (const d of ranked.filter((x) => x.count).slice(0, 7)) console.log(d.date, String(d.count).padStart(4), 'contributions,', String(d.quiet).padStart(3), 'quiet days before, score', d.score.toFixed(2));
