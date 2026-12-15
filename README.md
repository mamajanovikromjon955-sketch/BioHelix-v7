# BioHelix 3D (v9.3.0)

BioHelix v9.0 — 8 ta biologiya boʻlimi, 9 ta interaktiv 3D oʻyin, **BioChess 3D** multik organlar shaxmati, genetika kalkulyatori va 3 tillik (UZ / EN / RU) oflayn taʼlim ilovasi.

## Oʻrnatish va yigʻish (Build)
1. Repoda eski `android/` papkasi bo‘lsa, o‘chiring (build uni o‘zi yaratadi).
2. GitHub Secrets boʻlimiga `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` va `KEY_PASSWORD` qiymatlarini kiriting.
3. `main` branchga push qilinganda GitHub Actions avtomatik ravishda `BioHelix-debug.apk` va `BioHelix-v9.3.0-SIGNED.aab` fayllarini yigʻadi.

## Talablar (Google Play, API 36)
Loyiha Capacitor 8 (Android target SDK 36) da yigʻiladi. GitHub Actions: Node 22, Java 21, Gradle 8.14.3.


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
