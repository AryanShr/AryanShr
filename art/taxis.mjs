// Draws the auction inside our HackAI project: three cab agents bid for one ride and the cheapest gets it.
// The trip and its times are from a run saved in the project, and the three rates are the ones in its code.
//
//   node art/taxis.mjs

import { writeFileSync } from 'node:fs';
import { burglar, CREAM, GOLD, INK, r, RED, text } from './draw.mjs';

const THEMES = {
  light: { sky: '#a99be0', far: '#9787d6', near: '#7f6dc6', road: '#20134a', kerb: CREAM, dash: '#6d5bb5', sun: GOLD, lit: '#7f6dc6' },
  dark: { sky: '#20134a', far: '#2c1c60', near: '#39267a', road: '#120930', kerb: '#a99be0', dash: '#4a3891', sun: CREAM, lit: GOLD },
};
const LAYOUTS = {
  wide: { w: 1200, h: 580, road: 420, big: 1, me: [118, 484], cabs: [[404, 484], [682, 484], [960, 484]], sun: [566, 168, 64], page: [1016, 56], say: [40, 62] },
  narrow: { w: 720, h: 1110, road: 560, big: 1.35, me: [120, 640], cabs: [[492, 684], [492, 858], [492, 1032]], sun: [110, 330, 60], page: [508, 56], say: [40, 62] },
};
// In the order the project asks them: what each cab agent wants for a kilometre
const BIDS = ['0.45', '0.35', '0.55'];
const BEST = 1;

const card = (x, y, w, h, tip) => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="10" fill="${CREAM}"/>${tip ? `<path d="M${r(tip[0] - 11)} ${r(y + h - 1)}h22L${r(tip[1])} ${r(y + h + 17)}z" fill="${CREAM}"/>` : ''}`;

/** A Mumbai taxi with an agent at the wheel, wheels at (0, 0). */
function taxi(i, wide) {
  const wheel = (x) => `<g transform="translate(${x} -19)"><circle r="21" fill="#0c0a09"/><g class="${i === BEST ? 'spin' : ''}"><circle r="10" fill="#cfc7b6"/><path d="M-10 0H10M0 -10V10" stroke="#0c0a09" stroke-width="3"/></g></g>`;
  const look = i === BEST ? 0 : BEST < i ? -2.4 : 2.4;
  return `<g class="${i === BEST ? 'bob' : ''}">
