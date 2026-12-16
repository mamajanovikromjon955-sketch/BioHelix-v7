// ============================================================================
// BIOHELIX V9.7.0 — Yangi yo'nalishlar (Mitoz-meyoz, Fotosintez, Oziq moddalar, Ekologiya)
// uchun «Yechimni batafsil tushuntir» kartalari. Kalit: 'bob.daraja'.
// ============================================================================
(function (root) {
  'use strict';
  const ME = root.MASALA_EXPLAIN;
  if (!ME || !ME.registerCards) return;
  const C = ME.C;

  const MIT = {
    '1.1': C(`n — gaploid (bitta to‘plam), 2n — diploid (ikki to‘plam). Jinsiy hujayra (gameta) n, tana hujayrasi (somatik) 2n xromosomaga ega. Poliploidda 3n, 4n, 6n bo‘ladi.`,
      [`Masalada 2n yoki n berilganini aniqlang.`, `Qaysi hujayra so‘ralganini belgilang: tana — 2n, gameta — n.`, `Sonni mos koeffitsiyentga ko‘paytiring yoki bo‘ling.`],
      `2n = 38 bo‘lsa, gametada n = 19.`),
    '1.2': C(`Hujayra formulasi: n — xromosoma to‘plami, c — DNK miqdori. G₁ davri 2n2c, S davrida DNK ikki hissa bo‘ladi, G₂ da 2n4c (har bir xromosoma 2 xromatidali).`,
      [`Davrni aniqlang (G₁, S, G₂).`, `Formulani yozing: G₁ — 2n2c, G₂ — 2n4c.`, `Xromosoma = n·koeffitsiyent, DNK molekulasi = c·koeffitsiyent.`],
      `2n = 8: G₂ da 8 xromosoma, 16 xromatida, 16 DNK molekulasi.`),
    '1.3': C(`Mitozda profaza va metafaza — 2n4c; anafazada xromatidlar ajraladi, xromosoma soni 2 baravar ortadi — 4n4c; telofazada ikki hujayra 2n2c ga o‘tadi. Xromatida soni anafazadan oldin 2·(xromosoma), anafazada 0 (hammasi mustaqil xromosoma).`,
      [`Fazani aniqlang.`, `Formulasini yozing (2n4c yoki 4n4c).`, `Xromosoma = n × son, xromatida va DNK = c × son.`],
      `2n = 14: anafazada 28 xromosoma, 28 DNK.`),
    '1.4': C(`Mitozda har bir bo‘linishda hujayra soni ikki hissa ko‘payadi: k bo‘linishdan so‘ng 2ᵏ hujayra. Jami xromosoma yoki DNK = hujayra soni × bitta hujayradagi son.`,
      [`Bo‘linishlar sonini k deb oling.`, `Hujayralar = m · 2ᵏ.`, `Jami = hujayralar × 2n (yoki G₂ da 4n molekula).`],
      `3 bo‘linish: 2³ = 8 hujayra; 2n = 6 bo‘lsa jami 48 xromosoma.`),
    '2.1': C(`Meyoz I da gomologik xromosomalar juft (bivalent) bo‘lib ajraladi, hujayra 2n4c dan n2c ga o‘tadi. Bivalent soni = n, tetrada ham n ta.`,
      [`Bosqichni aniqlang (profaza I, anafaza I...).`, `Formulasini yozing (2n4c yoki n2c).`, `Bivalent soni n ga teng.`],
      `2n = 10: profaza I da 5 bivalent, 10 xromosoma, 20 xromatida.`),
    '2.2': C(`Meyoz II mitozga o‘xshaydi: n2c → anafazada 2n2c → telofazada nc. Meyoz natijasida 4 ta gaploid hujayra hosil bo‘ladi.`,
      [`Bosqichni aniqlang.`, `Formulasi: profaza II — n2c, anafaza II — 2n2c, tugash — nc.`, `Kerakli sonni formuladan oling.`],
      `2n = 12: meyoz II anafazasida 12 xromosoma, 12 DNK molekulasi (formula 2n2c).`),
    '2.3': C(`Spermatogenezda 1 ta boshlang‘ich hujayradan 4 ta sperma, ovogenezda 1 ta tuxum va 3 ta qutb tanachasi hosil bo‘ladi.`,
      [`Jinsni aniqlang.`, `Sperma — ×4, tuxum — ×1 (qutb tanachasi — ×3).`, `Savol teskari bo‘lsa, bo‘ling.`],
      `20 ta boshlang‘ich hujayra: 80 sperma yoki 20 tuxum.`),
    '2.4': C(`Gameta turlari soni 2ⁿ (n — gomologik juftlar soni, krossingoversiz). Zigota kombinatsiyasi (2ⁿ)² = 4ⁿ. Barcha n xromosoma bir ota-onadan kelish ehtimoli (1/2)ⁿ.`,
      [`n ni toping (2n/2).`, `Formulani tanlang: 2ⁿ, 4ⁿ yoki (1/2)ⁿ.`, `Hisoblang.`],
      `2n = 6 → n = 3: gameta turlari 2³ = 8, zigota 4³ = 64.`),
    '3.1': C(`Changdonda 1 ta mikrosporotsit meyozdan 4 ta mikrospora beradi; har bir mikrospora mitoz bilan changga aylanib 2 ta sperma hosil qiladi: jami 8 ta sperma. Embrion xaltada 8 ta yadro bo‘ladi. Qo‘sh urug‘lanishda bitta sperma tuxum bilan qo‘shilib zigota (2n), ikkinchisi markaziy hujayra (2n) bilan qo‘shilib endosperm (3n) hosil qiladi.`,
      [`Qaysi hujayra so‘ralganini aniqlang (spora, sperma, embrion xalta).`, `Meyoz va mitoz sonini sanang.`, `Endosperm 3n, murtak 2n.`],
      `2n = 20: endosperm 30 xromosoma, murtak 20.`),
    '3.2': C(`Aralash masalalarda jarayonlar ketma-ket bajariladi: har qadamda hujayra soni va ularning formulasi o‘zgaradi. Jami DNK = hujayralar soni × bitta hujayradagi DNK.`,
      [`Jarayon ketma-ketligini yozing.`, `Har bosqichdan keyin hujayra soni va formula.`, `Oxirida jami miqdorni hisoblang.`],
      `4 hujayra × n = 5 xromosoma = 20 xromosoma.`),
    '3.3': C(`Teskari masalada natijadan boshlang‘ich sonni topasiz: n yoki 2n ni yoki hujayra formulasini jami sonlardan aniqlang.`,
      [`Berilgan jami sonlarni yozing.`, `Hujayra soniga bo‘lib, bitta hujayradagi sonni toping.`, `Formulaga (2n4c, n2c...) taqqoslang.`],
      `Jami 48 xromosoma, 4 hujayra → 12 ta → hujayra 2n = 12.`)
  };

  const FOTO = {
    '1.1': C(`Fotosintez tenglamasi: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Koeffitsiyentlar molyar nisbatni beradi: 1 mol glukoza ↔ 6 mol CO₂ ↔ 6 mol O₂.`,
      [`Berilgan moddaning molini toping.`, `Koeffitsiyentlar nisbatida so‘ralgan modda molini toping.`, `Molekulalar = mol × 6·10²³.`],
      `2 mol glukoza → 12 mol CO₂ va 12 mol O₂.`),
    '1.2': C(`Massa → mol → mol → massa. Mr: glukoza 180, CO₂ 44, H₂O 18, O₂ 32.`,
      [`n = m / Mr.`, `Tenglama koeffitsiyentlari bo‘yicha nisbat.`, `m = n · Mr.`],
      `180 g glukoza (1 mol) → 6 mol CO₂ = 264 g.`),
    '1.3': C(`Gaz hajmi n.sh. da: V = n · 22,4 L. Avval molni, keyin hajmni hisoblang.`,
      [`Hajmni molga aylantiring: n = V / 22,4.`, `Tenglama bo‘yicha nisbat.`, `Kerak bo‘lsa massaga o‘ting.`],
      `134,4 L CO₂ = 6 mol → 1 mol glukoza = 180 g.`),
    '1.4': C(`Suv fotolizda O₂ beradi (2H₂O → 4H⁺ + 4e⁻ + O₂): har 1 mol O₂ uchun 2 mol suv sarflanadi. 1 mol glukoza hosil bo‘lishida 6 mol O₂ ajraladi, ya’ni 12 mol suv fotolizga ketadi, 6 mol suv esa sintezda qaytadan hosil bo‘ladi (sof sarf 6 mol).`,
      [`O₂ molini toping.`, `Fotoliz uchun 2 mol H₂O har 1 mol O₂ ga.`, `Sof sarfni = sarflangan − hosil bo‘lgan.`],
      `6 mol O₂ uchun 12 mol H₂O fotolizga sarflanadi, sof sarf 6 mol.`),
    '2.1': C(`Yorug‘lik fazasi: 2H₂O → 4H⁺ + 4e⁻ + O₂. Har 1 mol O₂ ga 2 mol NADPH (4e⁻). 1 glukoza uchun 6 O₂ → 12 NADPH.`,
      [`O₂ molini toping.`, `NADPH = 2 × O₂, H₂O = 2 × O₂, e⁻ = 4 × O₂.`, `Glukoza uchun ko‘paytiring.`],
      `3 mol O₂ → 6 mol NADPH, 6 mol suv.`),
    '2.2': C(`Kalvin sikli: 1 CO₂ ga 3 ATF va 2 NADPH. 1 glukoza (6 CO₂) uchun 18 ATF va 12 NADPH. ATF energiyasi 40 kJ/mol; nafasda 38 ATF hosil bo‘ladi, shuning uchun sof ATF = 38 − 18 = 20.`,
      [`CO₂ yoki glukoza molini toping.`, `ATF = 3 × CO₂; NADPH = 2 × CO₂.`, `Energiya = ATF × 40 kJ.`],
      `2 mol glukoza → 12 mol CO₂ → 36 mol ATF.`),
    '2.3': C(`Fazalarni bog‘lash: berilgan gaz yoki massani molga aylantiring, glukozaga o‘ting, keyin ATF/NADPH ni hisoblang.`,
      [`Massani/hajmni molga aylantiring.`, `Glukoza yoki CO₂ ni toping.`, `ATF = 18 × glukoza, NADPH = 12 × glukoza.`],
      `264 g CO₂ = 6 mol → 1 mol glukoza → 18 mol ATF.`),
    '3.1': C(`Sof glukoza = fotosintez (yorug‘likda) − nafas (24 soat). Kompensatsiya nuqtasida fotosintez va nafas teng.`,
      [`Fotosintez va nafas tezligini yozing.`, `Vaqtga ko‘paytiring (nafas — 24 soat).`, `Ayirib sof miqdorni toping.`],
      `8 soat × 3 − 24 × 1 = 0 → kompensatsiya.`),
    '3.2': C(`Sof ATF: nafasdagi 38 ATF dan sintezga ketgan 18 ATF ayiriladi (20 ATF sof). Energiya = ATF × 40 kJ.`,
      [`Glukoza molini toping.`, `Sof ATF = 20 × glukoza.`, `Energiya = sof ATF × 40.`],
      `1 mol glukoza → 20 mol sof ATF → 800 kJ.`)
  };

  const OZIQ = {
    '1.1': C(`Oziq moddalarning energiyasi: 1 g oqsil va uglevod = 17,2 kJ, 1 g yog‘ = 38,9 kJ. 1 kkal = 4,2 kJ.`,
      [`Moddani aniqlang va energiyasini tanlang.`, `E = massa × 1 g energiyasi.`, `Kerak bo‘lsa kkal ↔ kJ o‘zgartiring.`],
      `50 g yog‘ = 50 × 38,9 = 1945 kJ.`),
    '1.2': C(`Ovqat energiyasi — har bir moddaning energiyalari yig‘indisi. Mahsulot tarkibi 100 g ga berilgan bo‘lsa, massaga proporsional.`,
      [`Har bir moddaning energiyasini alohida toping.`, `Yig‘ing.`, `Masalaning massasiga proporsional hisoblang.`],
      `20 g oqsil + 10 g yog‘ + 30 g uglevod = 344 + 389 + 516 = 1249 kJ.`),
    '1.3': C(`Ulush (%) = qism ÷ jami × 100. Sutkalik ehtiyojni foiz bo‘yicha bo‘lib, har bir modda massasini energiyadan toping.`,
      [`Jami energiyani toping.`, `Qismni jamiga bo‘ling.`, `Foizga aylantiring yoki massani E / e dan toping.`],
      `Yog‘ 389 kJ, jami 1000 kJ → 38,9%.`),
    '2.1': C(`Metabolik suv: 1 g yog‘dan 1,07 g, uglevoddan 0,55 g, oqsildan 0,41 g. Oqsilda azot 16%, shuning uchun oqsil = azot × 6,25. Azot balansi = kirgan − chiqqan.`,
      [`Modda yoki azotni aniqlang.`, `Koeffitsiyentga ko‘paytiring.`, `Balans uchun kirgan va chiqqan azotni solishtiring.`],
      `10 g azot → 62,5 g oqsil.`),
    '2.2': C(`Nafas koeffitsiyenti RQ = CO₂ / O₂: uglevod 1,0; oqsil 0,8; yog‘ 0,7. Asosiy almashinuv ≈ 1 kkal/(kg·soat). Ortiqcha energiya yog‘ga aylanadi (1 g = 38,9 kJ).`,
      [`Kerakli formulani tanlang.`, `Qiymatlarni qo‘ying.`, `Birligini tekshiring.`],
      `70 kg × 24 = 1680 kkal = 7056 kJ.`),
    '2.3': C(`Oksidlanish tenglamasidan mol nisbati: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O; C₁₆H₃₂O₂ + 23O₂ → 16CO₂ + 16H₂O. Gaz hajmi = mol × 22,4. Glukozaning 1 moli 2800 kJ beradi, shundan 38 ATF × 40 = 1520 kJ ATF da, qolgani issiqlik.`,
      [`n = m / Mr.`, `Koeffitsiyent bo‘yicha gaz moli.`, `V = n · 22,4; energiya = n × 1520 yoki 1280.`],
      `1 mol glukoza: 6 mol O₂ = 134,4 L.`)
  };

  const EKO = {
    '1.1': C(`Oziq zanjirida birinchi bo‘g‘in produsent (1-daraja). Har bir keyingi bo‘g‘inga energiyaning faqat 10% i o‘tadi (qolgani issiqlik va nafasga ketadi).`,
      [`Bo‘g‘in raqamini sanang.`, `Bir o‘tishda E × 0,1.`],
      `10 000 kJ → keyingi daraja 1000 kJ.`),
    '1.2': C(`k-bo‘g‘inga energiya E / 10^(k−1). Teskari hisobda ×10^(k−1). Biomassa piramidasi ham 10% qoidasiga amal qiladi.`,
      [`k ni aniqlang.`, `Pastga — bo‘ling, yuqoriga — ko‘paytiring.`, `10 darajasini ehtiyotkor sanang (k−1).`],
      `100 000 kJ, 4-bo‘g‘in: 100 000 / 10³ = 100 kJ.`),
    '1.3': C(`Jami energiya — har bir bo‘g‘indagi energiya yig‘indisi. Yo‘qotish = boshlang‘ich − oxirgi bo‘g‘in energiyasi.`,
      [`Har bo‘g‘in energiyasini yozing.`, `Yig‘ing yoki ayiring.`],
      `1000 + 100 + 10 = 1110 kJ.`),
    '2.1': C(`Eksponensial ko‘payish N = N₀·2^t. Son o‘zgarishi: N₁ = N₀ + tug‘ilish + immigratsiya − o‘lim − emigratsiya.`,
      [`Boshlang‘ich sonni yozing.`, `Qo‘shiladiganlar va ayiriladiganlarni ajrating.`, `Hisoblang.`],
      `100 × 2³ = 800.`),
    '2.2': C(`Belgilab qayta tutish: N = M·C / R. Zichlik D = N / A.`,
      [`M, C, R ni aniqlang.`, `Formulaga qo‘ying.`],
      `M = 40, C = 30, R = 6 → N = 200.`),
    '2.3': C(`Biomagnifikatsiya: har trofik darajada zahar 10 marta ortadi. NPP = GPP − R.`,
      [`Daraja raqamini toping.`, `×10^(k−1).`, `NPP uchun nafas sarfini ayiring.`],
      `Fitoplankton 2 birlik, 4-daraja: 2000 birlik.`),
    '3.1': C(`Energiyadan biomassaga: bo‘g‘indagi energiyani 1 kg dagi energiyaga bo‘ling. Teskari — massani energiyaga aylantirib 10^(k−1) ga ko‘paytiring.`,
      [`Bo‘g‘in energiyasini toping.`, `Massaga o‘ting (÷ kJ/kg).`, `Teskari bo‘lsa: × kJ/kg, × 10^(k−1).`],
      `1000 kJ, 250 kJ/kg → 4 kg.`),
    '3.2': C(`Samaradorlik 10% emas bo‘lishi mumkin: E · p^(k−1). Populyatsiya masalasida avval ko‘payishni, keyin yirtqich yo‘qotishini hisoblang.`,
      [`Ulushni o‘nlik kasr qiling.`, `(k−1) marta ko‘paytiring.`, `Ketma-ket jarayonlarda tartibni saqlang.`],
      `1 000 000 kJ, p = 0,2, 3-bo‘g‘in: 40 000 kJ.`)
  };

  ME.registerCards('mit', MIT, []);
  ME.registerCards('foto', FOTO, []);
  ME.registerCards('oziq', OZIQ, []);
  ME.registerCards('eko', EKO, []);
  ME.EXT_CARDS = { mit: MIT, foto: FOTO, oziq: OZIQ, eko: EKO };
})(typeof window !== 'undefined' ? window : globalThis);
