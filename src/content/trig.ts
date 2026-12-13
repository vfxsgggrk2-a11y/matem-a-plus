import type { Section } from './types';
import type { Rng } from '../lib/rng';
import { fmt, p, TRIPLES } from '../lib/math';

type T = [string, number];
const BASIC: T[] = [
  ['\\sin 30^\\circ', 1 / 2],
  ['\\cos 60^\\circ', 1 / 2],
  ['\\text{tg}\\,45^\\circ', 1],
  ['\\text{ctg}\\,45^\\circ', 1],
  ['\\cos 0^\\circ', 1],
  ['\\sin 90^\\circ', 1],
  ['\\cos 180^\\circ', -1],
  ['\\sin 270^\\circ', -1],
  ['\\cos 90^\\circ', 0],
  ['\\sqrt{3}\\,\\text{tg}\\,60^\\circ', 3],
  ['\\sqrt{2}\\sin 45^\\circ', 1],
  ['\\sqrt{3}\\cos 30^\\circ', 3 / 2],
  ['\\sin^2 60^\\circ', 3 / 4],
  ['\\cos^2 45^\\circ', 1 / 2],
  ['\\sqrt{3}\\,\\text{ctg}\\,30^\\circ', 3],
  ['\\text{tg}^2 30^\\circ', 1 / 3],
];
const REDUCE: [string, number, string][] = [
  ['\\sin 150^\\circ', 1 / 2, '\\sin(180^\\circ - 30^\\circ) = \\sin 30^\\circ'],
  ['\\sin 210^\\circ', -1 / 2, '\\sin(180^\\circ + 30^\\circ) = -\\sin 30^\\circ'],
  ['\\cos 120^\\circ', -1 / 2, '\\cos(180^\\circ - 60^\\circ) = -\\cos 60^\\circ'],
  ['\\cos 240^\\circ', -1 / 2, '\\cos(180^\\circ + 60^\\circ) = -\\cos 60^\\circ'],
  ['\\cos 300^\\circ', 1 / 2, '\\cos(360^\\circ - 60^\\circ) = \\cos 60^\\circ'],
  ['\\sin 330^\\circ', -1 / 2, '\\sin(360^\\circ - 30^\\circ) = -\\sin 30^\\circ'],
  ['\\text{tg}\\,135^\\circ', -1, '\\text{tg}(180^\\circ - 45^\\circ) = -\\text{tg}\\,45^\\circ'],
  ['\\text{tg}\\,225^\\circ', 1, '\\text{tg}(180^\\circ + 45^\\circ) = \\text{tg}\\,45^\\circ'],
  ['\\text{ctg}\\,315^\\circ', -1, '\\text{ctg}(360^\\circ - 45^\\circ) = -\\text{ctg}\\,45^\\circ'],
  ['\\sin 390^\\circ', 1 / 2, '\\sin(360^\\circ + 30^\\circ) = \\sin 30^\\circ'],
  ['\\cos 420^\\circ', 1 / 2, '\\cos(360^\\circ + 60^\\circ) = \\cos 60^\\circ'],
  ['\\sin 180^\\circ', 0, '\\sin 180^\\circ = 0'],
  ['\\cos 360^\\circ', 1, '\\cos 360^\\circ = 1'],
];

function combo(r: Rng, items: T[], n: number) {
  const chosen = r.shuffle(items).slice(0, n);
  const coefs = chosen.map(() => r.nz(-4, 4));
  let tex = '';
  coefs.forEach((c, i) => {
    const abs = Math.abs(c);
    const s = (abs === 1 ? '' : abs) + chosen[i][0];
    tex += i === 0 ? (c < 0 ? '-' : '') + s : (c < 0 ? ' - ' : ' + ') + s;
  });
  const val = chosen.reduce((s, t, i) => s + coefs[i] * t[1], 0);
  return { chosen, coefs, tex, val };
}

const SINCOS: [string, number][] = [
  ['0', 0], ['\\dfrac{1}{2}', 0.5], ['-\\dfrac{1}{2}', -0.5], ['\\dfrac{\\sqrt{2}}{2}', Math.SQRT2 / 2], ['-\\dfrac{\\sqrt{2}}{2}', -Math.SQRT2 / 2],
  ['\\dfrac{\\sqrt{3}}{2}', Math.sqrt(3) / 2], ['-\\dfrac{\\sqrt{3}}{2}', -Math.sqrt(3) / 2], ['1', 1], ['-1', -1],
];
const TG: [string, number][] = [['0', 0], ['1', 1], ['-1', -1], ['\\sqrt{3}', Math.sqrt(3)], ['-\\sqrt{3}', -Math.sqrt(3)], ['\\dfrac{\\sqrt{3}}{3}', Math.sqrt(3) / 3]];

