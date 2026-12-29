// Check the local engine against the hand-typed table it replaces.
// Run: node tests/verify-dates.mjs
// Exits non-zero and lists every mismatch if any day differs.
import { DAYS, monthLengths } from '../js/dates.js';
import { KNOWN_TITHI } from './known-tithis.mjs';

// Rebuild the old days exactly the way the old dates.js did.
const old = [];
{
  let waning = true;
  KNOWN_TITHI.forEach((row, r) =>
    [...row].forEach((digit, i) => {
      const x = old.length;
      const date = new Date(Date.UTC(2025, 11, 16 + x));
      const t = parseInt(digit, 16);
      if (t === 15 || t === 0) waning = t === 15;
      else if (old.at(-1)?.t === 14 && t <= 2) waning = !waning;
      old.push({
        x,
        m: r - 4,
        d: i + 1,
        t,
        waning,
        iso: date.toISOString().slice(0, 10),
        dow: date.getUTCDay(),
        a: (date.getUTCFullYear() - 2026) * 12 + date.getUTCMonth(),
        g: date.getUTCDate(),
      });
    }),
  );
}

const byIso = new Map(DAYS.map((d) => [d.iso, d]));
const mismatches = [];
for (const o of old) {
  const n = byIso.get(o.iso);
  if (!n) {
    mismatches.push(`${o.iso}: missing from the new calendar`);
    continue;
  }
  for (const k of ['m', 'd', 'a', 'g', 't', 'waning', 'dow']) {
    if (n[k] !== o[k]) {
      mismatches.push(
        `${o.iso}: ${k} is ${n[k]} (new) but ${o[k]} (known)`,
      );
    }
  }
}

const baisakh = DAYS.find((d) => d.m === 0 && d.d === 1);
const checks = [
  [`1 Baisakh 2083 is ${baisakh.iso}`, baisakh.iso === '2026-04-14'],
  [
    `2083 month lengths are ${monthLengths().join(',')}`,
    monthLengths().join(',') === '31,31,32,31,31,31,30,29,30,29,30,30',
  ],
  [
    `calendar covers ${DAYS[0].iso} to ${DAYS.at(-1).iso} (${DAYS.length} days)`,
    DAYS[0].iso === '2025-12-16',
  ],
];
for (const [label, ok] of checks) console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
console.log(
  `${old.length - mismatches.length}/${old.length} known days match exactly`,
);
if (mismatches.length) {
  console.log('mismatches:');
  for (const m of mismatches.slice(0, 40)) console.log(`  ${m}`);
  if (mismatches.length > 40) console.log(`  ... and ${mismatches.length - 40} more`);
  process.exit(1);
}
console.log('verification passed');
