// Draws the wall of drawers: 19 cabinets of 100, one drawer for each table the query engine can reach.
// The question, the table names and the SQL are made up. The counts are real.
//
//   node art/drawers.mjs

import { writeFileSync } from 'node:fs';
import { burglar, CREAM, GOLD, r, RED, text } from './draw.mjs';

const INK = '#04283a';
const THEMES = {
  light: { wall: '#2bb9da', cabinet: '#0c6f90', drawer: '#37bdd9', knob: '#0c6f90', floor: '#04283a', ask: INK, skirt: CREAM },
  dark: { wall: '#07415a', cabinet: '#03202e', drawer: '#10688a', knob: '#03202e', floor: '#031c29', ask: CREAM, skirt: '#2bb9da' },
};
const LAYOUTS = {
  wide: { w: 1200, h: 640, rows: [19], left: 50, top: 178, size: 36, ask: [[50, 72, 'Which customers missed a payment'], [50, 116, 'right after they changed phones?']], sql: [50, 536, 21, 29], floor: 484, me: [1120, 566] },
  narrow: { w: 720, h: 1180, rows: [10, 9], left: 72, top: 236, size: 46, ask: [[44, 74, 'Which customers'], [44, 128, 'missed a payment right'], [44, 182, 'after changing phones?']], sql: [44, 950, 27, 41], floor: 884, me: [640, 854] },
};
const [COLS, DEEP] = [5, 20];
const [DW, DH] = [9.8, 13.6]; // one drawer
const CAB = COLS * DW + 6;
const GAP = 3;

// Four tables that nothing links on paper: [name, cabinet, column, row]
const HITS = [['customers', 1, 3, 13], ['devices', 6, 1, 5], ['loans', 11, 2, 15], ['payments', 16, 3, 7]];
const SQL = [
  [['select ', 1], ['c.name ', 0], ['from ', 1], ['customers c', 0]],
  [['join ', 1], ['devices d ', 0], ['on ', 1], ['d.cust_no = c.id', 0]],
  [['join ', 1], ['loans l ', 0], ['on ', 1], ['l.borrower = c.id', 0]],
  [['join ', 1], ['payments p ', 0], ['on ', 1], ['p.loan_ref = l.loan_id', 0]],
  [['where ', 1], ['p.missed_on > d.changed_on', 0]],
];

