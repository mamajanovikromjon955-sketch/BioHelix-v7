# BioHelix 3D (v10.3.0)

BioHelix v9.0 — 8 ta biologiya boʻlimi, 9 ta interaktiv 3D oʻyin, **BioChess 3D** multik organlar shaxmati, genetika kalkulyatori va 3 tillik (UZ / EN / RU) oflayn taʼlim ilovasi.

## Oʻrnatish va yigʻish (Build)
1. Repoda eski `android/` papkasi bo‘lsa, o‘chiring (build uni o‘zi yaratadi).
2. GitHub Secrets boʻlimiga `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` va `KEY_PASSWORD` qiymatlarini kiriting.
3. `main` branchga push qilinganda GitHub Actions avtomatik ravishda `BioHelix-debug.apk` va `BioHelix-v9.9.0-SIGNED.aab` fayllarini yigʻadi.

## Talablar (Google Play, API 36)
Loyiha Capacitor 8 (Android target SDK 36) da yigʻiladi. GitHub Actions: Node 22, Java 21, Gradle 8.14.3.


## v10.3.0 — 3 ta yangi o‘yin va qulayliklar
- **Yangi o‘yinlar** («O‘yinlar» bo‘limi tepasida, ✨ Yangi o‘yinlar): *Qon yo‘li* (3D, 9 bosqich), *DNK tikuvchi* (3D, replikatsiya va transkripsiya), *Bog‘ qo‘riqchilari* (strategiya, 12 bosqich). Har birida Missiya va cheksiz Rekord rejimi, eng yaxshi 10 natija saqlanadi.
- O‘yinlar `games/*.html` da: mustaqil, oflayn. To‘liq ekranli oynada (iframe) ochiladi, til `?lang=` orqali uzatiladi. Telefonning «Orqaga» tugmasi avval o‘yin ichida bir qadam qaytaradi (`window.__appBack`), keyin oynani yopadi. Yopilganda iframe bo‘shatiladi (WebGL va ovoz to‘xtaydi).
- Bosh ekran: «60 FPS 3D O‘yinlar» tasmasi va yashil «Masala» suzuvchi tugmasi olib tashlandi (o‘yinlar pastki paneldagi «3D O‘yinlar» tugmasida). Aylanadigan DNK orqasidagi maydon och kulrang.
- **Kalkulyator**: tugmalar barmoq tekkan zahoti ishlaydi (pointerdown), tez yozishda bosish yo‘qolmaydi; ⌫ bosib turilsa ketma-ket o‘chiradi; ketma-ket amallar to‘g‘rilanadi; natijadan keyin yangi son yoziladi. Tugmalarga past, yumshoq ovoz (🔈/🔇 bilan o‘chiriladi). Oldingi hisob oyna yopilganda o‘chmaydi.
- Yangi fayllar: `games_hub.js`, `games/`. `build:web` va `sw.js` yangilandi.

## v10.2.0 — «Anatomiya 3D» bo‘limi (9 ta interaktiv model)
- **Yangi bo‘lim** (menyuda «🫀 Anatomiya 3D» va bosh ekranda tezkor kartalar): Yurak kesimi, O‘pka (nafas animatsiyasi, alveolalar), Buyrak (nefron, siydik hosil bo‘lishi), Ko‘z (yorug‘lik yo‘li), Bosh miya kesimi, Odam skeleti, Hazm qilish tizimi, Bakteriya (basilla), T4 bakteriofag.
- Modellar `anatomy/*.html` da: har biri mustaqil, oflayn, WebGL. Bo‘limdan to‘liq ekranli oynada (iframe) ochiladi; ilova tili `?lang=` orqali uzatiladi.
- **Orqaga**: «←» tugmasi yoki telefon tugmasi avval model ichidagi izoh kartasini, keyin modelni yopadi. Yopilganda iframe bo‘shatiladi (WebGL xotirasi qaytadi).
- **Shrift**: Inter ilova ichida (`fonts/Inter-*.woff`, lotin + kirill). Endi telefon mavzusidagi shrift (masalan, qo‘lyozma uslubi) modellarga ta’sir qilmaydi, internet kerak emas.
- Yangi fayllar: `anatomy_hub.js`, `anatomy/`, `fonts/`. `package.json` → `build:web` endi `anatomy/` va `fonts/` papkalarini ham `www/` ga ko‘chiradi; `sw.js` keshiga qo‘shildi.
- Model qo‘shish: faylni `anatomy/` ga qo‘ying, `anatomy_hub.js` dagi `MODELS` ro‘yxatiga yozing va `sw.js` ga qo‘shing.


