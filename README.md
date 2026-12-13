# Matem A+ — Milliy sertifikat (matematika) tayyorgarligi

Telefon va kompyuterda ishlaydigan veb-ilova (PWA): o‘quvchi barcha mavzular bo‘yicha mashq qiladi, sinov imtihonlarini yechadi, ota-onalar esa natijalarni kuzatib boradi.

## Imkoniyatlar

- **51 ta mavzu, 8 bo‘lim**: arifmetika, algebra, matnli masalalar, planimetriya, funksiyalar va analiz, trigonometriya, kombinatorika/ehtimollik, stereometriya.
- **Cheksiz misollar**: har bir mavzu uchun savollar generator orqali yaratiladi — har safar yangi sonlar, har birida **batafsil yechim**.
- **“Yodda saqlang”** — har mavzuning asosiy formulalari.
- **Sertifikat sinovi**: 45 topshiriq, 150 daqiqa (1–35 test, 36–45 yozma javob a/b), taxminiy ball (75 dan) va daraja (A+, A, B+…).
- **Tezkor test**, **kunlik chellenj**, **xatolar ustida ishlash**.
- **Gamifikatsiya**: XP, daraja, tangalar, ketma-ket kunlar, haftalik topshiriqlar.
- **Ota-ona paneli**: bugungi faollik, aniqlik, 14 kunlik grafik, bo‘limlar bo‘yicha o‘zlashtirish, qiyin mavzular, oxirgi xatolar (savol + to‘g‘ri javob + yechim), tavsiyalar.

## Ota-onalar qanday kuzatadi

1. **Jonli (Firebase sozlangandan keyin):** o‘quvchi *Profil* bo‘limidagi 8 belgili kodni yoki havolani ota-onaga yuboradi. Ota-ona ilovani ochib “Men ota-onaman” → kodni kiritadi. Natijalar avtomatik yangilanib turadi.
2. **Hisobot havolasi (sozlashsiz ishlaydi):** *Profil → “Hisobot havolasini yuborish”* — Telegram orqali yuboriladi, ota-ona ochganda o‘sha paytdagi to‘liq hisobotni ko‘radi.

## Firebase’ni ulash (jonli kuzatish uchun)

1. https://console.firebase.google.com → **Add project** (Google Analytics shart emas).
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable.**
3. **Build → Firestore Database → Create database** (production mode, eur3 yoki yaqin region).
4. **Firestore → Rules** bo‘limiga `firestore.rules` faylidagi qoidalarni qo‘ying → **Publish**.
5. **Project settings → Your apps → Web (</>)** → ilovani ro‘yxatdan o‘tkazing va chiqqan `firebaseConfig` ni `src/firebaseConfig.ts` ga yozing.
6. **Authentication → Settings → Authorized domains** ga `<username>.github.io` ni qo‘shing.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:5173
npm run check    # barcha savol generatorlarini tekshirish
npm run build
```

`main` branchga push qilinganda GitHub Actions ilovani avtomatik ravishda **GitHub Pages**’ga joylaydi.

> Eslatma: ball hisobi taxminiy. Haqiqiy imtihonda natija Rasch modeli bo‘yicha hisoblanadi; sertifikat 46 balldan beriladi.
