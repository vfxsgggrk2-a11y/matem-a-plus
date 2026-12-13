export const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};
export const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);

export const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
export const nCk = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
export const nPk = (n: number, k: number): number => {
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
};

/** Simple exact fractions */
export interface Frac {
  n: number;
  d: number;
}
export const fr = (n: number, d = 1): Frac => {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
};
export const fadd = (a: Frac, b: Frac) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const fsub = (a: Frac, b: Frac) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
export const fmul = (a: Frac, b: Frac) => fr(a.n * b.n, a.d * b.d);
export const fdiv = (a: Frac, b: Frac) => fr(a.n * b.d, a.d * b.n);
export const fval = (a: Frac) => a.n / a.d;
export const ftex = (a: Frac): string =>
  a.d === 1 ? `${a.n}` : `${a.n < 0 ? '-' : ''}\\dfrac{${Math.abs(a.n)}}{${a.d}}`;

/** Best rational approximation (exact for "nice" numbers). */
export function toFrac(x: number, maxDen = 1000): Frac | null {
  if (!isFinite(x)) return null;
  if (Number.isInteger(x)) return { n: x, d: 1 };
  const sign = x < 0 ? -1 : 1;
  let v = Math.abs(x);
  let h1 = 1, h0 = 0, k1 = 0, k0 = 1;
  for (let i = 0; i < 30; i++) {
    const a = Math.floor(v);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    if (k2 > maxDen) break;
    h0 = h1; h1 = h2; k0 = k1; k1 = k2;
    if (Math.abs(Math.abs(x) - h1 / k1) < 1e-9) return { n: sign * h1, d: k1 };
    const rem = v - a;
    if (rem < 1e-12) break;
    v = 1 / rem;
  }
  return null;
}

const round = (x: number, p = 3) => {
  const r = Math.round(x * 10 ** p) / 10 ** p;
  return Object.is(r, -0) ? 0 : r;
};

/** Number as TeX: integers, fractions, otherwise rounded decimal */
export function fmt(x: number): string {
  const f = toFrac(x, 200);
  if (f) return ftex(f);
  return `${round(x)}`.replace('.', ',');
}
/** Number as plain text (for answer keys and the keypad) */
export function fmtPlain(x: number): string {
  const f = toFrac(x, 200);
  if (f) return f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`;
  return `${round(x)}`;
}

/** wrap negatives in parentheses */
export const p = (n: number | string): string => {
  const s = typeof n === 'number' ? fmt(n) : n;
  return s.startsWith('-') ? `(${s})` : s;
};

/** Polynomial to TeX. coeffs: highest power first. */
export function poly(coeffs: number[], v = 'x'): string {
  const deg = coeffs.length - 1;
  const parts: string[] = [];
  coeffs.forEach((c, i) => {
    if (c === 0) return;
    const pow = deg - i;
    const abs = Math.abs(c);
    const body = pow === 0 ? '' : pow === 1 ? v : `${v}^{${pow}}`;
    const t = (pow > 0 && abs === 1 ? '' : fmt(abs)) + body;
    if (!parts.length) parts.push(c < 0 ? `-${t}` : t);
    else parts.push(`${c < 0 ? '-' : '+'} ${t}`);
  });
  return parts.join(' ') || '0';
}
/** a*v + b */
export const lin = (a: number, b: number, v = 'x') => poly([a, b], v);
/** "+ n" / "- n" term */
export const term = (n: number) => (n < 0 ? `- ${fmt(-n)}` : `+ ${fmt(n)}`);

/** Parse a typed answer: "12", "-3,5", "3/4", "-1 1/2" not supported. */
export function parseAnswer(s: string): number | null {
  const t = s.trim().replace(/,/g, '.').replace(/\s+/g, '').replace('−', '-');
  if (!t) return null;
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(t)) {
    const [a, b] = t.split('/').map(Number);
    if (b === 0) return null;
    return a / b;
  }
  if (/^-?\d*\.?\d+$/.test(t)) return Number(t);
  return null;
}
export const sameNumber = (a: number, b: number): boolean => {
  if (Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b))) return true;
  // allow rounded decimals for non-integer answers (0,33 for 1/3)
  return !Number.isInteger(b) && Math.abs(a - b) < 0.006;
};

/** Pythagorean triples (a, b, c) */
export const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [6, 8, 10],
  [8, 15, 17],
  [7, 24, 25],
  [9, 12, 15],
  [20, 21, 29],
  [12, 16, 20],
];

export const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);

/** c*x without "1x" */
export const cx = (c: number, v = 'x') => poly([c, 0], v);
