// Draws the chapters: the robot as it learns, and the places we went through.
//   node art/chapters.mjs

import { writeFileSync } from 'node:fs';
import { CHAPTER, contour, dice, explorer, friend, INK, mix, PAPER, r, RED, ridge, robot, sheet, text, YELLOW } from './world.mjs';

const save = (name, svg) => writeFileSync(new URL(`${name}.svg`, import.meta.url), svg);
const LESSON = ['', 'a heartbeat', 'instructions it can follow', 'an eye', 'taste', 'a skin that changes colour', 'a strong back', 'a hand to shake', 'a memory', 'a voice', 'four small friends', 'a sixth sense', 'a red scarf'];

const SEED = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 6];

// ---------------------------------------------------------------- the robot, chapter by chapter; the 12th is Flag Ridge, in Achievements
for (let n = 1; n <= 12; n++) {
  const c = CHAPTER[n];
  const light = [5, 7, 10, 12].includes(n);
  const rings = [100, 84, 66].map((size, k) => `<path class="s" d="${contour(120, 122, size, SEED[n] * 31, 0.96)}" fill="${mix(c, '#ffffff', k * (light ? 0.26 : 0.17))}"/>`).join('');
  const friends = n === 10 ? [[34, CHAPTER[9]], [70, YELLOW], [176, CHAPTER[6]], [212, CHAPTER[7]]].map(([x, colour], i) => `<g transform="translate(${x} 206)">${friend(colour, -i * 0.6)}</g>`).join('') : '';
  save(`robot-${n}`, sheet(240, 240, `The robot now has ${LESSON[n]}.`, `${rings}<g transform="translate(${n >= 9 ? 112 : 120} 196) scale(${n >= 9 ? 1 : 1.08})">${robot(n, { small: n === 10 })}</g>${friends}`, { round: 0 }));
}

// ---------------------------------------------------------------- places
const W = 1200;
const line = (seed, from, to, step, y, up) => { const roll = dice(seed); const p = []; for (let x = from; x <= to + step; x += step) p.push([x, y - roll() * up]); return p; };
const peaks = (points, floor, fill) => `<path class="s" d="M${points.map(([x, y]) => `${r(x)} ${r(y)}`).join('L')}V${floor}H${r(points[0][0])}z" fill="${fill}"/>`;
const road = (d) => `<path d="${d}" fill="none" stroke="${RED}" stroke-width="6" stroke-dasharray="17 12" stroke-linecap="round"/>`;
const at = (x, y, k, what) => `<g transform="translate(${x} ${y}) scale(${k})">${what}</g>`;

// Flag Ridge: one flag for each contest
{
  const H = 430;
  const flags = [[150, 236, 'Top 36', 'HackRx 4.0', 1], [372, 186, '153rd', 'ICPC regional', 1], [610, 132, '1st', 'HackAI, IIT Bombay', 1.35], [850, 178, '1st', 'Capture the Flag', 1.15], [1064, 232, 'Knight', 'LeetCode', 1]];
  const snow = flags.map(([x, y], i) => {
    const s = 150 + (430 - y) * 0.5;
    const side = i % 2 ? '#8fc4de' : '#a5d2e8';
    return `<path class="s" d="M${r(x - s)} ${H}L${x} ${y}L${r(x + s)} ${H}z" fill="${side}"/><path d="M${x} ${y}L${r(x + s)} ${H}H${r(x + s * 0.2)}L${r(x + 14)} ${y + 120}z" fill="${mix(side, INK, 0.14)}"/><path d="M${x} ${y}l${r(s * 0.3)} ${r((H - y) * 0.3)}l-22-10-18 24-20-20-16 14z" fill="#fff"/><path d="M${x} ${y}l${r(-s * 0.3)} ${r((H - y) * 0.3)}l20-8 12 18 14-14z" fill="#fff"/>`;
  });
  const poles = flags.map(([x, y, big, , k]) => {
    const label = text('yatra', big, 27 * k, x + 14 * k, y - 48 * k, PAPER);
    const long = label.wide + 30 * k;
    return `<path d="M${x} ${y + 6}V${r(y - 84 * k)}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g class="wave s"><path d="M${x + 2} ${r(y - 82 * k)}h${r(long)}l${r(-12 * k)} ${r(23 * k)} ${r(12 * k)} ${r(23 * k)}h${r(-long)}z" fill="${RED}"/>${label.svg}</g>`;
  }).join('');
  const names = flags.map(([x, , , name]) => { const t = text('bold', name, 23, x, H - 34, INK, { anchor: 0.5 }); return `<rect x="${r(t.left - 12)}" y="${H - 58}" width="${r(t.wide + 24)}" height="34" rx="6" fill="${PAPER}" class="s"/>${t.svg}`; }).join('');
  save('ridge', sheet(W, H, 'Five snowy peaks with flags. Top 36 at HackRx 4.0, 153rd at the ICPC regional, 1st at HackAI at IIT Bombay, 1st at Capture the Flag, and Knight on LeetCode.',
    `<rect width="${W}" height="${H}" fill="${CHAPTER[12]}"/>${[0, 1, 2].map((k) => `<path d="${contour(610, 210, 560 - k * 130, 41, 0.42)}" fill="${mix(CHAPTER[12], '#ffffff', 0.25 + k * 0.22)}"/>`).join('')}${[0, 1, 4, 3, 2].map((i) => snow[i]).join('')}${poles}${names}`));
}