## v9.0 — "Genetika" moduli
- **Masala yechishni o‘rganish** endi ikki yo‘nalishli: *DNK, RNK va Oqsil* (o‘zgarishsiz) va *Genetika* (yangi).
- Yangi fayllar: `masala_templates_genetika.js` (yadro + 76 bosqich, 4 bob), `masala_genetika_ui.js` (interfeys, Pennet katagi, imtihon), `masala_genetika_selftest.js` (`node masala_genetika_selftest.js`).
- Progress: `biohelix_genetika_progress_v1` (DNK bilan to‘qnashmaydi). Nazorat kodi: `Daraja: <bob*100+daraja>` (masalan 110 = 1-bob 10-daraja imtihoni) — mavjud o‘qituvchi tekshiruvchisi bilan ishlaydi.
- Yangi masala qo‘shish: `masala_templates_genetika.js` oxiridagi `CH` ro‘yxatida `M(id, sarlavha, formula, generator)` (matnli) yoki `P(...)` / `G(...)` qo‘shing.


## v9.1 — DNK kalkulyatori tuzatildi va «Yechimni batafsil tushuntir»
- **DNK kalkulyatori (`dna_calc.js`)**: endi 2-, 3-ko‘rsatkich kiritilsa avvalgilari **o‘chmaydi**. Foydalanuvchi kiritganlari ko‘k rangda saqlanadi, hisoblanganlari yashil. Kiritilgan hamma ko‘rsatkich birgalikda tenglamalar tizimi sifatida yechiladi (masalan N + A → G; V + N → A, G; |V−F| + A → N). Zid qiymatlar ogohlantiriladi. «📖 Qanday hisoblandi?» tugmasi har bir natija formulasini sonlar bilan ko‘rsatadi.
- **Yangi fayl `masala_explain.js`**: DNK va Genetika bo‘limlaridagi har bir masala (namuna, mashq, yakuniy sinov) uchun **«📖 Yechimni batafsil tushuntir»** tugmasi: masala nima so‘raydi, mavzu nima haqida, yechish rejasi, mini misol, yechim qadamlari (sonlar rangi: ko‘k — berilgan, kulrang — doimiy, yashil — hisoblangan), formulalar qayerdan kelib chiqishi. Gameta va Pennet masalalarida har bir qadam, jadval va nisbat avtomatik batafsil tushuntiriladi.
- Tenglama va hisoblash bosqichlari (1.4, 1.5, 2.1, 3.2, 3.4, 4.2, 4.6) uchun shu masala sonlari bilan to‘liq hisob avtomatik chiqadi.
- Barcha DNK yechimlarida har bir qator ostida «↳ bu qadamda nima topilmoqda» izohi chiqadi (umumiy qatlam).
- Tekshiruv: `node masala_explain_selftest.js`.

