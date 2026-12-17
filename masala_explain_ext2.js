// ============================================================================
// BIOHELIX V10.1.0 — «Yechimni batafsil tushuntir» kartalari: yangi bosqichlar
// Genetika 8–9-boblar (krossingover, poliploidiya), DNK 3.10, 6.4, 7.5, 9.8–9.12, Ekologiya 4-bob.
// masala_explain.js va masala_explain_ext.js dan KEYIN yuklanadi.
// ============================================================================
(function (root) {
  'use strict';
  const ME = root.MASALA_EXPLAIN;
  if (!ME || !ME.C || !ME.GEN_CARDS) return;
  const C = ME.C;

  Object.assign(ME.GEN_CARDS, {
    '8.1': C(`Bitta xromosomadagi ikki gen birga o‘tadi, lekin krossingover tufayli yangi (rekombinant) gametalar ham hosil bo‘ladi. Masofa r M bo‘lsa, ikkita krossover gametaning har biri r/2 %, ikkita krossoversiz gametaning har biri (100 − r)/2 %. Masofa 50 M dan oshsa ham rekombinatsiya 50% dan ko‘p bo‘lmaydi.`,
      [`Genotipni xromosomalar bilan yozing: AB // ab (cis) yoki Ab // aB (trans).`, `Krossoversiz gametalar — xromosomalarning o‘zi, krossover gametalar — almashgan juftlar.`, `Ulushlarni r/2 va (100 − r)/2 bo‘yicha yozing.`, `Tahliliy chatishtirishda avlod ulushi = gameta ulushi; F₂ da gametalarni Pennet katagida ko‘paytiring.`],
      `AB // ab, r = 10 M: AB = ab = 45%, Ab = aB = 5%. Tahliliy chatishtirishda Aabb = 5%.`),
    '8.2': C(`Genetik xaritada masofalar qo‘shiladi: A–B + B–C = A–C. Qo‘shni genlar masofasi = yakka krossover % + qo‘sh krossover %. Nazariy qo‘sh krossover = r₁ × r₂; koinsidensiya C = amaliy / nazariy, interferensiya I = 1 − C.`,
      [`Genlarni bitta chiziqqa joylashtiring.`, `Yakka foiz berilsa, unga qo‘sh krossoverni qo‘shib masofani toping.`, `Nazariy qo‘sh = ikki masofa ulushlarining ko‘paytmasi.`, `C va I ni hisoblang.`],
      `A–B 20 M, B–C 10 M, amaliy qo‘sh 1%: nazariy 0,2 × 0,1 = 2%; C = 1 / 2 = 0,5; I = 0,5.`),
    '8.3': C(`Uch nuqtali tahliliy chatishtirishda 8 ta sinf bo‘ladi. Eng ko‘p ikki sinf — krossoversiz (ota-ona xromosomalari), eng kam ikki sinf — qo‘sh krossover. Qo‘sh krossoverda faqat o‘rtadagi gen o‘rnini almashtiradi — shu orqali tartib aniqlanadi.`,
      [`Sinflarni juftlang (o‘zaro to‘ldiruvchi gametalar).`, `Eng katta juftlik — ota-ona, eng kichigi — qo‘sh krossover.`, `Qo‘sh krossoverni ota-ona sinfi bilan solishtirib o‘rta genni toping.`, `Har bir oraliq: (yakka + qo‘sh) / N × 100.`],
      `ABC/abc ota-ona, AbC/aBc qo‘sh → o‘rtada B; tartib A–B–C.`),
    '8.4': C(`Masofalar va qo‘sh krossover ma’lum bo‘lsa, barcha gametalar ulushi topiladi: qo‘sh = q; yakka I = r₁ − q; yakka II = r₂ − q; krossoversiz = 100 − r₁ − r₂ + q. Har bir sinf ikkita gametaga teng bo‘linadi.`,
      [`Masofalarni (M) yozing; chetki masofa berilsa, ayirib qo‘shni masofani toping.`, `To‘rt guruh ulushini hisoblang.`, `Fazaga qarab qaysi gameta qaysi guruhga kirishini aniqlang.`, `N ga ko‘paytiring.`],
      `r₁ = 20, r₂ = 10, q = 1%: krossoversiz 71%, yakka I 19%, yakka II 9%, qo‘sh 1%.`),
    '8.5': C(`Ikki trigeterozigota chatishtirilganda har birining 8 xil gametasi alohida hisoblanadi (fazasiga qarab), keyin Pennet katagida ko‘paytiriladi. Retsessiv trigomozigota = ikkala ota-onaning abc gametasi ulushlari ko‘paytmasi.`,
      [`Har bir ota-onaning xromosomalarini yozing.`, `Ikkalasi uchun 8 tadan gameta ulushini toping.`, `So‘ralgan sinfga olib keladigan juftliklarni qo‘shing.`],
      `abc ulushi 0,32 bo‘lsa, o‘z-o‘zidan changlanishda aabbcc = 0,32² = 10,24%.`),
    '8.6': C(`Har xil xromosomadagi birikish guruhlari bir-biridan mustaqil: har bir guruh ehtimolini alohida topib ko‘paytiring.`,
      [`A–B va C–D juftliklarini ajrating.`, `Har biri uchun gameta ulushini toping.`, `Ehtimolliklarni ko‘paytiring.`],
      `A–B 12 M (cis): Ab = 6%; C–D 30 M: Cd = 15% → Ab·Cd = 0,06 × 0,15 = 0,9%.`),
    '8.7': C(`X-xromosomadagi ikki gen uchun ayolning xromosomalari uning ota-onasidan aniqlanadi: otasidan bitta X (o‘zgarmagan holda), onasidan ikkinchisi. O‘g‘illar X ni faqat onasidan oladi, shuning uchun o‘g‘illar fenotipi ona gametalarining ulushiga teng.`,
      [`Ayolning ikki X xromosomasini yozing.`, `Krossoversiz va krossover gametalar ulushini toping.`, `O‘g‘il: ona gametasi + Y; qiz: ona gametasi + otaning X i.`, `So‘ralgan jinsdagi ulushni hisoblang.`],
      `XᴬᵇXᵃᴮ, r = 40%: o‘g‘illarning 20% i ikkala belgi bo‘yicha sog‘lom (XᴬᴮY).`),
    '8.8': C(`Murakkab masalada birikkan genlar, letal gen va mustaqil genlar birga keladi. Letal genotip (masalan BB) tug‘ilmaydi, shuning uchun ulushlar tiriklar ichida hisoblanadi. Mustaqil genlar ehtimoli ko‘paytiriladi.`,
      [`Birikkan juftlik gametalarini topib, Pennet katagini tuzing.`, `Letal genotiplarni olib tashlang va qolganini 100% deb oling.`, `Mustaqil genlar ehtimolini ko‘paytiring.`, `N ga ko‘paytiring.`],
      `Bb × Bb: BB nobud → tiriklar ichida Bb = 2/3, bb = 1/3.`),
    '9.1': C(`Poliploidda gametalar xromosomalarning yarmini oladi: tetraploid (4n) — 2 tadan, geksaploid (6n) — 3 tadan; toq ploidda (3n, 5n) ikki xil gameta (n va n+1) hosil bo‘ladi. Ulushlar kombinatsiyalar soni bilan topiladi.`,
      [`Genotipdagi dominant va retsessiv allellarni sanang.`, `Gametaga tushadigan xromosomalar sonini aniqlang.`, `C(n, k) kombinatsiyalarini sanang.`, `Retsessiv avlod = retsessiv gametalar ulushlarining ko‘paytmasi.`],
      `AAaa: AA 1, Aa 4, aa 1 (jami 6) → selfingda aaaa = (1/6)² = 1/36 → 35 : 1.`),
    '9.2': C(`Yozma ishda bir nechta mustaqil gen birga beriladi: komplementarlik, ko‘p allellik (kodominantlik), letal gen, Bombey fenomeni. Har bir gen yoki gen juftligi alohida hisoblanib, ehtimolliklar ko‘paytiriladi.`,
      [`Har bir belgini boshqaruvchi genlarni yozing.`, `Avlod nisbatidan ota-ona genotipini toping (masalan 7/64 → AaBb × AaBb va RO × HO).`, `Har bir gen bo‘yicha ehtimollik topib ko‘paytiring.`, `Letal yoki Bombey holatini hisobga oling.`],
      `Yirik (9/16) va pushti (1/4) → 9/64; 20 480 × 9/64 = 2880.`)
  });

  Object.assign(ME.DNK_CARDS, {
    '3.10': C(`Oqsil uzunligidan aminokislotalar soni topiladi (har biri 0,1325 nm), i-RNK nukleotidlari = 3 × (aminokislotalar + stop-kodon). Ikkilamchi tuzilmada i-chi aminokislota (i+5)-chi bilan bog‘lansa, boshidagi 5 va oxiridagi 5 ta faqat bitta bog‘ga ega.`,
      [`Aminokislotalar sonini toping (n).`, `i-RNK nukleotidlari: 3(n + 1).`, `DNK juftlari i-RNK nukleotidlariga teng: A–T = A + U, G–C = G + C.`, `H = 2·(A–T) + 3·(G–C).`],
      `n = 899 → i-RNK = 2700 → uzunlik 2700 × 0,34 = 918 nm.`),
    '6.4': C(`Turli DNK zanjirlaridagi nukleotidlar «marta ko‘p/kam» bilan bog‘langan. 2-zanjirdagi nukleotid 1-zanjirdagi komplementiga teng (2-zanjir A = 1-zanjir T). Hammasini bitta noma’lum x orqali yozib, berilgan bog‘lar sonidan x topiladi.`,
      [`2-zanjir nukleotidlarini 1-zanjir komplementlariga almashtiring.`, `Barcha sonlarni x orqali ifodalang.`, `Fosfodiefir bog‘laridan N ni toping: N = F + 2.`, `x ni topib, so‘ralgan sonni hisoblang.`],
      `1-zanjir: A = 2x, T = 4x, G = 5x, C = 3x; N = 2·14x = 560 → x = 20.`),
    '7.5': C(`Har bir qism (ekzon, intron) DNKning ma’lum ulushini egallaydi va o‘z tarkibiga ega. Har bir qismda H = N + G, shuning uchun jami H = N × Σ ulush·(1 + G%).`,
      [`Har bir qism uchun ulush·(1 + G%) ni hisoblang va qo‘shing.`, `N = H / yig‘indi.`, `Har bir qismda N, G, A ni toping.`, `So‘ralgan son yoki farqni hisoblang.`],
      `Σ = 1,25, H = 30 000 → N = 24 000.`),
    '9.8': C(`H = N + G va F = N − 2 bo‘lgani uchun H − F = G + 2. Bir nechta DNK uchun (H − F) nisbati berilsa, guaninlar shu nisbatdan topiladi.`,
      [`H − F = G + 2 ekanini yozing.`, `Guanini ma’lum DNK orqali birlik x ni toping.`, `Qolgan DNKlarda G = k·x − 2.`, `G–C bog‘lari = 3·G.`],
      `1 : 2 : 1,5; G₃ = 58 → 60 = 1,5x → x = 40 → G₁ = 38 → 3·38 = 114.`),
    '9.9': C(`Ikki fragmentda vodorod bog‘lari teng bo‘lsa, bittasining H ini hisoblab, ikkinchisiga tenglashtiriladi. Uzunlikdan juftlar soni: L / 0,34.`,
      [`2-fragmentning N, T, G ini toping.`, `H₂ = 2T + 3G.`, `1-fragmentda G ni (jami G dan) toping va A = (H − 3G)/2.`, `So‘ralgan sonni hisoblang.`],
      `408 nm → 1200 juft; T = 840, G = 360 → H = 2760; G₁ = 400 → A₁ = 780.`),
    '9.10': C(`Molyar massadan nukleotidlar soni: N = M / 345. G–C bog‘larining H dagi ulushi s bo‘lsa: 3G = s·H va 2A = (1 − s)·H.`,
      [`N ni toping.`, `A va G ni H orqali ifodalab, N/2 = A + G dan H ni toping.`, `Ikkinchi fragmentda A ni (jami A dan) toping.`, `G = (H − 2A)/3.`],
      `N = 1464, s = 3/5 → A = G = 366, H = 1830; A_A = 594 → G_A = 214.`),
    '9.11': C(`Uch DNK uchun vodorod bog‘lari nisbati beriladi. Avval fosfodiefir bog‘lardan va nisbatlardan N lar topiladi, keyin H = N + G dan G lar.`,
      [`F dan N ni toping, shartdan boshqa N larni toping.`, `Ma’lum DNK uchun H ni hisoblang va nisbat bo‘yicha qolganlarini toping.`, `G = H − N.`],
      `H_Y = 800, nisbat 1,375 : 1 : 1,75 → H_X = 1100, H_Z = 1400.`),
    '9.12': C(`H + F = (N + G) + (N − 2) = 2N + G − 2. Birinchi DNK uchun yig‘indi va G berilsa, N topiladi; qolganlari uzunliklar nisbatidan.`,
      [`N₁ = (yig‘indi − G + 2) / 2.`, `Nisbat bo‘yicha N₂ va N₃.`, `Jami F = ΣN − 2 × (DNK soni).`],
      `3908 va G = 550 → N₁ = 1680; 1 : 1,5 : 1,2 → jami F = 6210.`)
  });

  if (ME.EXT_CARDS && ME.EXT_CARDS.eko) Object.assign(ME.EXT_CARDS.eko, {
    '4.1': C(`Konsument tartibi: I tartibli — 2-bo‘g‘in, II tartibli — 3-bo‘g‘in, III tartibli — 4-bo‘g‘in. Agar produsentning bir qismi yeyilmasa, piramida faqat yeyilgan qismga tegishli. Geterotroflar — produsentdan boshqa barcha bo‘g‘inlar.`,
      [`Bo‘g‘in raqamini aniqlang.`, `10% qoidasi bo‘yicha yeyilgan massani toping.`, `Yeyilmagan qism bo‘lsa, dastlabki massa = yeyilgan / (1 − ulush).`, `Geterotroflar uchun x + 10x + 100x = 111x.`],
      `Lochin 4 kg → yeyilgan bug‘doy 4 t; yarmi qolgan → dastlab 8 t.`),
    '4.2': C(`Ozuqa massasi uning tarkibidagi modda energiyasidan topiladi (uglevod va oqsil 17,6 kJ/g, yog‘ 38,9 kJ/g). Piramidada faqat massa ortishi (o‘sish) hisobga olinadi; masaladagi ortiqcha ma’lumotlarni ajrating.`,
      [`Modda massasi = energiya / kJ·g⁻¹.`, `Ozuqa massasi = modda massasi / ulush.`, `O‘sish × 10 = kerakli ozuqa.`, `Ortiqcha shartlarni hisoblamang.`],
      `1320 kJ / 17,6 = 75 g uglevod; 25% → 300 g kaltakesak → 30 kg bug‘doy.`)
  });
})(typeof window !== 'undefined' ? window : globalThis);