// The first real expedition: a river, a canyon, a storm
{
  const H = 400;
  const wheel = (x, y, s, sec) => `<g transform="translate(${x} ${y})"><g class="turn" style="animation-duration:${sec}s">${Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45})"><path d="M0 0V${-s}" stroke="#7a4a2b" stroke-width="7"/><rect x="-15" y="${-s - 8}" width="30" height="13" rx="3" fill="#9c6237"/></g>`).join('')}<circle r="${r(s * 0.72)}" fill="none" stroke="#7a4a2b" stroke-width="7"/><circle r="10" fill="${YELLOW}"/></g></g>`;
  const river = `<rect width="410" height="${H}" fill="#cfe6f5"/>${ridge(line(3, -20, 420, 74, 190, 90), H, '#8dbfe0', 'class="s"')}${ridge(line(8, -20, 420, 90, 250, 70), H, '#4f95cb', 'class="s"')}${wheel(130, 238, 84, 14)}${wheel(292, 262, 62, 10)}${[0, 1, 2].map((k) => `<path class="flow s" style="animation-delay:${-k * 0.8}s" d="M-90 ${286 + k * 38}${'q22-20 45 0t45 0'.repeat(7)}V${H + 9}H-90z" fill="${mix(CHAPTER[6], '#0d3f6e', k * 0.3)}"/>`).join('')}`;
  const wall = (x, dir, k, colour) => peaks([[x, 60 + k * 44], [x + dir * (120 - k * 36), 60 + k * 44], [x + dir * (136 - k * 34), 150 + k * 40], [x + dir * (112 - k * 30), 230 + k * 34], [x + dir * (150 - k * 34), H]], H, colour);
  const canyon = `<rect x="400" width="410" height="${H}" fill="#fde3e2"/><circle cx="604" cy="120" r="50" fill="${YELLOW}" class="s"/>${[0, 1, 2].map((k) => wall(398, 1, k, mix(CHAPTER[7], '#a93a5a', k * 0.42)) + wall(812, -1, k, mix(CHAPTER[7], '#a93a5a', k * 0.42))).join('')}<path d="M518 176Q604 226 692 176M518 208Q604 258 692 208" fill="none" stroke="#7a4a2b" stroke-width="5"/>${Array.from({ length: 15 }, (_, i) => { const x = 522 + i * 12; const y = 208 + 25 * (1 - ((x - 605) / 87) ** 2) * 1; return `<path d="M${x} ${r(y - 32)}V${r(y)}" stroke="#7a4a2b" stroke-width="2.500"/><rect x="${x - 5}" y="${r(y - 3)}" width="10" height="7" fill="#9c6237"/>`; }).join('')}`;
  const storm = `<rect x="800" width="410" height="${H}" fill="#8f94b4"/><path class="s" d="M830 74a30 30 0 0 1 52-22 40 40 0 0 1 72 4 28 28 0 0 1 22 48H850a28 28 0 0 1-20-30z" fill="#dfe2ee"/><path class="s" d="M1010 100a26 26 0 0 1 44-20 36 36 0 0 1 66 4 24 24 0 0 1 20 42H1028a25 25 0 0 1-18-26z" fill="#c3c8dc"/><path class="flash" d="M912 106l-26 48h20l-14 42 44-58h-22l16-32z" fill="${YELLOW}"/>${peaks([[800, 270], [870, 180], [930, 262], [1010, 152], [1100, 268], [1150, 210], [1210, 262]], H, '#6b7094')}${peaks([[800, 330], [880, 262], [960, 340], [1050, 250], [1130, 330], [1210, 282]], H, CHAPTER[8])}<path d="M800 176L1210 244" stroke="${INK}" stroke-width="3"/><g class="car"><path d="M1010 210v24" stroke="${INK}" stroke-width="4"/><rect class="s" x="984" y="232" width="54" height="38" rx="9" fill="${RED}"/><rect x="991" y="239" width="17" height="15" rx="3" fill="${PAPER}"/><rect x="1014" y="239" width="17" height="15" rx="3" fill="${PAPER}"/></g>`;
  const front = ridge([[0, 356], [200, 344], [420, 356], [620, 342], [820, 356], [1010, 344], [1200, 352]], H, '#f2d9a2', 'class="s"');
  save('expedition-one', sheet(W, H, 'A paper landscape in three parts. Water wheels in a blue river, a rope bridge over a pink canyon, and a cable car through a storm.',
    `${river}${canyon}${storm}${front}${road('M-10 374C200 360 420 386 620 366S1000 384 1210 368')}${at(420, 372, 0.92, explorer())}${at(516, 374, 0.74, robot(8))}`,
    { css: '.turn{animation:turn linear infinite}@keyframes turn{to{transform:rotate(360deg)}}.flow{animation:flow 2.6s linear infinite}@keyframes flow{to{transform:translateX(90px)}}.flash{animation:flash 5s infinite}@keyframes flash{0%,60%,66%,100%{opacity:.25}62%,64%,70%,84%{opacity:1}}.car{animation:car 9s ease-in-out infinite alternate}@keyframes car{from{transform:translate(-120px,-19.900px)}to{transform:translate(110px,18.200px)}}' }));
}

// Leading the way: a jungle with 19 clearings, a camp at dusk, a city at night
{
  const H = 400;
  const roll = dice(19);
  const spots = [];
  while (spots.length < 19) { const p = [26 + roll() * 350, 46 + roll() * 238]; if (spots.every((q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.2) > 58)) spots.push(p); if (roll() < 0.0005) break; }
  const pick = [...spots].sort((a, b) => a[0] - b[0]).filter((_, i) => [2, 6, 10, 15].includes(i));
  const leaves = Array.from({ length: 34 }, (_, i) => `<path d="${contour(roll() * 410, roll() * 330, 34 + roll() * 34, i + 60)}" fill="${mix(CHAPTER[9], i % 3 ? '#0a4a37' : '#59b368', 0.2 + roll() * 0.4)}" class="s"/>`).join('');
  const jungle = `<svg width="402" height="${H}"><rect width="410" height="${H}" fill="${CHAPTER[9]}"/>${leaves}${spots.map(([x, y]) => `<ellipse class="s" cx="${r(x)}" cy="${r(y)}" rx="17" ry="12" fill="#d9e8a0"/>`).join('')}<path class="link" d="M${pick.map((p) => p.map(r).join(' ')).join('L')}" fill="none" stroke="${YELLOW}" stroke-width="5" pathLength="100" stroke-dasharray="100"/>${pick.map(([x, y]) => `<ellipse cx="${r(x)}" cy="${r(y)}" rx="17" ry="12" fill="${YELLOW}"/>`).join('')}</svg>`;
  const camp = `<g class="s"><rect x="400" width="406" height="${H}" fill="${CHAPTER[10]}"/></g><circle cx="700" cy="150" r="46" fill="#ffd9b0"/>${ridge(line(5, 396, 800, 80, 230, 80), H, '#a57fd0', 'class="s"')}${ridge(line(12, 396, 800, 100, 290, 60), H, '#7c57ab', 'class="s"')}<g class="s"><path d="M440 342L508 226L576 342z" fill="${YELLOW}"/><path d="M508 226L532 342H484z" fill="${INK}"/></g><g><path d="M640 344l34-10M674 344l-34-10" stroke="#7a4a2b" stroke-width="7" stroke-linecap="round"/><path class="fire" d="M657 338c-20-4-15-24-3-38 1 11 8 9 8 0 13 13 16 34-5 38z" fill="${RED}"/><path class="fire" d="M657 337c-9-2-8-12-1-20 8 7 10 18 1 20z" fill="${YELLOW}"/></g>`;
  const lights = dice(50);
  const block = (x, y, w2, colour) => { let s = `<rect class="s" x="${x}" y="${y}" width="${w2}" height="${H - y}" fill="${colour}"/>`; for (let yy = y + 14; yy < 330; yy += 19) for (let xx = x + 9; xx < x + w2 - 10; xx += 16) if (lights() < 0.62) s += `<rect x="${xx}" y="${yy}" width="8" height="10" fill="${lights() < 0.2 ? PAPER : YELLOW}" ${lights() < 0.16 ? `class="lamp" style="animation-delay:${r(-lights() * 6)}s"` : ''}/>`; return s; };
  const city = `<g class="s"><rect x="800" width="410" height="${H}" fill="${CHAPTER[11]}"/></g><circle cx="1130" cy="74" r="28" fill="${PAPER}"/>${[[812, 170, 58, '#1b3a68'], [880, 110, 66, '#16325c'], [958, 200, 52, '#1b3a68'], [1020, 140, 70, '#16325c'], [1100, 190, 56, '#1b3a68'], [1150, 150, 60, '#16325c'], [842, 236, 60, '#28518a'], [986, 250, 56, '#28518a'], [1070, 258, 60, '#28518a']].map((b) => block(...b)).join('')}`;
  const front = ridge([[0, 356], [200, 344], [420, 354], [620, 344], [820, 356], [1010, 346], [1200, 352]], H, '#f2d9a2', 'class="s"');
  save('expedition-two', sheet(W, H, 'A paper landscape in three parts. A jungle with nineteen clearings and a line joining four of them, a camp at dusk, and a city at night with its windows lit.',
    `${jungle}${camp}${city}${front}${road('M-10 374C200 360 420 386 620 366S1000 384 1210 368')}${[[716, CHAPTER[9]], [752, RED], [788, CHAPTER[6]], [824, CHAPTER[7]]].map(([x, c], i) => at(x, 366, 0.95, friend(c, -i * 0.6))).join('')}${at(928, 372, 0.92, explorer({ flag: true }))}${at(1066, 374, 0.74, robot(11))}`,
    { css: '.link{animation:link 7s ease-in-out infinite}@keyframes link{0%{stroke-dashoffset:100}45%,92%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}.fire{animation:fire .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}@keyframes fire{to{transform:scale(.9,1.14)}}.lamp{animation:lamp 6s steps(1) infinite}@keyframes lamp{0%{opacity:1}60%{opacity:.12}}' }));
}

// The edge of the map
{
  const H = 300;
  const hills = [[640, 90, 150, 5], [930, 200, 190, 9], [1130, 60, 120, 14], [420, 250, 110, 21]].map(([x, y, s, seed]) => Array.from({ length: 5 }, (_, k) => `<path d="${contour(x, y, s * (1 - k * 0.19), seed)}"/>`).join('')).join('');
  save('edge', sheet(W, H, 'The explorer and the finished robot stand where the coloured paper ends, looking at a blank map.',
    `<rect width="${W}" height="${H}" fill="${PAPER}"/><g fill="none" stroke="${INK}" stroke-opacity=".24" stroke-width="1.600">${hills}</g><path class="s" d="M0 214C120 190 240 226 330 214S420 262 470 ${H}H0z" fill="${CHAPTER[11]}"/><path class="s" d="M0 240C120 222 220 250 300 240S380 274 420 ${H}H0z" fill="${CHAPTER[0]}"/><path class="s" d="M0 262C120 250 200 270 270 262S340 284 366 ${H}H0z" fill="#f2d9a2"/>${road('M-10 284C90 274 170 288 268 276')}<path d="M390 262C560 170 700 300 860 150S1100 190 1210 80" fill="none" stroke="${RED}" stroke-opacity=".5" stroke-width="5" stroke-dasharray="2 16" stroke-linecap="round"/>${at(170, 264, 0.95, explorer())}${at(284, 266, 0.86, robot(12))}`));
}
console.log('12 robots and 4 places drawn');