## v9.3.0 — Kengaytmalar (3.5–3.6, 4.5–4.7, 5-bob, 6-bob va Umumiy biologiya)
- **3-bob kengaytmasi (3.5–3.6):** Triduragay epistaz (`27:9:9:19`, `52:9:3`, `13:3`), modifikator genlar (`B_ + NN/Nn/nn`), duplikat komplementarlik (`3:5`), zigota yashovchanligi (`1:4:1`) va Pirsonning $\chi^2$ mezoni.
- **4-bob kengaytmasi (4.5–4.7):** X-xromosomadagi 2 gen krossingoveri, interferensiya ($I = 1 - C$) va xromosoma xaritasi.
- **5-bob:** Populyatsion genetika — Xardi-Vaynberg qonuni.
- **6-bob:** Ko‘p allellik (ABO + Rh, quyon mo‘ynasi), ZW/ZZ jinsga bog‘liq irsiylanish, triploid endosperm ($3n$).
- **Umumiy biologiya (`masala_templates_bio.js`):** Mitoz/meyoz ($n$ va $c$), ATF balansi va ekologik piramida.


## v9.9.0 — Orqaga tugmasi, moslashuvchan maket, o‘qiladigan matn, qadamma-qadam yechim
- **Telefonning «Orqaga» tugmasi** (`nav_back.js`): ilova yopilmaydi. Ketma-ketlik: ochiq oyna/menyu yopiladi → modul ichida bir bosqich orqaga → bo‘limdan bosh ekranga. Bosh ekranda 1-bosishda «Chiqish uchun yana bir marta bosing», 2 soniya ichida 2-bosishda chiqish. `@capacitor/app` plagini `package.json` ga qo‘shildi (u bo‘lmasa brauzer tarixi orqali ishlaydi).
- **Moslashuvchan maket:** `100dvh` (manzil paneli bilan siljimaydi), 320–430 px telefonlar, planshet (≥600/900 px), yotiq holat (past balandlik), notch/gesture chetlari; gorizontal siljish yo‘q.
- **Matn o‘lchami:** masala matnlari, javob tugmalari, hisobot va tushuntirish endi ekran kengligiga qarab 14–19 px (`clamp`); kartalar va ish maydoni chetki bo‘sh joylari kamaytirildi.
- **Yechim qadamma-qadam** (`masala_steps.js`): har bir qadam — «1-qadam» sarlavhasi, tepada tushuntirish matni, pastida alohida katakda amal/formula, oxirida «Javob». DNK, Genetika, ATF, Mitoz, Fotosintez, Oziq, Ekologiya va «Yechimni batafsil tushuntir» panelida bir xil.
- Hisobot JPG: kattaroq shrift, «🔍 Kattalashtirish» tugmasi.
- Test: `node masala_steps_selftest.js` (18 912 yechim, xato yo‘q).

## v9.8.0 — Masalalar: «Hisobotlar» bo‘limi (JPG)
- Yangi fayl: `masala_report.js`. Masalalar → «📑 Hisobotlar (JPG)» tugmasi.
- 7 yo‘nalish (DNK, Genetika, ATF, Mitoz-meyoz, Fotosintez, Oziq moddalar, Ekologiya) bo‘yicha **butun yo‘nalish**, **bob** va **daraja** hisoboti. Tugallanmagan bo‘lsa ham tayyorlanadi: tugallangan / jarayonda / boshlanmagan bosqichlar, to‘g‘ri-xato, vaqt, foiz va nazorat kodi.
- Natija JPG: ekranda ko‘rinadi, «💾 JPG saqlash» va «📤 Ulashish» tugmalari bor. O‘quvchi F.I.Sh va sinf shu yerda ham kiritiladi.
- Nazorat kodlari: daraja — avvalgidek; bob — `off + bob×100 + 99`; yo‘nalish — `off + 999`.

