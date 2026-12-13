import type { Section } from './types';
import { fmt, fact, nCk, nPk, gcd } from '../lib/math';

export const ehtimollik: Section = {
  id: 'eht',
  title: 'Kombinatorika va ehtimollik',
  icon: '🎲',
  color: '#EC4899',
  topics: [
    {
      id: 'kombinatorika',
      title: 'Kombinatorika',
      grade: 9,
      weight: 2,
      theory: ['O‘rin almashtirish: $P_n = n!$', 'O‘rinlashtirish (tartib muhim): $A_n^k = \\dfrac{n!}{(n-k)!}$', 'Guruhlash (tartib muhim emas): $C_n^k = \\dfrac{n!}{k!(n-k)!}$', 'Ko‘paytirish qoidasi: har bir bosqich variantlari ko‘paytiriladi.'],
      gen: (r) => {
        const t = r.int(0, 4);
        if (t === 0) {
          const n = r.int(3, 6);
          return { text: `$${n}$ ta o‘quvchini bir qatorga necha xil usulda joylashtirish mumkin?`, answer: fact(n), wrong: [n * n, fact(n - 1), 2 ** n, n * (n - 1)], steps: [`$P_{${n}} = ${n}! = ${fact(n)}$`] };
        }
        if (t === 1) {
          const n = r.int(5, 15);
          return { text: `Uchrashuvda $${n}$ kishi bor edi. Har biri boshqalar bilan bir martadan qo‘l berib ko‘rishdi. Jami nechta qo‘l berib ko‘rishish bo‘ldi?`, answer: nCk(n, 2), wrong: [n * (n - 1), n * n, nCk(n, 2) + n, n], steps: [`Har bir juftlik bir marta: $C_{${n}}^2 = \\dfrac{${n}\\cdot ${n - 1}}{2} = ${nCk(n, 2)}$`] };
        }
        if (t === 2) {
          const n = r.int(5, 10), k = r.int(2, 3);
          return { text: `$${n}$ ta o‘quvchidan $${k}$ kishilik guruhni necha xil usulda tanlash mumkin?`, answer: nCk(n, k), wrong: [nPk(n, k), n * k, nCk(n, k) * 2, n ** k], steps: [`Tartib muhim emas: $C_{${n}}^{${k}} = ${nCk(n, k)}$`] };
        }
        if (t === 3) {
          const n = r.int(5, 12);
          return { text: `Sinfda $${n}$ o‘quvchi bor. Sardor va uning o‘rinbosarini necha xil usulda tanlash mumkin?`, answer: nPk(n, 2), wrong: [nCk(n, 2), n * n, 2 * n, n + n - 1], steps: [`Tartib muhim: $A_{${n}}^2 = ${n}\\cdot ${n - 1} = ${nPk(n, 2)}$`] };
        }
        const m = r.int(4, 7);
        const zero = r.chance();
        const digits = zero ? Array.from({ length: m }, (_, i) => i) : Array.from({ length: m }, (_, i) => i + 1);
        const ans = zero ? (m - 1) * (m - 1) * (m - 2) : m * (m - 1) * (m - 2);
        return { text: `$${digits.join(', ')}$ raqamlaridan foydalanib, raqamlari takrorlanmaydigan nechta uch xonali son tuzish mumkin?`, answer: ans, wrong: [m ** 3, m * (m - 1) * (m - 2) + (zero ? 0 : m), nCk(m, 3), zero ? m * (m - 1) * (m - 2) : (m - 1) ** 3], steps: zero ? [`Birinchi raqam $0$ bo‘lolmaydi: $${m - 1}$ xil`, `Keyingilari: $${m - 1}$ va $${m - 2}$ xil`, `$${m - 1}\\cdot ${m - 1}\\cdot ${m - 2} = ${ans}$`] : [`$${m}\\cdot ${m - 1}\\cdot ${m - 2} = ${ans}$`] };
      },
    },
    {
      id: 'ehtimollik',
      title: 'Ehtimollik',
      grade: 9,
      weight: 2,
      theory: ['$P(A) = \\dfrac{m}{n}$ — qulay hollar soni / barcha teng imkoniyatli hollar soni.', '$0 \\le P(A) \\le 1$, $\\;P(\\bar A) = 1 - P(A)$', 'Ikki o‘yin kubigi: jami $36$ ta teng imkoniyatli natija.'],
      gen: (r) => {
        const t = r.int(0, 4);
        if (t === 0) {
          const red = r.int(2, 9), blue = r.int(2, 9), green = r.int(1, 8);
          const N = red + blue + green;
          return { text: `Qutida $${red}$ ta qizil, $${blue}$ ta ko‘k va $${green}$ ta yashil shar bor. Tavakkaliga olingan shar ko‘k bo‘lish ehtimolini toping.`, answer: blue / N, wrong: [blue / (N - blue), 1 / 3, red / N, 1 - blue / N], steps: [`Jami $${N}$ ta shar, qulay hollar $${blue}$ ta`, `$P = \\dfrac{${blue}}{${N}} = ${fmt(blue / N)}$`] };
        }
        if (t === 1) {
          const s = r.int(3, 11);
          let cnt = 0;
          const pairs: string[] = [];
          for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) { cnt++; pairs.push(`(${a};${b})`); }
          return { text: `Ikkita o‘yin kubigi tashlandi. Tushgan ochkolar yig‘indisi $${s}$ ga teng bo‘lish ehtimolini toping.`, answer: cnt / 36, wrong: [1 / 11, cnt / 12, (cnt + 1) / 36, 1 / 6], steps: [`Qulay hollar: $${pairs.join(', ')}$ — $${cnt}$ ta`, `$P = \\dfrac{${cnt}}{36} = ${fmt(cnt / 36)}$`] };
        }
        if (t === 2) {
          const N = 10 * r.int(2, 10), k = r.pick([3, 4, 5, 6, 7]);
          const c = Math.floor(N / k);
          return { text: `$1$ dan $${N}$ gacha bo‘lgan natural sonlardan biri tavakkaliga tanlandi. U $${k}$ ga bo‘linish ehtimolini toping.`, answer: c / N, wrong: [1 / k + 0.01, (c + 1) / N, k / N, (c - 1) / N], steps: [`$${k}$ ga bo‘linadiganlar: $\\left[\\dfrac{${N}}{${k}}\\right] = ${c}$ ta`, `$P = \\dfrac{${c}}{${N}} = ${fmt(c / N)}$`] };
        }
        if (t === 3) {
          const red = r.int(3, 7), white = r.int(2, 6);
          const ans = nCk(red, 2) / nCk(red + white, 2);
          return { text: `Qutida $${red}$ ta qizil va $${white}$ ta oq shar bor. Tavakkaliga $2$ ta shar olindi. Ikkalasi ham qizil bo‘lish ehtimolini toping.`, answer: ans, wrong: [(red / (red + white)) ** 2, red / (red + white), 2 / (red + white), ans * 2], steps: [`Barcha hollar: $C_{${red + white}}^2 = ${nCk(red + white, 2)}$`, `Qulay hollar: $C_{${red}}^2 = ${nCk(red, 2)}$`, `$P = \\dfrac{${nCk(red, 2)}}{${nCk(red + white, 2)}} = ${fmt(ans)}$`] };
        }
        const n = r.int(2, 4);
        return { text: `Tanga $${n}$ marta tashlandi. Kamida bir marta "gerb" tushish ehtimolini toping.`, answer: 1 - 1 / 2 ** n, wrong: [1 / 2 ** n, 1 / 2, n / 2 ** n, 1 - 1 / (2 * n)], steps: [`Hech marta gerb tushmaslik ehtimoli: $\\left(\\dfrac12\\right)^{${n}} = \\dfrac{1}{${2 ** n}}$`, `$P = 1 - \\dfrac{1}{${2 ** n}} = ${fmt(1 - 1 / 2 ** n)}$`] };
      },
    },
    {
      id: 'statistika',
      title: 'Statistika elementlari',
      grade: 8,
      weight: 1,
      theory: ['O‘rta arifmetik: $\\bar x = \\dfrac{x_1 + \\ldots + x_n}{n}$', 'Mediana: tartiblangan qatorning o‘rtasidagi son (juft bo‘lsa — o‘rtadagi ikki son o‘rtachasi).', 'Moda: eng ko‘p uchragan son. Kenglik: eng katta − eng kichik.'],
      gen: (r) => {
        const n = r.pick([5, 6, 7]);
        const xs = Array.from({ length: n }, () => r.int(1, 20));
        const t = r.int(0, 3);
        if (t === 0) {
          const s = xs.reduce((a, b) => a + b, 0);
          const fix = (n - (s % n)) % n;
          xs[n - 1] += fix;
          const S = s + fix;
          return { text: `Sonlar qatorining o‘rta arifmetigini toping: $${xs.join(';\\ ')}$`, answer: S / n, wrong: [S, S / (n - 1), [...xs].sort((a, b) => a - b)[Math.floor(n / 2)], S / n + 1], steps: [`Yig‘indi: $${S}$, sonlar soni: $${n}$`, `$\\bar x = \\dfrac{${S}}{${n}} = ${S / n}$`] };
        }
        if (t === 1) {
          const sorted = [...xs].sort((a, b) => a - b);
          const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
          return { text: `Sonlar qatorining medianasini toping: $${xs.join(';\\ ')}$`, answer: med, wrong: [xs[Math.floor(n / 2)], xs.reduce((a, b) => a + b, 0) / n, sorted[n - 1] - sorted[0], med + 1], steps: [`Tartiblaymiz: $${sorted.join(';\\ ')}$`, `Mediana: $${fmt(med)}$`] };
        }
        if (t === 2) {
          const mode = xs[0];
          xs[1] = mode;
          xs[2] = mode;
          const shuffled = r.shuffle(xs);
          return { text: `Sonlar qatorining modasi va eng katta sonining yig‘indisini toping: $${shuffled.join(';\\ ')}$`, answer: mode + Math.max(...xs), wrong: [Math.max(...xs), mode + Math.min(...xs), mode * 3, Math.max(...xs) + Math.min(...xs)], steps: [`Moda (eng ko‘p uchragan): $${mode}$`, `Eng katta son: $${Math.max(...xs)}$`, `$${mode} + ${Math.max(...xs)} = ${mode + Math.max(...xs)}$`] };
        }
        return { text: `Sonlar qatorining kengligini toping: $${xs.join(';\\ ')}$`, answer: Math.max(...xs) - Math.min(...xs), wrong: [Math.max(...xs), Math.max(...xs) + Math.min(...xs), xs[n - 1] - xs[0], Math.max(...xs) - Math.min(...xs) + 1], steps: [`$${Math.max(...xs)} - ${Math.min(...xs)} = ${Math.max(...xs) - Math.min(...xs)}$`] };
      },
    },
  ],
};