<path d="M-62 -66C-52 -104 -44 -112 -22 -112H26C46 -112 56 -98 68 -66z" fill="${GOLD}"/>
<path d="M-48 -68C-42 -92 -36 -100 -20 -100H-2V-68zM8 -68V-100H24C38 -100 46 -90 54 -68z" fill="#d9eef2"/>
<g transform="translate(26 -72)"><path d="M0 -21v-6" stroke="#5b5476" stroke-width="3"/><circle cy="-29" r="3.4" fill="${RED}"/><rect x="-14" y="-21" width="28" height="24" rx="7" fill="#7d76a0"/><circle cx="-5" cy="-10" r="4.4" fill="#fff"/><circle cx="6" cy="-10" r="4.4" fill="#fff"/><circle cx="${-5 + look}" cy="-10" r="2" fill="${INK}"/><circle cx="${6 + look}" cy="-10" r="2" fill="${INK}"/></g>
<rect x="-19" y="-127" width="42" height="15" rx="4" fill="${CREAM}"/>${text('bold', 'TAXI', 12, 2, -115.5, INK, { anchor: 0.5 }).svg}
<path d="M-104 -30C-106 -58 -98 -68 -70 -70H74C100 -68 108 -56 108 -30a6 6 0 0 1 -6 6H-98a6 6 0 0 1 -6 -6z" fill="${INK}"/>
<path d="M-104 -46H107" stroke="${GOLD}" stroke-width="5"/><circle cx="100" cy="-54" r="7" fill="${i === BEST ? '#ffe9a8' : '#8d8672'}"/><rect x="-104" y="-58" width="8" height="11" rx="2" fill="${RED}"/>
${i === BEST ? `<path class="beam" d="M106 -60L${wide ? 146 : 200} ${wide ? -74 : -90}V${wide ? -26 : -10}L106 -48z" fill="#ffe9a8" opacity=".5"/>` : ''}
${wheel(-60)}${wheel(62)}</g>`;
}

/** A row of flats, always the same row. */
function skyline(L, colour, base, heights, wide) {
  let x = -10;
  let d = `M-10 ${base}`;
  for (let i = 0; x < L.w + 10; i++) { d += `V${base - heights[i % heights.length]}h${wide}`; x += wide; }
  return `<path d="${d}V${base}z" fill="${colour}"/>`;
}

function draw(layout, theme) {
  const L = LAYOUTS[layout];
  const c = THEMES[theme];
  const k = L.big;
  const wide = layout === 'wide';

  const me = burglar({ stripes: 5, stripe: 11, look: 1, blink: 3 });
  const [sx, sy] = L.say;
  const said = ['Gateway of India', 'to Juhu Beach, please.'].map((s, i) => text('rozha', s, 27 * k, sx + 20 * k, sy + (36 + i * 33) * k, INK));
  const sw = Math.max(...said.map((t) => t.right)) - sx + 20 * k;
  const speech = card(sx, sy, sw, 90 * k, [L.me[0] + 30, L.me[0] + 6]) + said.map((t) => t.svg).join('');

  const cabs = L.cabs.map(([x, y], i) => {
    const won = i === BEST;
    // Bids sit over the cab, or beside it when the cabs are stacked
    const [bx, by] = wide ? [x - 62, y - 226] : [x - 300, y - 104];
    const bid = `<g class="on b${i}"><rect x="${bx}" y="${by}" width="124" height="76" rx="10" fill="${won ? GOLD : CREAM}"/>${wide ? `<path d="M${bx + 51} ${by + 75}h22l-11 17z" fill="${won ? GOLD : CREAM}"/>` : `<path d="M${bx + 123} ${by + 27}v22l17 -11z" fill="${won ? GOLD : CREAM}"/>`}${text('rozha', BIDS[i], 38, bx + 62, by + 41, INK, { anchor: 0.5 }).svg}${text('anek', 'per km', 17, bx + 62, by + 62, INK, { anchor: 0.5 }).svg}</g>`;
    const stamp = won ? `<g class="on won"><g transform="translate(${bx + 112} ${by - 4}) rotate(8)">${((t) => `<rect x="${r(t.left - 10)}" y="-19" width="${r(t.wide + 20)}" height="30" rx="6" fill="${RED}"/>${t.svg}`)(text('bold', 'Booked', 19, 0, 3, CREAM, { anchor: 0.5 }))}</g></g>` : '';
    return `<g transform="translate(${x} ${y})">${taxi(i, wide)}</g>${won ? '' : `<g class="lost l${i}">`}${bid}${won ? '' : '</g>'}${stamp}`;
  }).join('\n');

  const [px, py] = L.page;
  const pk = wide ? 1 : 1.1;
  const page = `<g class="on page"><g transform="translate(${px} ${py}) scale(${pk})"><rect width="146" height="150" rx="10" fill="${CREAM}"/><path d="M0 34V10a10 10 0 0 1 10 -10H136a10 10 0 0 1 10 10V34z" fill="${RED}"/>${text('bold', 'December', 18, 73, 23, CREAM, { anchor: 0.5 }).svg}${text('rozha', '30', 58, 73, 86, INK, { anchor: 0.5 }).svg}${text('bold', 'Juhu Beach', 18, 73, 113, INK, { anchor: 0.5 }).svg}${text('anek', '13:00 to 15:00', 17, 73, 134, INK, { anchor: 0.5 }).svg}</g></g>`;

  const [ux, uy, ur] = L.sun;
  const dashes = wide ? `<path d="M0 536H${L.w}" stroke="${c.dash}" stroke-width="7" stroke-dasharray="54 40"/>` : [712, 886].map((y) => `<path d="M0 ${y}H${L.w}" stroke="${c.dash}" stroke-width="7" stroke-dasharray="54 40"/>`).join('');

  const show = (name, at, end = 97) => `@keyframes ${name}{0%,${at}%{opacity:0;transform:translateY(10px)}${at + 2}%,${end}%{opacity:1;transform:none}100%{opacity:0;transform:none}}.${name}{animation-name:${name}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.w} ${L.h}" role="img">
<title>Someone asks for a ride from the Gateway of India to Juhu Beach. Three Mumbai taxis driven by small robots bid 0.45, 0.35 and 0.55 a kilometre. The one at 0.35 is booked and the trip lands in a calendar on 30 December, 13:00 to 15:00.</title>
<style>
.on{animation:11s ease-out infinite}
${show('b0', 10)}
${show('b1', 17)}
${show('b2', 24)}
${show('won', 36)}
${show('page', 48)}
.lost{opacity:.45;animation:lost 11s linear infinite}
@keyframes lost{0%,35%{opacity:1}37%,100%{opacity:.45}}
.bob{animation:bob .5s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-1.6px)}}
.spin{animation:spin 1.1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.beam{animation:beam 11s step-end infinite}
@keyframes beam{0%{opacity:0}36%{opacity:.5}}
.blink{animation:blink 5.3s linear infinite}
@keyframes blink{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<clipPath id="wall"><rect width="${L.w}" height="${L.h}" rx="22"/></clipPath>
<g clip-path="url(#wall)">
<rect width="${L.w}" height="${L.h}" fill="${c.sky}"/>
<circle cx="${ux}" cy="${uy}" r="${ur}" fill="${c.sun}"/>
${skyline(L, c.far, L.road, [96, 150, 118, 190, 132, 84, 168, 112], 74)}
${skyline(L, c.near, L.road, [44, 78, 30, 62, 92, 50, 36, 70, 56], 58)}
<rect y="${L.road}" width="${L.w}" height="${L.h - L.road}" fill="${c.road}"/><rect y="${L.road}" width="${L.w}" height="10" fill="${c.kerb}"/>
${dashes}
${speech}
<g transform="translate(${L.me[0]} ${L.me[1]})">${me.svg}</g>
${cabs}
${page}
</g></svg>
`;
}

for (const layout of Object.keys(LAYOUTS)) for (const theme of Object.keys(THEMES)) {
  writeFileSync(new URL(`taxis-${layout}-${theme}.svg`, import.meta.url), draw(layout, theme));
}