## v9.7.0 — 4 ta yangi masala yo‘nalishi (soddadan murakkabga)
Barcha masalalar shu loyiha uchun yangidan tuzilgan; har bir masala matnida kerakli doimiylar (Mr, 22,4 L/mol, 1 ATF = 40 kJ, 10% qoidasi, energiya qiymatlari) beriladi.
- **🔬 Mitoz va meyoz** (`masala_templates_mitoz.js`, kodlar 8101…): 3 bob, 10 daraja, 38 bosqich — n/2n, 2n4c formulalari, mitoz va meyoz fazalari, hujayralar soni, gametogenez, gameta xilma-xilligi, gulli o‘simlik sikli, teskari olimpiada masalalari.
- **🌿 Fotosintez** (`masala_templates_fotosintez.js`, 9101…): 3 bob, 8 daraja, 25 bosqich — mol, massa, gaz hajmi, suv fotolizi, yorug‘lik va Kalvin fazalari, ATF/NADPH, sof ATF, nafas balansi.
- **🍎 Oziq moddalar** (`masala_templates_oziq.js`, 10101…): 2 bob, 6 daraja, 17 bosqich — kJ va kkal, ovqat tarkibi, energiya ulushi, metabolik suv, azot balansi, RQ, asosiy almashinuv, glukoza va palmitin kislota oksidlanishi.
- **🌍 Ekologiya** (`masala_templates_ekologiya.js`, 11101…): 3 bob, 8 daraja, 17 bosqich — trofik darajalar, 10% qoidasi, biomassa, populyatsiya o‘sishi, belgilab qayta tutish, biomagnifikatsiya, NPP.
- Umumiy yordamchi: `masala_kit.js`. Tushuntirish kartalari: `masala_explain_ext.js`. Progress har bir yo‘nalish uchun alohida saqlanadi.
- Testlar: `node masala_mitoz_selftest.js`, `masala_foto_selftest.js`, `masala_oziq_selftest.js`, `masala_eko_selftest.js`, `masala_explain_selftest.js`.

## v9.6.0 — Genetika yo‘nalishi kengaytirildi (+20 bosqich), DNK/ATF ko‘rinishi yangilandi
- **Yangi fayl:** `masala_templates_genetika2.js` (A. O. Daminov, 2010 «Genetikadan masalalar to‘plami» asosida). Eski bosqich raqamlari o‘zgarmagan.
- **5-bob (Populyatsiya genetikasi) +2 daraja, 8 bosqich:** 5.2 tibbiy populyatsiya masalalari (q² dan q, shahar aholisida tashuvchilar, tulkilar, fenotip foizidan chastota); 5.3 MN kodominantlik, penetrantli dominant gen, o‘z-o‘zidan changlanish, skrining.
- **Yangi 7-bob «Tibbiy genetika» (4 daraja, 12 bosqich):** 7.1 egizaklar usuli (Xolsinger), 7.2 variatsion statistika (M, amplituda, vaznli o‘rtacha, moda, mediana), 7.3 shajara usuli (irsiylanish tipi va xavf), 7.4 qon guruhi + X-birikkan belgi.
- Nazorat kodlari: 7-bob 701–704, yakuniy sinov 710.
- **DNK va ATF** daraja/bosqich tugmalari genetikadagidek rangli: `N-daraja`, 2 ustunli `N-bosqich` tugmalari; mavzu kichik izoh sifatida.
- Testlar: `node masala_genetika2_selftest.js` (kitob qiymatlari + har bir bosqich mustaqil qayta hisoblanadi), `masala_genetika_selftest.js`, `masala_explain_selftest.js`.

## v9.5.0 — ATF yo‘nalishi kengaytirildi (+57 bosqich)
- Yangi manbalar: **«ATF — nazariya va masalalar to‘plami» (BIOPRO / A.S.U, 2026)** va **«Uchtepa ATM Biologiya — Husniddin ATF-3»** (40 ta to‘plam × 10 savol). Ikkala manbadagi masalalar tip bo‘yicha guruhlandi: avvalgi 87 tipda bor tiplar (masalan kitobning 1-bo‘limi, 2-bo‘limning asosiy qismi, Husniddin 28-, 37-to‘plamlari) takrorlanmadi, **yangi tiplar** qo‘shildi.
- Eski bosqich raqamlari **o‘zgarmadi** (yangi darajalar oxiriga qo‘shildi) — saqlangan natijalar buzilmaydi.
  - **2-bob, 5-daraja** (7 bosqich): 3-bosqichda ADF/ATF «n marta» o‘zgarishi va xloroplast ↔ mitoxondriya ko‘prigi.
  - **4-bob, 5–7-darajalar** (21 bosqich): kitobning 3-bo‘limi — jami n mol + bitta shart, ikki shart/«marta», kasr qismlar, ko‘p to‘qima (nerv, muskul, glikogen, qon).
  - **5-bob (yangi) — Olimpiada darajasi (Husniddin ATF-3)**, 5 daraja, 29 bosqich: ikki shartli tizimlar → farq/issiqlik/ATF → xloroplast va sintez → ADF/ATF dinamikasi → eng murakkab (uch hujayra, qorong‘ulik bosqichi).