const WORK: [number, number, number][] = [[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [6, 3, 2], [12, 4, 3], [5, 20, 4], [9, 18, 6], [8, 24, 6], [15, 10, 6], [21, 28, 12]];
const AVG: [number, number, number][] = [[60, 40, 48], [30, 60, 40], [12, 6, 8], [20, 30, 24], [40, 60, 48], [10, 15, 12], [45, 90, 60], [70, 30, 42]];

export const matnli: Section = {
  id: 'matn',
  title: 'Matnli masalalar',
  icon: '📝',
  color: '#84CC16',
  topics: [
    {
      id: 'harakat',
      title: 'Harakatga oid masalalar',
      grade: 6,
      weight: 3,
      theory: ['$S = v\\cdot t$', 'Qarama-qarshi harakat: yaqinlashish tezligi $v_1 + v_2$; quvib yetish: $v_1 - v_2$.', 'Daryoda: oqim bo‘yicha $v + u$, oqimga qarshi $v - u$.', 'O‘rtacha tezlik $= \\dfrac{\\text{butun yo‘l}}{\\text{butun vaqt}}$ (tezliklar o‘rtachasi emas!).'],
      gen: (r) => {
        const t = r.int(0, 3);
        if (t === 0) {
          const v1 = 5 * r.int(8, 18), v2 = 5 * r.int(8, 18), T = r.int(2, 6);
          return { text: `Ikki shahar orasidagi masofa $${(v1 + v2) * T}$ km. Ulardan bir vaqtda bir-biriga qarab ikki avtomobil yo‘lga chiqdi. Tezliklari $${v1}$ km/soat va $${v2}$ km/soat. Necha soatdan keyin ular uchrashadi?`, answer: T, wrong: [T + 1, ((v1 + v2) * T) / Math.abs(v1 - v2 || 1), T * 2, T - 1], steps: [`Yaqinlashish tezligi: $${v1} + ${v2} = ${v1 + v2}$ km/soat`, `$t = \\dfrac{${(v1 + v2) * T}}{${v1 + v2}} = ${T}$ soat`] };
        }
        if (t === 1) {
          const v2 = r.int(4, 15), d = r.int(1, 6), T = r.int(2, 6);
          const v1 = v2 + d;
          return { text: `Velosipedchi piyodadan $${d * T}$ km orqada. Piyoda tezligi $${v2}$ km/soat, velosipedchi tezligi $${v1}$ km/soat. Ular bir yo‘nalishda bir vaqtda harakat boshladi. Necha soatdan keyin velosipedchi piyodaga yetib oladi?`, answer: T, wrong: [(d * T) / (v1 + v2), T + 1, d, T * 2], steps: [`Yaqinlashish tezligi: $${v1} - ${v2} = ${d}$ km/soat`, `$t = \\dfrac{${d * T}}{${d}} = ${T}$ soat`] };
        }
        if (t === 2) {
          const [a, b] = r.pick([[12, 8], [15, 9], [20, 12], [18, 12], [24, 16], [14, 10], [16, 8], [30, 20]]);
          const v = (a + b) / 2, u = (a - b) / 2, S = (a * b) / gcd(a, b) * r.int(1, 2);
          return { text: `Qayiqning turg‘un suvdagi tezligi $${v}$ km/soat, daryo oqimining tezligi $${u}$ km/soat. Qayiq oqim bo‘yicha $${S}$ km suzib, so‘ng orqaga qaytdi. Butun yo‘lga necha soat sarflandi?`, answer: S / a + S / b, wrong: [(2 * S) / v, S / a, S / b, S / a + S / b + 1], steps: [`Oqim bo‘yicha: $${v} + ${u} = ${a}$ km/soat, vaqt $${S} : ${a} = ${S / a}$ soat`, `Oqimga qarshi: $${v} - ${u} = ${b}$ km/soat, vaqt $${S} : ${b} = ${S / b}$ soat`, `Jami: $${S / a + S / b}$ soat`] };
        }
        const [v1, v2, ans] = r.pick(AVG);
        return { text: `Avtomobil A dan B ga $${v1}$ km/soat, B dan A ga $${v2}$ km/soat tezlik bilan yurdi. Butun yo‘ldagi o‘rtacha tezlikni toping (km/soat).`, answer: ans, wrong: [(v1 + v2) / 2, Math.max(v1, v2), ans + 2, Math.min(v1, v2)], steps: [`$v_{o‘rt} = \\dfrac{2v_1v_2}{v_1 + v_2} = \\dfrac{2\\cdot ${v1}\\cdot ${v2}}{${v1 + v2}} = ${ans}$`, `Diqqat: $\\dfrac{${v1} + ${v2}}{2} = ${(v1 + v2) / 2}$ — noto‘g‘ri yo‘l!`] };
      },
    },
    {
      id: 'ish',
      title: 'Ishga oid masalalar',
      grade: 6,
      weight: 2,
      theory: ['Butun ishni $1$ deb oling. Unumdorlik $= \\dfrac{1}{\\text{vaqt}}$.', 'Birgalikda: unumdorliklar qo‘shiladi: $\\dfrac1t = \\dfrac1a + \\dfrac1b$', 'To‘ldiruvchi va bo‘shatuvchi quvurlar: unumdorliklar ayiriladi.'],
      gen: (r) => {
        const [a, b, tt] = r.pick(WORK);
        const k = r.int(0, 2);
        if (k === 0)
          return { text: `Birinchi usta ishni $${a}$ soatda, ikkinchisi $${b}$ soatda bajaradi. Ikkalasi birgalikda ishlasa, ishni necha soatda bajaradi?`, answer: tt, wrong: [(a + b) / 2, a + b, Math.abs(a - b), tt + 1], steps: [`$\\dfrac1{${a}} + \\dfrac1{${b}} = \\dfrac{${a + b}}{${a * b}} = \\dfrac1{${tt}}$`, `Birgalikda: $${tt}$ soat`] };
        if (k === 1)
          return { text: `Birinchi usta ishni $${a}$ soatda bajaradi. Ikki usta birgalikda shu ishni $${tt}$ soatda bajaradi. Ikkinchi usta yolg‘iz o‘zi necha soatda bajaradi?`, answer: b, wrong: [a - tt, a + tt, (a * tt) / (a + tt), b + 2], steps: [`$\\dfrac1b = \\dfrac1{${tt}} - \\dfrac1{${a}} = \\dfrac{${a - tt}}{${a * tt}} = \\dfrac1{${b}}$`, `$b = ${b}$ soat`] };
        const [f, d] = r.pick([[3, 6], [4, 12], [6, 10], [2, 3], [4, 6], [10, 15], [5, 20], [3, 4]]);
        const ans = (f * d) / (d - f);
        return { text: `Birinchi quvur hovuzni $${f}$ soatda to‘ldiradi, ikkinchi quvur to‘la hovuzni $${d}$ soatda bo‘shatadi. Ikkala quvur bir vaqtda ochilsa, bo‘sh hovuz necha soatda to‘ladi?`, answer: ans, wrong: [d - f, (f * d) / (f + d), f + d, ans / 2], steps: [`$\\dfrac1{${f}} - \\dfrac1{${d}} = \\dfrac{${d - f}}{${f * d}} = ${fmt((d - f) / (f * d))}$`, `$t = ${fmt(ans)}$ soat`] };
      },
    },
    {
      id: 'aralashma',
      title: 'Aralashma va foizli masalalar',
      grade: 7,
      weight: 2,
      theory: ['Eritmadagi modda massasi $= \\text{eritma massasi}\\cdot\\dfrac{p}{100}$', 'Suv qo‘shilganda modda massasi o‘zgarmaydi, eritma massasi o‘zgaradi.', 'Murakkab foiz: $S = S_0\\left(1 + \\dfrac{p}{100}\\right)^n$'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const salt = r.pick([12, 15, 18, 20, 24, 30, 36, 40]);
          const opts = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30].filter((p) => salt * 100 % p === 0);
          const choices = opts.map((p) => [p, (salt * 100) / p] as const).filter(([, M]) => M > 60).sort((x, y) => x[1] - y[1]);
          const [p1, M1] = choices[r.int(0, Math.min(2, choices.length - 1))];
          const deeper = choices.filter(([, M]) => M > M1);
          const [p2, M2] = deeper.length ? r.pick(deeper) : [p1 / 2, M1 * 2];
          return { text: `$${M1}$ g $${p1}\\%$ li tuz eritmasiga $${M2 - M1}$ g suv qo‘shildi. Hosil bo‘lgan eritmadagi tuzning foiz miqdorini toping.`, answer: p2, unit: '\\%', inputHint: 'Faqat sonni yozing', wrong: [p1 - p2 > 0 ? p1 / 2 : p1, (p1 * M1) / (M2 - M1), p2 + 2, p1 - (M2 - M1) / 10], steps: [`Tuz massasi: $${M1}\\cdot ${fmt(p1 / 100)} = ${salt}$ g (o‘zgarmaydi)`, `Yangi eritma: $${M1} + ${M2 - M1} = ${M2}$ g`, `$\\dfrac{${salt}}{${M2}}\\cdot 100\\% = ${fmt(p2)}\\%$`] };
        }
        if (t === 1) {
          const m1 = r.int(1, 6), m2 = r.int(1, 6), p1 = 10 * r.int(1, 5), p2 = 10 * r.int(3, 9);
          const ans = (m1 * p1 + m2 * p2) / (m1 + m2);
          return { text: `$${p1}\\%$ li eritmadan $${m1}$ kg va $${p2}\\%$ li eritmadan $${m2}$ kg aralashtirildi. Hosil bo‘lgan eritma necha foizli?`, answer: ans, unit: '\\%', inputHint: 'Faqat sonni yozing', wrong: [(p1 + p2) / 2, p1 + p2, ans + 5, (m1 * p2 + m2 * p1) / (m1 + m2)], steps: [`Modda: $${m1}\\cdot ${fmt(p1 / 100)} + ${m2}\\cdot ${fmt(p2 / 100)} = ${fmt((m1 * p1 + m2 * p2) / 100)}$ kg`, `$\\dfrac{${fmt((m1 * p1 + m2 * p2) / 100)}}{${m1 + m2}}\\cdot 100\\% = ${fmt(ans)}\\%$`] };
        }
        const S0 = 100000 * r.int(1, 9), pc = r.pick([10, 20, 5]);
        const ans = Math.round(S0 * (1 + pc / 100) ** 2);
        return { text: `Bankka $${S0}$ so‘m yillik $${pc}\\%$ dan (murakkab foiz) qo‘yildi. $2$ yildan keyin hisobda qancha pul bo‘ladi?`, answer: ans, wrong: [S0 * (1 + (2 * pc) / 100), S0 * (1 + pc / 100), ans + S0 / 10, S0 * 2], steps: [`$S = ${S0}\\cdot ${fmt(1 + pc / 100)}^2 = ${ans}$ so‘m`, `Oddiy foiz bilan $${S0 * (1 + (2 * pc) / 100)}$ bo‘lardi — farqiga e’tibor bering.`] };
      },
    },
    {
      id: 'sonli-masalalar',
      title: 'Sonlarga oid masalalar',
      grade: 5,
      weight: 1,
      theory: ['Noma’lumni $x$ bilan belgilab, shartdan tenglama tuzing.', 'Ikki son yig‘indisi $S$, ayirmasi $d$: katta son $= \\dfrac{S + d}{2}$.'],
      gen: (r) => {
        const t = r.int(0, 2);
        if (t === 0) {
          const b = r.int(5, 60), d = r.int(2, 30), a = b + d;
          return { text: `Ikki sonning yig‘indisi $${a + b}$ ga, ayirmasi $${d}$ ga teng. Katta sonni toping.`, answer: a, wrong: [b, (a + b) / 2, a + b - d, a + 1], steps: [`$x + (x - ${d}) = ${a + b} \\Rightarrow 2x = ${a + b + d} \\Rightarrow x = ${a}$`] };
        }
        if (t === 1) {
          const x = r.int(3, 30), k = r.int(2, 5);
          return { text: `Bir son ikkinchisidan $${k}$ marta katta, ularning yig‘indisi $${x * (k + 1)}$ ga teng. Kichik sonni toping.`, answer: x, wrong: [x * k, (x * (k + 1)) / k, x + k, x * (k + 1) - k], steps: [`$x + ${k}x = ${x * (k + 1)} \\Rightarrow ${k + 1}x = ${x * (k + 1)} \\Rightarrow x = ${x}$`] };
        }
        const age = r.int(6, 14), k = r.int(2, 4), y = r.int(2, 10);
        const fa = age * k;
        return { text: `Ota hozir o‘g‘lidan $${k}$ marta katta. $${y}$ yildan keyin ularning yoshlari yig‘indisi $${age + fa + 2 * y}$ bo‘ladi. O‘g‘il hozir necha yoshda?`, answer: age, wrong: [age + y, fa, (age + fa) / 2, age - 1], steps: [`$x + ${k}x + ${2 * y} = ${age + fa + 2 * y}$`, `$${k + 1}x = ${age + fa} \\Rightarrow x = ${age}$`] };
      },
    },
  ],
};
