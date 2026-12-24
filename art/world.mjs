// The paper world on my profile: lettering, cut paper, the explorer, and a robot that learns something in every chapter.
// The letters come from Yatra One and Anek Latin, both open fonts (see OFL.txt).

import { readFileSync } from 'node:fs';

const letters = JSON.parse(readFileSync(new URL('letters.json', import.meta.url), 'utf8'));

export const r = (n) => String(Math.round(n * 10) / 10);

export const INK = '#1a2238';
export const PAPER = '#f3f5f7';
export const RED = '#f0442b';
export const YELLOW = '#ffc42e';
export const SKIN = '#c98b5e';

/** One colour for each chapter, in order. The first is base camp. */
export const CHAPTER = ['#2b3fd6', '#0e7c86', '#a93a28', '#5a1f3d', '#1b1b4b', '#b7d332', '#bfe3f2', '#1f6fb2', '#f28aa5', '#4a4e69', '#0b6e4f', '#c9a7eb', '#0b2545'];

/** Text as outlines, so it looks the same on every device. anchor: 0 left, 0.5 middle, 1 right. */
export function text(face, string, size, x, y, fill, { anchor = 0, track = 0 } = {}) {
  const { glyphs, kern } = letters[face];
  const k = size / 1000;
  let at = 0;
  const marks = [...string].map((c, i, all) => {
    if (!glyphs[c]) throw new Error(`No "${c}" in ${face}`);
    const here = at;
    at += glyphs[c][0] + (kern[c + all[i + 1]] ?? 0) + track;
    return glyphs[c][1] && [here, glyphs[c][1]];
  }).filter(Boolean);
  const wide = (at - track) * k;
  const left = x - wide * anchor;
  const svg = `<g transform="translate(${r(left)} ${r(y)}) scale(${k})" fill="${fill}">${marks.map(([dx, d]) => `<path transform="translate(${dx})" d="${d}"/>`).join('')}</g>`;
  return { svg, left, right: left + wide, wide };
}