- Jami: **5 bob, 146 bosqich**. Yangi fayl: `masala_templates_atf2.js` (`masala_templates_atf.js` dan keyin yuklanadi). Nazorat kodi 5-bob uchun: `7501…7505`, yakuniy sinov `7510`.
- Tekshiruv: `node masala_atf2_selftest.js` — 29 ta Husniddin namunasining javobi PDF variantlari orasida va savoldagi sonlar PDF bilan bir xil; 28 ta kitob namunasi kitob kaliti bilan teng; 57 bosqich × 200 tasodifiy masala xatosiz.
- Qamralmagan: Husniddin to‘plamining 23-to‘plami (ADF:ATF = 8:1 sharti ichki ziddiyatli — ATF − ADF = 64 butun yechim bermaydi), 28-to‘plam (3.1.2 bilan bir xil) va 37-to‘plam (4.4.1 bilan bir xil); «ATF-1 500 talik» faqat qo‘lyozma harf kalitlari (savol matni yo‘q).

## v9.4.0 — «Energiya almashinuvi (ATF)» yo‘nalishi
- **Masala yechishni o‘rganish** endi uch yo‘nalishli: *DNK, RNK va Oqsil*, *Genetika* va yangi **Energiya almashinuvi (ATF)**.
- Manba: «ATF: 87 ta Tip Masalalar va Eng Sodda Yechimlar» (BioPro darslari, A.S.U asosida). Barcha **87 ta tip** soddadan murakkabga 4 bob, 14 daraja va **89 bosqichga** ajratilgan (87 tip + 2 ta kirish bosqichi: *N1 — mol va massa (180/90/18 g)*, *N2 — ATF, ADF, H₃PO₄ va 40 kJ*; ular 1-bob 1-darajaning 1–2-bosqichlari).
  - **1-bob. Chala parchalanish (glikoliz)** — 3 daraja, 21 bosqich (PDF A-blok 1–20 + 2 kirish).
  - **2-bob. To‘liq parchalanish (aerob)** — 4 daraja, 25 bosqich (PDF B-blok 1–25).
  - **3-bob. ADF ↔ ATF muvozanati va fotosintez** — 3 daraja, 19 bosqich (PDF C-blok 1–11, D-blok 1–10 va A-19).
  - **4-bob. Aralash masalalar** — 4 daraja, 24 bosqich (PDF E-blok 1–21 va D-5, D-6, D-7).