export const trig: Section = {
  id: 'trig',
  title: 'Trigonometriya',
  icon: '📐',
  color: '#F59E0B',
  topics: [
    {
      id: 'trig-qiymatlar',
      title: 'Trigonometrik funksiyalar qiymatlari',
      grade: 9,
      weight: 2,
      theory: [
        '$\\sin 30^\\circ = \\cos 60^\\circ = \\dfrac12$, $\\;\\sin 45^\\circ = \\cos 45^\\circ = \\dfrac{\\sqrt2}{2}$, $\\;\\sin 60^\\circ = \\cos 30^\\circ = \\dfrac{\\sqrt3}{2}$',
        '$\\text{tg}\\,30^\\circ = \\dfrac{\\sqrt3}{3}$, $\\;\\text{tg}\\,45^\\circ = 1$, $\\;\\text{tg}\\,60^\\circ = \\sqrt3$',
        '$\\sin 0^\\circ = 0$, $\\;\\sin 90^\\circ = 1$, $\\;\\cos 180^\\circ = -1$, $\\;\\sin 270^\\circ = -1$',
      ],
      gen: (r) => {
        const c = combo(r, BASIC, r.int(2, 3));
        return {
          text: `Hisoblang: $${c.tex}$`,
          answer: c.val,
          wrong: [c.val + 1, -c.val, c.val - 0.5, c.val * 2],
          steps: [c.chosen.map((t) => `$${t[0]} = ${fmt(t[1])}$`).join(', '), `Natija: $${fmt(c.val)}$`],
        };
      },
    },
    {
      id: 'keltirish',
      title: 'Keltirish formulalari',
      grade: 9,
      weight: 2,
      theory: [
        '$180^\\circ \\pm \\alpha$, $360^\\circ \\pm \\alpha$ — funksiya nomi o‘zgarmaydi.',
        '$90^\\circ \\pm \\alpha$, $270^\\circ \\pm \\alpha$ — nomi o‘zgaradi ($\\sin \\leftrightarrow \\cos$, $\\text{tg} \\leftrightarrow \\text{ctg}$).',
        'Ishorani dastlabki funksiyaning shu chorakdagi ishorasi bo‘yicha qo‘ying.',
      ],
      gen: (r) => {
        const chosen = r.shuffle(REDUCE).slice(0, r.int(2, 3));
        const coefs = chosen.map(() => r.nz(-3, 3));
        let tex = '';
        coefs.forEach((c, i) => {
          const s = (Math.abs(c) === 1 ? '' : Math.abs(c)) + chosen[i][0];
          tex += i === 0 ? (c < 0 ? '-' : '') + s : (c < 0 ? ' - ' : ' + ') + s;
        });
        const val = chosen.reduce((s, t, i) => s + coefs[i] * t[1], 0);
        return {
          text: `Hisoblang: $${tex}$`,
          answer: val,
          wrong: [-val, val + 1, chosen.reduce((s, t, i) => s + coefs[i] * Math.abs(t[1]), 0), val - 1],
          steps: [...chosen.map((t) => `$${t[2]} = ${fmt(t[1])}$`), `Natija: $${fmt(val)}$`],
        };
      },
    },
    {
      id: 'trig-ayniyatlar',
      title: 'Trigonometrik ayniyatlar',
      grade: 9,
      weight: 3,
      theory: [
        '$\\sin^2\\alpha + \\cos^2\\alpha = 1$, $\\;\\text{tg}\\,\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha}$, $\\;\\text{tg}\\,\\alpha\\cdot\\text{ctg}\\,\\alpha = 1$',
        '$\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha$, $\\;\\cos 2\\alpha = \\cos^2\\alpha - \\sin^2\\alpha = 1 - 2\\sin^2\\alpha$',
        'Choraklar: I — hammasi $+$; II — faqat $\\sin +$; III — $\\text{tg}, \\text{ctg} +$; IV — faqat $\\cos +$.',
      ],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 3) {
          const tg = r.nz(-4, 5);
          const [a, b, c, d] = [r.nz(1, 4), r.nz(-4, 4), r.nz(1, 4), r.nz(-4, 4)];
          if (c * tg + d === 0) return trig.topics[2].gen(r);
          const val = (a * tg + b) / (c * tg + d);
          const num = `${a === 1 ? '' : a}\\sin\\alpha ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}\\cos\\alpha`;
          const den = `${c === 1 ? '' : c}\\sin\\alpha ${d < 0 ? '-' : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}\\cos\\alpha`;
          return {
            text: `$\\text{tg}\\,\\alpha = ${tg}$ bo‘lsa, $\\dfrac{${num}}{${den}}$ ni hisoblang.`,
            answer: val,
            wrong: [(a + b) / (c + d) || 3, -val, (a * tg - b) / (c * tg - d || 1), val + 1],
            steps: [`Surat va maxrajni $\\cos\\alpha$ ga bo‘lamiz: $\\dfrac{${a}\\,\\text{tg}\\,\\alpha ${b < 0 ? '-' : '+'} ${Math.abs(b)}}{${c}\\,\\text{tg}\\,\\alpha ${d < 0 ? '-' : '+'} ${Math.abs(d)}}$`, `$= \\dfrac{${a * tg + b}}{${c * tg + d}} = ${fmt(val)}$`],
          };
        }
        const [a, b, c] = r.pick(TRIPLES.filter(([x, y, z]) => x * 2 < 50 && y < 30 && z < 30));
        const sin = a / c, cosAbs = b / c;
        const q2 = r.chance();
        const cos = q2 ? -cosAbs : cosAbs;
        const sinV = q2 ? sin : -sin;
        const range = q2 ? '90^\\circ < \\alpha < 180^\\circ' : '270^\\circ < \\alpha < 360^\\circ';
        const given = q2 ? `\\sin\\alpha = ${fmt(sinV)}` : `\\cos\\alpha = ${fmt(cos)}`;
        const ask = r.int(0, 2);
        const first = q2
          ? `$\\cos\\alpha = -\\sqrt{1 - \\sin^2\\alpha} = -\\sqrt{1 - ${fmt(sin * sin)}} = ${fmt(cos)}$ (II chorakda $\\cos<0$)`
          : `$\\sin\\alpha = -\\sqrt{1 - \\cos^2\\alpha} = -\\sqrt{1 - ${fmt(cos * cos)}} = ${fmt(sinV)}$ (IV chorakda $\\sin<0$)`;
        const [name, val] = ask === 0 ? (q2 ? ['\\cos\\alpha', cos] : ['\\sin\\alpha', sinV]) : ask === 1 ? ['\\text{tg}\\,\\alpha', sinV / cos] : ['\\sin 2\\alpha', 2 * sinV * cos];
        return {
          text: `$${given}$ va $${range}$ bo‘lsa, $${name}$ ni toping.`,
          answer: val as number,
          wrong: [-(val as number), cos / sinV, (val as number) * 2, sinV * cos],
          steps: [first, ask === 1 ? `$\\text{tg}\\,\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha} = ${fmt(sinV / cos)}$` : ask === 2 ? `$\\sin 2\\alpha = 2\\cdot ${p(fmt(sinV))}\\cdot ${p(fmt(cos))} = ${fmt(2 * sinV * cos)}$` : `Javob: $${fmt(val as number)}$`],
        };
      },
    },
    {
      id: 'trig-tenglama',
      title: 'Trigonometrik tenglamalar',
      grade: 10,
      weight: 2,
      theory: [
        '$\\sin x = a \\Rightarrow x = (-1)^n\\arcsin a + 180^\\circ n$',
        '$\\cos x = a \\Rightarrow x = \\pm\\arccos a + 360^\\circ n$',
        '$\\text{tg}\\,x = a \\Rightarrow x = \\text{arctg}\\,a + 180^\\circ n$',
        'Oraliqdagi ildizlarni topish uchun $n = 0, 1, 2, \\ldots$ qo‘yib tekshiring yoki birlik aylanadan foydalaning.',
      ],
      gen: (r) => {
        const fn = r.pick(['sin', 'cos', 'tg'] as const);
        const [vt, v] = fn === 'tg' ? r.pick(TG) : r.pick(SINCOS);
        const f = (x: number) => {
          const rad = (x * Math.PI) / 180;
          return fn === 'sin' ? Math.sin(rad) : fn === 'cos' ? Math.cos(rad) : x % 180 === 90 ? NaN : Math.tan(rad);
        };
        const roots: number[] = [];
        for (let x = 0; x <= 360; x++) if (Math.abs(f(x) - v) < 1e-9) roots.push(x);
        const name = fn === 'tg' ? '\\text{tg}\\,x' : `\\${fn} x`;
        const sumAsk = r.chance(0.6) && roots.length > 1;
        const ans = sumAsk ? roots.reduce((s, x) => s + x, 0) : roots.filter((x) => x > 0)[0];
        return {
          text: sumAsk
            ? `$${name} = ${vt}$ tenglamaning $[0^\\circ;\\,360^\\circ]$ oraliqdagi ildizlari yig‘indisini toping (gradusda).`
            : `$${name} = ${vt}$ tenglamaning eng kichik musbat ildizini toping (gradusda).`,
          answer: ans,
          unit: '^\\circ',
          inputHint: 'Faqat sonni yozing (gradus belgisisiz)',
          wrong: [ans + 90, ans + 180, Math.abs(ans - 90) || 45, roots[0] === ans ? ans + 30 : roots[0]],
          steps: [`$[0^\\circ;\\,360^\\circ]$ dagi ildizlar: $${roots.map((x) => x + '^\\circ').join(';\\ ')}$`, sumAsk ? `Yig‘indisi: $${ans}^\\circ$` : `Eng kichik musbat ildiz: $${ans}^\\circ$`],
        };
      },
    },
  ],
};
