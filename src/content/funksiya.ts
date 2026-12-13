import type { Section } from './types';
import { fmt, p, poly, lin } from '../lib/math';

export const funksiya: Section = {
  id: 'funk',
  title: 'Funksiyalar va analiz',
  icon: '📈',
  color: '#10B981',
  topics: [
    {
      id: 'chiziqli-funksiya',
      title: 'Chiziqli funksiya',
      grade: 7,
      weight: 2,
      theory: ['$y = kx + b$: $k$ — burchak koeffitsiyenti, $b$ — $Oy$ o‘qini kesish nuqtasi.', '$(x_1;y_1)$, $(x_2;y_2)$ nuqtalardan o‘tsa: $k = \\dfrac{y_2 - y_1}{x_2 - x_1}$', 'Ikki to‘g‘ri chiziq kesishishi: $k_1x + b_1 = k_2x + b_2$ ni yeching.'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t < 2) {
          const k = r.nz(-5, 5), b = r.int(-9, 9);
          const x1 = r.int(-5, 3), x2 = x1 + r.int(1, 5);
          const y1 = k * x1 + b, y2 = k * x2 + b;
          const askK = t === 0;
          return {
            text: `$y = kx + b$ funksiya grafigi $A(${x1};${y1})$ va $B(${x2};${y2})$ nuqtalardan o‘tadi. $${askK ? 'k' : 'b'}$ ni toping.`,
            answer: askK ? k : b,
            wrong: askK ? [-k, (x2 - x1) / (y2 - y1) || 2, y2 - y1, k + 1] : [-b, k, y1, b + k],
            steps: [`$k = \\dfrac{${y2} - ${p(y1)}}{${x2} - ${p(x1)}} = \\dfrac{${y2 - y1}}{${x2 - x1}} = ${k}$`, `$b = y_1 - kx_1 = ${y1} - ${p(k)}\\cdot ${p(x1)} = ${b}$`],
          };
        }
        const x0 = r.int(-5, 5), y0 = r.int(-8, 8);
        let k1 = r.nz(-4, 4), k2 = r.nz(-4, 4);
        while (k1 === k2) k2 = r.nz(-4, 4);
        const b1 = y0 - k1 * x0, b2 = y0 - k2 * x0;
        return {
          text: `$y = ${lin(k1, b1)}$ va $y = ${lin(k2, b2)}$ to‘g‘ri chiziqlar $(x_0;y_0)$ nuqtada kesishadi. $x_0 + y_0$ ni toping.`,
          answer: x0 + y0,
          wrong: [x0 - y0, x0 * y0, -x0 - y0, y0],
          steps: [`$${lin(k1, b1)} = ${lin(k2, b2)} \\Rightarrow ${poly([k1 - k2, 0])} = ${b2 - b1} \\Rightarrow x_0 = ${x0}$`, `$y_0 = ${k1}\\cdot ${p(x0)} ${b1 < 0 ? '-' : '+'} ${Math.abs(b1)} = ${y0}$`, `$x_0 + y_0 = ${x0 + y0}$`],
        };
      },
    },
    {
      id: 'kvadrat-funksiya',
      title: 'Kvadrat funksiya (parabola)',
      grade: 8,
      weight: 3,
      theory: ['$y = ax^2 + bx + c$ — parabola, $a>0$: tarmoqlari yuqoriga.', 'Uchi: $x_0 = -\\dfrac{b}{2a}$, $\\;y_0 = y(x_0)$', '$a>0$ — eng kichik qiymat $y_0$; $\\;a<0$ — eng katta qiymat $y_0$.'],
      gen: (r) => {
        const a = r.pick([1, 2, -1, -2]), x0 = r.int(-5, 5), y0 = r.int(-9, 9);
        const b = -2 * a * x0, c = a * x0 * x0 + y0;
        const f = poly([a, b, c]);
        const st = [`$x_0 = -\\dfrac{b}{2a} = -\\dfrac{${b}}{${2 * a}} = ${x0}$`, `$y_0 = y(${x0}) = ${y0}$`];
        if (r.chance())
          return {
            text: `$y = ${f}$ funksiyaning eng ${a > 0 ? 'kichik' : 'katta'} qiymatini toping.`,
            answer: y0,
            wrong: [x0, c, -y0, y0 + a],
            steps: [...st, `$a ${a > 0 ? '>' : '<'} 0$, demak eng ${a > 0 ? 'kichik' : 'katta'} qiymat $${y0}$`],
          };
        return {
          text: `$y = ${f}$ parabola uchining koordinatalari yig‘indisini toping.`,
          answer: x0 + y0,
          wrong: [x0 - y0, -x0 + y0, c + x0, x0 * y0],
          steps: [...st, `$x_0 + y_0 = ${x0 + y0}$`],
        };
      },
    },
    {
      id: 'aniqlanish-sohasi',
      title: 'Aniqlanish sohasi',
      grade: 9,
      weight: 2,
      theory: ['$\\sqrt{f(x)}$: $f(x) \\ge 0$', '$\\dfrac{1}{f(x)}$: $f(x) \\ne 0$; $\\;\\dfrac{1}{\\sqrt{f(x)}}$: $f(x) > 0$', '$\\log_a f(x)$: $f(x) > 0$'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const a = r.int(1, 9), b = r.int(-a + 1, 8);
          return {
            text: `$y = \\sqrt{${a} - x} + \\sqrt{${lin(1, b)}}$ funksiyaning aniqlanish sohasiga tegishli butun sonlar nechta?`,
            answer: a + b + 1,
            wrong: [a + b, a + b + 2, a - b, a + b - 1],
            steps: [`$${a} - x \\ge 0 \\Rightarrow x \\le ${a}$; $\\;${lin(1, b)} \\ge 0 \\Rightarrow x \\ge ${-b}$`, `$D(y) = [${-b};\\, ${a}]$, butun sonlar: $${a} - (${-b}) + 1 = ${a + b + 1}$ ta`],
          };
        }
        if (t === 1) {
          const a = r.int(1, 9), b = r.int(-a + 1, 8);
          return {
            text: `$y = \\sqrt{${a} - x} + \\dfrac{5}{\\sqrt{${lin(1, b)}}}$ funksiyaning aniqlanish sohasiga tegishli butun sonlar nechta?`,
            answer: a + b,
            wrong: [a + b + 1, a + b - 1, a - b, a + b + 2],
            steps: [`$x \\le ${a}$ va $${lin(1, b)} > 0 \\Rightarrow x > ${-b}$`, `$D(y) = (${-b};\\, ${a}]$, butun sonlar: $${a + b}$ ta`],
          };
        }
        const r1 = r.int(-6, 3), r2 = r1 + r.int(2, 7);
        return {
          text: `$y = \\sqrt{${poly([-1, r1 + r2, -r1 * r2])}}$ funksiyaning aniqlanish sohasiga tegishli butun sonlar nechta?`,
          answer: r2 - r1 + 1,
          wrong: [r2 - r1, r2 - r1 - 1, r2 + r1, r2 - r1 + 2],
          steps: [`$${poly([-1, r1 + r2, -r1 * r2])} \\ge 0 \\iff ${poly([1, -(r1 + r2), r1 * r2])} \\le 0$`, `Ildizlar $${r1}$ va $${r2}$, yechim $[${r1};\\,${r2}]$ — $${r2 - r1 + 1}$ ta butun son`],
        };
      },
    },
    {
      id: 'funksiya-qiymati',
      title: 'Funksiya qiymati va murakkab funksiya',
      grade: 9,
      weight: 1,
      theory: ['$f(g(x))$: avval $g(x)$ ni hisoblang, natijani $f$ ga qo‘ying.', '$f(x+1)$ — $x$ o‘rniga $x+1$ qo‘yiladi.'],
      gen: (r) => {
        const a = r.nz(-4, 4), b = r.int(-6, 6), c = r.int(-6, 6), k = r.int(-3, 4);
        const f = (x: number) => a * x + b, g = (x: number) => x * x + c;
        if (r.chance()) {
          const gk = g(k);
          return {
            text: `$f(x) = ${lin(a, b)}$, $\\;g(x) = ${poly([1, 0, c])}$. $f(g(${k}))$ ni toping.`,
            answer: f(gk),
            wrong: [g(f(k)), f(k) * g(k), f(k) + g(k), f(gk) + a],
            steps: [`$g(${k}) = ${p(k)}^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${gk}$`, `$f(${gk}) = ${a}\\cdot ${p(gk)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${f(gk)}$`],
          };
        }
        const fk = f(k);
        return {
          text: `$f(x) = ${lin(a, b)}$, $\\;g(x) = ${poly([1, 0, c])}$. $g(f(${k}))$ ni toping.`,
          answer: g(fk),
          wrong: [f(g(k)), fk * fk, g(k) + fk, g(fk) - 2 * c],
          steps: [`$f(${k}) = ${fk}$`, `$g(${fk}) = ${p(fk)}^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${g(fk)}$`],
        };
      },
    },
    {
      id: 'hosila',
      title: 'Hosila',
      grade: 10,
      weight: 3,
      theory: ['$(x^n)\' = nx^{n-1}$, $\\;(C)\' = 0$, $\\;(kx)\' = k$', '$(u\\pm v)\' = u\' \\pm v\'$, $\\;(uv)\' = u\'v + uv\'$', '$((kx+b)^n)\' = nk(kx+b)^{n-1}$', 'Urinma burchak koeffitsiyenti: $k = f\'(x_0)$. Ekstremum: $f\'(x) = 0$.'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const a = r.int(-3, 3), b = r.int(-5, 5), c = r.int(-9, 9), d = r.int(-9, 9), x0 = r.int(-3, 3);
          const val = 3 * a * x0 * x0 + 2 * b * x0 + c;
          const f = poly([a, b, c, d]);
          return {
            text: `$f(x) = ${f}$ bo‘lsa, $f'(${x0})$ ni toping.`,
            answer: val,
            wrong: [a * x0 ** 3 + b * x0 * x0 + c * x0 + d, a * x0 * x0 + b * x0 + c, val + d, -val],
            steps: [`$f'(x) = ${poly([3 * a, 2 * b, c])}$`, `$f'(${x0}) = ${val}$`],
          };
        }
        if (t === 1) {
          const k = r.int(1, 3), b = r.int(-3, 3), n = r.int(2, 4), x0 = r.int(-1, 2);
          const inner = k * x0 + b;
          const val = n * k * inner ** (n - 1);
          return {
            text: `$f(x) = (${lin(k, b)})^{${n}}$ bo‘lsa, $f'(${x0})$ ni toping.`,
            answer: val,
            wrong: [n * inner ** (n - 1), inner ** n, val * k, val + 1],
            steps: [
              `$f'(x) = ${n}\\cdot ${k}(${lin(k, b)})${n - 1 > 1 ? `^{${n - 1}}` : ''}$`,
              `$f'(${x0}) = ${n * k}\\cdot ${p(inner)}${n - 1 > 1 ? `^{${n - 1}}` : ''} = ${val}$`,
            ],
          };
        }
        const q = r.int(1, 4);
        return {
          text: `$f(x) = ${poly([1, 0, -3 * q * q, 0])}$ funksiyaning minimum nuqtasini toping.`,
          answer: q,
          wrong: [-q, q * q, 0, -2 * q ** 3],
          steps: [`$f'(x) = 3x^2 - ${3 * q * q} = 0 \\Rightarrow x = \\pm ${q}$`, `$f'$ ishorasi: $+\\ -\\ +$; $x = ${q}$ da minusdan plusga o‘tadi — minimum nuqta.`],
        };
      },
    },
    {
      id: 'integral',
      title: 'Boshlang‘ich funksiya va integral',
      grade: 11,
      weight: 2,
      theory: ['$\\int x^n dx = \\dfrac{x^{n+1}}{n+1} + C$', 'Nyuton–Leybnits: $\\int_a^b f(x)dx = F(b) - F(a)$', 'Egri chiziqli trapetsiya yuzi: $S = \\int_a^b f(x)dx$ $(f \\ge 0)$'],
      gen: (r) => {
        const a = r.int(-1, 1), b = a + r.int(1, 3);
        const P = r.pick([0, 3, 6, -3]), Q = r.pick([0, 2, 4, -2]), R = r.int(-3, 5);
        const F = (x: number) => (P / 3) * x ** 3 + (Q / 2) * x * x + R * x;
        const val = F(b) - F(a);
        if (P === 0 && Q === 0 && R === 0) {
          return {
            text: `$y = x^2$, $\\;y = 0$ va $x = ${b + 1}$ chiziqlar bilan chegaralangan shakl yuzini toping.`,
            answer: (b + 1) ** 3 / 3,
            wrong: [(b + 1) ** 2 / 2, (b + 1) ** 3, (b + 1) ** 2, (b + 1) ** 3 / 2],
            steps: [`$S = \\int_0^{${b + 1}} x^2dx = \\dfrac{x^3}{3}\\Big|_0^{${b + 1}} = ${fmt((b + 1) ** 3 / 3)}$`],
          };
        }
        return {
          text: `Hisoblang: $\\displaystyle\\int_{${a}}^{${b}} (${poly([P, Q, R])})\\,dx$`,
          answer: val,
          wrong: [F(b), val * 2, -val, F(b) + F(a)],
          steps: [`$F(x) = ${poly([P / 3, Q / 2, R, 0])}$`, `$F(${b}) - F(${a}) = ${fmt(F(b))} - ${p(fmt(F(a)))} = ${fmt(val)}$`],
        };
      },
    },
  ],
};
