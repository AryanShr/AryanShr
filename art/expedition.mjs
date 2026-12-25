// Draws the picture at the top of my profile: the hills I have walked so far, and the blank paper after them.
//
// Every hill is a month in which I pushed public code. The more commits, the taller the hill.
// The flag stands on December 2023, the month of the HackAI final.
//
//   node art/expedition.mjs                 asks GitHub for my public commits (needs GITHUB_TOKEN)
//   node art/expedition.mjs commits.json    reads them from a file instead: [["2026-12-24T01:08:54.000+05:30", "repo"], ...]

import { readFileSync, writeFileSync } from 'node:fs';
import { CHAPTER, contour, dice, explorer, INK, mix, PAPER, r, RED, robot, sheet, text } from './world.mjs';

const LOGIN = 'AryanShr';
const FLAG = '2023-12';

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

const file = process.argv[2];
const commits = file ? JSON.parse(readFileSync(file, 'utf8')) : await askGitHub();
if (!commits.length) throw new Error('No commits found, so the old picture stays');

const months = [...commits.reduce((m, [when]) => m.set(when.slice(0, 7), (m.get(when.slice(0, 7)) ?? 0) + 1), new Map())]
  .sort(([a], [b]) => (a < b ? -1 : 1));
const most = Math.max(...months.map(([, n]) => n));

function draw({ w, h, floor, from, to, tall, name, nameAt, line, edge, me }) {
  const step = (to - from) / Math.max(1, months.length - 1);
  const hills = months.map(([month, n], i) => ({ month, n, x: from + i * step, top: floor - 34 - tall * Math.sqrt(n / most), colour: CHAPTER[1 + (i % 12)] }));
  const half = (hill) => Math.max(step * 1.25, 34 + (floor - hill.top) * 0.36);

  // the paper that nobody has drawn on yet
  const roll = dice(11);
  const blank = [[edge + 0.2, 0.62, 0.34], [edge + 0.36, 0.12, 0.24]].map(([fx, fy, size]) => {
    const seed = Math.floor(roll() * 999);
    return Array.from({ length: 5 }, (_, k) => `<path d="${contour(fx * w, fy * h, size * h * (1 - k * 0.19), seed)}"/>`).join('');
  }).join('');

  // cut paper, one hill in front of the other, each with lighter layers inside
  const cut = ({ x, top, colour }, wide, k) => {
    const y = top + (floor - top) * k * 0.2;
    const s = wide * (1 - k * 0.24);
    return `<path class="s" d="M${r(x - s)} ${floor}C${r(x - s * 0.5)} ${floor} ${r(x - s * 0.42)} ${r(y)} ${r(x)} ${r(y)}S${r(x + s * 0.5)} ${floor} ${r(x + s)} ${floor}z" fill="${mix(colour, '#ffffff', k * 0.2)}"/>`;
  };
  const order = hills.map((_, i) => i).sort((a, b) => (hills[a].top - hills[b].top) || a - b);
  const range = order.map((i) => `<g class="up" style="animation-delay:${r(0.3 + i * 0.09)}s">${[0, 1, 2].map((k) => cut(hills[i], half(hills[i]), k)).join('')}</g>`).join('');

  const peak = hills.find((hill) => hill.month === FLAG);
  const flag = peak ? `<g class="late"><path d="M${r(peak.x)} ${r(peak.top + 4)}v-58" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path class="wave" d="M${r(peak.x + 2)} ${r(peak.top - 54)}q14-5 24 2t24-2v24q-12 7-24 2t-24-2z" fill="${RED}"/></g>` : '';

  // the one red dashed line that runs through every chapter
  const road = floor + (h - floor) * 0.42;
  const path = `M-10 ${r(road + 12)}C${r(w * 0.2)} ${r(road - 26)} ${r(w * 0.35)} ${r(road + 34)} ${r(me[0] - 20)} ${r(me[1] - 2)}`;
  const on = `M${r(me[0] + 172)} ${r(me[1] - 4)}C${r(me[0] + 190)} ${r(me[1] - 14)} ${r(w * 0.93)} ${r(me[1] - 60)} ${w + 10} ${r(me[1] - 110)}`;

  const first = text('yatra', name[0], nameAt.size, nameAt.x, nameAt.y, INK);
  const second = name[1] ? text('yatra', name[1], nameAt.size, nameAt.x, nameAt.y + nameAt.size * 0.98, INK).svg : '';
  const here = text('yatra', 'Here be robots', line.size, line.x, line.y, RED, { anchor: line.anchor });

  const body = `<rect width="${w}" height="${h}" fill="${PAPER}"/>
<g fill="none" stroke="${INK}" stroke-opacity=".2" stroke-width="1.500">${blank}</g>
${range}${flag}
<path d="M0 ${floor - 1}H${r(me[0] + 108)}C${r(me[0] + 148)} ${floor + 4} ${r(me[0] + 126)} ${r(h - 30)} ${r(me[0] + 180)} ${h}H0z" fill="${CHAPTER[0]}" class="s"/>
<path d="M0 ${r(floor + (h - floor) * 0.18)}H${r(me[0] + 70)}C${r(me[0] + 118)} ${r(floor + 22)} ${r(me[0] + 96)} ${r(h - 20)} ${r(me[0] + 142)} ${h}H0z" fill="#f2d9a2"/>
<path d="${path}" fill="none" stroke="${RED}" stroke-width="6" stroke-dasharray="17 12" stroke-linecap="round"/>
<path d="${on}" fill="none" stroke="${RED}" stroke-opacity=".45" stroke-width="4" stroke-dasharray="3 13" stroke-linecap="round"/>
<g transform="translate(${me[0]} ${me[1]}) scale(1.2)"><g class="bob">${explorer()}</g></g>
<g transform="translate(${me[0] + 108} ${me[1] + 4}) scale(.95)">${robot(0)}</g>
${first.svg}${second}${here.svg}`;
  return sheet(w, h, 'Aryan Shrivastav. Here be robots.', body, {
    css: '.up{animation:up .7s cubic-bezier(.3,1.5,.5,1) backwards;transform-box:fill-box;transform-origin:50% 100%}@keyframes up{from{transform:scaleY(0)}}.late{animation:late .5s 2.6s backwards}@keyframes late{from{opacity:0}}',
  });
}

const wide = draw({ w: 1200, h: 560, floor: 440, from: 60, to: 800, tall: 170, name: ['Aryan Shrivastav'], nameAt: { size: 104, x: 48, y: 128 }, line: { size: 46, x: 1152, y: 224, anchor: 1 }, edge: 0.68, me: [880, 498] });
const narrow = draw({ w: 720, h: 800, floor: 660, from: 34, to: 460, tall: 220, name: ['Aryan', 'Shrivastav'], nameAt: { size: 118, x: 36, y: 128 }, line: { size: 46, x: 684, y: 336, anchor: 1 }, edge: 0.62, me: [490, 738] });
writeFileSync(new URL('expedition-wide.svg', import.meta.url), wide);
writeFileSync(new URL('expedition-narrow.svg', import.meta.url), narrow);
console.log(`${commits.length} commits in ${months.length} months. The tallest hill is ${months.find(([, n]) => n === most)[0]} with ${most}.`);
