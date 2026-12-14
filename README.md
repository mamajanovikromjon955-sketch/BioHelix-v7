# BioHelix 3D (v9.1.0)

BioHelix v9.1 — 8 ta biologiya boʻlimi, 9 ta interaktiv 3D oʻyin, **BioChess 3D** multik organlar shaxmati, genetika kalkulyatori va 3 tillik (UZ / EN / RU) oflayn taʼlim ilovasi.

## Oʻrnatish va yigʻish (Build)
1. Repoda eski `android/` papkasi bo‘lsa, o‘chiring (build uni o‘zi yaratadi).
2. GitHub Secrets boʻlimiga `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` va `KEY_PASSWORD` qiymatlarini kiriting.
3. `main` branchga push qilinganda GitHub Actions avtomatik ravishda `BioHelix-debug.apk` va `BioHelix-v9.1.0-SIGNED.aab` fayllarini yigʻadi.

## Talablar (Google Play, API 36)
Loyiha Capacitor 8 (Android target SDK 36) da yigʻiladi. GitHub Actions: Node 22, Java 21, Gradle 8.14.3.


## v9.0 — "Genetika" moduli
- **Masala yechishni o‘rganish** endi ikki yo‘nalishli: *DNK, RNK va Oqsil* (o‘zgarishsiz) va *Genetika* (yangi).
- Yangi fayllar: `masala_templates_genetika.js` (yadro + 76 bosqich, 4 bob), `masala_genetika_ui.js` (interfeys, Pennet katagi, imtihon), `masala_genetika_selftest.js` (`node masala_genetika_selftest.js`).
- Progress: `biohelix_genetika_progress_v1` (DNK bilan to‘qnashmaydi). Nazorat kodi: `Daraja: <bob*100+daraja>` (masalan 110 = 1-bob 10-daraja imtihoni) — mavjud o‘qituvchi tekshiruvchisi bilan ishlaydi.
- Yangi masala qo‘shish: `masala_templates_genetika.js` oxiridagi `CH` ro‘yxatida `M(id, sarlavha, formula, generator)` (matnli) yoki `P(...)` / `G(...)` qo‘shing.

## v9.1 — «Yechimni batafsil tushuntir»
- `masala_explain.js` (umumiy): har bir masala yechimida «📖 Yechimni batafsil tushuntir» tugmasi. Sonlar rangi: 🔵 shartdan, 🟢 hisoblangan, ⚪ qoida/doimiy (0,34; 345; 3 ta H bog‘ ...).
- **Genetika:** gameta va Pennet masalalari uchun parametrlarga qarab avtomatik 7 qadamli tushuntirish; matnli masalalar uchun `WHY` (yechish usuli) — `masala_templates_genetika.js` oxirida. Atamalar lug‘ati markazda va namuna ekranida.
- **DNK:** formula/doimiy sonlar manbasi (Chargaff, 0,34 nm, 345 Da, triplet, fosfodiefir, peptid bog‘ ...) va tenglama yechish yo‘riqnomasi avtomatik.
- Tugmadan javobdan OLDIN foydalanilsa, masala seriyaga hisoblanmaydi (maslahat kabi).
