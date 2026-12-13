import type { Section } from './types';
import { gcd, lcm, fr, fadd, fsub, fmul, fdiv, fval, ftex, fmt, p } from '../lib/math';

export const arifmetika: Section = {
  id: 'arif',
  title: 'Arifmetika',
  icon: '🔢',
  color: '#3B82F6',
  topics: [
    {
      id: 'ekub-ekuk',
      title: 'EKUB va EKUK',
      grade: 5,
      weight: 2,
      theory: [
        'EKUB — ikkala sonni ham bo‘ladigan eng katta son.',
        'EKUK — ikkala songa ham bo‘linadigan eng kichik son.',
        '$\\text{EKUB}(a;b)\\cdot\\text{EKUK}(a;b) = a\\cdot b$',
        'Sonlarni tub ko‘paytuvchilarga ajrating: EKUB — umumiy ko‘paytuvchilar, EKUK — barcha ko‘paytuvchilar (eng katta darajada).',
      ],
      gen: (r) => {
        const g = r.int(2, 12);
        let m = 0, n = 0;
        while (m === n || gcd(m, n) !== 1) {
          m = r.int(2, 9);
          n = r.int(2, 9);
        }
        const a = g * m, b = g * n, L = g * m * n;
        const base = `$${a} = ${g}\\cdot ${m}$, $${b} = ${g}\\cdot ${n}$, $${m}$ va $${n}$ o‘zaro tub, demak EKUB$(${a};${b}) = ${g}$.`;
        const t = r.int(0, 2);
        if (t === 0)
          return {
            text: `$${a}$ va $${b}$ sonlarining eng katta umumiy bo‘luvchisini (EKUB) toping.`,
            answer: g,
            wrong: [L, g * 2, m * n, Math.min(a, b)],
            steps: [base],
          };
        if (t === 1)
          return {
            text: `$${a}$ va $${b}$ sonlarining eng kichik umumiy karralisini (EKUK) toping.`,
            answer: L,
            wrong: [g, a * b, L * 2, g * m],
            steps: [base, `EKUK $= \\dfrac{a\\cdot b}{\\text{EKUB}} = \\dfrac{${a}\\cdot ${b}}{${g}} = ${L}$.`],
          };
        return {
          text: `EKUB$(${a};${b})$ + EKUK$(${a};${b})$ ni hisoblang.`,
          answer: g + L,
          wrong: [a * b, L, g + a * b, g * L],
          steps: [base, `EKUK $= \\dfrac{${a}\\cdot ${b}}{${g}} = ${L}$.`, `$${g} + ${L} = ${g + L}$.`],
        };
      },
    },
    {
      id: 'kasrlar',
      title: 'Oddiy kasrlar bilan amallar',
      grade: 5,
      weight: 2,
      theory: [
        '$\\dfrac{a}{b} \\pm \\dfrac{c}{d} = \\dfrac{ad \\pm bc}{bd}$ (umumiy maxrajga keltiring)',
        '$\\dfrac{a}{b}\\cdot\\dfrac{c}{d} = \\dfrac{ac}{bd}$',
        '$\\dfrac{a}{b} : \\dfrac{c}{d} = \\dfrac{a}{b}\\cdot\\dfrac{d}{c}$',
        'Javobni qisqartirishni unutmang!',
      ],
      gen: (r) => {
        const b = r.int(2, 9), d = r.int(2, 9);
        let A = fr(1, 1), C = fr(1, 1);
        while (A.d === 1) A = fr(r.int(1, 2 * b - 1), b);
        while (C.d === 1) C = fr(r.int(1, 2 * d - 1), d);
        const op = r.pick(['+', '-', '\\cdot', ':'] as const);
        const res = op === '+' ? fadd(A, C) : op === '-' ? fsub(A, C) : op === '\\cdot' ? fmul(A, C) : fdiv(A, C);
        const steps: string[] = [];
        if (op === '+' || op === '-') {
          const L = lcm(A.d, C.d);
          steps.push(`Umumiy maxraj: EKUK$(${A.d};${C.d}) = ${L}$.`);
          steps.push(
            `$\\dfrac{${A.n * (L / A.d)}}{${L}} ${op} \\dfrac{${C.n * (L / C.d)}}{${L}} = \\dfrac{${op === '+' ? A.n * (L / A.d) + C.n * (L / C.d) : A.n * (L / A.d) - C.n * (L / C.d)}}{${L}} = ${ftex(res)}$`,
          );
        } else if (op === '\\cdot') {
          steps.push(`Suratni suratga, maxrajni maxrajga ko‘paytiramiz: $\\dfrac{${A.n}\\cdot ${C.n}}{${A.d}\\cdot ${C.d}} = ${ftex(res)}$`);
        } else {
          steps.push(`Bo‘lish — teskari kasrga ko‘paytirish: $${ftex(A)}\\cdot ${ftex(fr(C.d, C.n))} = ${ftex(res)}$`);
        }
        const wrongNaive = fr(A.n + C.n, A.d + C.d);
        return {
          text: `Hisoblang: $${ftex(A)} ${op} ${ftex(C)}$`,
          answer: fval(res),
          wrong: [fval(wrongNaive), fval(fmul(A, C)) + 1, fval(res) * 2, -fval(res)],
          steps,
        };
      },
    },
    {
      id: 'foizlar',
      title: 'Foizlar',
      grade: 6,
      weight: 3,
      theory: [
        '$1\\% = \\dfrac{1}{100}$ qism.',
        '$a$ sonning $p\\%$ i: $\\dfrac{a\\cdot p}{100}$',
        '$p\\%$ i $b$ ga teng son: $\\dfrac{b\\cdot 100}{p}$',
        '$p\\%$ ga oshirilsa: $a\\cdot(1+\\tfrac{p}{100})$; kamaytirilsa: $a\\cdot(1-\\tfrac{p}{100})$',
      ],
      gen: (r) => {
        const pc = r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]);
        const X = 20 * r.int(2, 30);
        const part = (X * pc) / 100;
        const t = r.int(0, 3);
        if (t === 0)
          return {
            text: `$${X}$ ning $${pc}\\%$ ini toping.`,
            answer: part,
            wrong: [X - part, X / pc, part * 10, X + part],
            steps: [`$${X}\\cdot\\dfrac{${pc}}{100} = ${fmt(part)}$`],
          };
        if (t === 1)
          return {
            text: `Qaysi sonning $${pc}\\%$ i $${fmt(part)}$ ga teng?`,
            answer: X,
            wrong: [(part * pc) / 100, part + pc, X / 2, X + part],
            steps: [`$x\\cdot\\dfrac{${pc}}{100} = ${fmt(part)}$`, `$x = \\dfrac{${fmt(part)}\\cdot 100}{${pc}} = ${X}$`],
          };
        if (t === 2) {
          const price = 1000 * r.int(10, 90);
          const q = r.pick([10, 20, 25, 50]);
          const fin = price * (1 + q / 100) * (1 - q / 100);
          return {
            text: `Mahsulot narxi $${price}$ so‘m edi. Narx avval $${q}\\%$ ga oshirildi, so‘ng $${q}\\%$ ga kamaytirildi. Yangi narxni toping.`,
            answer: fin,
            wrong: [price, price * (1 - q / 100), price * (1 + q / 100), fin + 1000],
            steps: [
              `Oshgandan keyin: $${price}\\cdot ${fmt(1 + q / 100)} = ${fmt(price * (1 + q / 100))}$`,
              `Kamaygandan keyin: $${fmt(price * (1 + q / 100))}\\cdot ${fmt(1 - q / 100)} = ${fmt(fin)}$`,
              'Diqqat: narx avvalgi qiymatga qaytmaydi!',
            ],
          };
        }
        return {
          text: `$${fmt(part)}$ soni $${X}$ ning necha foizini tashkil qiladi?`,
          answer: pc,
          wrong: [100 - pc, pc / 10, (X / part) || 1, pc * 2],
          steps: [`$\\dfrac{${fmt(part)}}{${X}}\\cdot 100\\% = ${pc}\\%$`],
          unit: '\\%',
        };
      },
    },
    {
      id: 'proporsiya',
      title: 'Nisbat va proporsiya',
      grade: 6,
      weight: 2,
      theory: [
        'Proporsiya: $a : b = c : d \\iff a\\cdot d = b\\cdot c$',
        '$N$ ni $m : n$ nisbatda bo‘lish: $N\\cdot\\dfrac{m}{m+n}$ va $N\\cdot\\dfrac{n}{m+n}$',
        'To‘g‘ri proporsional: biri necha marta oshsa, ikkinchisi ham shuncha oshadi.',
      ],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const a = r.int(2, 9), c = r.int(2, 9);
          const x = a * r.int(1, 9);
          const b = (x * c) / a;
          return {
            text: `Proporsiyadan $x$ ni toping: $x : ${a} = ${b} : ${c}$`,
            answer: x,
            wrong: [(b * c) / a, (a * c) / b, x + a, b],
            steps: [`Chetki hadlar ko‘paytmasi o‘rta hadlar ko‘paytmasiga teng: $x\\cdot ${c} = ${a}\\cdot ${b}$`, `$x = \\dfrac{${a * b}}{${c}} = ${x}$`],
          };
        }
        if (t === 1) {
          let m = r.int(1, 7), n = r.int(1, 7);
          while (m === n) n = r.int(1, 7);
          const k = r.int(3, 20);
          const N = (m + n) * k;
          return {
            text: `$${N}$ sonini $${m} : ${n}$ nisbatda bo‘ling. Katta bo‘lakni toping.`,
            answer: Math.max(m, n) * k,
            wrong: [Math.min(m, n) * k, N / 2, k, N - k],
            steps: [`Jami $${m} + ${n} = ${m + n}$ qism, bir qism $= ${N} : ${m + n} = ${k}$.`, `Katta bo‘lak: $${Math.max(m, n)}\\cdot ${k} = ${Math.max(m, n) * k}$`],
          };
        }
        const unit = 1000 * r.int(5, 40);
        const k1 = r.int(2, 6), k2 = r.int(3, 12);
        return {
          text: `$${k1}$ kg olma $${unit * k1}$ so‘m turadi. Shunday olmaning $${k2}$ kilogrammi necha so‘m turadi?`,
          answer: unit * k2,
          wrong: [unit * k1 * k2, unit * (k2 - 1), unit * k2 + unit, unit],
          steps: [`1 kg narxi: $${unit * k1} : ${k1} = ${unit}$ so‘m.`, `$${k2}$ kg: $${unit}\\cdot ${k2} = ${unit * k2}$ so‘m.`],
        };
      },
    },
    {
      id: 'daraja-ildiz',
      title: 'Daraja va ildizlar',
      grade: 8,
      weight: 3,
      theory: [
        '$a^m\\cdot a^n = a^{m+n}$, $\\quad a^m : a^n = a^{m-n}$, $\\quad (a^m)^n = a^{mn}$',
        '$a^0 = 1$, $\\quad a^{-n} = \\dfrac{1}{a^n}$, $\\quad a^{\\frac{m}{n}} = \\sqrt[n]{a^m}$',
        '$\\sqrt{a}\\cdot\\sqrt{b} = \\sqrt{ab}$, $\\quad \\sqrt{a^2} = |a|$',
      ],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 0) {
          const a = r.pick([2, 3, 5]);
          const m = r.int(2, 9), n = r.int(2, 9);
          const e = r.int(0, a === 2 ? 5 : 3);
          const k = m + n - e;
          return {
            text: `Hisoblang: $\\dfrac{${a}^{${m}}\\cdot ${a}^{${n}}}{${a}^{${k}}}$`,
            answer: a ** e,
            wrong: [a ** (e + 1), a * e, a ** Math.max(0, e - 1), e],
            steps: [`$${a}^{${m}+${n}-${k}} = ${a}^{${e}} = ${a ** e}$`],
          };
        }
        if (t === 1) {
          const s = r.pick([2, 3, 5, 6, 7]);
          const a = r.int(1, 5), b = r.int(2, 6);
          const u = s * a * a, v = s * b * b;
          return {
            text: `Hisoblang: $\\sqrt{${u}}\\cdot\\sqrt{${v}}$`,
            answer: s * a * b,
            wrong: [a * b, s * a * b * 2, u + v, s + a * b],
            steps: [`$\\sqrt{${u}\\cdot ${v}} = \\sqrt{${u * v}} = ${s * a * b}$`],
          };
        }
        if (t === 2) {
          const c = r.int(2, 5), q = c > 3 ? 2 : r.pick([2, 3]), pw = r.int(1, q === 2 ? 3 : 2);
          const base = c ** q;
          return {
            text: `Hisoblang: $${base}^{\\frac{${pw}}{${q}}}$`,
            answer: c ** pw,
            wrong: [(base * pw) / q, c, c ** (pw + 1), base ** pw],
            steps: [`$${base} = ${c}^{${q}}$, demak $(${c}^{${q}})^{\\frac{${pw}}{${q}}} = ${c}^{${pw}} = ${c ** pw}$`],
          };
        }
        const a = r.int(2, 5), n = r.int(2, 3);
        const b = r.int(2, 4);
        return {
          text: `Hisoblang: $\\left(\\dfrac{1}{${a}}\\right)^{-${n}} - ${b}^{0}$`,
          answer: a ** n - 1,
          wrong: [a ** n, -(a ** n) - 1, 1 / a ** n - 1, a ** n - b],
          steps: [`$\\left(\\dfrac{1}{${a}}\\right)^{-${n}} = ${a}^{${n}} = ${a ** n}$, $\\;${b}^0 = 1$`, `$${a ** n} - 1 = ${a ** n - 1}$`],
        };
      },
    },
    {
      id: 'ifodalar',
      title: 'Sonli ifodalar va amallar tartibi',
      grade: 5,
      weight: 1,
      theory: [
        'Tartib: qavslar → daraja → ko‘paytirish/bo‘lish (chapdan o‘ngga) → qo‘shish/ayirish.',
        'Manfiy son ko‘paytirilsa ishorasiga e’tibor bering: $(-)\\cdot(-) = (+)$.',
      ],
      gen: (r) => {
        if (r.chance()) {
          const a = r.int(5, 40), b = r.int(2, 12), c = r.int(2, 9), e = r.int(2, 9), q = r.int(2, 12);
          const d = e * q;
          const ans = a + b * c - q;
          return {
            text: `Hisoblang: $${a} + ${b}\\cdot ${c} - ${d} : ${e}$`,
            answer: ans,
            wrong: [((a + b) * c - d) / e, (a + b) * c - q, a + b * c - d + e, ans + 2],
            steps: [`Avval ko‘paytirish va bo‘lish: $${b}\\cdot ${c} = ${b * c}$, $\\;${d} : ${e} = ${q}$`, `$${a} + ${b * c} - ${q} = ${ans}$`],
          };
        }
        const a = r.int(-9, 15), b = r.int(-9, 9), c = r.int(2, 6), d = r.int(2, 6), e = r.int(-5, 8), f = r.int(-5, 8);
        const ans = (a - b) * c - d * (e - f);
        return {
          text: `Hisoblang: $(${a} - ${p(b)})\\cdot ${c} - ${d}\\cdot(${e} - ${p(f)})$`,
          answer: ans,
          wrong: [(a + b) * c - d * (e - f), (a - b) * c + d * (e - f), ans - 2 * d, -ans],
          steps: [`$${a} - ${p(b)} = ${a - b}$, $\\;${e} - ${p(f)} = ${e - f}$`, `$${p(a - b)}\\cdot ${c} - ${d}\\cdot ${p(e - f)} = ${(a - b) * c} - ${p(d * (e - f))} = ${ans}$`],
        };
      },
    },
    {
      id: 'modul',
      title: 'Sonning moduli',
      grade: 6,
      weight: 1,
      theory: ['$|a| = a$, agar $a\\ge 0$; $\\;|a| = -a$, agar $a<0$.', '$|a| \\ge 0$ har doim; $|a - b|$ — sonlar o‘qidagi masofa.'],
      gen: (r) => {
        if (r.chance()) {
          const a = r.int(-20, 20), b = r.int(-10, 10), c = r.int(-10, 15), d = r.int(1, 12);
          const ans = Math.abs(a) - Math.abs(b - c) + Math.abs(-d);
          return {
            text: `Hisoblang: $|${a}| - |${b} - ${p(c)}| + |-${d}|$`,
            answer: ans,
            wrong: [a - (b - c) - d, Math.abs(a) + Math.abs(b - c) + d, ans - 2 * d, -ans],
            steps: [`$|${a}| = ${Math.abs(a)}$, $\\;|${b - c}| = ${Math.abs(b - c)}$, $\\;|-${d}| = ${d}$`, `$${Math.abs(a)} - ${Math.abs(b - c)} + ${d} = ${ans}$`],
          };
        }
        const a = r.int(1, 9), b = r.int(1, 9), x = r.int(-12, 12);
        const ans = Math.abs(x - a) + Math.abs(x + b);
        return {
          text: `$x = ${x}$ bo‘lsa, $|x - ${a}| + |x + ${b}|$ ifodaning qiymatini toping.`,
          answer: ans,
          wrong: [x - a + x + b, Math.abs(2 * x - a + b), a + b, ans + 2],
          steps: [`$|${x} - ${a}| + |${x} + ${b}| = |${x - a}| + |${x + b}| = ${Math.abs(x - a)} + ${Math.abs(x + b)} = ${ans}$`],
        };
      },
    },
  ],
};
