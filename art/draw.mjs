// Lettering, colours and the cast, shared by the pictures in this folder.
// The letters come from Rozha One and Anek Latin, both open fonts (see OFL.txt).

import { readFileSync } from 'node:fs';

const letters = JSON.parse(readFileSync(new URL('letters.json', import.meta.url), 'utf8'));

export const r = (n) => String(Math.round(n * 10) / 10);
export const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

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

export const INK = '#1a1614';
export const CREAM = '#fff3dc';
export const RED = '#c5341f';
export const GOLD = '#f9b21f';
export const SKIN = '#e2ab77';

/**
 * The burglar from my website, standing with both feet at (0, 0).
 * The jumper has one stripe for each contribution, so a busy day makes a tall burglar.
 * A sleepy one had done nothing for a month or more before that day.
 */
export function burglar({ stripes, stripe, look = 0, caught = false, sleepy = false, blink = 0 }) {
  const W = 38; // half as wide as the body
  const hips = -30;
  const neck = hips - stripes * stripe;
  const face = neck - 58;
  const id = `${stripes}-${Math.round(stripe * 10)}`;

  const legs = `<path d="M-17 ${hips - 4}V-8M17 ${hips - 4}V-8" stroke="${INK}" stroke-width="15"/>`
    + `<path d="M-31 0a13 11 0 0 1 24 0zM7 0a13 11 0 0 1 24 0z" fill="${INK}"/>`;

  const bands = Array.from({ length: stripes }, (_, i) =>
    `<rect x="${-W}" y="${r(hips - (i + 1) * stripe)}" width="${W * 2}" height="${r(stripe + 0.4)}" fill="${i % 2 ? INK : CREAM}"/>`).join('');
  const jumper = `<clipPath id="j${id}"><path d="M${-W} ${r(neck - 6)}H${W}V${hips - 14}a14 14 0 0 1 -14 14H${-W + 14}a14 14 0 0 1 -14 -14z"/></clipPath>`
    + `<g clip-path="url(#j${id})">${bands}</g>`;

  const reach = Math.min(74, Math.max(30, stripes * stripe * 0.8));
  const arm = (side) => {
    const x = side * (W - 3);
    const y = neck + 10;
    const down = `<path d="M${x} ${r(y)}q${side * 24} ${r(reach * 0.4)} ${side * 13} ${r(reach)}" stroke="${INK}" stroke-width="12"/><circle cx="${x + side * 13}" cy="${r(y + reach)}" r="10.5" fill="${CREAM}"/>`;
    const up = `<path d="M${x} ${r(y)}q${side * 34} -14 ${side * 27} -78" stroke="${INK}" stroke-width="12"/><circle cx="${x + side * 27}" cy="${r(y - 80)}" r="11.5" fill="${CREAM}"/>`;
    return caught ? `<g class="up">${up}</g><g class="down">${down}</g>` : down;
  };

  const eye = (x) => `<circle cx="${x}" cy="${r(face + 26)}" r="${caught ? 11 : 9.5}" fill="#fff"/><circle class="pupil" cx="${x + look * 4.5}" cy="${r(face + 26 + (caught ? 0 : 1))}" r="${caught ? 3.6 : 4.6}" fill="${INK}"/>`
    + (sleepy && !caught ? `<path d="M${x - 10.5} ${r(face + 26.5)}a10.5 10.5 0 0 1 21 0z" fill="#c98f5c"/>` : '');
  const mouth = caught
    ? `<ellipse cx="0" cy="${r(face + 49)}" rx="6" ry="6.5" fill="${INK}"/>`
    : `<path d="M${-7 + look * 3} ${r(face + 49)}q7 ${blink % 2 ? 5 : 0} 14 0" stroke="${INK}" stroke-width="3"/>`;
  const head = `<path d="M${-W} ${r(neck + 1)}V${r(face + 14)}H${W}V${r(neck + 1)}z" fill="${SKIN}"/>`
    + `<path d="M${-W} ${r(face + 12)}H${W}V${r(face + 39)}H${-W}z" fill="${INK}"/>`
    + `<g class="blink" style="animation-delay:-${r(blink * 1.7)}s;transform-origin:0 ${r(face + 26)}px">${eye(-14)}${eye(14)}</g>${mouth}`
    + `<path d="M${-W - 1} ${r(face + 14)}V${r(face + 6)}C${-W - 1} ${r(face - 34)} ${W + 1} ${r(face - 34)} ${W + 1} ${r(face + 6)}V${r(face + 14)}z" fill="${RED}"/>`
    + `<rect x="${-W - 4}" y="${r(face + 4)}" width="${W * 2 + 8}" height="14" rx="7" fill="#a32613"/>`
    + `<circle cx="0" cy="${r(face - 27)}" r="10" fill="${CREAM}"/>`;
  const sweat = caught ? `<path class="sweat" d="M${W + 12} ${r(face + 2)}q8 11 0 16q-8 -5 0 -16z" fill="#7cc7e8"/><path class="sweat late" d="M${-W - 14} ${r(face + 8)}q8 11 0 16q-8 -5 0 -16z" fill="#7cc7e8"/>` : '';
  return { svg: `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${legs}${jumper}${arm(-1)}${arm(1)}${head}${sweat}</g>`, top: face - 28 };
}
/** How tall a burglar is before the first stripe: legs, head and hat. */
export const BARE = 30 + 58 + 28;