/** The same numbers in give the same picture out. */
export function dice(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Two colours mixed, t of the way from a to b. */
export function mix(a, b, t) {
  const parts = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const to = parts(b);
  return `#${parts(a).map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** A smooth closed line through points. */
export function loop(points) {
  const n = points.length;
  const mid = (i) => [(points[i % n][0] + points[(i + 1) % n][0]) / 2, (points[i % n][1] + points[(i + 1) % n][1]) / 2];
  return `M${mid(n - 1).map(r).join(' ')}${points.map((p, i) => `Q${p.map(r).join(' ')} ${mid(i).map(r).join(' ')}`).join('')}z`;
}

/** The outline of a hill seen from above, a little wobbly. */
export function contour(x, y, size, seed, squash = 0.8) {
  const roll = dice(seed);
  const waves = [2, 3, 4].map((n) => [n, (roll() - 0.5) * (0.5 / n), roll() * 6.28]);
  return loop(Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const d = size * (1 + waves.reduce((sum, [n, much, from]) => sum + much * Math.sin(n * a + from), 0));
    return [x + Math.cos(a) * d, y + Math.sin(a) * d * squash];
  }));
}

/** A ridge line filled down to the floor. */
export function ridge(points, floor, fill, more = '') {
  let d = `M${r(points[0][0])} ${floor}V${r(points[0][1])}`;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const half = (ax + bx) / 2;
    d += `C${r(half)} ${r(ay)} ${r(half)} ${r(by)} ${r(bx)} ${r(by)}`;
  }
  return `<path d="${d}V${floor}z" fill="${fill}" ${more}/>`;
}

/** The start of every picture: paper shadows, and stillness for people who asked for it. */
export function sheet(w, h, label, body, { css = '', round = 14 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">
<style>.s{filter:drop-shadow(0 3px 4px rgba(12,16,34,.3))}.beat{animation:beat 1.1s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 60%}@keyframes beat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.22)}28%{transform:scale(1.06)}}.wave{animation:wave 2.2s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:0 50%}@keyframes wave{from{transform:skewY(-5deg)}to{transform:skewY(6deg)}}.bob{animation:bob 2.4s ease-in-out infinite alternate}@keyframes bob{to{transform:translateY(-3px)}}.blink{animation:blink 4.6s infinite;transform-box:fill-box;transform-origin:center}@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<clipPath id="page"><rect width="${w}" height="${h}" rx="${round}"/></clipPath>
<g clip-path="url(#page)">${body}</g>
</svg>
`;
}

/** Me, feet at (0, 0), about 150 tall. */
export function explorer({ flag = false } = {}) {
  return `<g stroke-linecap="round" stroke-linejoin="round" fill="none">
<path d="M-8-48L-20-4M8-48L20-4" stroke="${INK}" stroke-width="13"/><path d="M-25-2h14M15-2h14" stroke="#7a4a2b" stroke-width="10"/>
<rect class="s" x="-39" y="-106" width="30" height="50" rx="10" fill="${RED}"/><rect x="-42" y="-118" width="34" height="13" rx="6.500" fill="${CHAPTER[0]}"/>
<path class="s" d="M-19-104q19-11 38 0l5 58q-24 9-48 0z" fill="${YELLOW}"/><path d="M0-106v60" stroke="#e0a41a" stroke-width="2.500"/>
<path d="M-14-96q-4 22 9 34" stroke="#eab020" stroke-width="12"/><circle cx="-4" cy="-60" r="6" fill="${SKIN}"/>
<path d="M15-97L38-76" stroke="${YELLOW}" stroke-width="12"/><circle cx="42" cy="-73" r="6.500" fill="${SKIN}"/>
${flag ? `<path d="M42-150V4" stroke="${INK}" stroke-width="4"/><path class="wave" d="M44-150q16-6 30 2t28-2v28q-14 8-28 2t-30-2z" fill="${RED}"/>` : `<path d="M44-104L40 4" stroke="#7a4a2b" stroke-width="4"/>`}
<circle cx="2" cy="-124" r="17" fill="${SKIN}"/><path d="M-17-120q-5-28 19-27 20 0 18 16-14 5-22-3-1 8-7 9l-2 9z" fill="#221a1c"/></g>`;
}

/** The broken robot from my first game, feet at (0, 0), about 120 tall. know: how many chapters it has been through. */
export function robot(know, { small = false } = {}) {
  const has = (n) => know >= n;
  const only = (n) => know === n;
  const DARK = '#c22f1a';
  const eye = has(3)
    ? `<g class="blink"><circle cx="2" cy="-94" r="10.500" fill="${PAPER}"/><circle cx="5" cy="-94" r="5" fill="${INK}"/></g>`
    : `<path d="M-12-98l8 8m0-8l-8 8M6-98l8 8m0-8l-8 8" stroke="#6b7390" stroke-width="3"/>`;
  return `<g stroke-linecap="round" stroke-linejoin="round" fill="none">
${has(7) ? `<g class="s"><rect x="-50" y="-88" width="36" height="58" rx="7" fill="${CHAPTER[7]}"/><rect x="-54" y="-100" width="42" height="14" rx="7" fill="#9fd0f0"/><path d="M-50-66h36" stroke="#9fd0f0" stroke-width="4"/></g>` : ''}
${has(12) ? `<path d="M0-114V-134" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="-138" r="6" fill="${YELLOW}"/><path class="beat" d="M-13-151a18 18 0 0 0 0 26M13-151a18 18 0 0 1 0 26M-22-158a29 29 0 0 0 0 40M22-158a29 29 0 0 1 0 40" stroke="${YELLOW}" stroke-width="3.500"/>` : ''}
<path d="M-13-16V-5M13-16V-5" stroke="${INK}" stroke-width="10"/><path d="M-19-3h12M8-3h12" stroke="${INK}" stroke-width="8"/>
<path d="M-28-56q-17 10-12 30" stroke="${DARK}" stroke-width="10"/><circle cx="-39" cy="-22" r="7" fill="${INK}"/>
${has(8) ? `<path d="M27-56q18 2 28-12" stroke="${DARK}" stroke-width="10"/><g stroke="${CHAPTER[8]}" stroke-width="6"><path d="M57-71l-3-14M60-72l5-13M63-70l11-8M56-68l-9-6"/></g><circle cx="58" cy="-69" r="8" fill="${CHAPTER[8]}"/>` : `<path d="M28-56q17 10 12 30" stroke="${DARK}" stroke-width="10"/><circle cx="39" cy="-22" r="7" fill="${INK}"/>`}
<path class="s" d="M-31-22V-47a31 28 0 0 1 62 0V-22a10 10 0 0 1-10 10H-21a10 10 0 0 1-10-10z" fill="${RED}">${only(5) ? `<animate attributeName="fill" dur="5s" repeatCount="indefinite" values="${RED};${CHAPTER[5]};${CHAPTER[1]};${CHAPTER[8]};${RED}"/>` : ''}</path>
${has(5) ? `<g fill="${CHAPTER[5]}"><circle cx="-22" cy="-24" r="4.500"/><circle cx="-13" cy="-18" r="3"/><circle cx="23" cy="-47" r="4.500"/><circle cx="25" cy="-36" r="2.800"/></g>` : `<path d="M-24-58l9 7-5 7 8 6" stroke="${DARK}" stroke-width="3"/>`}
${has(2) ? `<rect x="-2" y="-27" width="25" height="5" rx="2" fill="${INK}"/><path d="M1-25h19v21l-3-3-3 3-3-3-3 3-3-3-4 3z" fill="${PAPER}"/><path d="M5-19h3m4 0h4M5-13h6m4 0h1" stroke="${CHAPTER[2]}" stroke-width="2.500"/>` : ''}
${has(1) ? `<path class="beat" d="M0-34c-15-9-12-20-5-20 3 0 5 3 5 5 0-2 2-5 5-5 7 0 10 11-5 20z" fill="${YELLOW}"/>` : `<circle cx="0" cy="-44" r="8" fill="${DARK}"/>`}
<rect class="s" x="-26" y="-113" width="52" height="${has(4) ? 45 : 38}" rx="13" fill="${RED}"/><rect x="-19" y="-107" width="38" height="25" rx="9" fill="${INK}"/>${eye}
${has(4) ? `<path d="M-8-77q8 7 17 0" stroke="${INK}" stroke-width="3.500"/><path d="M1-74.500h7q0 7-3.500 7t-3.500-7z" fill="${CHAPTER[8]}"/>` : ''}
${has(9) ? `<circle cx="-25" cy="-98" r="9" fill="${CHAPTER[9]}"/><circle cx="-25" cy="-98" r="3.500" fill="${YELLOW}"/><path d="M-25-107v-6" stroke="${CHAPTER[9]}" stroke-width="4"/>` : ''}
${has(6) ? `<path class="s" d="M-25-69q25 11 50 0l3 9q-28 13-56 0z" fill="#b3122c"/><g class="wave"><path d="M-22-62l-26 6 5 7-8 7 32-7z" fill="#b3122c"/><path d="M-39-58l3 12" stroke="${PAPER}" stroke-width="3"/></g>` : ''}
${has(10) && !small ? `<g class="bob"><path class="s" d="M44-128h42a9 9 0 0 1 9 9v16a9 9 0 0 1-9 9H56l-14 11 3-12a9 9 0 0 1-9-8v-16a9 9 0 0 1 8-9z" fill="${CHAPTER[10]}"/><path d="M47-117h36M47-107h24" stroke="${PAPER}" stroke-width="4"/></g>` : ''}</g>`;
}

/** The four small friends it makes at Camp Four. */
export function friend(colour, delay = 0) {
  return `<g class="bob" style="animation-delay:${delay}s"><path d="M-7-8V-2M7-8V-2" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path class="s" d="M-16-10V-26a16 16 0 0 1 32 0V-10a5 5 0 0 1-5 5H-11a5 5 0 0 1-5-5z" fill="${colour}"/><circle cx="0" cy="-26" r="7" fill="${PAPER}"/><circle cx="2" cy="-26" r="3.500" fill="${INK}"/></g>`;
}
