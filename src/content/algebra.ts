import type { Section } from './types';
import { fmt, p, poly, lin, term, cx } from '../lib/math';

const eqLine = (a: number, b: number, c: number) =>
  `${poly([a, 0])} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${c}`;

export const algebra: Section = {
  id: 'alg',
  title: 'Algebra',
  icon: '✖️',
  color: '#8B5CF6',
  topics: [
    {
      id: 'qisqa-kopaytirish',
      title: 'Qisqa ko‘paytirish formulalari',
      grade: 7,
      weight: 3,
      theory: [
        '$(a\\pm b)^2 = a^2 \\pm 2ab + b^2$',
        '$a^2 - b^2 = (a-b)(a+b)$',
        '$a^3 + b^3 = (a+b)(a^2 - ab + b^2)$, $\\;a^3 - b^3 = (a-b)(a^2+ab+b^2)$',
        '$a^2 + b^2 = (a+b)^2 - 2ab$',
      ],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 0) {
          const s = r.int(-9, 12), pr = r.int(-12, 12);
          return {
            text: `$a + b = ${s}$ va $ab = ${pr}$ bo‘lsa, $a^2 + b^2$ ni toping.`,
            answer: s * s - 2 * pr,
            wrong: [s * s + 2 * pr, s * s - pr, s * s, s * s - 4 * pr],
            steps: [`$a^2 + b^2 = (a+b)^2 - 2ab$`, `$= ${p(s)}^2 - 2\\cdot ${p(pr)} = ${s * s} ${term(-2 * pr)} = ${s * s - 2 * pr}$`],
          };
        }
        if (t === 1) {
          const m = r.int(31, 99), n = m - r.int(1, 9) * (r.chance() ? 1 : 2);
          return {
            text: `Hisoblang: $${m}^2 - ${n}^2$`,
            answer: m * m - n * n,
            wrong: [(m - n) ** 2, (m - n) * (m + n) + 10, m * m + n * n - 2 * m * n, (m + n) * 2],
            steps: [`$a^2 - b^2 = (a-b)(a+b)$`, `$(${m} - ${n})(${m} + ${n}) = ${m - n}\\cdot ${m + n} = ${m * m - n * n}$`],
          };
        }
        if (t === 2) {
          const d = r.int(1, 9), pr = r.int(1, 15);
          return {
            text: `$a - b = ${d}$ va $ab = ${pr}$ bo‘lsa, $a^2 + b^2$ ni toping.`,
            answer: d * d + 2 * pr,
            wrong: [d * d - 2 * pr, d * d + pr, d * d, d * d + 4 * pr],
            steps: [`$(a-b)^2 = a^2 - 2ab + b^2 \\Rightarrow a^2 + b^2 = (a-b)^2 + 2ab$`, `$= ${d * d} + ${2 * pr} = ${d * d + 2 * pr}$`],
          };
        }
        const s = r.int(1, 6), pr = r.nz(-6, 6);
        return {
          text: `$a + b = ${s}$ va $ab = ${pr}$ bo‘lsa, $a^3 + b^3$ ni toping.`,
          answer: s ** 3 - 3 * pr * s,
          wrong: [s ** 3 + 3 * pr * s, s ** 3 - pr * s, s ** 3, s ** 3 - 3 * pr],
          steps: [`$a^3 + b^3 = (a+b)^3 - 3ab(a+b)$`, `$= ${s ** 3} - 3\\cdot ${p(pr)}\\cdot ${s} = ${s ** 3 - 3 * pr * s}$`],
        };
      },
    },
    {
      id: 'chiziqli-tenglama',
      title: 'Chiziqli tenglamalar',
      grade: 7,
      weight: 2,
      theory: ['$ax = b \\Rightarrow x = \\dfrac{b}{a}$ $(a\\ne 0)$', 'Qavslarni oching, $x$ li hadlarni bir tomonga, sonlarni ikkinchi tomonga o‘tkazing (ishorani almashtirib).'],
      gen: (r) => {
        const x = r.int(-9, 9), a = r.int(2, 6), b = r.nz(-8, 8), c = r.int(-10, 10);
        let d = r.int(-5, 5);
        while (d === a) d = r.int(-5, 5);
        const e = a * (x + b) - c - d * x;
        const left = `${a}(${lin(1, b)})${c ? ' ' + term(-c) : ''}`;
        return {
          text: `Tenglamani yeching: $${left} = ${lin(d, e)}$`,
          answer: x,
          wrong: [-x, x + 1, (e + c) / (a - d), x - 2],
          steps: [
            `Qavsni ochamiz: $${poly([a, a * b - c])} = ${lin(d, e)}$`,
            `$x$ li hadlarni chapga, sonlarni o‘ngga o‘tkazamiz (ishorasini almashtirib):`,
            `$${cx(a - d)} = ${e - a * b + c} \\Rightarrow x = ${x}$`,
          ],
        };
      },
    },
    {
      id: 'tenglamalar-sistemasi',
      title: 'Tenglamalar sistemasi',
      grade: 7,
      weight: 2,
      theory: [
        'O‘rniga qo‘yish usuli: bitta o‘zgaruvchini ifodalab, ikkinchi tenglamaga qo‘ying.',
        'Qo‘shish usuli: tenglamalarni songa ko‘paytirib qo‘shing, bitta o‘zgaruvchi yo‘qolsin.',
        'Kramer: $D = a_1b_2 - a_2b_1$, $\\;x = \\dfrac{D_x}{D}$, $\\;y = \\dfrac{D_y}{D}$',
      ],
      gen: (r) => {
        const x = r.int(-6, 6), y = r.int(-6, 6);
        let a1 = 0, b1 = 0, a2 = 0, b2 = 0;
        while (a1 * b2 - a2 * b1 === 0) {
          a1 = r.nz(-5, 5); b1 = r.nz(-5, 5); a2 = r.nz(-5, 5); b2 = r.nz(-5, 5);
        }
        const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
        const D = a1 * b2 - a2 * b1, Dx = c1 * b2 - c2 * b1, Dy = a1 * c2 - a2 * c1;
        const ask = r.int(0, 2);
        const [q, ans] = ask === 0 ? ['x + y', x + y] : ask === 1 ? ['x\\cdot y', x * y] : ['x - y', x - y];
        return {
          text: `$\\begin{cases} ${eqLine(a1, b1, c1)} \\\\ ${eqLine(a2, b2, c2)} \\end{cases}$ sistemaning yechimi $(x;y)$ bo‘lsa, $${q}$ ni toping.`,
          answer: ans,
          wrong: [x + y === ans ? x - y : x + y, x * y === ans ? y - x : x * y, ans + 1, -ans],
          steps: [`$D = ${p(a1)}\\cdot ${p(b2)} - ${p(a2)}\\cdot ${p(b1)} = ${D}$`, `$D_x = ${Dx}$, $\\;D_y = ${Dy}$`, `$x = \\dfrac{${Dx}}{${D}} = ${x}$, $\\;y = \\dfrac{${Dy}}{${D}} = ${y}$`, `$${q} = ${ans}$`],
        };
      },
    },
    {
      id: 'kvadrat-tenglama',
      title: 'Kvadrat tenglamalar',
      grade: 8,
      weight: 3,
      theory: [
        '$ax^2 + bx + c = 0$, $\\;D = b^2 - 4ac$',
        '$D>0$: ikki ildiz $x_{1,2} = \\dfrac{-b\\pm\\sqrt{D}}{2a}$; $\\;D=0$: bitta ildiz; $\\;D<0$: ildiz yo‘q.',
        'Ko‘paytuvchilarga ajratish: $ax^2+bx+c = a(x-x_1)(x-x_2)$',
      ],
      gen: (r) => {
        let r1 = r.int(-9, 9), r2 = r.int(-9, 9);
        while (r1 === r2) r2 = r.int(-9, 9);
        const a = r.pick([1, 1, 1, 2, -1]);
        const b = -a * (r1 + r2), c = a * r1 * r2;
        const D = b * b - 4 * a * c;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        const t = r.int(0, 2);
        const [q, ans, wrong] =
          t === 0 ? ['katta ildizini', big, [small, -big, -small, big + 1]] : t === 1 ? ['kichik ildizini', small, [big, -small, -big, small - 1]] : ['ildizlari kvadratlarining yig‘indisini', r1 * r1 + r2 * r2, [(r1 + r2) ** 2, r1 * r1 - r2 * r2, 2 * r1 * r2, r1 * r1 + r2 * r2 + 2]];
        return {
          text: `$${poly([a, b, c])} = 0$ tenglamaning ${q} toping.`,
          answer: ans as number,
          wrong: wrong as number[],
          steps: [
            `$D = ${p(b)}^2 - 4\\cdot ${p(a)}\\cdot ${p(c)} = ${D}$, $\\;\\sqrt{D} = ${Math.sqrt(D)}$`,
            `$x_{1,2} = \\dfrac{${-b}\\pm ${Math.sqrt(D)}}{${2 * a}}$: $\\;x_1 = ${r1}$, $x_2 = ${r2}$`,
            t === 2 ? `$${p(r1)}^2 + ${p(r2)}^2 = ${r1 * r1} + ${r2 * r2} = ${ans}$` : `Javob: $${ans}$`,
          ],
        };
      },
    },
    {
      id: 'viet',
      title: 'Viet teoremasi',
      grade: 8,
      weight: 3,
      theory: ['$x^2 + px + q = 0$ uchun: $x_1 + x_2 = -p$, $\\;x_1x_2 = q$', '$x_1^2 + x_2^2 = (x_1+x_2)^2 - 2x_1x_2$', '$\\dfrac{1}{x_1} + \\dfrac{1}{x_2} = \\dfrac{x_1 + x_2}{x_1x_2}$'],
      gen: (r) => {
        const r1 = r.nz(-8, 8), r2 = r.nz(-8, 8);
        const S = r1 + r2, P = r1 * r2;
        const t = r.int(0, 2);
        const base = [`Viet teoremasi: $x_1 + x_2 = ${S}$, $\\;x_1x_2 = ${P}$`];
        const eq = poly([1, -S, P]);
        if (t === 0)
          return {
            text: `$${eq} = 0$ tenglama ildizlari $x_1, x_2$ bo‘lsa, $x_1^2 + x_2^2$ ni toping.`,
            answer: S * S - 2 * P,
            wrong: [S * S + 2 * P, S * S - P, P * P, S * S],
            steps: [...base, `$x_1^2 + x_2^2 = ${p(S)}^2 - 2\\cdot ${p(P)} = ${S * S - 2 * P}$`],
          };
        if (t === 1)
          return {
            text: `$${eq} = 0$ tenglama ildizlari $x_1, x_2$ bo‘lsa, $\\dfrac{1}{x_1} + \\dfrac{1}{x_2}$ ni toping.`,
            answer: S / P,
            wrong: [P / S || 1, -S / P, 1 / S || 2, S],
            steps: [...base, `$\\dfrac{x_1+x_2}{x_1x_2} = \\dfrac{${S}}{${P}} = ${fmt(S / P)}$`],
          };
        return {
          text: `$${eq} = 0$ tenglama ildizlari $x_1, x_2$ bo‘lsa, $x_1^2x_2 + x_1x_2^2$ ni toping.`,
          answer: P * S,
          wrong: [-P * S, P + S, P * S * 2, S * S],
          steps: [...base, `$x_1^2x_2 + x_1x_2^2 = x_1x_2(x_1+x_2) = ${p(P)}\\cdot ${p(S)} = ${P * S}$`],
        };
      },
    },
    {
      id: 'chiziqli-tengsizlik',
      title: 'Chiziqli tengsizliklar',
      grade: 8,
      weight: 2,
      theory: ['Tengsizlikning ikkala tomonini musbat songa bo‘lsak, ishora saqlanadi.', 'Manfiy songa bo‘lsak, ishora teskarisiga o‘zgaradi: $-2x < 6 \\Rightarrow x > -3$.'],
      gen: (r) => {
        const k = r.int(-8, 8);
        let a = r.int(-6, 6), c = r.int(-6, 6);
        while (a === c) c = r.int(-6, 6);
        const b = r.int(-10, 10);
        const d = (a - c) * k + b;
        const ops = ['<', '\\le', '>', '\\ge'] as const;
        const oi = r.int(0, 3);
        const flip = a - c < 0;
        const resOp = flip ? [2, 3, 0, 1][oi] : oi; // 0:< 1:≤ 2:> 3:≥
        const less = resOp <= 1;
        const strict = resOp % 2 === 0;
        const ans = less ? (strict ? k - 1 : k) : strict ? k + 1 : k;
        return {
          text: `$${lin(a, b)} ${ops[oi]} ${lin(c, d)}$ tengsizlikning eng ${less ? 'katta' : 'kichik'} butun yechimini toping.`,
          answer: ans,
          wrong: [less ? k + 1 : k - 1, -ans, strict ? k : k + (less ? -1 : 1), ans + (less ? 2 : -2)],
          steps: [
            `$x$ larni chapga, sonlarni o‘ngga: $${cx(a - c)} ${ops[oi]} ${d - b}$`,
            `$${a - c}$ ga bo‘lamiz${flip ? ' (manfiy son — ishora o‘zgaradi!)' : ''}: $x ${ops[resOp]} ${k}$`,
            `Eng ${less ? 'katta' : 'kichik'} butun yechim: $${ans}$`,
          ],
        };
      },
    },
    {
      id: 'kvadrat-tengsizlik',
      title: 'Kvadrat tengsizliklar',
      grade: 9,
      weight: 3,
      theory: [
        'Oraliqlar usuli: ildizlarni toping, sonlar o‘qiga qo‘ying, ishoralarni aniqlang.',
        '$a>0$ bo‘lsa, $ax^2+bx+c<0$ ildizlar orasida, $>0$ esa ildizlardan tashqarida bajariladi.',
      ],
      gen: (r) => {
        const r1 = r.int(-7, 5), r2 = r1 + r.int(2, 8);
        const strict = r.chance();
        const sumAsk = r.chance(0.35);
        const ints = [];
        for (let x = strict ? r1 + 1 : r1; x <= (strict ? r2 - 1 : r2); x++) ints.push(x);
        const ans = sumAsk ? ints.reduce((s, x) => s + x, 0) : ints.length;
        return {
          text: `$${poly([1, -(r1 + r2), r1 * r2])} ${strict ? '<' : '\\le'} 0$ tengsizlikning butun yechimlari ${sumAsk ? 'yig‘indisini' : 'sonini'} toping.`,
          answer: ans,
          wrong: sumAsk ? [ans + r1, ans + r2, ans - r1 - r2, ans + 1] : [ans + 1, ans - 1, ans + 2, r2 - r1],
          steps: [
            `Ildizlar: $x_1 = ${r1}$, $x_2 = ${r2}$ (Viet yoki diskriminant orqali).`,
            `$a = 1 > 0$, demak yechim: $${strict ? `(${r1};\\,${r2})` : `[${r1};\\,${r2}]`}$`,
            `Butun yechimlar: $${ints.join(';\\ ')}$ ${sumAsk ? `, yig‘indisi $${ans}$` : `— jami $${ans}$ ta`}`,
          ],
        };
      },
    },
    {
      id: 'kasr-ratsional',
      title: 'Kasr-ratsional tenglamalar',
      grade: 8,
      weight: 2,
      theory: ['Avval aniqlanish sohasi: maxraj $\\ne 0$.', '$\\dfrac{A}{B} = C \\Rightarrow A = C\\cdot B$, so‘ng topilgan ildiz maxrajni nolga aylantirmasligini tekshiring.'],
      gen: (r) => {
        const x = r.int(-8, 10);
        let b = r.int(-6, 6);
        while (b === x) b = r.int(-6, 6);
        let c = r.nz(-4, 5);
        while (c === 1) c = r.nz(-4, 5);
        const a = c * (x - b) - x;
        return {
          text: `Tenglamani yeching: $\\dfrac{${lin(1, a)}}{${lin(1, -b)}} = ${c}$`,
          answer: x,
          wrong: [b, -x, x + c, (a + c * b) / (c + 1)],
          steps: [`Aniqlanish sohasi: $x \\ne ${b}$`, `$${lin(1, a)} = ${c}(${lin(1, -b)})$`, `$${lin(1, a)} = ${lin(c, -c * b)}$`, `$${cx(1 - c)} = ${-c * b - a} \\Rightarrow x = ${x}$ (shartni qanoatlantiradi)`],
        };
      },
    },
    {
      id: 'irratsional',
      title: 'Irratsional tenglamalar',
      grade: 10,
      weight: 2,
      theory: ['$\\sqrt{f(x)} = g(x) \\iff f(x) = g^2(x)$ va $g(x) \\ge 0$', 'Kvadratga ko‘targandan so‘ng begona ildizlar paydo bo‘lishi mumkin — albatta tekshiring!'],
      gen: (r) => {
        if (r.chance()) {
          const x = r.int(-5, 12), a = r.int(1, 5), c = r.int(1, 9);
          const b = c * c - a * x;
          return {
            text: `Tenglamani yeching: $\\sqrt{${lin(a, b)}} = ${c}$`,
            answer: x,
            wrong: [(c - b) / a, x + 1, -x, (c * c + b) / a],
            steps: [`Ikkala tomonni kvadratga ko‘taramiz: $${lin(a, b)} = ${c * c}$`, `$${cx(a)} = ${c * c - b} \\Rightarrow x = ${x}$`],
          };
        }
        const b = r.int(-3, 4), t = r.int(2, 5), x0 = b + t;
        const a = t * t - x0;
        const x1 = 2 * b + 1 - x0;
        return {
          text: `Tenglamani yeching: $\\sqrt{${lin(1, a)}} = ${lin(1, -b)}$`,
          answer: x0,
          wrong: [x1, x0 + x1, x0 * x1, -x0],
          steps: [
            `Shart: $${lin(1, -b)} \\ge 0 \\Rightarrow x \\ge ${b}$`,
            `Kvadratga ko‘taramiz: $${lin(1, a)} = ${poly([1, -2 * b, b * b])}$`,
            `$${poly([1, -(2 * b + 1), b * b - a])} = 0 \\Rightarrow x_1 = ${x0}$, $x_2 = ${x1}$`,
            `$x_2 = ${x1} < ${b}$ — begona ildiz. Javob: $x = ${x0}$`,
          ],
        };
      },
    },
    {
      id: 'modulli-tenglama',
      title: 'Modulli tenglamalar',
      grade: 9,
      weight: 2,
      theory: ['$|f(x)| = a$, $a>0 \\iff f(x) = a$ yoki $f(x) = -a$', '$a<0$ bo‘lsa yechim yo‘q; $a = 0$ bo‘lsa $f(x) = 0$.'],
      gen: (r) => {
        const k = r.pick([1, 1, 2]);
        const b = r.int(-9, 9), c = r.int(1, 9);
        const x1 = (b + c) / k, x2 = (b - c) / k;
        const t = r.int(0, 2);
        const [q, ans, wrong] =
          t === 0 ? ['ildizlari yig‘indisini', x1 + x2, [x1 - x2, x1, 2 * c, -(x1 + x2)]] : t === 1 ? ['ildizlari ko‘paytmasini', x1 * x2, [-(x1 * x2), x1 + x2, b * b + c * c, x1]] : ['katta ildizini', x1, [x2, -x1, b, c]];
        return {
          text: `$|${lin(k, -b)}| = ${c}$ tenglamaning ${q} toping.`,
          answer: ans as number,
          wrong: wrong as number[],
          steps: [`$${lin(k, -b)} = ${c}$ yoki $${lin(k, -b)} = -${c}$`, `$x_1 = ${fmt(x1)}$, $\\;x_2 = ${fmt(x2)}$`, `Javob: $${fmt(ans as number)}$`],
        };
      },
    },
    {
      id: 'arifmetik-progressiya',
      title: 'Arifmetik progressiya',
      grade: 9,
      weight: 3,
      theory: ['$a_n = a_1 + (n-1)d$', '$S_n = \\dfrac{a_1 + a_n}{2}\\cdot n = \\dfrac{2a_1 + (n-1)d}{2}\\cdot n$', '$a_n = \\dfrac{a_{n-1} + a_{n+1}}{2}$'],
      gen: (r) => {
        const a1 = r.int(-10, 15), d = r.nz(-5, 6);
        const t = r.int(0, 3);
        if (t === 0) {
          const n = r.int(6, 25);
          const an = a1 + (n - 1) * d;
          return {
            text: `Arifmetik progressiyada $a_1 = ${a1}$, $d = ${d}$. $a_{${n}}$ ni toping.`,
            answer: an,
            wrong: [a1 + n * d, an - d, a1 * n * d, an + 2 * d],
            steps: [`$a_{${n}} = a_1 + ${n - 1}d = ${a1} + ${n - 1}\\cdot ${p(d)} = ${an}$`],
          };
        }
        if (t === 1) {
          const n = r.int(5, 20);
          const an = a1 + (n - 1) * d;
          const S = ((a1 + an) * n) / 2;
          return {
            text: `Arifmetik progressiyada $a_1 = ${a1}$, $d = ${d}$. Dastlabki $${n}$ ta hadi yig‘indisini toping.`,
            answer: S,
            wrong: [(a1 + an) * n, S + an, ((a1 + an + d) * n) / 2, S - a1],
            steps: [`$a_{${n}} = ${a1} + ${n - 1}\\cdot ${p(d)} = ${an}$`, `$S_{${n}} = \\dfrac{${a1} + ${p(an)}}{2}\\cdot ${n} = ${S}$`],
          };
        }
        const m = r.int(2, 6), k = m + r.int(2, 7);
        const am = a1 + (m - 1) * d, ak = a1 + (k - 1) * d;
        if (t === 2)
          return {
            text: `Arifmetik progressiyada $a_{${m}} = ${am}$, $a_{${k}} = ${ak}$. Ayirmasi $d$ ni toping.`,
            answer: d,
            wrong: [-d, ak - am, (ak - am) / (k - m + 1), d + 1],
            steps: [`$a_{${k}} - a_{${m}} = ${k - m}d$`, `$${ak} - ${p(am)} = ${k - m}d \\Rightarrow d = ${d}$`],
          };
        return {
          text: `Arifmetik progressiyada $a_{${m}} = ${am}$, $a_{${k}} = ${ak}$. $a_1$ ni toping.`,
          answer: a1,
          wrong: [a1 + d, a1 - d, am - m * d, -a1],
          steps: [`$d = \\dfrac{${ak} - ${p(am)}}{${k - m}} = ${d}$`, `$a_1 = a_{${m}} - ${m - 1}d = ${am} - ${m - 1}\\cdot ${p(d)} = ${a1}$`],
        };
      },
    },
    {
      id: 'geometrik-progressiya',
      title: 'Geometrik progressiya',
      grade: 9,
      weight: 3,
      theory: ['$b_n = b_1\\cdot q^{n-1}$', '$S_n = \\dfrac{b_1(q^n - 1)}{q - 1}$ $(q \\ne 1)$', 'Cheksiz kamayuvchi ($|q|<1$): $S = \\dfrac{b_1}{1 - q}$', '$b_n^2 = b_{n-1}\\cdot b_{n+1}$'],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 0) {
          const b1 = r.int(1, 5), q = r.pick([2, 3, -2]), n = r.int(3, q === 3 ? 5 : 7);
          const bn = b1 * q ** (n - 1);
          return {
            text: `Geometrik progressiyada $b_1 = ${b1}$, $q = ${q}$. $b_{${n}}$ ni toping.`,
            answer: bn,
            wrong: [b1 * q ** n, b1 * q * (n - 1), -bn, bn / q],
            steps: [`$b_{${n}} = b_1 q^{${n - 1}} = ${b1}\\cdot ${p(q)}^{${n - 1}} = ${bn}$`],
          };
        }
        if (t === 1) {
          const b1 = r.int(1, 5), q = r.pick([2, 3]), n = r.int(3, q === 3 ? 5 : 7);
          const S = (b1 * (q ** n - 1)) / (q - 1);
          return {
            text: `Geometrik progressiyada $b_1 = ${b1}$, $q = ${q}$. Dastlabki $${n}$ ta hadi yig‘indisini toping.`,
            answer: S,
            wrong: [b1 * q ** (n - 1), (b1 * (q ** (n + 1) - 1)) / (q - 1), S - b1, b1 * q ** n],
            steps: [`$S_{${n}} = \\dfrac{${b1}(${q}^{${n}} - 1)}{${q} - 1} = \\dfrac{${b1}\\cdot ${q ** n - 1}}{${q - 1}} = ${S}$`],
          };
        }
        if (t === 2) {
          const [qn, qd] = r.pick([[1, 2], [1, 3], [-1, 2], [1, 4], [2, 3], [-1, 3]] as const);
          const q = qn / qd;
          const k = r.int(1, 6);
          const b1 = (qd - qn) * k; // S = b1 / (1 - q) = qd * k
          return {
            text: `Cheksiz kamayuvchi geometrik progressiyada $b_1 = ${b1}$, $q = ${fmt(q)}$. Yig‘indisini toping.`,
            answer: qd * k,
            wrong: [b1 / (1 + q), b1 * (1 - q), qd * k + b1, b1],
            steps: [`$S = \\dfrac{b_1}{1 - q} = \\dfrac{${b1}}{1 - ${p(fmt(q))}} = \\dfrac{${b1}}{${fmt(1 - q)}} = ${qd * k}$`],
          };
        }
        const s = r.int(2, 12), q = r.int(2, 4);
        return {
          text: `Musbat hadli geometrik progressiyada $b_2 = ${s}$ va $b_4 = ${s * q * q}$. $b_3$ ni toping.`,
          answer: s * q,
          wrong: [(s + s * q * q) / 2, s * q * q, s * 2, s * q + 1],
          steps: [`$b_3^2 = b_2\\cdot b_4 = ${s}\\cdot ${s * q * q} = ${s * s * q * q}$`, `$b_3 > 0 \\Rightarrow b_3 = ${s * q}$`],
        };
      },
    },
    {
      id: 'korsatkichli-tenglama',
      title: 'Ko‘rsatkichli tenglamalar',
      grade: 10,
      weight: 2,
      theory: ['$a^{f(x)} = a^{g(x)} \\iff f(x) = g(x)$ $(a>0, a\\ne 1)$', 'Asoslarni bir xil qiling: $4 = 2^2$, $8 = 2^3$, $\\dfrac{1}{9} = 3^{-2}$.', 'Umumiy ko‘paytuvchini qavsdan chiqaring: $2^{x+1} + 2^x = 2^x(2 + 1)$.'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const a = r.pick([2, 3, 5]);
          let x = 0, k = 1, m = 0, n = 99;
          const max = a === 2 ? 6 : a === 3 ? 4 : 3;
          while (n < -2 || n > max) {
            x = r.int(-4, 6); k = r.int(1, 3); m = r.int(-4, 4); n = k * x + m;
          }
          const rhs = n >= 0 ? `${a ** n}` : `\\dfrac{1}{${a ** -n}}`;
          return {
            text: `Tenglamani yeching: $${a}^{${lin(k, m)}} = ${rhs}$`,
            answer: x,
            wrong: [-x, x + 1, n, (n + m) / k],
            steps: [...(n === 1 ? [] : [`$${rhs} = ${a}^{${n}}$`]), `$${lin(k, m)} = ${n} \\Rightarrow x = ${x}$`],
          };
        }
        if (t === 1) {
          const [pa, qa] = r.pick([[2, 3], [1, 2], [1, 3], [3, 2], [2, 1]] as const);
          const base = r.pick([2, 3]);
          let x = 0, s = 0, tt = 0.5;
          while (!Number.isInteger(tt)) {
            x = r.int(-5, 6); s = r.int(-3, 3); tt = (pa * (x + s) - qa * x) / qa;
          }
          const B1 = base ** pa, B2 = base ** qa;
          return {
            text: `Tenglamani yeching: $${B1}^{${lin(1, s)}} = ${B2}^{${lin(1, tt)}}$`,
            answer: x,
            wrong: [-x, x + 1, s - tt, x - 1],
            steps: [`Asosni $${base}$ ga keltiramiz: $${base}^{${pa === 1 ? "" : pa}(${lin(1, s)})} = ${base}^{${qa === 1 ? "" : qa}(${lin(1, tt)})}$`, `$${lin(pa, pa * s)} = ${lin(qa, qa * tt)}$`, `$${cx(pa - qa)} = ${qa * tt - pa * s} \\Rightarrow x = ${x}$`],
          };
        }
        const a = r.pick([2, 3]), x0 = r.int(1, 4);
        const val = (a + 1) * a ** x0;
        return {
          text: `Tenglamani yeching: $${a}^{x+1} + ${a}^{x} = ${val}$`,
          answer: x0,
          wrong: [x0 + 1, x0 - 1, val / a, 2 * x0],
          steps: [`$${a}^x(${a} + 1) = ${val}$`, `$${a}^x = ${a ** x0} \\Rightarrow x = ${x0}$`],
        };
      },
    },
    {
      id: 'logarifmlar',
      title: 'Logarifmlar',
      grade: 10,
      weight: 3,
      theory: [
        '$\\log_a b = c \\iff a^c = b$ $(a>0, a\\ne1, b>0)$; $\\;a^{\\log_a b} = b$',
        '$\\log_a(xy) = \\log_a x + \\log_a y$, $\\;\\log_a\\dfrac{x}{y} = \\log_a x - \\log_a y$',
        '$\\log_a x^k = k\\log_a x$, $\\;\\log_{a^m} x = \\dfrac{1}{m}\\log_a x$',
      ],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 0) {
          const c = r.pick([2, 3, 5, 6, 10]), k = r.int(2, c <= 3 ? 4 : 3);
          const N = c ** k;
          const divs: number[] = [];
          for (let i = 2; i < N; i++) if (N % i === 0 && i !== c ** Math.round(Math.log(i) / Math.log(c))) divs.push(i);
          const pool = divs.length ? divs : [c];
          const u = r.pick(pool), v = N / u;
          return {
            text: `Hisoblang: $\\log_{${c}} ${u} + \\log_{${c}} ${v}$`,
            answer: k,
            wrong: [k + 1, k - 1, u + v, k * 2],
            steps: [`$\\log_{${c}}(${u}\\cdot ${v}) = \\log_{${c}} ${N} = ${k}$, chunki $${c}^{${k}} = ${N}$`],
          };
        }
        if (t === 1) {
          const a = r.pick([2, 3]), m = r.int(2, 3), n = r.int(1, 6);
          return {
            text: `Hisoblang: $\\log_{${a ** m}} ${a ** n}$`,
            answer: n / m,
            wrong: [m / n, n * m, n, n - m],
            steps: [`$\\log_{${a}^{${m}}} ${a}${n === 1 ? "" : `^{${n}}`} = \\dfrac{${n}}{${m}}\\log_{${a}} ${a} = ${fmt(n / m)}$`],
          };
        }
        if (t === 2) {
          const c = r.pick([2, 3, 5]), b = r.int(2, 9), k = r.int(1, 3);
          return {
            text: `Hisoblang: $${c}^{2\\log_{${c}} ${b}} - \\log_{${c}} ${c ** k}$`,
            answer: b * b - k,
            wrong: [2 * b - k, b - k, b * b + k, b * b],
            steps: [`$${c}^{2\\log_{${c}} ${b}} = (${c}^{\\log_{${c}} ${b}})^2 = ${b}^2 = ${b * b}$`, `$\\log_{${c}} ${c ** k} = ${k}$`, `$${b * b} - ${k} = ${b * b - k}$`],
          };
        }
        const c = r.pick([2, 3, 5]), k = r.int(1, 3), v = r.int(2, 7);
        const u = v * c ** k;
        return {
          text: `Hisoblang: $\\log_{${c}} ${u} - \\log_{${c}} ${v}$`,
          answer: k,
          wrong: [k + 1, u - v, -k, k * 2],
          steps: [`$\\log_{${c}}\\dfrac{${u}}{${v}} = \\log_{${c}} ${c ** k} = ${k}$`],
        };
      },
    },
    {
      id: 'logarifmik-tenglama',
      title: 'Logarifmik tenglamalar',
      grade: 10,
      weight: 2,
      theory: ['$\\log_a f(x) = b \\iff f(x) = a^b$, sharti: $f(x) > 0$', 'Bir nechta logarifm bo‘lsa — har birining argumenti musbat bo‘lishi shart.'],
      gen: (r) => {
        if (r.chance()) {
          const a = r.pick([2, 3, 5]), k = r.int(1, a === 2 ? 5 : a === 3 ? 3 : 2), b = r.int(1, 4), x = r.int(-3, 10);
          const c = a ** k - b * x;
          return {
            text: `Tenglamani yeching: $\\log_{${a}}(${lin(b, c)}) = ${k}$`,
            answer: x,
            wrong: [(a * k - c) / b, x + 1, -x, (k - c) / b],
            steps: [`$${lin(b, c)} = ${a}${k === 1 ? "" : `^{${k}}`} = ${a ** k}$`, `$${cx(b)} = ${a ** k - c} \\Rightarrow x = ${x}$ (argument musbat)`],
          };
        }
        const a = r.pick([2, 3]), n = r.int(0, 2), m = n + r.int(1, 2);
        const xr = a ** m, d = a ** m - a ** n, k = m + n;
        return {
          text: `Tenglamani yeching: $\\log_{${a}} x + \\log_{${a}}(${lin(1, -d)}) = ${k}$`,
          answer: xr,
          wrong: [-(a ** n), xr - a ** n, a ** k, d],
          steps: [
            `Shart: $x > ${d}$`,
            `$\\log_{${a}} x(${lin(1, -d)}) = ${k} \\Rightarrow ${poly([1, -d])} = ${a ** k}$`,
            `$${poly([1, -d, -(a ** k)])} = 0 \\Rightarrow x_1 = ${xr}$, $x_2 = ${-(a ** n)}$`,
            `$x_2$ shartni qanoatlantirmaydi. Javob: $x = ${xr}$`,
          ],
        };
      },
    },
  ],
};