- Har bir bosqichning **namunasi — PDF dagi 1-masala** (sonlari bilan); mashq masalalari generator orqali tasodifiy sonlar bilan tuziladi, javob doim dasturiy hisoblanadi.
- Yangi fayl: `masala_templates_atf.js`. Interfeys umumiy `masala_genetika_ui.js` orqali ishlaydi; `masala_explain.js` ga ATF kartalari qo‘shildi («📖 Yechimni batafsil tushuntir»).
- Progress: `biohelix_atf_progress_v1` (boshqa yo‘nalishlar bilan to‘qnashmaydi). Nazorat kodi: `Daraja: 7000 + bob*100 + daraja` (masalan 7101 — 1-bob 1-daraja; 7110 — 1-bob yakuniy sinovi). Mavjud o‘qituvchi tekshiruvchisi bilan ishlaydi.
- Tekshiruv: `node masala_atf_selftest.js <pdf-matni.txt>` — 87 ta namunani PDF javoblari bilan solishtiradi va ~42 000 tasodifiy masalani tekshiradi; `node masala_explain_selftest.js`.
- PDF dagi ikki ichki nomuvofiqlik tuzatildi: **C-9** (shartda «1/3», yechimida va javobida 1/4 — 1/4 olindi) va **D-5** (shartdagi «32 mol» farq 1/4 holatda butun y bermaydi — farq 52 mol qilindi; javob 43200 o‘zgarmadi).
- `package.json` dagi `build:web` ro‘yxatiga avval tushib qolgan `masala_explain.js` ham qo‘shildi (aks holda APK da «Yechimni batafsil tushuntir» tugmasi chiqmasdi).

## v10.0.0 — Milliy sertifikat: yozma ish rejimi
- `masala_yozma.js`: Masalalar → «📝 Milliy sertifikat: yozma ish». 3 topshiriq (41: 30, 42: 35, 43: 10 ball = 75), 80 daqiqa taymer.
- Bandlar mavjud banklardan (DNK, ATF, Fotosintez, Genetika, Mitoz) tasodifiy, qiyinlik bo'yicha tanlanadi. Masalalar rasmiy emas.
- Hisob (A) avtomatik tekshiriladi (son: 0,5% tolerantlik; son bo'lmasa variantlardan tanlanadi). Usul (M) — o'quvchi o'zi baholaydi. Ball taqsimoti taxminiy: 60% usul, 40% hisob.
- Natijalar `biohelix_yozma_v1` kalitida saqlanadi (oxirgi 30 urinish).
- Test: `node masala_yozma_selftest.js`.

## v10.1.0 — «Aralash» to'plami asosida yangi tiplar
- **Genetika 8-bob «Krossingover: milliy sertifikat darajasi»** (`masala_templates_genetika3.js`, 28 bosqich): ikki birikkan gen (tahliliy, F₂, cis × trans, faqat urg'ochida krossingover, 50 M dan katta masofa), genetik xarita, uch nuqtali jadval (tartib, masofa, qo'sh krossingover, koinsidensiya/interferensiya, faza), trigeterozigota sonlari, trigeterozigota × trigeterozigota, ikki birikish guruhi, X-xromosomadagi ikki gen, tirnoq displaziyasi + qon guruhi, birikish + letal + modifikator, uch gen + X.
- **Genetika 9-bob «Poliploidiya va yozma ish 41 uslubi»** (9 bosqich): tetra-, tri-, penta-, geksaploid gametalari, kumulyativ ta'sir; komplementarlik + ko'p allellik (nisbatdan ota-onani topish), toj shakli + letal gen, Bombey + chala dominantlik.
- **DNK** (`masala_templates_dnk_ms.js`): 3.10, 6.4, 7.5, 9.8–9.12 — oqsil tuzilmasidan i-RNK/DNK, zanjirlararo nisbatlar, ekzon/intron jadvali, H − F = G + 2, teng H li fragmentlar, molyar massa va G–C ulushi, X:Y:Z nisbati, (H + F) yig'indisi.
- **Ekologiya 4-bob** (7 bosqich): konsument tartiblari, yeyilmagan produsent, geterotroflar, ozuqa moddasi energiyasi, bolalarni boqish, quyon–tulki, tyulen.
- **Yozma ish** 41–43 tuzilmasi 2026-yil kuzgi imtihon namunalariga moslandi (41 — gen ta'siri, 42 — birikish, 43 — DNK/oqsil).
- Tushuntirish kartalari: `masala_explain_ext2.js`.
- Testlar: `node masala_genetika3_selftest.js`, `node masala_dnk_ms_selftest.js` (manbadagi yechilgan javoblar bilan solishtirish ham bor).