function draw(layout, theme) {
  const L = LAYOUTS[layout];
  const c = THEMES[theme];
  const spot = (cab) => {
    let row = 0;
    let i = cab;
    while (i >= L.rows[row]) i -= L.rows[row++];
    return [L.left + i * (CAB + GAP), L.top + row * (DEEP * DH + 44)];
  };
  const cabinets = Array.from({ length: 19 }, (_, i) => { const [x, y] = spot(i); return `<use href="#cabinet" x="${r(x)}" y="${r(y)}"/>`; }).join('');

  const open = HITS.map(([name, cab, col, row], i) => {
    const [cx, cy] = spot(cab);
    return { name, i, x: cx + 3 + (col + 0.5) * DW, y: cy + 4 + (row + 0.5) * DH };
  });
  const lit = open.map(({ x, y, i }) => `<g class="on n${i}"><rect x="${r(x - 11)}" y="${r(y - 8)}" width="22" height="17" rx="2.5" fill="${GOLD}"/><rect x="${r(x - 4)}" y="${r(y - 1.5)}" width="8" height="3.4" rx="1.7" fill="${INK}"/></g>`).join('');
  const tags = open.map(({ name, x, y, i }) => {
    const t = text('bold', name, layout === 'wide' ? 19 : 24, x, y - 27, INK, { anchor: 0.5 });
    const h = layout === 'wide' ? 29 : 36;
    return `<g class="on n${i}"><path d="M${r(x - 6)} ${r(y - 20)}h12l-6 8z" fill="${CREAM}"/><rect x="${r(t.left - 11)}" y="${r(y - 20 - h)}" width="${r(t.wide + 22)}" height="${h}" rx="6" fill="${CREAM}"/>${text('bold', name, layout === 'wide' ? 19 : 24, x, y - 20 - h * 0.31, INK, { anchor: 0.5 }).svg}</g>`;
  }).join('');
  const links = open.slice(1).map((b, i) => {
    const a = open[i];
    const mid = (a.x + b.x) / 2;
    const d = Math.abs(a.y - b.y) > 200
      ? `M${r(a.x)} ${r(a.y)}C${r(a.x)} ${r(a.y + 150)} ${r(b.x)} ${r(b.y - 190)} ${r(b.x)} ${r(b.y)}`
      : `M${r(a.x)} ${r(a.y)}C${r(mid)} ${r(a.y)} ${r(mid)} ${r(b.y)} ${r(b.x)} ${r(b.y)}`;
    return `<path class="link l${i}" pathLength="1" d="${d}"/>`;
  }).join('');

  const ask = L.ask.map(([x, y, words]) => text('rozha', words, L.size, x, y, c.ask).svg).join('');
  const [sx, sy, ss, lead] = L.sql;
  // Two columns when there is room
  const sql = SQL.map((line, i) => {
    let x = layout === 'wide' && i > 2 ? sx + 470 : sx;
    const y = layout === 'wide' ? sy + (i % 3) * lead : sy + i * lead;
    return `<g class="on s${i}">${line.map(([words, key]) => { const t = text(key ? 'bold' : 'anek', words, ss, x, y, key ? GOLD : CREAM); x = t.left + t.wide; return t.svg; }).join('')}</g>`;
  }).join('');
  const me = burglar({ stripes: 5, stripe: layout === 'wide' ? 11 : 15, look: -1, blink: 2 });

  const T = 12;
  const appear = (name, at) => `@keyframes ${name}{0%,${at}%{opacity:0}${at + 1.5}%,97%{opacity:1}100%{opacity:0}}.${name}{animation-name:${name}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.w} ${L.h}" role="img">
<title>A wall of 1,900 identical drawers in 19 cabinets. A question comes in, four drawers light up one after another, a line joins them, and the SQL is written underneath.</title>
<style>
.on{animation:${T}s linear infinite}
.link{fill:none;stroke:${GOLD};stroke-width:5;stroke-linecap:round;stroke-dasharray:1;animation:${T}s linear infinite}
${[0, 1, 2, 3].map((i) => appear(`n${i}`, 6 + i * 10)).join('\n')}
${[0, 1, 2].map((i) => `@keyframes l${i}{0%,${9 + i * 10}%{stroke-dashoffset:1;opacity:0}${9.1 + i * 10}%{opacity:1}${16 + i * 10}%,97%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}.l${i}{animation-name:l${i}}`).join('\n')}
${SQL.map((_, i) => appear(`s${i}`, 42 + i * 4)).join('\n')}
.blink{animation:blink 5.3s linear infinite}
@keyframes blink{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<clipPath id="wall"><rect width="${L.w}" height="${L.h}" rx="22"/></clipPath>
<defs>
<pattern id="d" width="${DW}" height="${DH}" patternUnits="userSpaceOnUse" x="3" y="4"><rect x=".9" y=".9" width="${r(DW - 1.8)}" height="${r(DH - 1.8)}" rx="1.2" fill="${c.drawer}"/><rect x="3.4" y="5.4" width="3.6" height="2" rx="1" fill="${c.knob}"/></pattern>
<g id="cabinet"><rect width="${r(CAB)}" height="${r(DEEP * DH + 8)}" rx="4" fill="${c.cabinet}"/><rect x="3" y="4" width="${COLS * DW}" height="${DEEP * DH}" fill="url(#d)"/><path d="M8 ${r(DEEP * DH + 8)}h8v9h-8zM${r(CAB - 16)} ${r(DEEP * DH + 8)}h8v9h-8z" fill="${c.cabinet}"/></g>
</defs>
<g clip-path="url(#wall)">
<rect width="${L.w}" height="${L.h}" fill="${c.wall}"/>
<rect y="${L.floor - 14}" width="${L.w}" height="10" fill="${c.skirt}"/><rect y="${L.floor - 4}" width="${L.w}" height="${L.h - L.floor + 4}" fill="${c.floor}"/>
${ask}
${cabinets}
${links}${lit}${tags}
${sql}
<g transform="translate(${L.me[0]} ${L.me[1]})">${me.svg}</g>
</g></svg>
`;
}

for (const layout of Object.keys(LAYOUTS)) for (const theme of Object.keys(THEMES)) {
  writeFileSync(new URL(`drawers-${layout}-${theme}.svg`, import.meta.url), draw(layout, theme));
}
