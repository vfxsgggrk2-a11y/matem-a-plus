import type { Section } from './types';
import { fmt, TRIPLES } from '../lib/math';

const QUADS: [number, number, number, number][] = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [6, 6, 7, 11], [2, 10, 11, 15], [3, 4, 12, 13]];
const PI = { unit: '\\pi', inputHint: 'Faqat π oldidagi sonni yozing' };

export const stereo: Section = {
  id: 'stereo',
  title: 'Stereometriya',
  icon: '🧊',
  color: '#06B6D4',
  topics: [
    {
      id: 'kub-parallelepiped',
      title: 'Kub va parallelepiped',
      grade: 10,
      weight: 2,
      theory: ['Kub: $V = a^3$, $\\;S = 6a^2$, $\\;d = a\\sqrt3$', 'To‘g‘ri burchakli parallelepiped: $V = abc$, $\\;S = 2(ab + bc + ac)$', 'Diagonal: $d = \\sqrt{a^2 + b^2 + c^2}$'],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 0) {
          const [a, b, c, d] = r.pick(QUADS);
          return { text: `To‘g‘ri burchakli parallelepipedning o‘lchamlari $${a}$, $${b}$ va $${c}$. Diagonalini toping.`, answer: d, wrong: [a + b + c, d * d, d + 1, Math.max(a, b, c)], steps: [`$d = \\sqrt{${a}^2 + ${b}^2 + ${c}^2} = \\sqrt{${d * d}} = ${d}$`] };
        }
        if (t === 1) {
          const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
          const ask = r.chance();
          return ask
            ? { text: `To‘g‘ri burchakli parallelepipedning o‘lchamlari $${a}$, $${b}$, $${c}$. Hajmini toping.`, answer: a * b * c, wrong: [2 * (a * b + b * c + a * c), a + b + c, a * b * c * 2, a * b + c], steps: [`$V = ${a}\\cdot ${b}\\cdot ${c} = ${a * b * c}$`] }
            : { text: `To‘g‘ri burchakli parallelepipedning o‘lchamlari $${a}$, $${b}$, $${c}$. To‘la sirtini toping.`, answer: 2 * (a * b + b * c + a * c), wrong: [a * b * c, a * b + b * c + a * c, 4 * (a + b + c), 2 * a * b * c], steps: [`$S = 2(${a * b} + ${b * c} + ${a * c}) = ${2 * (a * b + b * c + a * c)}$`] };
        }
        const a = r.int(2, 10);
        if (t === 2)
          return { text: `Kubning to‘la sirti $${6 * a * a}$. Hajmini toping.`, answer: a ** 3, wrong: [a * a, 6 * a ** 3, a ** 3 + a, a * 6], steps: [`$6a^2 = ${6 * a * a} \\Rightarrow a = ${a}$`, `$V = ${a}^3 = ${a ** 3}$`] };
        return { text: `Kubning hajmi $${a ** 3}$. To‘la sirtini toping.`, answer: 6 * a * a, wrong: [a * a, 4 * a * a, 6 * a, a ** 3 / 6], steps: [`$a = \\sqrt[3]{${a ** 3}} = ${a}$`, `$S = 6\\cdot ${a}^2 = ${6 * a * a}$`] };
      },
    },
    {
      id: 'prizma-piramida',
      title: 'Prizma va piramida',
      grade: 11,
      weight: 2,
      theory: ['Prizma: $V = S_{asos}\\cdot H$, yon sirti $= P_{asos}\\cdot H$', 'Piramida: $V = \\dfrac13 S_{asos}\\cdot H$', 'Muntazam piramida yon sirti: $\\dfrac12 P_{asos}\\cdot l$ ($l$ — apofema)'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const a = r.int(2, 12), h = 3 * r.int(1, 6);
          return { text: `Muntazam to‘rtburchakli piramida asosining tomoni $${a}$, balandligi $${h}$. Hajmini toping.`, answer: (a * a * h) / 3, wrong: [a * a * h, (a * a * h) / 2, (a * h) / 3, (4 * a * h) / 3], steps: [`$V = \\dfrac13\\cdot ${a}^2\\cdot ${h} = ${(a * a * h) / 3}$`] };
        }
        if (t === 1) {
          const [x, h, l] = r.pick(TRIPLES.slice(0, 6));
          const lat = r.chance();
          return lat
            ? { text: `Muntazam to‘rtburchakli piramida asosining tomoni $${2 * x}$, balandligi $${h}$. Yon sirtini toping.`, answer: 4 * x * l, wrong: [4 * x * h, 2 * x * l, 8 * x * l, 4 * x * x + 4 * x * l], steps: [`Apofema: $l = \\sqrt{${x}^2 + ${h}^2} = ${l}$`, `$S_{yon} = \\dfrac12\\cdot ${8 * x}\\cdot ${l} = ${4 * x * l}$`] }
            : { text: `Muntazam to‘rtburchakli piramida asosining tomoni $${2 * x}$, balandligi $${h}$. Apofemasini toping.`, answer: l, wrong: [Math.round(Math.sqrt(4 * x * x + h * h)), x + h, l + 1, h], steps: [`Apofema, balandlik va asos tomonining yarmi to‘g‘ri burchakli uchburchak hosil qiladi.`, `$l = \\sqrt{${x}^2 + ${h}^2} = ${l}$`] };
        }
        const [a, b, c] = r.pick(TRIPLES.slice(0, 6));
        const H = r.int(2, 10);
        const vol = r.chance();
        return vol
          ? { text: `To‘g‘ri prizmaning asosi katetlari $${a}$ va $${b}$ bo‘lgan to‘g‘ri burchakli uchburchak, balandligi $${H}$. Hajmini toping.`, answer: (a * b * H) / 2, wrong: [a * b * H, (a + b + c) * H, (a * b * H) / 3, (a * b) / 2], steps: [`$S_{asos} = \\dfrac{${a}\\cdot ${b}}{2} = ${(a * b) / 2}$`, `$V = ${(a * b) / 2}\\cdot ${H} = ${(a * b * H) / 2}$`] }
          : { text: `To‘g‘ri prizmaning asosi katetlari $${a}$ va $${b}$ bo‘lgan to‘g‘ri burchakli uchburchak, balandligi $${H}$. Yon sirtini toping.`, answer: (a + b + c) * H, wrong: [(a + b) * H, (a * b * H) / 2, (a + b + c) * H + a * b, c * H], steps: [`Gipotenuza: $${c}$`, `$S_{yon} = P\\cdot H = ${a + b + c}\\cdot ${H} = ${(a + b + c) * H}$`] };
      },
    },
    {
      id: 'aylanish-jismlari',
      title: 'Silindr, konus, shar',
      grade: 11,
      weight: 3,
      theory: ['Silindr: $V = \\pi R^2H$, $\\;S_{yon} = 2\\pi RH$, $\\;S_{to‘la} = 2\\pi R(R + H)$', 'Konus: $V = \\dfrac13\\pi R^2H$, $\\;S_{yon} = \\pi Rl$, $\\;l = \\sqrt{R^2 + H^2}$', 'Shar: $V = \\dfrac43\\pi R^3$, $\\;S = 4\\pi R^2$'],
      gen: (r) => {
        const t = r.int(0, 4);
        const R = r.int(1, 8), H = r.int(2, 10);
        if (t === 0) return { text: `Silindr asosining radiusi $${R}$, balandligi $${H}$. Hajmini toping.`, answer: R * R * H, ...PI, wrong: [2 * R * H, (R * R * H) / 3, R * H, 2 * R * (R + H)], steps: [`$V = \\pi\\cdot ${R}^2\\cdot ${H} = ${R * R * H}\\pi$`] };
        if (t === 1) {
          const h = 3 * r.int(1, 4);
          return { text: `Konus asosining radiusi $${R}$, balandligi $${h}$. Hajmini toping.`, answer: (R * R * h) / 3, ...PI, wrong: [R * R * h, (R * h) / 3, (R * R * h) / 2, 2 * R * h], steps: [`$V = \\dfrac13\\pi\\cdot ${R}^2\\cdot ${h} = ${(R * R * h) / 3}\\pi$`] };
        }
        if (t === 2) {
          const Rs = r.int(1, 6);
          return r.chance()
            ? { text: `Shar radiusi $${3 * Rs}$. Hajmini toping.`, answer: 36 * Rs ** 3, ...PI, wrong: [4 * 9 * Rs * Rs, 27 * Rs ** 3, 12 * Rs ** 3, 108 * Rs ** 3], steps: [`$V = \\dfrac43\\pi\\cdot ${3 * Rs}^3 = \\dfrac43\\cdot ${27 * Rs ** 3}\\pi = ${36 * Rs ** 3}\\pi$`] }
            : { text: `Shar radiusi $${Rs}$. Sirtini toping.`, answer: 4 * Rs * Rs, ...PI, wrong: [Rs * Rs, 2 * Rs * Rs, (4 * Rs ** 3) / 3, 8 * Rs], steps: [`$S = 4\\pi\\cdot ${Rs}^2 = ${4 * Rs * Rs}\\pi$`] };
        }
        if (t === 3) {
          const [a, b, c] = r.pick(TRIPLES.slice(0, 6));
          return { text: `Konus asosining radiusi $${a}$, balandligi $${b}$. Yon sirtini toping.`, answer: a * c, ...PI, wrong: [a * b, a * (a + c), 2 * a * c, a * a * b / 3], steps: [`$l = \\sqrt{${a}^2 + ${b}^2} = ${c}$`, `$S_{yon} = \\pi R l = \\pi\\cdot ${a}\\cdot ${c} = ${a * c}\\pi$`] };
        }
        return { text: `Silindr asosining radiusi $${R}$, balandligi $${H}$. To‘la sirtini toping.`, answer: 2 * R * (R + H), ...PI, wrong: [2 * R * H, R * (R + H), R * R * H, 2 * R * R + R * H], steps: [`$S = 2\\pi R(R + H) = 2\\pi\\cdot ${R}\\cdot ${R + H} = ${fmt(2 * R * (R + H))}\\pi$`] };
      },
    },
  ],
};
