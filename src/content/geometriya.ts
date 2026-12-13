import type { Section } from './types';
import { fmt, p, TRIPLES } from '../lib/math';

const HERON: [number, number, number, number][] = [
  [13, 14, 15, 84], [5, 5, 6, 12], [5, 5, 8, 12], [10, 13, 13, 60], [9, 10, 17, 36], [7, 15, 20, 42], [13, 13, 24, 60], [6, 25, 29, 60], [17, 25, 28, 210],
];
const PI = { unit: '\\pi', inputHint: 'Faqat π oldidagi sonni yozing' };

export const geometriya: Section = {
  id: 'geom',
  title: 'Planimetriya',
  icon: '🔺',
  color: '#EF4444',
  topics: [
    {
      id: 'uchburchak-burchaklar',
      title: 'Uchburchak burchaklari',
      grade: 7,
      weight: 2,
      theory: ['Uchburchak ichki burchaklari yig‘indisi $180^\\circ$.', 'Tashqi burchak unga qo‘shni bo‘lmagan ikki ichki burchak yig‘indisiga teng.', 'Teng yonli uchburchakda asosdagi burchaklar teng.'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const ratio = r.pick([[1, 2, 3], [2, 3, 4], [1, 1, 2], [3, 4, 5], [2, 3, 5], [1, 3, 5], [4, 5, 9], [1, 2, 6], [2, 2, 5]]);
          const s = ratio[0] + ratio[1] + ratio[2], k = 180 / s;
          const big = r.chance();
          const ans = (big ? Math.max(...ratio) : Math.min(...ratio)) * k;
          return {
            text: `Uchburchak burchaklari $${ratio.join(' : ')}$ nisbatda. Eng ${big ? 'katta' : 'kichik'} burchagini toping.`,
            answer: ans,
            unit: '^\\circ',
            inputHint: 'Faqat sonni yozing',
            wrong: [ratio[1] * k, (big ? Math.min(...ratio) : Math.max(...ratio)) * k, ans + 10, 180 - ans],
            steps: [`$${ratio.map((v) => (v === 1 ? '' : v) + 'x').join(' + ')} = 180^\\circ \\Rightarrow ${s}x = 180^\\circ \\Rightarrow x = ${k}^\\circ$`, `$${big ? Math.max(...ratio) : Math.min(...ratio)}\\cdot ${k}^\\circ = ${ans}^\\circ$`],
          };
        }
        if (t === 1) {
          const v = 2 * r.int(10, 80);
          return {
            text: `Teng yonli uchburchakning uchidagi burchagi $${v}^\\circ$. Asosidagi burchagini toping.`,
            answer: (180 - v) / 2,
            unit: '^\\circ',
            inputHint: 'Faqat sonni yozing',
            wrong: [180 - v, v / 2, 90 - v / 4, (180 - v) / 2 + 10],
            steps: [`$\\dfrac{180^\\circ - ${v}^\\circ}{2} = ${(180 - v) / 2}^\\circ$`],
          };
        }
        const A = r.int(20, 80), B = r.int(20, 80);
        return {
          text: `$ABC$ uchburchakda $\\angle A = ${A}^\\circ$, $C$ uchidagi tashqi burchak $${A + B}^\\circ$. $\\angle B$ ni toping.`,
          answer: B,
          unit: '^\\circ',
          inputHint: 'Faqat sonni yozing',
          wrong: [180 - A - B, 180 - (A + B), A, B + 10],
          steps: [`Tashqi burchak $= \\angle A + \\angle B$`, `$\\angle B = ${A + B}^\\circ - ${A}^\\circ = ${B}^\\circ$`],
        };
      },
    },
    {
      id: 'pifagor',
      title: 'Pifagor teoremasi',
      grade: 8,
      weight: 3,
      theory: ['To‘g‘ri burchakli uchburchakda: $c^2 = a^2 + b^2$ ($c$ — gipotenuza).', 'Mashhur uchliklar: $3,4,5$; $\\;5,12,13$; $\\;8,15,17$; $\\;7,24,25$.', 'To‘g‘ri to‘rtburchak diagonali: $d = \\sqrt{a^2 + b^2}$'],
      gen: (r) => {
        const [a0, b0, c0] = r.pick(TRIPLES.slice(0, 6));
        const k = r.int(1, 3);
        const [a, b, c] = [a0 * k, b0 * k, c0 * k];
        const t = r.int(0, 3);
        if (t === 0)
          return {
            text: `To‘g‘ri burchakli uchburchakning katetlari $${a}$ va $${b}$. Gipotenuzasini toping.`,
            answer: c,
            wrong: [a + b, c + 1, Math.abs(b - a), (a + b) / 2],
            steps: [`$c = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${c}$`],
          };
        if (t === 1)
          return {
            text: `To‘g‘ri burchakli uchburchakning gipotenuzasi $${c}$, bir kateti $${a}$. Ikkinchi katetini toping.`,
            answer: b,
            wrong: [c - a, c + a, b + 1, a],
            steps: [`$b = \\sqrt{${c}^2 - ${a}^2} = \\sqrt{${c * c - a * a}} = ${b}$`],
          };
        if (t === 2)
          return {
            text: `Teng yonli uchburchakning yon tomoni $${c}$, asosi $${2 * a}$. Asosga tushirilgan balandligini toping.`,
            answer: b,
            wrong: [c - a, Math.sqrt(c * c + a * a) | 0, 2 * b, a],
            steps: [`Balandlik asosni teng ikkiga bo‘ladi: $${a}$`, `$h = \\sqrt{${c}^2 - ${a}^2} = ${b}$`],
          };
        return {
          text: `Rombning diagonallari $${2 * a}$ va $${2 * b}$. Rombning tomonini toping.`,
          answer: c,
          wrong: [a + b, 2 * c, (2 * a * 2 * b) / 2, c + 2],
          steps: [`Diagonallar kesishish nuqtasida teng ikkiga bo‘linadi va perpendikulyar: $${a}$ va $${b}$`, `$a = \\sqrt{${a}^2 + ${b}^2} = ${c}$`],
        };
      },
    },
    {
      id: 'uchburchak-yuzi',
      title: 'Uchburchak yuzi',
      grade: 8,
      weight: 3,
      theory: ['$S = \\dfrac12 a h_a$', '$S = \\dfrac12 ab\\sin C$', 'Geron: $S = \\sqrt{p(p-a)(p-b)(p-c)}$, $\\;p = \\dfrac{a+b+c}{2}$'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const [a0, b0, c0, S0] = r.pick(HERON);
          const k = r.pick([1, 1, 2]);
          const [a, b, c, S] = [a0 * k, b0 * k, c0 * k, S0 * k * k];
          const pp = (a + b + c) / 2;
          return {
            text: `Tomonlari $${a}$, $${b}$ va $${c}$ bo‘lgan uchburchak yuzini toping.`,
            answer: S,
            wrong: [(a * b) / 2, S * 2, pp * 2, S + a],
            steps: [`$p = \\dfrac{${a} + ${b} + ${c}}{2} = ${pp}$`, `$S = \\sqrt{${pp}\\cdot ${pp - a}\\cdot ${pp - b}\\cdot ${pp - c}} = \\sqrt{${S * S}} = ${S}$`],
          };
        }
        if (t === 1) {
          const a = r.int(3, 16), b = r.int(3, 16), C = r.pick([30, 150, 90]);
          const S = C === 90 ? (a * b) / 2 : (a * b) / 4;
          return {
            text: `Uchburchakning ikki tomoni $${a}$ va $${b}$, ular orasidagi burchak $${C}^\\circ$. Yuzini toping.`,
            answer: S,
            wrong: [a * b, (a * b) / 2 === S ? a * b / 4 : (a * b) / 2, S * 2, a + b],
            steps: [`$S = \\dfrac12\\cdot ${a}\\cdot ${b}\\cdot\\sin ${C}^\\circ = \\dfrac12\\cdot ${a * b}\\cdot ${C === 90 ? 1 : '\\dfrac12'} = ${fmt(S)}$`],
          };
        }
        const [a, b, c, S] = r.pick(HERON);
        const side = r.pick([a, b, c]);
        return {
          text: `Tomonlari $${a}$, $${b}$, $${c}$ bo‘lgan uchburchakning $${side}$ ga teng tomoniga tushirilgan balandligini toping.`,
          answer: (2 * S) / side,
          wrong: [S / side, S / 2, (4 * S) / side, side / 2],
          steps: [`Geron formulasi bo‘yicha $S = ${S}$`, `$h = \\dfrac{2S}{${side}} = \\dfrac{${2 * S}}{${side}} = ${fmt((2 * S) / side)}$`],
        };
      },
    },
    {
      id: 'tortburchaklar',
      title: 'To‘rtburchaklar',
      grade: 8,
      weight: 3,
      theory: ['Parallelogramm: $S = ah = ab\\sin\\alpha$', 'Romb: $S = \\dfrac{d_1d_2}{2}$', 'Trapetsiya: $S = \\dfrac{a+b}{2}\\cdot h$, o‘rta chizig‘i $m = \\dfrac{a+b}{2}$'],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 0) {
          const a = r.int(3, 20), b = a + r.int(2, 20), h = r.int(2, 12);
          return {
            text: `Trapetsiyaning asoslari $${a}$ va $${b}$, balandligi $${h}$. Yuzini toping.`,
            answer: ((a + b) / 2) * h,
            wrong: [(a + b) * h, a * b, ((b - a) / 2) * h, (a + b) / 2],
            steps: [`$S = \\dfrac{${a} + ${b}}{2}\\cdot ${h} = ${fmt(((a + b) / 2) * h)}$`],
          };
        }
        if (t === 1) {
          const a = r.int(3, 15), b = r.int(3, 15), al = r.pick([30, 150]);
          return {
            text: `Parallelogrammning tomonlari $${a}$ va $${b}$, ular orasidagi burchak $${al}^\\circ$. Yuzini toping.`,
            answer: (a * b) / 2,
            wrong: [a * b, (a * b) / 4, a + b, 2 * (a + b)],
            steps: [`$S = ab\\sin ${al}^\\circ = ${a}\\cdot ${b}\\cdot\\dfrac12 = ${fmt((a * b) / 2)}$`],
          };
        }
        if (t === 2) {
          const d1 = 2 * r.int(2, 12), d2 = 2 * r.int(2, 12);
          return {
            text: `Rombning diagonallari $${d1}$ va $${d2}$. Yuzini toping.`,
            answer: (d1 * d2) / 2,
            wrong: [d1 * d2, (d1 * d2) / 4, d1 + d2, (d1 + d2) * 2],
            steps: [`$S = \\dfrac{${d1}\\cdot ${d2}}{2} = ${(d1 * d2) / 2}$`],
          };
        }
        const a = r.int(2, 15), S = a * r.int(2, 15);
        const b = S / a;
        return {
          text: `To‘g‘ri to‘rtburchakning yuzi $${S}$, bir tomoni $${a}$. Perimetrini toping.`,
          answer: 2 * (a + b),
          wrong: [a + b, S / 2, 2 * a + b, 4 * b],
          steps: [`Ikkinchi tomon: $${S} : ${a} = ${b}$`, `$P = 2(${a} + ${b}) = ${2 * (a + b)}$`],
        };
      },
    },
    {
      id: 'aylana-doira',
      title: 'Aylana va doira',
      grade: 9,
      weight: 3,
      theory: ['Aylana uzunligi $C = 2\\pi R$, doira yuzi $S = \\pi R^2$', 'Sektor yuzi: $S = \\dfrac{\\pi R^2\\alpha}{360^\\circ}$', 'Ichki chizilgan burchak o‘zi tiralgan yoyga mos markaziy burchakning yarmiga teng.', 'To‘g‘ri burchakli uchburchak: $r = \\dfrac{a+b-c}{2}$, $\\;R = \\dfrac{c}{2}$'],
      gen: (r) => {
        const t = r.int(0, 4);
        const R = r.int(2, 12);
        if (t === 0)
          return { text: `Radiusi $${R}$ ga teng doira yuzini toping.`, answer: R * R, ...PI, wrong: [2 * R, R * R * 2, R, 4 * R * R], steps: [`$S = \\pi R^2 = ${R * R}\\pi$`] };
        if (t === 1)
          return { text: `Diametri $${2 * R}$ ga teng aylana uzunligini toping.`, answer: 2 * R, ...PI, wrong: [R, 4 * R, R * R, 4 * R * R], steps: [`$R = ${R}$, $\\;C = 2\\pi R = ${2 * R}\\pi$`] };
        if (t === 2) {
          const al = r.pick([30, 45, 60, 90, 120, 135, 150, 180, 240, 270]);
          const v = (R * R * al) / 360;
          return { text: `Radiusi $${R}$, markaziy burchagi $${al}^\\circ$ bo‘lgan sektor yuzini toping.`, answer: v, ...PI, wrong: [(2 * R * al) / 360, v * 2, R * R, (R * al) / 360], steps: [`$S = \\dfrac{\\pi\\cdot ${R}^2\\cdot ${al}^\\circ}{360^\\circ} = ${fmt(v)}\\pi$`] };
        }
        if (t === 3) {
          const c = 2 * r.int(15, 85);
          const ins = r.chance();
          return {
            text: ins ? `Markaziy burchak $${c}^\\circ$. Shu yoyga tiralgan ichki chizilgan burchakni toping.` : `Ichki chizilgan burchak $${c / 2}^\\circ$. Shu yoyga tiralgan markaziy burchakni toping.`,
            answer: ins ? c / 2 : c,
            unit: '^\\circ',
            inputHint: 'Faqat sonni yozing',
            wrong: ins ? [c, 180 - c / 2, c / 4, 90 - c / 2] : [c / 2, 180 - c, c * 2 > 360 ? 90 : c * 2, c + 10],
            steps: [ins ? `$\\dfrac{${c}^\\circ}{2} = ${c / 2}^\\circ$` : `$2\\cdot ${c / 2}^\\circ = ${c}^\\circ$`],
          };
        }
        const [a, b, c] = r.pick(TRIPLES.slice(0, 6));
        const inner = r.chance();
        return {
          text: `Katetlari $${a}$ va $${b}$ bo‘lgan to‘g‘ri burchakli uchburchakka ${inner ? 'ichki' : 'tashqi'} chizilgan aylana radiusini toping.`,
          answer: inner ? (a + b - c) / 2 : c / 2,
          wrong: inner ? [c / 2, (a + b + c) / 2, a + b - c, (a * b) / c] : [(a + b - c) / 2, c, (a + b) / 2, c / 4],
          steps: [`Gipotenuza $c = ${c}$`, inner ? `$r = \\dfrac{${a} + ${b} - ${c}}{2} = ${fmt((a + b - c) / 2)}$` : `$R = \\dfrac{c}{2} = ${fmt(c / 2)}$`],
        };
      },
    },
    {
      id: 'oxshashlik',
      title: 'O‘xshash uchburchaklar',
      grade: 8,
      weight: 2,
      theory: ['O‘xshash uchburchaklarda mos tomonlar nisbati $k$ (o‘xshashlik koeffitsiyenti).', 'Perimetrlar nisbati $k$, yuzlar nisbati $k^2$.', 'Uchburchak o‘rta chizig‘i asosga parallel va uning yarmiga teng.'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const m = r.int(1, 4), n = m + r.int(1, 3), S1 = m * m * r.int(1, 6);
          return {
            text: `Ikki o‘xshash uchburchakning mos tomonlari $${m}$ va $${n}$ ga teng. Kichik uchburchak yuzi $${S1}$. Katta uchburchak yuzini toping.`,
            answer: (S1 * n * n) / (m * m),
            wrong: [(S1 * n) / m, S1 * n, S1 + n * n, (S1 * n * n) / m],
            steps: [`$k = \\dfrac{${n}}{${m}}$, yuzlar nisbati $k^2 = ${fmt((n * n) / (m * m))}$`, `$S_2 = ${S1}\\cdot ${fmt((n * n) / (m * m))} = ${fmt((S1 * n * n) / (m * m))}$`],
          };
        }
        if (t === 1) {
          const m = r.int(1, 6), n = r.int(1, 6), k = r.int(1, 5);
          const AC = (m + n) * k;
          return {
            text: `$ABC$ uchburchakda $DE \\parallel AC$ ($D \\in AB$, $E \\in BC$). $BD = ${m}$, $DA = ${n}$, $AC = ${AC}$. $DE$ ni toping.`,
            answer: m * k,
            wrong: [n * k, AC / 2, (AC * m) / n, AC - m],
            steps: [`$\\triangle DBE \\sim \\triangle ABC$, $\\;\\dfrac{DE}{AC} = \\dfrac{BD}{BA} = \\dfrac{${m}}{${m + n}}$`, `$DE = ${AC}\\cdot\\dfrac{${m}}{${m + n}} = ${m * k}$`],
          };
        }
        const P = 2 * r.int(8, 60);
        return {
          text: `Uchburchak perimetri $${P}$. Uning o‘rta chiziqlaridan tuzilgan uchburchak perimetrini toping.`,
          answer: P / 2,
          wrong: [P / 4, P, P / 3, P * 2],
          steps: [`Har bir o‘rta chiziq mos tomonning yarmiga teng, demak perimetr $${P} : 2 = ${P / 2}$`],
        };
      },
    },
    {
      id: 'kopburchaklar',
      title: 'Ko‘pburchaklar',
      grade: 8,
      weight: 1,
      theory: ['Qavariq $n$-burchak ichki burchaklari yig‘indisi: $180^\\circ(n-2)$', 'Muntazam $n$-burchak burchagi: $\\dfrac{180^\\circ(n-2)}{n}$; tashqi burchaklar yig‘indisi $360^\\circ$', 'Diagonallar soni: $\\dfrac{n(n-3)}{2}$'],
      gen: (r) => {
        const t = r.int(0, 3);
        const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]);
        if (t === 0)
          return { text: `Qavariq $${n}$-burchak ichki burchaklari yig‘indisini toping.`, answer: 180 * (n - 2), unit: '^\\circ', inputHint: 'Faqat sonni yozing', wrong: [180 * n, 180 * (n - 1), 360, 90 * n], steps: [`$180^\\circ(${n} - 2) = ${180 * (n - 2)}^\\circ$`] };
        if (t === 1)
          return { text: `Muntazam $${n}$-burchakning ichki burchagini toping.`, answer: 180 - 360 / n, unit: '^\\circ', inputHint: 'Faqat sonni yozing', wrong: [360 / n, 180 / n, 180 - 180 / n, 90], steps: [`$\\dfrac{180^\\circ(${n}-2)}{${n}} = ${180 - 360 / n}^\\circ$`] };
        if (t === 2)
          return { text: `Muntazam ko‘pburchakning ichki burchagi $${180 - 360 / n}^\\circ$. Uning tomonlari sonini toping.`, answer: n, wrong: [n + 1, n - 1, 360 / n, 2 * n], steps: [`Tashqi burchak $180^\\circ - ${180 - 360 / n}^\\circ = ${360 / n}^\\circ$`, `$n = 360^\\circ : ${360 / n}^\\circ = ${n}$`] };
        return { text: `Qavariq $${n}$-burchakning nechta diagonali bor?`, answer: (n * (n - 3)) / 2, wrong: [n * (n - 3), (n * (n - 1)) / 2, n - 3, n * 2], steps: [`$\\dfrac{${n}(${n} - 3)}{2} = ${(n * (n - 3)) / 2}$`] };
      },
    },
    {
      id: 'vektorlar',
      title: 'Vektorlar',
      grade: 9,
      weight: 2,
      theory: ['$\\vec a(x_1;y_1)$, $\\vec b(x_2;y_2)$: $\\;\\vec a\\cdot\\vec b = x_1x_2 + y_1y_2$', '$|\\vec a| = \\sqrt{x_1^2 + y_1^2}$', 'Perpendikulyar: $\\vec a\\cdot\\vec b = 0$; kollinear: $\\dfrac{x_1}{x_2} = \\dfrac{y_1}{y_2}$'],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 0) {
          const [x1, y1, x2, y2] = [r.int(-6, 6), r.int(-6, 6), r.int(-6, 6), r.int(-6, 6)];
          return { text: `$\\vec a(${x1};${y1})$ va $\\vec b(${x2};${y2})$ vektorlarning skalyar ko‘paytmasini toping.`, answer: x1 * x2 + y1 * y2, wrong: [x1 * y2 + y1 * x2, x1 * x2 - y1 * y2, x1 + x2 + y1 + y2, -(x1 * x2 + y1 * y2)], steps: [`$${x1}\\cdot ${p(x2)} + ${p(y1)}\\cdot ${p(y2)} =${x1 * x2 + y1 * y2}$`] };
        }
        if (t === 1) {
          const [a, b, c] = r.pick(TRIPLES.slice(0, 6));
          const [x, y] = [a * r.sign(), b * r.sign()];
          return { text: `$\\vec a(${x};${y})$ vektor uzunligini toping.`, answer: c, wrong: [Math.abs(x) + Math.abs(y), c * c, c + 1, Math.abs(x - y)], steps: [`$|\\vec a| = \\sqrt{${p(x)}^2 + ${p(y)}^2} = \\sqrt{${c * c}} = ${c}$`] };
        }
        if (t === 2) {
          const x2 = r.nz(-4, 4), m = r.int(-6, 6), y1 = r.nz(-4, 4);
          const y2n = -(m * x2) / y1;
          if (!Number.isInteger(y2n)) {
            // fall back to collinear
          } else
            return { text: `$\\vec a(m;${y1})$ va $\\vec b(${x2};${y2n})$ vektorlar perpendikulyar. $m$ ni toping.`, answer: m, wrong: [-m, m + 1, (y1 * x2) / (y2n || 1), y2n], steps: [`$\\vec a\\cdot\\vec b = ${x2}m + ${p(y1)}\\cdot ${p(y2n)} = 0$`, `$${x2}m = ${-(y1 * y2n)} \\Rightarrow m = ${m}$`] };
        }
        const k = r.nz(-3, 3), x1 = r.nz(-4, 4), y1 = r.nz(-4, 4);
        return { text: `$\\vec a(${x1};m)$ va $\\vec b(${k * x1};${k * y1})$ vektorlar kollinear. $m$ ni toping.`, answer: y1, wrong: [-y1, k * y1, x1, y1 + k], steps: [`$\\dfrac{${x1}}{${k * x1}} = \\dfrac{m}{${k * y1}} \\Rightarrow m = \\dfrac{${k * y1}}{${k}} = ${y1}$`] };
      },
    },
    {
      id: 'koordinatalar',
      title: 'Koordinatalar usuli',
      grade: 9,
      weight: 2,
      theory: ['Masofa: $AB = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$', 'O‘rta nuqta: $\\left(\\dfrac{x_1 + x_2}{2};\\dfrac{y_1 + y_2}{2}\\right)$', 'Aylana: $(x - a)^2 + (y - b)^2 = R^2$, markaz $(a;b)$'],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 0) {
          const [a, b, c] = r.pick(TRIPLES.slice(0, 6));
          const x1 = r.int(-5, 5), y1 = r.int(-5, 5), x2 = x1 + a * r.sign(), y2 = y1 + b * r.sign();
          return { text: `$A(${x1};${y1})$ va $B(${x2};${y2})$ nuqtalar orasidagi masofani toping.`, answer: c, wrong: [a + b, c * c, c + 1, Math.abs(x2 + y2 - x1 - y1)], steps: [`$AB = \\sqrt{${p(x2 - x1)}^2 + ${p(y2 - y1)}^2} = \\sqrt{${c * c}} = ${c}$`] };
        }
        if (t === 1) {
          const x1 = r.int(-8, 8), y1 = r.int(-8, 8), x2 = r.int(-8, 8), y2 = r.int(-8, 8);
          const s = (x1 + x2) / 2 + (y1 + y2) / 2;
          return { text: `$A(${x1};${y1})$ va $B(${x2};${y2})$ kesma o‘rtasi $M(x;y)$. $x + y$ ni toping.`, answer: s, wrong: [s * 2, x1 + y1, s + 1, -s], steps: [`$M\\left(${fmt((x1 + x2) / 2)};\\,${fmt((y1 + y2) / 2)}\\right)$`, `$x + y = ${fmt(s)}$`] };
        }
        if (t === 2) {
          const a = r.int(-5, 5), b = r.int(-5, 5), R = r.int(1, 9);
          const D = -2 * a, E = -2 * b, F = a * a + b * b - R * R;
          const lin = (c: number, v: string) => (c === 0 ? '' : ` ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}`);
          return { text: `$x^2 + y^2${lin(D, 'x')}${lin(E, 'y')}${F ? ` ${F < 0 ? '-' : '+'} ${Math.abs(F)}` : ''} = 0$ aylana radiusini toping.`, answer: R, wrong: [R * R, R + 1, Math.abs(F) || 2, a + b], steps: [`To‘la kvadrat ajratamiz: $(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})^2 + (y ${b < 0 ? '+' : '-'} ${Math.abs(b)})^2 = ${R * R}$`, `$R = ${R}$`] };
        }
        const ax = r.int(-6, 6), ay = r.int(-6, 6), mx = r.int(-5, 5), my = r.int(-5, 5);
        const bx = 2 * mx - ax, by = 2 * my - ay;
        return { text: `$A(${ax};${ay})$ nuqtaga $M(${mx};${my})$ nuqtaga nisbatan simmetrik $B(x;y)$ nuqta topilsin. $x + y$ ni toping.`, answer: bx + by, wrong: [ax + ay, mx + my, -(bx + by), (ax + mx + ay + my) / 2], steps: [`$M$ — $AB$ ning o‘rtasi: $x = 2\\cdot ${p(mx)} - ${p(ax)} = ${bx}$, $\\;y = 2\\cdot ${p(my)} - ${p(ay)} = ${by}$`, `$x + y = ${bx + by}$`] };
      },
    },
  ],
};
