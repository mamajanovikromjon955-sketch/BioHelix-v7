// ============================================================================
// BIOHELIX V9.1 — «YECHIMNI BATAFSIL TUSHUNTIR» MODULI (masala_explain.js)
// Genetikani / DNKni 0 dan boshlayotganlar uchun: har bir masalaga qo‘shimcha tugma.
//  1) Masala nimani so‘raydi va nima berilgan
//  2) Mavzu nima haqida + umumiy yechish rejasi + mini misol
//  3) Shu masalaning yechimi qadamma-qadam (sonlar RANG bilan: berilgan / doimiy / hisoblangan)
//  4) Formulalar QAYERDAN kelib chiqqani (atamalar va qoidalar izohi)
//  5) Gameta va Pennet masalalari uchun avtomatik, to‘liq batafsil yechim (jadval bilan)
// Hech narsani o‘zgartirmaydi: faqat mavjud masala ma’lumotlariga qo‘shimcha tushuntirish yaratadi.
// ============================================================================
(function (root) {
  'use strict';

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // ==========================================================================
  // 1. ATAMALAR VA FORMULALAR KELIB CHIQISHI (matnda uchrasa avtomatik chiqadi)
  // ==========================================================================
  const TERMS_DNK = [
    { k: 'chargaff', t: 'Chargaff qoidasi (juftlashish)', re: /Chargaff|A\s*=\s*T|G\s*=\s*C|komplementar/i,
      b: `DNK qo‘sh zanjirdan iborat. Bir zanjirdagi har bir nukleotid ikkinchi zanjirdagi «juft»i bilan bog‘lanadi: A faqat T bilan, G faqat C bilan. Shuning uchun A soni = T soni, G soni = C soni. Misol: A = 360 bo‘lsa, T ham 360 ta.` },
    { k: 'N', t: 'N — jami nukleotidlar soni', re: /\bN\b|nukleotidlar soni|jami nukleotid/i,
      b: `N = A + T + G + C. A = T va G = C bo‘lgani uchun N = A + A + G + G = 2·(A + G). Bitta zanjirda N ning yarmi (N/2) nukleotid bor. Misol: A = 360, G = 540 → N = 2·(360 + 540) = 1800.` },
    { k: 'H', t: 'H — vodorod bog‘lari (2A + 3G qayerdan?)', re: /\bH\b|\bV\b|vodorod/i,
      b: `Ikki zanjirni vodorod bog‘lari ushlab turadi: A–T juftida 2 ta, G–C juftida 3 ta. A–T juftlari A ta, G–C juftlari G ta bo‘lgani uchun: H = 2·A + 3·G. Qulay shakl: 2A + 3G = (2A + 2G) + G = N + G, ya’ni H = N + G. Misol: A = 3, G = 2 → H = 6 + 6 = 12; N = 10, N + G = 12 ✓.` },
    { k: 'F', t: 'F — fosfodiefir bog‘lari (N − 2 qayerdan?)', re: /\bF\b|fosfodi/i,
      b: `Fosfodiefir bog‘i bitta zanjirda qo‘shni nukleotidlarni ulaydi. n ta nukleotidni ulash uchun n − 1 ta bog‘ kerak (5 ta bo‘lakni ulash uchun 4 ta tugun kabi). Bitta zanjirda n = N/2 nukleotid → F₁ = N/2 − 1. Ikki zanjir bor: F = 2·(N/2 − 1) = N − 2.` },
    { k: 'HF', t: 'H − F = G + 2 qayerdan?', re: /(H|V)\s*[−-]\s*F\b|\|\s*(H|V)\s*[−-]\s*F/,
      b: `H = N + G, F = N − 2. Ayirsak: H − F = (N + G) − (N − 2) = G + 2. Shuning uchun H − F berilsa G = (H − F) − 2.` },
    { k: 'L', t: 'L — DNK uzunligi (0,34 nm)', re: /0[,.]34|\bnm\b|uzunlik/i,
      b: `Qo‘shni nukleotidlar orasidagi masofa 0,34 nm. DNK ikki zanjir yonma-yon bo‘lgani uchun uzunlik BITTA zanjir bo‘yicha o‘lchanadi: L = (N/2)·0,34. Teskarisi: bitta zanjirdagi nukleotid soni n = L : 0,34, jami N = 2n.` },
    { k: 'mass', t: 'Massa (345 Da va aminokislota massasi)', re: /345|massa|\bDa\b|\bD\b/i,
      b: `Bitta nukleotidning o‘rtacha massasi 345 Da, shuning uchun M(DNK) = N·345. Bitta aminokislota massasi ≈ 110 Da (ba’zi masalalarda 120 deb olinadi — masalada aytiladi): M(oqsil) = aminokislotalar soni · 110 (yoki 120).` },
    { k: 'mrna', t: 'Transkripsiya: i-RNK', re: /i-RNK|mRNA|transkripsiya/i,
      b: `i-RNK DNKning faqat bitta zanjiridan (matritsa zanjir) nusxa olinadi, shuning uchun i-RNK nukleotidlari soni = N/2. Juftlashish qoidasi: DNKdagi A → RNKda U, T → A, G → C, C → G (RNKda timin yo‘q, o‘rniga uratsil U bor).` },
    { k: 'codon', t: 'Kodon, aminokislota va N = 6·AK', re: /kodon|triplet|aminokislota|\bn_ak\b|\bAK\b/i,
      b: `3 ta ketma-ket nukleotid = 1 kodon (triplet) = 1 aminokislota. i-RNKda N/2 nukleotid → kodonlar (N/2)/3 = N/6 ta. Demak aminokislotalar soni AK = N/6, teskarisi: N = 6·AK. Misol: 100 aminokislotali oqsil uchun DNKda 600 nukleotid.` },
    { k: 'stop', t: 'Stop-kodon', re: /stop|UAA|UAG|UGA/i,
      b: `UAA, UAG, UGA kodonlari aminokislotani kodlamaydi — ular translyatsiyani to‘xtatadi. Shuning uchun masalada stop-kodon bo‘lsa, aminokislotalar soni = kodonlar − 1.` },
    { k: 'pep', t: 'Peptid bog‘ va suv', re: /peptid|suv|H₂O/i,
      b: `Peptid bog‘i aminokislotalarni zanjirga ulaydi. n ta aminokislotada n − 1 ta peptid bog‘ bor (fosfodiefir bog‘ kabi). Har bir bog‘ hosil bo‘lganda 1 molekula suv (H₂O) ajraladi, shuning uchun suv molekulalari soni = peptid bog‘lar soni.` },
    { k: 'trna', t: 't-RNK soni', re: /t-RNK/i,
      b: `Translyatsiyada har bir kodonga 1 ta t-RNK (antikodoni bilan) keladi. Shuning uchun t-RNK molekulalari soni = kodonlar soni (stop-kodonga t-RNK kelmaydi).` },
    { k: 'turn', t: 'Spiral o‘ramlari', re: /o‘ram|spiral/i,
      b: `DNK spiralining 1 o‘rami = 10 nukleotid jufti = 20 nukleotid = 3,4 nm. Shuning uchun o‘ramlar soni = N/20 yoki L : 3,4.` },
    { k: 'pct', t: 'Foizlar: A + G = 50%', re: /%|foiz/i,
      b: `Qo‘sh zanjirda jami 100%. A = T, G = C bo‘lgani uchun A% + G% = 50%. Agar G = 30% bo‘lsa, C = 30%, A = T = 50% − 30% = 20%. Son = N · foiz : 100.` },
    { k: 'sys', t: 'Tenglama tuzish (x, y)', re: /\bx\b|\by\b|tenglama|sistema/i,
      b: `Noma’lum sonlarni harf bilan belgilaymiz (masalan A = x, G = y). Masaladagi har bir shartni tenglamaga aylantiramiz. Ikkita noma’lum uchun ikkita tenglama kerak. Yechish: bitta tenglamadan x ni y orqali yozib, ikkinchisiga qo‘yamiz (o‘rniga qo‘yish) yoki tenglamalarni qo‘shib/ayirib bitta noma’lumni yo‘qotamiz.` },
    { k: 'revtr', t: 'Teskari transkripsiya', re: /teskari transkripsiya/i,
      b: `Teskari transkripsiyada i-RNKdan DNK sintezlanadi: DNKning bir zanjiri i-RNKga komplementar, ikkinchisi i-RNKning o‘ziga o‘xshash (U o‘rniga T). Shuning uchun DNKda A = T = RNKdagi (A + U), G = C = RNKdagi (G + C).` },
    { k: 'intron', t: 'Ekzon, intron, splaysing', re: /intron|ekzon|splaysing/i,
      b: `Eukariot gen ekzonlar (oqsilni kodlaydi) va intronlar (kodlamaydi) dan iborat. Transkripsiyadan keyin intronlar kesib olib tashlanadi (splaysing). Oqsil faqat ekzonlardan: AK = (ekzon nukleotidlari)/3. DNKdagi butun gen = ekzon + intron.` },
    { k: 'restr', t: 'Restriktaza (EcoRI, BamHI)', re: /restriktaz|EcoRI|BamHI/i,
      b: `Restriktaza DNKni aniq ketma-ketlikdan kesadi. Har bir kesishda ma’lum miqdor vodorod bog‘i uziladi: EcoRI — 8 ta, BamHI — 10 ta (masalada boshqacha aytilsa, o‘sha olinadi). Chiziqli DNKni k marta kessak k + 1 bo‘lak hosil bo‘ladi: bo‘laklar = kesishlar + 1.` },
    { k: 'plasmid', t: 'Plazmid (halqasimon DNK)', re: /plazmid|halqasimon/i,
      b: `Plazmid — halqa shaklidagi DNK: uchlari yo‘q, shuning uchun fosfodiefir bog‘lar soni F = N (chiziqli DNKda N − 2). k ta kesishda k ta bo‘lak hosil bo‘ladi (chiziqli: k + 1) va 2k ta fosfodiefir bog‘i uziladi.` },
    { k: 'redup', t: 'Reduplikatsiya (DNK ikki hissa bo‘lishi)', re: /reduplikatsiya|replikatsiya/i,
      b: `Reduplikatsiyada ona DNK ikki zanjirga ajraladi (vodorod bog‘lar uziladi), har bir zanjirga komplementar yangi zanjir quriladi (yangi vodorod bog‘lar hosil bo‘ladi). Yangi DNKning tarkibi ona DNK bilan bir xil.` },
    { k: 'cyc', t: 'Siklik va atsiklik aminokislotalar', re: /siklik|atsiklik/i,
      b: `Halqali (siklik) aminokislotalar: Fen, Tir, Gis, Trp — 4 xil. Qolgan 16 xil — atsiklik (halqasiz). Kodonlarni aminokislotaga aylantirib, siklik yoki atsiklikligini sanaymiz.` }
  ];

  const TERMS_GEN = [
    { k: 'geno', t: 'Gen, allel, genotip, fenotip', re: /genotip|fenotip|\bAa\b|\bAA\b|\baa\b|allel|dominant|retsessiv|zigota/i,
      b: `Allel — genning varianti, harf bilan yoziladi. BOSH harf (A) — dominant (ustun) allel, kichik harf (a) — retsessiv (yashirin) allel. Genotip — organizmning allellari (AA, Aa, aa); fenotip — tashqi belgisi (rangi, shakli). Gomozigota — ikki allel bir xil (AA yoki aa); geterozigota — har xil (Aa). Dominant allel bo‘lsa (A_) fenotipda u ko‘rinadi; retsessiv belgi faqat aa da ko‘rinadi. «A_» yozuvi: «A bor, ikkinchisi A yoki a — farqi yo‘q».` },
    { k: 'gamete', t: 'Gameta nima va u qanday hosil bo‘ladi', re: /gameta/i,
      b: `Gameta — jinsiy hujayra (sperma yoki tuxum hujayra). Gameta hosil bo‘lganda har bir juft allel ajraladi va gametaga har juftdan FAQAT BITTA allel tushadi. Shuning uchun Aa → A yoki a; AA → faqat A; aa → faqat a. (Gametalar «sofligi» qonuni.)` },
    { k: 'two', t: 'Gameta xillari soni: 2ⁿ', re: /2ⁿ|2\^|xil gameta|2²|2³/i,
      b: `Gameta xillari soni = 2ⁿ, bunda n — geterozigota juftlar soni (gomozigota juft yangi xillik bermaydi). AaBb: n = 2 → 2² = 4 xil (AB, Ab, aB, ab). AaBBCc: n = 2 → 4 xil. AABBcc: n = 0 → 2⁰ = 1 xil.` },
    { k: 'punnett', t: 'Pennet katagi', re: /Pennet|katak|jadval|P:\s/i,
      b: `Pennet katagi — chatishtirishda hamma gameta uchrashuvlarini ko‘rsatadigan jadval. Ota gametalari — ustunlarga, ona gametalari — satrlarga yoziladi. Har bir katak = shu satr gametasi + shu ustun gametasi (ikki gameta qo‘shilib, avlod genotipini beradi). Kataklar soni = ota gametalari × ona gametalari. Hamma kataklar teng ehtimolli. Genotipni yozishda bosh harf oldin: aA emas, Aa.` },
    { k: 'ratio', t: 'Nisbat va foiz qanday topiladi', re: /nisbat|:\s*\d|%|foiz/i,
      b: `Bir xil fenotipli kataklarni sanaymiz va sonlarni eng kichik butun sonlar nisbatiga keltiramiz: 12 ta A_ va 4 ta aa → 12 : 4 = 3 : 1. Foiz = (sinfdagi kataklar / hamma kataklar) × 100%. Masalan 3 ta A_ katagi 4 tadan: 3/4 = 75%.` },
    { k: 'mendel', t: 'Aa × Aa (3:1), tahliliy chatishtirish (1:1)', re: /3\s*:\s*1|1\s*:\s*1|tahliliy|Aa\s*×\s*Aa/i,
      b: `Aa × Aa: gametalar A, a va A, a → 1 AA : 2 Aa : 1 aa. Dominant fenotip (AA va Aa) 3 qism, retsessiv (aa) 1 qism → 3 : 1. Tahliliy chatishtirish — noma’lum genotipli organizmni retsessiv gomozigota (aa) bilan chatishtirish: Aa × aa → 1 Aa : 1 aa (1 : 1) bo‘lsa, noma’lum organizm Aa bo‘lgan; hammasi Aa bo‘lsa — AA.` },
    { k: 'mult', t: 'Ehtimollarni ko‘paytirish qoidasi', re: /ko‘paytirish|ehtimol|\(3\/4\)|\(1\/4\)/i,
      b: `Mustaqil hodisalarning ehtimoli ko‘paytiriladi. Bitta belgi uchun Aa × Aa da dominant 3/4, retsessiv 1/4. Ikki belgi birga: A_B_ = 3/4 · 3/4 = 9/16; aabb = 1/4 · 1/4 = 1/16. Bir nechta farzandning hammasi dominant: (3/4)ⁿ.` },
    { k: 'sex', t: 'Jinsga birikkan irsiyat (X, Y)', re: /X\^|jinsga|\bXY\b|\bXX\b|gemofiliya|daltonizm|kasal/i,
      b: `Gen X xromosomada joylashgan. Qiz — XX, o‘g‘il — XY. Y xromosomada bu gen yo‘q, shuning uchun o‘g‘ilda BITTA retsessiv allel ham belgi beradi (X^h Y — kasal). X^H X^h qiz — sog‘lom tashuvchi. O‘g‘il X ni onadan, Y ni otadan oladi (kriss-kross irsiyat: kasal ona → hamma o‘g‘il kasal).` },
    { k: 'blood', t: 'Qon guruhlari (I^A, I^B, i) va rezus', re: /qon|I\^|guruh|rezus|Rh/i,
      b: `Qon guruhi 3 ta allel bilan belgilanadi: I^A, I^B (ikkalasi dominant, bir-biriga nisbatan teng kuchli) va i (retsessiv). Har kishida 2 ta allel bor. I guruh = ii; II guruh = I^A I^A yoki I^A i; III guruh = I^B I^B yoki I^B i; IV guruh = I^A I^B. Rezus: Rh⁺ dominant (RR yoki Rr), Rh⁻ = rr.` },
    { k: 'inc', t: 'Chala dominantlik', re: /chala dominant|1\s*:\s*2\s*:\s*1/i,
      b: `Chala dominantlikda geterozigota oraliq belgi beradi (masalan qizil × oq → pushti). Shuning uchun AA, Aa, aa uchalasi turli fenotip: fenotip nisbati genotip nisbati bilan bir xil — 1 : 2 : 1.` },
    { k: 'compl', t: 'Komplementarlik (9:7, 9:6:1)', re: /komplementarlik|9\s*:\s*7|9\s*:\s*6\s*:\s*1/i,
      b: `Komplementarlikda belgi ikki genning dominant allellari BIRGA bo‘lganda paydo bo‘ladi. AaBb × AaBb dagi 16 katak 9 (A_B_) : 3 (A_bb) : 3 (aaB_) : 1 (aabb) ga bo‘linadi. 9 : 7 — faqat A_B_ rangli, qolgan 3 + 3 + 1 = 7 tasi oq. 9 : 6 : 1 — A_B_ bir xil, A_bb va aaB_ (3 + 3 = 6) boshqa, aabb uchinchi fenotip.` },
    { k: 'epi', t: 'Epistaz (9:3:4, 12:3:1, 13:3)', re: /epistaz|12\s*:\s*3|9\s*:\s*3\s*:\s*4|13\s*:\s*3/i,
      b: `Epistaz — bir genning ikkinchi gen ta’sirini «yopib qo‘yishi». Yana AaBb × AaBb dagi 9 : 3 : 3 : 1 sinflar qayta guruhlanadi. Retsessiv epistaz (masalan bb yopadi): 9 : 3 : 4 (3 + 1 = 4). Dominant epistaz (A yopadi): 12 : 3 : 1 (9 + 3 = 12). 13 : 3 — 9 + 3 + 1 = 13 bir xil, 3 tasi boshqa.` },
    { k: 'poly', t: 'Polimeriya (15:1, 1:4:6:4:1)', re: /polimer|1\s*:\s*4\s*:\s*6|15\s*:\s*1/i,
      b: `Polimeriya — bitta belgiga bir necha gen birga ta’sir qiladi. Nokumulyativ: belgi uchun kamida bitta dominant allel yetarli → 15 (kamida bitta A yoki B) : 1 (aabb). Kumulyativ: dominant allellar soni qancha ko‘p, belgi shuncha kuchli → 4, 3, 2, 1, 0 ta dominant allelli avlodlar 1 : 4 : 6 : 4 : 1 nisbatda.` },
    { k: 'cross', t: 'Birikkan genlar va krossingover', re: /krossingover|birikkan|krossover|\bk%|RF/i,
      b: `Bir xromosomada joylashgan genlar birga irsiylanadi (birikkan). Krossingover — xromosomalar bo‘lak almashishi; u k% hujayrada ro‘y bersa: krossoverli gametalar har biri k/2 %, krossoversiz gametalar har biri (100 − k)/2 %. Misol: k = 20% → krossoversiz 40% dan, krossoverli 10% dan (40 + 40 + 10 + 10 = 100).` },
    { k: 'lethal', t: 'Letal gen', re: /letal/i,
      b: `Letal gen — ma’lum genotipli organizm tug‘ilmasdan nobud bo‘ladi. Aa × Aa da 1 AA : 2 Aa : 1 aa dan, masalan, AA nobud bo‘lsa, tirik qolganlar 2 Aa : 1 aa = 2 : 1.` },
    { k: 'pen', t: 'Penetrantlik', re: /penetrant/i,
      b: `Penetrantlik — kerakli genotipli organizmlarning necha foizida belgi haqiqatan namoyon bo‘lishi. Belgili avlod ulushi = (genotip bo‘yicha ulush) × penetrantlik. Masalan 1/4 · 80% = 20%.` },
    { k: 'bombay', t: 'Bombey fenomeni', re: /Bombey|\bhh\b/i,
      b: `Bombey fenomeni — hh genotipi qon guruhi genlarining ishlashiga yo‘l qo‘ymaydi (epistaz): odam qon guruhi aslida II, III yoki IV bo‘lsa ham, tekshiruvda I guruh ko‘rinadi.` }
,
    { k: 'epistasis', t: 'Epistaz, modifikator, χ² va interferensiya', re: /epistaz|modifikator|χ²|interferensiya|xardi|vaynberg|endosperm|ZW|ZZ/i,
      b: `Epistaz — bir genning boshqa gen ta’sirini bo‘g‘ishi; modifikator — ekspressivlikni o‘zgartiruvchi gen; χ² = Σ[(O − E)² / E] — statistik moslik mezoni; I = 1 − C — krossingover interferensiyasi; p² + 2pq + q² = 1 — Xardi-Vaynberg muvozanati; endosperm — 3n to‘qima.` }
  ];

  // ==========================================================================
  // 2. MAVZU KARTALARI: har bir bosqich uchun «nima haqida», «yechish rejasi», «mini misol»
  // ==========================================================================
  const C = (w, s, e) => ({ w, s, e });
  const DNK_CARDS = {
    '1.1': C(`DNK qo‘sh zanjirli: bir zanjirdagi har bir nukleotidning ikkinchi zanjirda «jufti» bor. A ning jufti T, G niki C. Shu sababli A bilan T soni teng, G bilan C ham teng.`,
      [`Masalada qaysi nukleotid berilganini belgilang (masalan A va G).`, `Juftlarini yozing: T = A, C = G.`, `Jami N = A + T + G + C = 2·(A + G).`, `Savolga qarab javobni yozing (a — T va C, b — N).`],
      `A = 3, G = 2 bo‘lsin. T = 3, C = 2. N = 3 + 3 + 2 + 2 = 10 = 2·(3 + 2) ✓.`),
    '1.2': C(`Ba’zan N va bitta nukleotid berilib, qolganini topish so‘raladi. A + T hamda G + C birga N ni tashkil qiladi.`,
      [`N dan A + T = 2A ni ayiring.`, `Qolgani G + C = N − 2A.`, `G = C bo‘lgani uchun har biri (N − 2A)/2.`],
      `N = 20, A = 6: A + T = 12, qolgan G + C = 8, demak G = C = 4.`),
    '1.3': C(`Foizlarda hammasi 100%. A = T va G = C bo‘lgani uchun A% + G% = 50% bo‘ladi.`,
      [`Berilgan foizni yozing (masalan G = 30%).`, `C% = G%; A% = T% = 50% − G%.`, `Sonini topish: son = N · foiz / 100.`],
      `N = 2000, G = 30%: C = 30%, A = T = 20%. G = 2000·0,30 = 600; A = 2000·0,20 = 400.`),
    '1.4': C(`Ikki zanjirni vodorod bog‘lari ushlab turadi: A–T orasida 2 ta, G–C orasida 3 ta. Shuning uchun hammasi H = 2A + 3G.`,
      [`A va G sonini aniqlang (A ta A–T juft, G ta G–C juft bor).`, `H(A–T) = 2·A; H(G–C) = 3·G.`, `Jami H = 2A + 3G.`, `Tez yo‘l: H = N + G.`],
      `A = 3, G = 2: H = 2·3 + 3·2 = 12. Tekshirish: N = 10, G = 2 → N + G = 12 ✓.`),
    '1.5': C(`Fosfodiefir bog‘i bitta zanjirda qo‘shni nukleotidlarni ulaydi. n ta nukleotid uchun n − 1 ta bog‘ kerak.`,
      [`Bitta zanjirdagi nukleotidlar n = N/2.`, `Bitta zanjirda F₁ = n − 1.`, `Ikki zanjirda F = 2·(n − 1) = N − 2.`],
      `N = 20: n = 10, F₁ = 9, F = 18 = 20 − 2 ✓.`),
    '1.6': C(`Oqsil — aminokislotalar zanjiri, ular peptid bog‘i bilan ulanadi. n ta aminokislotada n − 1 ta peptid bog‘ bo‘ladi (fosfodiefir bog‘iga o‘xshash).`,
      [`Aminokislotalar soni AK = peptid bog‘lar + 1.`, `Massa = AK · aminokislota massasi (110 yoki 120 Da — masalada aytiladi).`],
      `Peptid bog‘ 49 ta → AK = 50; massa 50·120 = 6000 Da.`),
    '1.7': C(`F = N − 2 formulasi ikki tomonga ishlaydi: F berilsa N = F + 2. So‘ng foiz yoki boshqa shart bilan A va G topiladi.`,
      [`F berilgan bo‘lsa N = F + 2.`, `N ma’lum — foiz/shartdan A va G sonini toping.`, `H = 2A + 3G (yoki N + G).`],
      `F = 998 → N = 1000. G = 30% → G = 300, H = N + G = 1300.`),
    '2.1': C(`Uzunlik BITTA zanjir bo‘yicha o‘lchanadi: har nukleotid 0,34 nm joy egallaydi.`,
      [`n = L : 0,34 — bitta zanjirdagi nukleotid.`, `N = 2n (ikki zanjir).`, `F = N − 2.`],
      `L = 3,4 nm → n = 10, N = 20, F = 18.`),
    '2.2': C(`DNK massasi nukleotidlar soniga proporsional: har bir nukleotid 345 Da.`,
      [`N = M(DNK) : 345.`, `C massasi berilsa: C = M(C) : 345; G = C.`, `A = (N − 2C)/2 va H = 2A + 3C.`],
      `M = 6900 Da → N = 20. C ning massasi 690 → C = 2 = G; A = (20 − 4)/2 = 8; H = 16 + 6 = 22.`),
    '2.3': C(`H va A ma’lum bo‘lsa G ni topish mumkin: H dan A–T bog‘larini ayirsak G–C bog‘lari qoladi.`,
      [`H(A–T) = 2·A.`, `H(G–C) = H − 2A; G = (H − 2A) : 3.`, `N = 2A + 2G; (G + C)% = 2G / N · 100.`],
      `H = 22, A = 8: 22 − 16 = 6 → G = 2. N = 16 + 4 = 20; G + C = 4 → 20%.`),
    '2.4': C(`Vodorod bog‘lari foiz bilan berilsa, jami H ni shu foizga ko‘paytirib A–T va G–C bog‘larini topamiz.`,
      [`H(A–T) = ulush · H, H(G–C) = qolgani.`, `A = H(A–T) : 2; G = H(G–C) : 3.`, `L = (A + G)·0,34 nm.`],
      `H = 1000, A–T ulushi 40% → 400 → A = 200; G–C 600 → G = 200. L = 400·0,34 = 136 nm.`),
    '2.5': C(`Zanjir ketma-ketligi, N yoki F beriladi. Hammasi N ga olib keladi, keyin uzunlik hisoblanadi.`,
      [`Harflarni sanang (bitta zanjir: n) yoki N = F + 2.`, `L = (N/2)·0,34 nm.`],
      `ATGCCA zanjirida 6 nukleotid: L = 6·0,34 = 2,04 nm.`),
    '2.6': C(`Qo‘shimcha shart (nisbat) berilganda noma’lumni x bilan belgilab tenglama tuzamiz.`,
      [`n₁ = L : 0,34 — bitta zanjirdagi nukleotid. Bu A + G = n₁ degani (A + C ham shunday, C = G).`, `Nisbat 2 : 3 bo‘lsa A = 2x, C = 3x → 5x = n₁ dan x ni toping.`, `A, C = G ni toping, so‘ng H = 2A + 3G.`],
      `n₁ = 500: 5x = 500, x = 100; A = 200, C = G = 300; H = 400 + 900 = 1300.`),
    '3.1': C(`Transkripsiyada i-RNK matritsa zanjirga komplementar quriladi: A→U, T→A, G→C, C→G.`,
      [`Matritsa zanjirni yozing.`, `Har harf uchun juftini yozing (T o‘rniga U ishlatilmaydi — DNKdagi A ga RNKda U to‘g‘ri keladi).`, `Hosil bo‘lgan i-RNKni 3 tadan (kodon) ajrating.`, `Stop-kodon (UAA, UAG, UGA) aminokislota emas: AK = kodonlar − stop. i-RNKdagi fosfodiefir bog‘ = nukleotid − 1.`],
      `Matritsa TAC GGC ATT → i-RNK AUG CCG UAA → 3 kodon, oxirgisi stop → 2 aminokislota.`),
    '3.2': C(`DNK uzunligi bitta zanjir bo‘yicha. i-RNK shu zanjirdan nusxa olingani uchun nukleotidlar soni bir xil.`,
      [`n(i-RNK) = L : 0,34.`, `AK = n(i-RNK) : 3.`],
      `L = 10,2 nm → n = 30 → AK = 10.`),
    '3.3': C(`Oqsildagi aminokislotalar soni DNK nukleotidlari sonini beradi: N = 6·AK. So‘ng foizdan A va G topiladi.`,
      [`N = 6 · AK.`, `G = N · G%; A = N · (50% − G%).`, `H = 2A + 3G.`],
      `AK = 10 → N = 60. G = 40% → G = 24; A = 10% → 6; H = 12 + 72 = 84.`),
    '3.4': C(`i-RNKda n nukleotid bo‘lsa, fosfodiefir bog‘i n − 1 ta. Shundan n ni tiklaymiz.`,
      [`N(i-RNK) = F + 1.`, `AK = N(i-RNK) : 3; peptid bog‘ = AK − 1.`, `Gen uzunligi: L = N(i-RNK)·0,34 (bitta zanjir).`],
      `F = 29 → 30 nukleotid → 10 AK → 9 peptid bog‘; L = 30·0,34 = 10,2 nm.`),
    '3.5': C(`i-RNK matritsa zanjirga komplementar. Uratsil (U) i-RNKda matritsadagi A ning qarshisida turadi.`,
      [`Matritsa zanjirni yozing va har harfni juftiga almashtiring: A→U, T→A, G→C, C→G.`, `U (uratsil) ni sanang: soni = matritsadagi A soniga teng.`],
      `Matritsa AATGC → i-RNK UUACG; U = 2 ta = matritsadagi A lar soni.`),
    '3.6': C(`Hammasi bitta zanjir bo‘lib bog‘langan: N → i-RNK → aminokislota → uzunlik.`,
      [`n(i-RNK) = N / 2.`, `AK = n(i-RNK) / 3 = N / 6.`, `L = n(i-RNK)·0,34.`],
      `N = 1800 → 900 → 300 AK → L = 900·0,34 = 306 nm.`),
    '3.7': C(`Har bir peptid bog‘ hosil bo‘lganda 1 molekula suv ajraladi va energiya sarflanadi.`,
      [`Peptid bog‘ = AK − 1.`, `Suv molekulalari = peptid bog‘lar soni.`, `Energiya = peptid bog‘lar soni · bitta bog‘ uchun energiya.`],
      `AK = 51 → 50 peptid bog‘ → 50 H₂O; bitta bog‘ 20 kJ bo‘lsa — 1000 kJ.`),
    '3.8': C(`Ikki shart beriladi: noma’lumni x deb belgilab tenglama tuzamiz.`,
      [`AK = x desak: N = 6x.`, `Shartlardan A, G, peptid bog‘ni x orqali yozing (masalan A = x, G = (x − 1) + k).`, `N = 2A + 2G tenglamasidan x ni toping.`, `So‘ng H = 2A + 3G.`],
      `Namunaviy yechimdagi kabi: x = 300 → A = 300, G = 600, H = 600 + 1800 = 2400.`),
    '3.9': C(`Foizli ishtirok: har bosqichda ulush ko‘paytiriladi.`,
      [`n₁ = L : 0,34 (1-zanjirdagi nukleotid).`, `i-RNK uchun n₁·p₁, oqsil uchun yana ·p₂.`, `AK = n : 3; massa = AK · aminokislota massasi.`],
      `900 → 80% → 720 → 70% → 504 → 504/3 = 168 AK → 168·120 = 20160.`),
    '4.1': C(`Karrali nisbat: bir nukleotid boshqasidan k marta ko‘p/kam. Ikki noma’lum: A = x, G = y.`,
      [`A = x, G = y deb belgilang.`, `Nisbat shartini tenglamaga aylantiring (masalan N / y = k → 2x + 2y = k·y).`, `H = 2x + 3y ni ikkinchi tenglama qiling.`, `Ikki tenglamani birga yeching.`],
      `Namunadagi kabi: 2x + 2y = 3,5y → x = 0,75y; 4,5y = 198 → y = 44, x = 33.`),
    '4.2': C(`Yig‘indi va ayirma sharti: (A + T) − (G + C) = d bo‘lsa 2x − 2y = d, ya’ni x − y = d/2.`,
      [`A = x, G = y.`, `Ayirma shartidan x − y = d/2.`, `H = 2x + 3y ikkinchi tenglama.`, `x ni y orqali yozib, ikkinchisiga qo‘ying.`],
      `d = 50 → x = y + 25; 2(y + 25) + 3y = 425 → y = 75, x = 100.`),
    '4.3': C(`Bog‘lar ayirmasi: H = 2x + 3y; H − C = (2x + 3y) − y = 2x + 2y = N.`,
      [`H − C ayirmasi N ni beradi (chunki C = G = y).`, `H − A = d₁ dan x ni toping.`, `So‘ng N = 2x + 2y bilan uzunlik: L = (N/2)·0,34.`],
      `H − C = 1200 → N = 1200; L = 600·0,34 = 204 nm.`),
    '4.4': C(`Kasr qism: DNKning p/q qismidan oqsil sintezlanadi. Shu qismdagi nukleotid ulushi va aminokislota farqi tenglama beradi.`,
      [`Qismdan AK = (N·p/q) / 6.`, `Farq shartini tenglama qiling: N − AK = Δ.`, `N ni toping, so‘ng L = (N/2)·0,34.`],
      `Namunada: N − 0,1N = 0,9N = 1350 → N = 1500 → L = 750·0,34 = 255 nm.`),
    '4.5': C(`Nisbat p : q berilsa nukleotidlarni A = px, C = G = qx deb yozamiz.`,
      [`A = px, G = qx belgilang.`, `N = 2(p + q)x; H = (2p + 3q)x.`, `Berilgan shartdan x ni toping.`],
      `A : C = 2 : 3, x = 100 → A = 200, C = 300; N = 1000, H = 1300.`),
    '4.6': C(`V + F = S va V − F = D tenglamalari: qo‘shsak 2V = S + D; ayirsak 2F = S − D. Qo‘shimcha: H − F = G + 2.`,
      [`Ikki tenglamani yozing.`, `Qo‘shing: V = (S + D)/2.`, `F = (S − D)/2.`, `Kerak bo‘lsa G = (V − F) − 2.`],
      `V + F = 2698, V − F = 302 → 2V = 3000 → V = 1500, F = 1198.`),
    '4.7': C(`Shart: A–T bog‘lari G–C bog‘lariga teng: 2A = 3G. Bundan G = N/5 chiqadi.`,
      [`2A = 3G va N = 2A + 2G = 5G dan G ni toping.`, `H = N + G; F = N − 2; jami bog‘lar = H + F.`, `Oqsil: AK = N/6; peptid bog‘ = AK − 1.`, `Farqni hisoblang.`],
      `N = 3000: G = 600, A = 900; H = 3600, F = 2998, jami 6598; AK = 500, peptid 499; farq 6099.`),
    '5.1': C(`Teskari transkripsiyada DNKning bir zanjiri i-RNKga komplementar, ikkinchisi i-RNKning o‘ziga o‘xshash. Shuning uchun foizlar ikkalasining o‘rtachasi bo‘ladi.`,
      [`A_DNK = T_DNK = (A%_RNK + U%_RNK) / 2.`, `G_DNK = C_DNK = (G%_RNK + C%_RNK) / 2, yoki 50% − T_DNK.`, `Savolda so‘ralgan nukleotid foizini yozing.`],
      `U = 19%, A = 25% → T = (25 + 19)/2 = 22%; C = 50% − 22% = 28%.`),
    '5.2': C(`Sonlar bilan ham shunday: DNKdagi A = RNKdagi A + U; G = RNKdagi G + C.`,
      [`A_DNK = T_DNK = A_RNK + U_RNK.`, `G_DNK = C_DNK = G_RNK + C_RNK.`, `H = 2A + 3G.`],
      `A = 14, U = 24, G = 30, C = 32 → A_DNK = 38, G_DNK = 62; H = 76 + 186 = 262.`),
    '5.3': C(`DNK zanjiri va i-RNK komplementar: T_DNK ↔ A_RNK, A_DNK ↔ U_RNK, C_DNK ↔ G_RNK, G_DNK ↔ C_RNK.`,
      [`Qaysi zanjir matritsa ekanini aniqlang.`, `Juftlik jadvalidan RNK nukleotidini DNKga almashtiring.`, `Noma’lumni x qilib tenglama tuzing.`],
      `i-RNKda 10 ta U bo‘lsa, matritsa zanjirda 10 ta A bor.`),
    '5.4': C(`i-RNK tarkibida to‘liq bo‘lmagan ma’lumot beriladi; foizdan jami nukleotid sonini topamiz.`,
      [`Ma’lum nukleotidlar yig‘indisi foizi: n = (C + A + U) / (1 − G%).`, `G(DNK) = G(i-RNK) + C(i-RNK).`, `H = N + G (N = 2n); peptid = n/3 − 1; L = n·0,34.`],
      `C + A + U = 850 = 85% → n = 1000; L = 340 nm; N = 2000, G = 450, H = 2450.`),
    '6.1': C(`Bitta zanjirdagi son va uning ulushi berilsa, jami nukleotidni topamiz: N = son / ulush.`,
      [`N = (son / foiz) · 100.`, `L = (N/2)·0,34.`, `AK = N / 6.`],
      `600 ta pirimidin = 20% → N = 3000; L = 1500·0,34 = 510 nm; AK = 500.`),
    '6.2': C(`Zanjirlar komplementar: T₁ = A₂, A₁ = T₂, G₁ = C₂, C₁ = G₂. Jami G = G₁ + G₂ (= jami C).`,
      [`Har zanjir uchun belgilash: G₁, G₂, A₁, A₂.`, `Ikki zanjir orasidagi nisbatlarni tenglamaga aylantiring.`, `Komplementarlikdan so‘ralgan nukleotidga o‘ting (masalan T₁ = A₂).`],
      `G₁ + G₂ = 360, G₁ = 2G₂ → G₂ = 120, G₁ = 240.`),
    '6.3': C(`Ikki zanjirdan ikki xil i-RNK sintezlanadi: biri 1-zanjirga, biri 2-zanjirga komplementar. 1-zanjir uchun: G(RNK₁) = C₁, C(RNK₁) = G₁.`,
      [`Jami G = G₁ + G₂, G₂ = C₁ (zanjirlar komplementar) → jami G = G(RNK₁) + C(RNK₁).`, `A(RNK₂) = U(RNK₁): ikkalasi ham 1-zanjirdagi A ga bog‘liq.`, `Foizlardan noma’lum sonlarni toping (purin/pirimidin ulushlari).`],
      `Jami G = 608, G(RNK₁) = 268 → C(RNK₁) = 608 − 268 = 340 (namunaga qarang).`),
    '7.1': C(`Gen = ekzon + intron. Oqsil faqat ekzonlardan kodlanadi.`,
      [`N(ekzon) = 6·AK.`, `Butun gen N(gen) = N(ekzon) / (ekzon% / 100).`, `Kerak bo‘lsa uzunlik yoki intron soni.`],
      `AK = 100 → N(ekzon) = 600; ekzon 60% → N(gen) = 1000.`),
    '7.2': C(`Deletsiya — nukleotidlarning yo‘qolishi. Qolgan qismdan oqsil sintezlanadi.`,
      [`N₁ = N₀·(1 − yo‘qolgan% / 100).`, `AK = N₁ / 6.`],
      `N₀ = 1800, 10% yo‘qolgan → N₁ = 1620 → AK = 270.`),
    '7.3': C(`Aminokislotalar 2 guruhga bo‘linadi: siklik (halqali) 4 xil — Fen, Tir, Gis, Trp; atsiklik — qolgan 16 xil.`,
      [`Kodonlarni aminokislotaga aylantiring.`, `Siklik/atsiklikligini jadvaldan aniqlang.`, `So‘ralgan guruhni sanang.`],
      `UUU → Fen (siklik), AAA → Liz (atsiklik).`),
    '7.4': C(`Splaysingda intronlar kesib tashlanadi, ekzonlar ulanadi. pro-i-RNK = ekzonlar + intronlar.`,
      [`pro-i-RNK = Σekzon + Σintron.`, `DNKda N = 2·pro-i-RNK.`, `Oqsil: AK = Σekzon / 3.`],
      `Ekzon 600, intron 300 → pro 900, N = 1800, AK = 200.`),
    '8.1': C(`Restriktaza DNKni kesadi. Har kesishda ma’lum miqdor H bog‘ uziladi; bo‘laklar = kesishlar + 1.`,
      [`Kesishlar k = bo‘laklar − 1.`, `Uzilgan H = k · (bitta kesishdagi H).`, `Foiz berilsa: H₀ = ΔH / (%kamayish/100).`],
      `EcoRI (8 H) 3 marta kesdi → 4 bo‘lak; ΔH = 24.`),
    '8.2': C(`Ikki ferment bir paytda ishlaganda ikki noma’lum: x — bir turdagi kesishlar, y — ikkinchisi.`,
      [`Bo‘laklar tenglamasini tuzing: (x + 1) + (y + 1) = M ⇒ x + y = M − 2.`, `Bog‘lar tenglamasi: 8x + 10y = ΔH.`, `Ikki tenglamani yeching.`],
      `x + y = 5, 8x + 10y = 44 → y = 2, x = 3.`),
    '8.3': C(`Bir nechta DNK molekulasi kesilsa, jami bo‘laklar = DNK lar soni + kesishlar.`,
      [`Bo‘laklar = DNK lar soni + jami kesishlar.`, `BamHI har kesishda 10 H, EcoRI 8 H uzadi.`, `Tenglama tuzing va yeching.`],
      `2 DNK, 3 kesish → 5 bo‘lak.`),
    '9.1': C(`Ikki xil DNK aralashmasi: jami son va foizlardan ikki noma’lumli tenglama tuziladi.`,
      [`N₁ + N₂ = N(jami).`, `(foiz₁)·N₁ + (foiz₂)·N₂ = berilgan jami son.`, `Tenglamalarni birga yeching.`],
      `N₁ + N₂ = 3000 va 0,2N₁ + 0,3N₂ = 700 → N₂ = 1000, N₁ = 2000.`),
    '9.2': C(`Plazmidga transpozon kirsa, N va H o‘zgaradi: ΔH = ΔN + ΔG (chunki H = N + G).`,
      [`ΔN = N(yangi) − N₀; ΔH = H(yangi) − H₀.`, `G(transpozon) = ΔH − ΔN.`, `Kerakli kattalikni toping.`],
      `ΔN = 500, ΔH = 650 → G = 150.`),
    '9.3': C(`Transkripsiyada RNK-polimeraza H bog‘larni uzadi. Uzilgan ulush foizi va jami H dan boshqa bog‘lar topiladi.`,
      [`H(A–T jami) = H(A–T uzilgan) / (uzilgan% / 100).`, `Qolgan H(G–C) = H(G–C jami) − H(G–C uzilgan).`],
      `800 ta uzilgan A–T bog‘i 40% bo‘lsa → jami A–T bog‘i 2000.`),
    '9.4': C(`Ko‘p bosqichli: oldin oqsildan N, so‘ng uzunlik o‘zgarishidan ΔN, keyin boshlang‘ich N₀.`,
      [`N₁ = 6·AK.`, `ΔN = (ΔL / 0,34)·2.`, `N₀ = N₁ − ΔN (yoki +).`],
      `AK = 100 → N₁ = 600; ΔL = 34 nm → ΔN = 200 → N₀ = 400.`),
    '9.5': C(`Plazmid halqasimon: fosfodiefir bog‘lari F = N. k marta kesilsa k bo‘lak, 2k bog‘ uziladi.`,
      [`F = N; H = N + G.`, `Kesishlar k → bo‘laklar k, uzilgan fosfodiefir bog‘ 2k.`],
      `Plazmid N = 1000, 3 marta kesilsa 3 bo‘lak; 6 bog‘ uziladi.`),
    '9.6': C(`Reduplikatsiyada ona DNK H bog‘lari uziladi, yangi zanjirlarda yangidan hosil bo‘ladi.`,
      [`Yangi A = ona DNKdagi A.`, `Uzilgan H = V(ona).`, `Hosil bo‘lgan H = 2·V(ona) (ikki yangi DNK).`],
      `V(ona) = 100 → uzilgan 100, hosil bo‘lgan 200.`),
    '9.7': C(`Ikki DNK: har biri uchun foizdan G ni topamiz, so‘ng umumiy son va uzunlik.`,
      [`C_i = (50% − A_i%)·N_i.`, `H_i = N_i + G_i.`, `Jami son va nisbatlardan N₁ va N₂ ni toping.`],
      `A = 20% → C = 30% = 0,3·N.`)
  };

  const GEN_CARDS = {
    '1.1': C(`Gameta hosil bo‘lganda har bir juft allel ajraladi — gametaga bittasi tushadi. Gomozigota (AA, aa) barcha gametasi bir xil; geterozigota (Aa) ikki xil gameta beradi.`,
      [`Genotipni harflar juftiga ajrating.`, `Juft bir xil harf (AA, aa) → bitta xil gameta.`, `Juft har xil (Aa) → ikki xil gameta: A va a (har biri 50%).`, `Natijani yozing.`],
      `Aa → A, a. AA → A. aa → a.`),
    '1.2': C(`Pennet katagi yordamida avlod genotipi va fenotipi topiladi. Ota gametalari ustunlarga, ona gametalari satrlarga qo‘yiladi.`,
      [`Ota va ona genotipini yozing.`, `Har birining gametalarini toping.`, `Ota gametalarini ustunlarga, ona gametalarini satrlarga yozing.`, `Har katakni satr + ustun gametalaridan to‘ldiring.`, `Kataklarni sanab genotip va fenotip nisbatini yozing.`],
      `Aa × Aa: gametalar A, a va A, a → AA, Aa, Aa, aa → 1 AA : 2 Aa : 1 aa; fenotip 3 : 1 (to‘liq dominantlikda).`),
    '1.3': C(`Ikki juft gen (AaBb). Har bir juftdan bittadan allel olinib, barcha kombinatsiyalar tuziladi (juftlar mustaqil ajraladi).`,
      [`Har bir juftni alohida yozing: Aa va Bb.`, `Aa dan A yoki a; Bb dan B yoki b.`, `Har A/a ni har B/b bilan birlashtiring.`, `n ta geterozigota juft → 2ⁿ xil gameta.`],
      `AaBb: AB, Ab, aB, ab (4 ta = 2²).`),
    '1.4': C(`AaBb × AaBb: 4 ta gameta × 4 ta gameta = 16 katak. Fenotip nisbati 9 : 3 : 3 : 1.`,
      [`Ota-onaning 4 gametasini yozing: AB, Ab, aB, ab.`, `4×4 jadval chizing va 16 katakni to‘ldiring.`, `Fenotip sinflariga ajrating: A_B_ (9), A_bb (3), aaB_ (3), aabb (1).`, `Kerakli sinfni sanang yoki foiz = soni / 16 · 100%.`],
      `A_B_ 9/16 = 56,25%; aabb 1/16 = 6,25%.`),
    '1.5': C(`Ota-onalar har xil bo‘lishi mumkin (AaBb × aabb — tahliliy, AaBb × Aabb). Gameta soni va jadval o‘lchami o‘zgaradi.`,
      [`Har ota-ona gametalarini alohida toping (2ⁿ).`, `Jadval o‘lchami = ota gametalari × ona gametalari.`, `To‘ldiring, so‘ng sanang.`],
      `AaBb × aabb: 4 × 1 = 4 katak: AaBb, Aabb, aaBb, aabb → 1 : 1 : 1 : 1.`),
    '1.6': C(`Uch juft gen (AaBbCc). Har juftdan bittadan allel — 2·2·2 = 8 xil gameta.`,
      [`Geterozigota juftlarni sanang (n).`, `Gameta xillari = 2ⁿ.`, `Har juft uchun allellarni ketma-ket kombinatsiya qiling.`],
      `AaBbCc: ABC, ABc, AbC, Abc, aBC, aBc, abC, abc (8 ta).`),
    '1.7': C(`8×8 = 64 katak — juda katta jadval. Shuning uchun ko‘paytirish qoidasidan foydalaniladi: har belgi alohida topiladi va ehtimollar ko‘paytiriladi.`,
      [`Har belgi uchun alohida: dominant 3/4, retsessiv 1/4 (Aa × Aa).`, `Kerakli genotip uchun ehtimollarni ko‘paytiring.`, `Jami kombinatsiya 4ⁿ (n = 3 → 64).`],
      `A_B_C_ = (3/4)³ = 27/64; aabbcc = (1/4)³ = 1/64.`),
    '1.8': C(`Jinsga birikkan irsiyat: gen X xromosomada. Qiz XX, o‘g‘il XY. O‘g‘ilda Y da bu gen yo‘q, shuning uchun retsessiv allel yagona bo‘lsa ham namoyon bo‘ladi.`,
      [`Ota va ona genotipini X, Y bilan yozing (X^H X^h × X^H Y).`, `Gametalar: onadan X^H yoki X^h; otadan X^H yoki Y.`, `Jadvalni to‘ldiring.`, `Qizlar XX, o‘g‘illar XY; kasal/sog‘lomni ajrating.`],
      `X^H X^h × X^H Y → qizlar hammasi sog‘lom (1 tasi tashuvchi), o‘g‘illarning yarmi kasal.`),
    '1.9': C(`Ikki xil gen birga: autosomadagi (Aa) va jinsiy xromosomadagi (X^H X^h). Ular alohida ajraladi, gametalar kombinatsiyasi ko‘paytiriladi.`,
      [`Autosoma juftini va X juftini alohida yozing.`, `Har biridan gametalarni toping.`, `Kombinatsiya: AaX^H X^h → 2·2 = 4 xil.`],
      `AaX^H X^h: AX^H, AX^h, aX^H, aX^h.`),
    '2.1': C(`Qon guruhi 3 ta allel bilan belgilanadi: I^A, I^B, i. Har odamda 2 ta allel; gametaga 1 tasi tushadi.`,
      [`Genotipni yozing (masalan I^A i).`, `Juftni ajrating.`, `Gametalarni yozing.`],
      `I^A I^B → I^A, I^B. I^A i → I^A, i. ii → i.`),
    '2.2': C(`Qon guruhi bo‘yicha Pennet katagi: kataklarni to‘ldirib genotipdan guruhga o‘tiladi.`,
      [`Ota-ona gametalarini toping.`, `Jadvalni to‘ldiring.`, `Har genotipning qon guruhini aniqlang: ii = I; I^A_ = II; I^B_ = III; I^A I^B = IV.`],
      `I^A i × ii → 1 I^A i (II guruh) : 1 ii (I guruh).`),
    '2.3': C(`Matnli masalada ota-ona qon guruhlari beriladi. Har guruhning mumkin genotiplarini yozing, jadval tuzing, mumkin bo‘lgan guruhlarni to‘plang.`,
      [`Guruhlarni genotipga aylantiring (II = I^A I^A yoki I^A i).`, `Ota-onaning barcha mumkin juftlarini ko‘rib chiqing.`, `Har juft uchun jadval yoki gametalar orqali avlod guruhlarini toping.`, `Rezus uchun alohida (Rh⁺ dominant) va ko‘paytiring.`],
      `I × IV (ii × I^A I^B) → faqat II va III guruh.`),
    '3.1': C(`Genlar o‘zaro ta’sirida ham gametalar oddiy diduragaydagi kabi topiladi.`,
      [`Har juftni ajrating.`, `Kombinatsiya qiling: AB, Ab, aB, ab.`],
      `AaBb → 4 xil gameta.`),
    '3.2': C(`Genlar o‘zaro ta’sir qilganda 9 : 3 : 3 : 1 o‘zgaradi: 16 katak boshqacha guruhlanadi. Nisbat turi: 9:7, 9:6:1, 9:3:4, 12:3:1, 13:3, 15:1.`,
      [`AaBb × AaBb jadvalini to‘ldiring (16 katak).`, `Har katakni A_B_, A_bb, aaB_, aabb ga ajrating (9, 3, 3, 1).`, `Masala qoidasiga ko‘ra sinflarni birlashtiring (masalan 9 : (3 + 3 + 1) = 9 : 7).`, `Nisbatni yozing.`],
      `Komplementarlik 9:7: A_B_ = 9 rangli, qolgan 7 ta oq.`),
    '3.3': C(`Matnli masala: nisbat qismlarga bo‘linadi; bitta qism = jami / (nisbat yig‘indisi).`,
      [`Nisbat yig‘indisini toping (9:7 → 16).`, `Bitta qism = jami / yig‘indi.`, `Kerakli sinf = qismlar · bitta qism.`],
      `Jami 160 ta, nisbat 9 : 7 → bitta qism 10; rangli 90, oq 70.`),
    '3.4': C(`Polimeriya (kumulyativ): dominant allellar soni qancha ko‘p, belgi shuncha kuchli. Bombey fenomeni: hh qon guruhi genini «yopib» qo‘yadi.`,
      [`Dominant allellar sonini sanang (0 dan 4 gacha).`, `1 : 4 : 6 : 4 : 1 nisbat dominant allellar soniga mos.`, `Qiymat = minimal + (dominant allellar soni)·Δ, Δ = (max − min)/2n.`],
      `4 ta dominant allelli = 1/16; 2 ta = 6/16.`),
    '4.1': C(`Birikkan genlarda krossingover tufayli to‘rt xil gameta hosil bo‘ladi: ikki xil krossoversiz (ko‘p) va ikki xil krossoverli (kam).`,
      [`k% — krossingover foizi.`, `Krossoversiz gameta har biri (100 − k)/2 %.`, `Krossoverli gameta har biri k/2 %.`],
      `k = 20%: AB va ab 40% dan; Ab va aB 10% dan.`),
    '4.2': C(`Krossingover foizi: RF = krossoverli avlod / jami avlod · 100%. Retsessiv gomozigota ulushi = (ab gameta ulushi)².`,
      [`Krossoverli va jami sonlarni aniqlang.`, `RF = krossoverli / jami · 100.`, `aabb ulushi = P(ab)².`],
      `1000 avloddan 100 tasi krossoverli → RF = 10%.`),
    '4.3': C(`Letal gen: ma’lum genotip nobud bo‘ladi, nisbat o‘zgaradi (2 : 1). Pleyotropiya: bir gen ko‘p belgiga ta’sir qiladi.`,
      [`Odatdagi nisbatni yozing (1 AA : 2 Aa : 1 aa).`, `Letal genotipni olib tashlang.`, `Qolganlardan nisbat tuzing.`],
      `AA letal → 2 Aa : 1 aa = 2 : 1.`),
    '4.4': C(`Penetrantlik: belgi faqat genotipi bor organizmlarning ma’lum foizida namoyon bo‘ladi.`,
      [`Genotip bo‘yicha ulushni toping (masalan 1/4).`, `Penetrantlikka ko‘paytiring.`, `Sonlar uchun: N · ulush · penetrantlik.`],
      `1/4 · 80% = 20%.`)
 ,
    '3.5': C(`Murakkab noallel o‘zaro ta’sirlarda (triduragay epistaz 27:9:9:19, 52:9:3, 13:3; modifikator genlar; duplikat komplementarlik 3:5) jami ulushlar yig‘indisi aniqlanadi.`,
      [`Masaladagi fenotipik nisbat va jami ulushlar sonini (masalan, 64, 16 yoki 8) aniqlang.`, `Kerakli belgi ulushini kasr ko‘rinishida yozing.`, `Umumiy sonni shu ulushga ko‘paytiring.`],
      `27 : 9 : 9 : 19 (jami 64): oq tugunaklar = 19/64 × Jami.`),
    '3.6': C(`Zigota yashovchanligi foizlari (0,5 : 2 : 0,5 → 1 : 4 : 1) avlod nisbatini o‘zgartiradi; Pirsonning χ² mezoni kuzatilgan (O) va kutilgan (E) farqini baholaydi.`,
      [`Yashovchanlik yoki χ² = Σ[(O − E)² / E] formulasini tanlang.`, `Har bir sinf uchun qiymatlarni o‘rniga qo‘yib hisoblang.`, `Natijani yaxlitlab yozing.`],
      `O = 55, 45; E = 50, 50 → χ² = (25/50) + (25/50) = 1.`),
    '4.5': C(`X-xromosomada birikkan genlar orasidagi krossingover chastotasi (k%) nokrossover va krossover gametalar ulushini belgilaydi.`,
      [`Krossingover chastotasi k% ni aniqlang.`, `Nokrossover gameta ulushi = (100 − k) / 2%.`, `O‘g‘il bolalar (XY) fenotipi onaning X-gametasiga mos keladi.`],
      `k = 20% → nokrossover = (100 − 20) / 2 = 40%.`),
    '4.6': C(`Uch nuqtali krossingoverda interferensiya (I = 1 − C) birinchi krossingoverning ikkinchisiga ta’sirini ko‘rsatadi.`,
      [`Nazariy qo‘sh krossingover = P(A-B) × P(B-C).`, `Koinsidensiya C = Kuzatilgan QK / Nazariy QK.`, `Interferensiya I = 1 − C ni hisoblang.`],
      `A–B = 10%, B–C = 20% → Nazariy QK = 2%; Kuzatilgan QK = 1% → C = 0,5 → I = 0,5.`),
    '4.7': C(`Xromosoma xaritasida genlar orasidagi masofa (morganida, cM) krossingover foiziga teng.`,
      [`Berilgan masofalarni solishtiring.`, `Eng katta masofa chekka genlar orasidagi masofaga teng bo‘lsa, o‘rta genni aniqlang.`, `Umumiy masofani cM da yozing.`],
      `A–B = 10%, B–C = 15%, A–C = 25% → A—B—C = 25 cM.`),
    '5.1': C(`Xardi-Vaynberg qonuni muvozanatdagi populyatsiyada allel (p + q = 1) va genotip (p² + 2pq + q² = 1) chastotalarini bog‘laydi.`,
      [`Retsessiv ulush q² dan q ni, so‘ng p = 1 − q ni toping.`, `Geterozigota ulushi 2pq ni hisoblang.`, `Kerak bo‘lsa populyatsiya soni N ga ko‘paytiring.`],
      `q² = 0,04 → q = 0,2; p = 0,8 → 2pq = 2 × 0,8 × 0,2 = 0,32 (32%).`),
    '6.1': C(`Ko‘p allellik (Iᴬ, Iᴮ, i; quyonlarda C > cᶜʰ > cʰ > c) bir genning ikkitadan ortiq alleliga ega bo‘lishini bildiradi.`,
      [`Ota-ona genotiplarini va mumkin bo‘lgan gametalarini yozing.`, `Kerakli genotip/fenotip ehtimolini toping.`, `Mustaqil belgilar bo‘lsa, ehtimolliklarni ko‘paytiring.`],
      `Iᴬi × ii → 50% Iᴬi; Dd × dd → 50% dd → 0,5 × 0,5 = 25%.`),
    '6.2': C(`Qushlar va kapalaklarda urg‘ochilar ZW, erkaklar ZZ bo‘ladi; Z-xromosomadagi genlar jinsga bog‘liq irsiylanadi.`,
      [`Ota va ona jinsiy xromosomalari (ZZ / ZW) va allellarini yozing.`, `Gametalarni tuzib avlod nisbatini toping.`, `So‘ralgan belgi soni yoki foizini hisoblang.`],
      `ZᴮZᵇ × ZᵇW → 50% chipor (ZᴮZᵇ, ZᴮW) va 50% qora (ZᵇZᵇ, ZᵇW).`),
    '5.2': C(`Tibbiyotda kam uchraydigan retsessiv kasallik chastotasi q² ga teng. Undan q = √q², p = 1 − q topiladi; tashuvchilar ulushi 2pq, soni N · 2pq.`,
      [`Kasallar ulushini kasr yoki foizdan q² ga aylantiring.`, `q = √q², p = 1 − q.`, `Kerakli ulush: AA = p², Aa = 2pq, aa = q²; sonini topish uchun N ga ko‘paytiring.`, `Dominant fenotip foizi berilsa, avval aa = 100% − shu foiz.`],
      `q² = 0,0004 → q = 0,02; p = 0,98 → 2pq = 2 × 0,98 × 0,02 = 0,0392 (3,92%).`),
    '5.3': C(`Kodominant MN tizimida allel chastotasi genotip sonlaridan topiladi: har odamda 2 ta allel. Penetrantli dominant genda tashuvchilar = kasallar / penetrantlik. O‘z-o‘zidan changlanishda Aa ulushi har avlodda 2 marta kamayadi.`,
      [`Qaysi turdagi masala ekanini aniqlang: MN, penetrantlik, selfing yoki skrining.`, `MN: f(Lᴹ) = (2·MM + MN) / 2N.`, `Penetrantlik: tashuvchilar = kasallar / penetrantlik.`, `Selfing: Aa(Fₙ) = 100% / 2ⁿ.`, `Skrining: bemorlar × (1 000 000 / tekshirilgan).`],
      `MM = 1218, MN = 2100, NN = 882, N = 4200 → f(Lᴹ) = (2436 + 2100) / 8400 = 0,54 (54%).`),
    '7.1': C(`Egizaklar usulida belgi monozigota (BE) va dizigota (IE) egizaklarda qanchalik bir xil uchrashiga qarab irsiyat ulushi topiladi (Xolsinger formulasi). H = 1 (100%) — belgi butunlay irsiy; H = 0 — muhit hal qiladi.`,
      [`BE va IE konkordantligini yozing.`, `H = (BE − IE) / (100 − IE) × 100.`, `Muhit ulushi = 100% − H.`, `Teskari masalada: BE = IE + H · (100 − IE) / 100.`],
      `Tutqanoq: BE = 67%, IE = 3% → H = (67 − 3) / (100 − 3) × 100 = 66%; muhit = 34%.`),
    '7.2': C(`Variatsion statistika belgining o‘rtacha qiymati va tarqalishini baholaydi: o‘rtacha M = Σv/n, amplituda = max − min, moda — eng ko‘p uchraydigan qiymat, mediana — tartiblangan qatorning o‘rtasi.`,
      [`Qatorni o‘sish tartibida joylang.`, `O‘rtacha uchun barcha qiymatlarni qo‘shib n ga bo‘ling.`, `Variatsion qatorda M = Σ(v·p) / n (p — chastota).`, `Amplituda = eng katta − eng kichik.`],
      `170, 174, 176, 180 → M = 700 / 4 = 175; amplituda = 180 − 170 = 10.`),
    '7.3': C(`Shajara tahlili belgining irsiylanish tipini va oiladagi xavfni aniqlaydi. Sog‘lom ota-onadan kasal bola — retsessiv; barcha avlodda — dominant; asosan erkaklarda va onadan o‘g‘ilga — X-retsessiv; faqat otadan o‘g‘illarga — Y-birikkan.`,
      [`Belgi har avlodda uchraydimi yoki «sakraydimi»?`, `Jinslar bo‘yicha taqsimlanishiga qarang (erkaklar ko‘pmi, teng mi).`, `Ota-ona genotipini yozing va Pennet katagini tuzing.`, `Murakkab xavfda ehtimolliklarni ko‘paytiring (masalan 2/3 × 1/c × 1/4).`],
      `Sog‘lom ota-ona, kasal bola → Aa × Aa; keyingi bola kasal bo‘lish ehtimoli 1/4 = 25%.`),
    '7.4': C(`Qon guruhi (autosoma) va jinsga birikkan belgi (X) mustaqil irsiylanadi, shuning uchun ehtimolliklar alohida hisoblanib ko‘paytiriladi.`,
      [`Ota-ona qon guruhi genotiplaridan guruh ehtimolini toping (Pennet).`, `X-birikkan belgi uchun qiz/o‘g‘il va kasal/sog‘lom ehtimolini toping.`, `Ikki ehtimollikni ko‘paytiring; N bola uchun N ga ko‘paytiring.`],
      `IAi × IBi: P(I guruh) = 1/4; XᴰXᵈ × XᴰY: P(kasal o‘g‘il) = 1/4 → 1/4 × 1/4 = 1/16 = 6,25%.`),
    '6.3': C(`Gulli o‘simliklarda qo‘sh urug‘lanish natijasida markaziy hujayra (2n) + spermiy (n) dan triploid endosperm (3n) hosil bo‘ladi.`,
      [`Ona o‘simlik markaziy hujayrasi genotipini (2n) yozing.`, `Changchi (ota) spermiy genotipini (1n) qo‘shing.`, `Hosil bo‘lgan 3n genotipni yozing.`],
      `Ona (yy) → markaziy hujayra yy; ota (YY) → spermiy Y → endosperm Yyy.`)
  };


  // ==========================================================================
  // 2b. ENERGIYA ALMASHINUVI (ATF): atamalar va daraja kartalari (kalit: bob.daraja)
  // ==========================================================================
  const TERMS_ATF = [
    { k: 'atf', t: 'ATF, ADF va 40 kJ', re: /ATF|ADF|H₃PO₄|fosfat/i,
      b: `ADF + H₃PO₄ → ATF + H₂O. Har 1 ATF hosil bo‘lishi uchun 1 ADF va 1 H₃PO₄ sarflanadi, 1 H₂O ajraladi va 1 ATF da 40 kJ energiya to‘planadi. Shuning uchun «ATF soni», «ADF sarfi», «H₃PO₄ sarfi», «hosil bo‘lgan suv (fosforlanishdan)» bir xil son bo‘ladi.` },
    { k: 'glik', t: 'Chala parchalanish (glikoliz)', re: /chala|anaerob|glikoliz|sut kislota|sitoplazma/i,
      b: `Sitoplazmada 1 mol C₆H₁₂O₆ (180 g) → 2 mol C₃H₆O₃ + 2 ATF + 2 H₂O. Ajralgan 200 kJ ning 80 kJ i ATF da (2 × 40), 120 kJ i issiqlik. Hammasi «2 ta»: sut kislota, ATF, suv — 2 tadan.` },
    { k: 'aerob', t: 'Aerob bosqich (mitoxondriya)', re: /aerob|mitoxondriya|3-bosqich|CO₂/i,
      b: `2 mol sut kislota (1 mol glukoza) kislorodda yonib 6 CO₂ + 42 H₂O + 36 ATF beradi. 2600 kJ = 1440 (ATF) + 1160 (issiqlik). Suv 42 ta: 6 ta oksidlanishdan, 36 ta fosforlanishdan.` },
    { k: 'toliq', t: 'To‘liq parchalanish: jami', re: /to‘liq|to‘la|jami|38 /i,
      b: `To‘liq parchalanishda 2 + 36 = 38 ATF, 2 + 42 = 44 H₂O, 6 CO₂ hosil bo‘ladi; energiya 200 + 2600 = 2800 kJ = 1520 (ATF) + 1280 (issiqlik). Aralash masalalarda chala parchalangan glukozani x, to‘liq parchalanganini y deb belgilaymiz.` },
    { k: 'foto', t: 'Fotosintez ko‘prigi (xloroplast)', re: /fotosintez|xloroplast|tilakoid|stroma|fotoliz|NADF|sintez/i,
      b: `1 mol glukoza sintezi: 18 ATF (720 kJ), 24 NADF·H (24 H₂O fotolizi), 6 CO₂; 12 H₂O va 6 O₂ ajraladi. Xloroplastda hosil bo‘lgan ATF = 30 × mitoxondriyadagi ATF = 1080y (y — to‘liq parchalangan glukoza moli).` },
    { k: 'nisb', t: 'Nisbat, «n marta» va foiz', re: /nisbat|marta|foiz|%/i,
      b: `«k marta kamaydi» — oxirida x qoldi, dastlab kx edi, sarflangani (k − 1)x. «k marta ortdi» — dastlab y edi, qo‘shilgani (k − 1)y. Foiz = qism ÷ butun × 100%.` }
  ];

  const ATF_CARDS = {
    '1.1': C(`Glukoza chala parchalanganda (sitoplazma) 1 mol glukozadan 2 mol sut kislota, 2 ATF va 2 H₂O hosil bo‘ladi; ajralgan 200 kJ ning 80 kJ i ATF da to‘planadi, 120 kJ i issiqlik bo‘ladi. 1 mol glukoza = 180 g.`,
      [`Berilgan kattalikni 1 mol glukozadagi koeffitsiyentiga bo‘lib, glukoza molini toping (massa bo‘lsa 180 ga bo‘ling).`, `Glukoza molini so‘ralgan kattalikning koeffitsiyentiga ko‘paytiring (sut kislota 2, ATF 2, suv 2, energiya 200 / 80 / 120).`, `Birligini (mol, g, kJ) yozing va javobni tekshiring.`],
      `3 mol glukoza → 3 × 2 = 6 mol sut kislota; 3 × 200 = 600 kJ.`),
    '1.2': C(`Teskari masalalarda energiya, issiqlik yoki mahsulot berilgan, glukozani topish kerak. Hamma narsa glukoza moli orqali bog‘lanadi: avval molga qaytamiz, keyin so‘ralganga o‘tamiz.`,
      [`Berilgan kattalikni uning 1 mol glukozadagi koeffitsiyentiga bo‘ling → glukoza moli.`, `Glukoza molini so‘ralgan kattalik koeffitsiyentiga ko‘paytiring.`, `Massa so‘ralsa, molni 180 ga ko‘paytiring (sut kislota 90 g/mol, suv 18 g/mol).`],
      `600 kJ ÷ 200 = 3 mol glukoza → 3 × 180 = 540 g.`),
    '1.3': C(`Murakkab shartlarda glukoza moli x deb olinadi, shartdagi yig‘indi, farq yoki foiz x orqali yoziladi. I bosqich energiyasi (a) glukozadan emas: u umumiy energiyadan II bosqich energiyasini ayirib topiladi.`,
      [`Glukozani x deb oling; boshqa kattaliklarni x orqali yozing (sut kislota 2x, ATF 2x, suv 2x).`, `Shartdagi yig‘indi yoki farqdan tenglama tuzib, x ni toping.`, `I bosqich (a) bo‘lsa: a = umumiy energiya − 200x.`, `So‘ralgan kattalikni x dan hisoblang.`],
      `x + 2x = 27 → x = 9 mol → 9 × 200 = 1800 kJ.`),
    '2.1': C(`Aerob bosqichda (mitoxondriya) 2 mol sut kislota 6 CO₂ + 42 H₂O + 36 ATF beradi. 1 mol sut kislotadan: 18 ATF, 720 kJ ATF energiyasi, 580 kJ issiqlik, 1300 kJ umumiy energiya.`,
      [`Sut kislota (yoki glukoza) molini aniqlang.`, `1 mol sut kislotadagi koeffitsiyentga ko‘paytiring (18 ATF; 720, 580, 1300 kJ).`, `Javobni birligi bilan yozing.`],
      `4 mol sut kislota → 4 × 18 = 72 ATF.`),
    '2.2': C(`Bu darajada boshlang‘ich kattalik CO₂, H₂O yoki issiqlik. Ular energiya bilan bir xil nisbatda o‘zgaradi: 6 mol CO₂ ↔ 42 mol H₂O ↔ 2600 kJ (1 mol glukoza). Farqlar ham 1 mol glukoza uchun o‘zgarmas: H₂O − CO₂ = 36, ATF − issiqlik = 280 kJ.`,
      [`Berilgan kattalik asosiy qiymatdan necha marta katta ekanini toping (masalan 126 ÷ 42 = 3).`, `So‘ralgan kattalikning asosiy qiymatini shu songa ko‘paytiring.`, `Sut kislota yoki glukozani topish kerak bo‘lsa, aksincha bo‘ling.`],
      `126 mol H₂O ÷ 42 = 3 marta → 2600 × 3 = 7800 kJ.`),
    '2.3': C(`Teskari va ko‘prik masalalari: jami suv, sitoplazma ↔ mitoxondriya bog‘lanishi, ATF energiyasi va issiqlik farqi, sut kislotaning bir qismi (%) va «shuncha energiya uchun necha mol chala parchalanadi» savoli.`,
      [`Avval bog‘lovchi miqdorni (glukoza yoki sut kislota moli) toping.`, `Foiz berilsa, avval qismini ajrating (n × p%).`, `«Xuddi shuncha energiya» bo‘lsa, birinchi jarayon energiyasini hisoblab, ikkinchi jarayonning 1 moldagi energiyasiga (80 yoki 200) bo‘ling.`],
      `4 mol sut kislota → issiqlik 4 × 580 = 2320 kJ → 2320 ÷ 80 = 29 mol glukoza.`),
    '2.4': C(`Uch bosqich birgalikda: I bosqich (a) kichik energiya beradi, II + III bosqichlar 1 mol glukozadan 2800 kJ (200 + 2600). Jami ATF ÷ 38 = glukoza moli (y).`,
      [`Jami ATF ni 38 ga bo‘lib, y ni toping (yoki issiqlik/ATF energiyasidan: 1160 yoki 1440 ga bo‘ling).`, `II + III bosqichlar energiyasi = 2800y.`, `I bosqich (a) = jami energiya − 2800y yoki teskarisi.`, `Foiz so‘ralsa: a ÷ jami × 100%.`],
      `190 ATF ÷ 38 = 5 mol → 5 × 2800 = 14000 kJ; I bosqich 40 kJ → jami 14040 kJ.`),
    '3.1': C(`ADF va ATF o‘zaro bog‘liq: har bir ATF uchun 1 ADF va 1 H₃PO₄ sarflanadi. Sitoplazmada n = 2 × glukoza, mitoxondriyada n = 36 × glukoza = 18 × sut kislota = 6 × CO₂ ta ATF hosil bo‘ladi.`,
      [`Hosil bo‘lgan ATF sonini (n) toping.`, `Dastlabki ADF = kx, ATF = x deb oling (nisbat k : 1).`, `Jarayondan keyingi nisbatdan tenglama tuzing: (kx − n) / (x + n) = yangi nisbat.`, `x ni toping va masala so‘ragan kattalikka o‘ting.`],
      `ADF : ATF = 5 : 1, n = 10 → (5x − 10)/(x + 10) = 2 → x = 10.`),
    '3.2': C(`Murakkab muvozanat: teskari savol («necha marta ortdi?»), butun hujayradagi jami ADF/ATF, sitoplazma va mitoxondriyani alohida hisoblash, xloroplast ATF ni qo‘shish.`,
      [`To‘liq (y) va chala (x) parchalangan glukozani belgilang.`, `Sitoplazma ATF = 2(x + y); mitoxondriya ATF = 36y; xloroplast ATF = 1080y.`, `«k marta kamaydi / ortdi» shartlarini (k − 1) qoidasi bilan yozing.`, `Noma’lumni toping va so‘ralganini hisoblang.`],
      `ADF 3 marta kamaydi: dastlab 3x, sarflangani 2x = 36 → x = 18, dastlab 54.`),
    '3.3': C(`Fotosintez ko‘prigi: 1 mol glukoza sintezi uchun 18 ATF (720 kJ), 24 NADF·H (24 H₂O fotolizi), 6 CO₂; fotolizda 6 O₂ ajraladi. Xloroplast ATF = 30 × mitoxondriya ATF.`,
      [`Sintezlangan (yoki parchalangan) glukoza molini toping.`, `Koeffitsiyentlarga ko‘paytiring: 18 ATF, 24 H₂O, 6 O₂, 720 kJ.`, `Xloroplast va mitoxondriya ATF nisbati 30 : 1 ekanini unutmang.`],
      `4 mol glukoza sintezi → 4 × 18 = 72 mol ATF; 4 × 24 = 96 mol H₂O fotolizi.`),
    '4.1': C(`Aralash masalada glukozaning bir qismi chala (x), bir qismi to‘liq (y) parchalanadi. Bitta shartdan y yoki x topiladi: CO₂ = 6y, H₂O = 2x + 44y, ATF = 2x + 38y, issiqlik = 120x + 1280y.`,
      [`Shartdagi kattalikni x va y orqali yozing.`, `«Hammasi chala bo‘lsa» usuli: jami glukozani 2 (yoki 120) ga ko‘paytirib, ortiqchani toping.`, `Ortiqchani to‘liq glukozaning qo‘shimcha hissasiga bo‘ling (suv 42, ATF 36, issiqlik 1160).`, `x = jami − y; so‘ralgan kattalikni hisoblang.`],
      `10 mol, ATF = 164: hammasi chala 20; ortiqcha 144 → y = 144 ÷ 36 = 4; x = 6.`),
    '4.2': C(`Ikki shart va foiz: ikkita tenglamadan x va y topiladi (yoki «ortiqcha» usuli bilan). Glikogenga ketgan qism avval ayiriladi; foiz = y ÷ (x + y) × 100%.`,
      [`Har bir shartni x va y orqali yozing.`, `Ikkinchi tenglamani mos songa ko‘paytirib, birinchisidan ayiring — bitta noma’lum qoladi.`, `x va y ni toping, foiz yoki energiyani hisoblang.`],
      `120x + 1280y = 4080, 2x + 38y = 118 → y = 3, x = 2 → to‘liq 60%.`),
    '4.3': C(`Farq, yig‘indi va «marta» shartlari: A = k × B ko‘rinishidagi shart tenglamaga aylantiriladi. Mitoxondriya va sitoplazma ATF si, uch bosqich energiyasi va xloroplast ATF (1080y) bog‘lanadi.`,
      [`x va y ni belgilang va shartlarni tenglamaga aylantiring.`, `Farq shartida kattalarni yozib ayiring (masalan 36y − (4y + 8) = 88).`, `y ni toping, keyin x ni toping.`, `So‘ralgan energiya, ATF yoki glukoza miqdorini hisoblang.`],
      `x = y + 4 → 36y − (4y + 8) = 88 → y = 3, x = 7 → issiqlik 120 × 10 = 1200 kJ.`),
    '4.4': C(`Eng murakkab masalalar: bir necha to‘qima (nerv, muskul), xloroplast ATF ning bir qismi sintezga sarflanishi va sintezlangan : parchalangan glukoza nisbati.`,
      [`Har bir to‘qima uchun alohida belgi kiriting va umumiy massa/mol bilan tenglang.`, `Xloroplast ATF = 1080y; sintezga ketgan qismi = qism × 1080y.`, `Sintezlangan glukoza = sarflangan ATF ÷ 18.`, `Nisbat yoki farq shartidan y ni toping va so‘ralganini hisoblang.`],
      `Sintezga 50%: 540y ATF → glukoza 30y. 6 : 1 bo‘lsa, parchalangan 5y → chala : to‘liq = 4 : 1.`),
    '2.5': C(`3-bosqich (mitoxondriya) va «n marta» sharti: 2 mol sut kislota → 36 ATF (36 ADF sarflanadi). ADF k marta kamaysa: sarflangan = dastlabki × (k − 1)/k; ATF t marta ortsa: hosil bo‘lgan = dastlabki × (t − 1).`,
      [`Sut kislota (yoki berilgan kattalik) bo‘yicha hosil bo‘lgan ATF ni toping (18 × sut kislota mol).`, `Sarflangan ADF = hosil bo‘lgan ATF ekanini yozing.`, `«k marta kamaydi» → a = sarflangan × k ÷ (k − 1); «t marta ortdi» → b = hosil bo‘lgan ÷ (t − 1).`, `Xloroplast ATF = 30 × mitoxondriya ATF ko‘prigini kerak joyda qo‘llang.`],
      `4 mol sut kislota → 72 ATF. ADF 3 marta kamaysa a = 72 × 3 ÷ 2 = 108; ATF 4 marta ortsa b = 72 ÷ 3 = 24.`),
    '4.5': C(`Jami glukoza n mol berilgan, bitta shart y yoki x ni beradi. Mitoxondriya issiqligi 1160y; aerob ATF 36y; oksidlanish H₂O 6y; fosforlanish H₂O 36y; aerob H₂O 42y; glikoliz issiqligi 120(x + y); sitoplazma ATF energiyasi 80(x + y); xloroplast ATF 1080y.`,
      [`Shartdagi kattalikni y (yoki x + y) orqali yozing.`, `y ni toping, keyin x = n − y.`, `So‘ralgan kattalikka o‘ting: chala ATF energiyasi 80x, chala issiqligi 120x, chala sintezi 18x.`],
      `n = 5, mitoxondriya issiqligi 3480 → y = 3480 ÷ 1160 = 3, x = 2.`),
    '4.6': C(`Ikki shartli masalalar: har bir shartni x va y orqali yozing, sistemani yeching. «Farq» va «marta» shartlari: A = k·B ko‘rinishida tenglamaga aylantiriladi. Ayirma H₂O − ATF = 6y har doim.`,
      [`Berilgan ikki kattalikni x, y orqali yozing.`, `Tenglamalarni ayiring yoki qo‘shing — bitta noma’lum qoladi.`, `x va y ni toping.`, `So‘ralgan kattalikni formula bilan hisoblang.`],
      `ATF = 118, H₂O = 136 → 6y = 18 → y = 3, x = 2; xloroplast ATF = 1080 × 3 = 3240.`),
    '4.7': C(`Murakkab kitob masalalari: kasr qismlar (1/4, 2/3), nisbatlar (1:3, «5 marta ortdi, 7 marta kamaydi»), ko‘p to‘qima (nerv, muskul, jigar, qon). Har bir qismni X ning ulushi sifatida yozib tenglama tuziladi.`,
      [`To‘qimalarning ulushlarini X (yoki y) orqali yozing.`, `Har to‘qima uchun x va y ni ulushdan toping.`, `Energiya yoki ATF farqidan X ni toping.`, `Qolgan (qondagi) qismni 100% dan ayirib toping.`],
      `Nerv 10%: x = y = 0,05X; issiqlik = 70X. Muskul 50%: x = 0,2X, y = 0,3X; ATF energiyasi 472X.`),
    '5.1': C(`Olimpiada: ikki shart + tenglamalar sistemasi. Eslang: H₂O − ATF = 6y; (CO₂ + H₂O) − ATF = 12y; ATF − glukoza = x + 37y.`,
      [`Har bir shartni x va y orqali yozing.`, `Sistemadan y va x ni toping.`, `Savolga mos formulani qo‘llang.`],
      `Jami 10 mol, farq 48 → 12y = 48 → y = 4, x = 6.`),
    '5.2': C(`Suv, issiqlik va ATF farqlari: fosforlanish suvi 36y (+ sitoplazma 2(x + y)); oksidlanish suvi 6y; mitoxondriya issiqligi 1160y; sitoplazma ATF energiyasi 80(x + y). ADF «k marta» kamaysa: a = hosil bo‘lgan ATF × k ÷ (k − 1).`,
      [`Shartlarni x va y orqali yozing.`, `Ikki tenglamani yeching.`, `Kerak bo‘lsa ADF/ATF ni (k − 1) qoidasi bilan toping.`],
      `2x + 32y = 106 va 1080y − 80x = 2840 → y = 3, x = 5.`),
    '5.3': C(`Xloroplast bilan bog‘lanish: xloroplast ATF = 1080y; sintezga ketgan ATF = ulush × 1080y; sintezlangan glukoza = ATF ÷ 18 = 60 · ulush · y. O₂ siz ATF = sitoplazma 2(x + y) + xloroplast 1080y. NADF·H = 24 × glukoza.`,
      [`y ni xloroplast ATF yoki O₂ siz ATF dan toping.`, `Sintezlangan glukozani ulush bo‘yicha hisoblang.`, `So‘ralgan foiz, mol yoki energiyani toping.`],
      `Xloroplast ATF 3240 → y = 3; 40% sintezga: 1296 ATF → 72 mol glukoza.`),
    '5.4': C(`ADF/ATF dinamikasi: sarflangan ADF = hosil bo‘lgan ATF. «k marta kamaydi»: qolgan = sarflangan ÷ (k − 1). «t marta ortdi»: dastlabki = hosil bo‘lgan ÷ (t − 1). Mitoxondriyada 2 mol sut kislota ↔ 36 ATF.`,
      [`Hosil bo‘lgan ATF ni x va y orqali yozing.`, `Dastlabki va oxirgi holatlar uchun tenglama tuzing.`, `Noma’lumni toping va so‘ralganini hisoblang.`],
      `ADF 4 marta kamaydi, sarflangan 144 → dastlabki 192, qolgan 48.`),
    '5.5': C(`Eng murakkab: bir nechta bosqich va shartlar. Avval y ni eng sodda shartdan toping, so‘ng x, sintez va ortib qolgan ATF ni hisoblang. Hujayralar (A, B, C) bo‘lsa, har biriga alohida glukoza miqdori kiriting.`,
      [`Berilgan shartlardan noma’lumlar (x, y, S) ro‘yxatini tuzing.`, `Eng oddiy shartdan boshlab ketma-ket toping.`, `Natijani boshqa shart bilan tekshiring.`],
      `Xloroplast ATF = 1080y; sintezga 18S; ortib qolgan = 1080y − 18S.`)
  };

  const GENERIC_CARD = C(`Masalaning mazmunini avval tushunib oling: nima berilgan, nima topish kerak, qaysi formula bog‘laydi.`,
    [`Berilgan sonlarni yozing.`, `Nimani topish kerakligini aniqlang.`, `Mos formulani tanlang va sonlarni qo‘ying.`, `Javobni tekshiring.`], '');

  // ==========================================================================
  // 3. YORDAMCHILAR: gap ajratish, son rangi, atamalar tanlash
  // ==========================================================================
  const NUM_RE = /\d+(?:[.,]\d+)?/g;
  const CONST_NUMS = new Set(['0', '1', '2', '3', '4', '6', '8', '10', '16', '20', '50', '64', '100', '0.34', '3.4', '345', '110', '120', '138']);
  const CONST_ATF = new Set(['1', '2', '6', '18', '24', '30', '36', '38', '40', '42', '44', '80', '90', '100', '120', '180', '200', '280', '720', '1080', '1160', '1280', '1440', '1520', '2600', '2800']);
  const normNum = (s) => String(s).replace(',', '.');

  function sentences(text) {
    return String(text || '').split(/\n+/).flatMap((ln) => ln.split(/(?<=[.!?;])\s+(?=[A-ZА-ЯЎҚҒҲa-z(«"0-9%|])/)).map((s) => s.trim()).filter(Boolean);
  }

  function splitProblem(text) {
    const ss = sentences(text);
    if (ss.length >= 2) {
      let qi = ss.map((s) => /toping|aniqlang|hisoblang|yozing|nechta|qancha|qanday|\?|ko‘rsating|tanlang/i.test(s)).lastIndexOf(true);
      if (qi < 0) qi = ss.length - 1;
      return { given: ss.filter((_, i) => i !== qi), ask: ss[qi] };
    }
    const one = ss[0] || '';
    const m = one.match(/^(.*?(?:bo‘lsa|bo‘lib|bo‘lganda|bo'lsa|agar)[^,]*),\s*(.+)$/i);
    if (m && /toping|aniqlang|hisoblang|nechta|qancha|qanday|\?/i.test(m[2])) return { given: [m[1]], ask: m[2] };
    return { given: [], ask: one };
  }

  function colorNumbers(text, problemText, constSet) {
    const given = new Set((String(problemText || '').match(NUM_RE) || []).map(normNum));
    const consts = constSet || CONST_NUMS;
    return esc(text).replace(NUM_RE, (m) => {
      const n = normNum(m);
      const cls = given.has(n) ? 'g' : (consts.has(n) ? 'k' : 'c');
      return '<span class="mx-n ' + cls + '">' + m + '</span>';
    });
  }

  function pickTerms(list, haystack, limit) {
    const res = [];
    list.forEach((t) => { if (t.re.test(haystack)) res.push(t); });
    return res.slice(0, limit || 6);
  }

  // DNK masalalarida harflar ma'nosi (matnda uchragan belgilar avtomatik chiqadi)
  const SYM_DNK = [
    [/(?<![A-Za-z_])A(?![A-Za-z_₁₂])/, `<b>A</b> — adenin nukleotidlari soni (T ga teng: A = T)`],
    [/(?<![A-Za-z_])T(?![A-Za-z_₁₂])/, `<b>T</b> — timin nukleotidlari soni (A ga teng)`],
    [/(?<![A-Za-z_])G(?![A-Za-z_₁₂])/, `<b>G</b> — guanin nukleotidlari soni (C ga teng: G = C)`],
    [/(?<![A-Za-z_])C(?![A-Za-z_₁₂])/, `<b>C</b> — sitozin nukleotidlari soni (G ga teng)`],
    [/(?<![A-Za-z_])N(?![A-Za-z_₁₂])/, `<b>N</b> — DNKdagi jami nukleotidlar soni (ikkala zanjirda)`],
    [/(?<![A-Za-z_])[HV](?![A-Za-z_₂])/, `<b>H</b> (yoki <b>V</b>) — vodorod bog‘lari soni`],
    [/(?<![A-Za-z_])F(?![A-Za-z_₂])/, `<b>F</b> — fosfodiefir bog‘lari soni`],
    [/(?<![A-Za-z_])L(?![A-Za-z_])/, `<b>L</b> — DNK uzunligi (nm)`],
    [/\bAK\b|n_ak|n\(ak\)/, `<b>AK</b> (n_ak) — oqsildagi aminokislotalar soni`],
    [/(?<![A-Za-z_])[xy](?![A-Za-z_])/, `<b>x, y</b> — noma’lum sonlar (masalan A = x, G = y), tenglama tuzib topiladi`]
  ];

  // UMUMIY QATLAM: har qanday DNK yechim qatorining chap tomoniga qarab, nima topilayotganini izohlaydi
  const STEP_NOTES = [
    [/^N(?!\w)|^N_|^N\(/, `jami nukleotidlar soni topilmoqda (N = 2·(A + G), bitta zanjirda N/2)`],
    [/^H(?!\w)|^V(?!\w)/, `vodorod bog‘lari hisoblanmoqda: A–T juftida 2 ta, G–C juftida 3 ta → H = 2A + 3G = N + G`],
    [/^F(?!\w)|^F_/, `fosfodiefir bog‘lari: bitta zanjirda n − 1, ikki zanjirda N − 2`],
    [/^L(?!\w)|^L_/, `uzunlik: bitta zanjirdagi nukleotid soni × 0,34 nm`],
    [/^n(?!\w)|^n₁|^n_iRNK|^n\(i-RNK\)/, `bitta zanjirdagi (yoki i-RNKdagi) nukleotidlar soni topilmoqda`],
    [/^(n_ak|AK|n_pep)/, `aminokislotalar yoki peptid bog‘lar: 3 nukleotid = 1 aminokislota, peptid bog‘ = AK − 1`],
    [/^[AT](?![A-Za-z_])/, `A = T (Chargaff qoidasi): adenin va timin soni teng`],
    [/^[GC](?![A-Za-z_])/, `G = C (Chargaff qoidasi): guanin va sitozin soni teng`],
    [/^[xy](?![A-Za-z_])/, `noma’lum son tenglama orqali topilmoqda`],
    [/^(M|massa)/i, `massa = soni × bitta birlik massasi (nukleotid 345 Da, aminokislota 110/120 Da)`],
    [/^%/, `foiz: qism / butun × 100%`]
  ];
  function stepNote(line) {
    const t = String(line).replace(/^\s*(?:[a-zа-я]\)|\d\))\s*/i, '').replace(/^\d+-(?:qadam|й шаг|step)\s*:\s*/i, '').trim();
    const i = t.indexOf('=');
    if (i < 1 || i > 24) return '';
    const lhs = t.slice(0, i).trim();
    const m = STEP_NOTES.find((x) => x[0].test(lhs));
    return m ? m[1] : '';
  }

  const li = (arr) => '<ol class="mx-steps">' + arr.map((s) => '<li>' + s + '</li>').join('') + '</ol>';
  const sec = (icon, title, body) => '<div class="mx-sec"><div class="mx-h">' + icon + ' ' + esc(title) + '</div>' + body + '</div>';

  const LEGEND = `<div class="mx-legend"><span class="mx-n g">12</span> masalada berilgan son &nbsp; <span class="mx-n k">2</span> formuladagi doimiy son &nbsp; <span class="mx-n c">24</span> hisoblab topilgan son</div>`;

  // ==========================================================================
  // 4. GENETIKA: GAMETA va PENNET masalalari uchun AVTOMATIK batafsil yechim
  // ==========================================================================
  const SCHEME_HELP = {
    mono: `A_ — kamida bitta dominant A bor (AA yoki Aa) → dominant belgi; aa — retsessiv belgi.`,
    inc1: `Chala dominantlik: AA, Aa va aa uchalasi ham har xil fenotip beradi.`,
    di: `A_B_ — ikkala belgi dominant; A_bb — birinchisi dominant, ikkinchisi retsessiv; aaB_ — teskarisi; aabb — ikkalasi retsessiv.`,
    tri: `8 ta sinf: har bir belgi (A, B, C) bo‘yicha dominant («_») yoki retsessiv (kichik harf juft).`,
    blood: `I guruh = ii; II guruh = I^A I^A yoki I^A i; III guruh = I^B I^B yoki I^B i; IV guruh = I^A I^B.`,
    c97: `Komplementarlik 9 : 7 — faqat A_B_ belgi beradi (9 ta), qolgan hammasi (7 ta) belgisiz.`,
    c961: `9 : 6 : 1 — A_B_ (9); A_bb yoki aaB_ (6); aabb (1).`,
    e934: `Retsessiv epistaz 9 : 3 : 4 — bb boshqa genning ta’sirini yopadi.`,
    e1231: `Dominant epistaz 12 : 3 : 1 — A mavjud bo‘lsa (9 + 3 = 12) boshqa gen ko‘rinmaydi.`,
    e133: `13 : 3 — faqat aaB_ boshqacha, qolgan 13 tasi bir xil.`,
    p151: `Nokumulyativ polimeriya 15 : 1 — kamida bitta dominant allel bo‘lsa (15 ta) belgi bor, faqat aabb (1 ta) yo‘q.`,
    pcum: `Kumulyativ polimeriya: sinflar dominant allellar soniga qarab (4, 3, 2, 1, 0 ta).`,
    sex1: `Qiz = XX, o‘g‘il = XY. Kasal: X^h X^h (qiz) yoki X^h Y (o‘g‘il).`,
    sexAuto: `Autosoma (A_ yoki aa) + jinsga birikkan belgi birga: 8 ta sinf.`
  };

  function tableHtml(task, Cc) {
    const head = '<tr><th></th>' + task.cols.map((c) => '<th>' + Cc.htmlStr(c) + '</th>').join('') + '</tr>';
    const rows = task.rows.map((r, ri) => '<tr><th>' + Cc.htmlStr(r) + '</th>' + task.cells[ri].map((c) => '<td>' + Cc.htmlStr(c) + '</td>').join('') + '</tr>').join('');
    return '<div class="mx-grid-wrap"><table class="mx-grid">' + head + rows + '</table><div class="mx-note">Yuqorida — ♂ ota gametalari (ustunlar), chapda — ♀ ona gametalari (satrlar).</div></div>';
  }

  function gameteExplain(task) {
    const Cc = root.MG_CORE; if (!Cc) return '';
    const tokens = task.genotype;
    const groups = {};
    tokens.forEach((t) => { (groups[Cc.keyOf(t)] = groups[Cc.keyOf(t)] || []).push(t); });
    const steps = [];
    let het = 0;
    steps.push(`Genotip: <b>${Cc.htmlStr(tokens)}</b>. Avval uni allel JUFTLARIGA ajratamiz — gameta hosil bo‘lganda har bir juft ajraladi.`);
    if (task.linkText) {
      steps.push(`Bu genlar bitta xromosomada (birikkan). Ma’lumot: <b>${esc(task.linkText)}</b>. Krossingover bo‘lmagan gametalar ko‘p, bo‘lgan gametalar kam hosil bo‘ladi.`);
      steps.push(`Krossoversiz gametalar har biri (100 − k)/2 %, krossoverli gametalar har biri k/2 %. To‘rt xil gameta: ${task.expectedG.map(Cc.htmlStr).join(', ')}.`);
      if (task.question) steps.push(`Savol bo‘yicha: ${esc(task.question.fullSolution)}`);
      return li(steps);
    }
    task.order.forEach((k) => {
      const g = groups[k] || [];
      const uniq = Array.from(new Set(g.map(Cc.plain)));
      const pair = Cc.htmlStr(g);
      const kind = k === 'S' ? ' (jinsiy xromosomalar juftligi)' : (k === 'I' ? ' (qon guruhi allellari)' : '');
      if (uniq.length > 1) {
        het++;
        steps.push(`Juft <b>${pair}</b>${kind}: allellar har xil (geterozigota) → gametaga yo yoki biri, yoki ikkinchisi tushadi: <b>${uniq.map((u) => Cc.htmlStr(Cc.tokOf(u))).join('</b> yoki <b>')}</b>. Bu 2 xil imkoniyat beradi.`);
      } else {
        steps.push(`Juft <b>${pair}</b>${kind}: ikkala allel bir xil (gomozigota) → gametaga doim <b>${Cc.htmlStr(Cc.tokOf(uniq[0]))}</b> tushadi. Bu 1 xil imkoniyat — xillikni oshirmaydi.`);
      }
    });
    const total = task.expectedG.length;
    steps.push(`Gameta xillari soni = 2ⁿ, bunda n = geterozigota juftlar soni = ${het}. Demak 2<sup>${het}</sup> = <b>${total}</b> xil gameta.`);
    if (task.order.length > 1) {
      steps.push(`Endi har juftdan bittadan allelni birlashtiramiz (barcha kombinatsiyalar): ${task.expectedG.map((g) => '<b>' + Cc.htmlStr(g) + '</b>').join(', ')}.`);
    } else {
      steps.push(`Gametalar: ${task.expectedG.map((g) => '<b>' + Cc.htmlStr(g) + '</b>').join(', ')}.`);
    }
    if (task.question) steps.push(`Savolga javob: ${esc(task.question.fullSolution)}`);
    return li(steps);
  }

  function punnettExplain(task) {
    const Cc = root.MG_CORE; if (!Cc) return '';
    const sch = task.scheme, SCH = Cc.SCH[sch];
    const total = task.rows.length * task.cols.length;
    const steps = [];
    steps.push(`Ota-ona: ♂ <b>${Cc.htmlStr(task.father)}</b> × ♀ <b>${Cc.htmlStr(task.mother)}</b>.`);
    steps.push(`Ota gametalari (ustunlar): <b>${task.cols.map(Cc.htmlStr).join(', ')}</b>. Har bir juftdan bittadan allel olinadi.`);
    steps.push(`Ona gametalari (satrlar): <b>${task.rows.map(Cc.htmlStr).join(', ')}</b>.`);
    steps.push(`Jadval o‘lchami: ${task.rows.length} satr × ${task.cols.length} ustun = <b>${total}</b> katak, chunki har bir ota gametasi har bir ona gametasi bilan uchrashishi mumkin.`);
    steps.push(`Har bir katak = satr gametasi + ustun gametasi. Masalan, 1-satr 1-ustun: ${Cc.htmlStr(task.rows[0])} + ${Cc.htmlStr(task.cols[0])} → <b>${Cc.htmlStr(task.cells[0][0])}</b>. Genotipda bosh harf oldin yoziladi (aA emas, Aa).`);
    const counts = Cc.countsOf(sch, task.cells);
    const keep = sch === 'inc1' || sch === 'pcum';
    const ratio = Cc.ratioOf(counts, keep);
    const clsLines = SCH.classes.map((c, i) => (counts[i] ? '<b>' + esc(Cc.clsLabel(sch, i, 'uz')) + '</b> — ' + counts[i] + ' ta katak' : null)).filter(Boolean);
    steps.push(`To‘ldirilgan jadval:` + tableHtml(task, Cc));
    steps.push(`Kataklarni fenotip sinflariga ajratamiz. ${SCHEME_HELP[sch] ? esc(SCHEME_HELP[sch]) : ''} Natija: ${clsLines.join('; ')}.`);
    steps.push(`Nisbat: sinflardagi kataklar sonini eng kichik butun sonlarga keltiramiz: <b>${esc(ratio)}</b>. Foiz = sinf kataklari / ${total} · 100%.`);
    if (task.question) steps.push(`Savolga javob: ${esc(task.question.fullSolution).replace(/\n/g, '<br>')}`);
    return li(steps);
  }

  // ==========================================================================
  // 5. ASOSIY PANEL
  // ==========================================================================
  // Tenglamalar sistemasi bosqichlari uchun shu masalaning sonlari bilan to'liq hisob
  const nf = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  const AUTO = {
    '1.4': (n) => {
      if (n.length < 2) return null; const N = n[0], A = n[1], G = (N - 2 * A) / 2;
      if (!(G >= 0)) return null;
      return [`N = A + T + G + C. A = T bo‘lgani uchun A + T = 2·${nf(A)} = ${nf(2 * A)}.`,
        `G + C = N − (A + T) = ${nf(N)} − ${nf(2 * A)} = ${nf(N - 2 * A)}. G = C bo‘lgani uchun <b>G = ${nf(N - 2 * A)} : 2 = ${nf(G)}</b>.`,
        `Vodorod bog‘lari: A–T juftlarida 2 tadan, G–C juftlarida 3 tadan. H = 2A + 3G = 2·${nf(A)} + 3·${nf(G)} = ${nf(2 * A)} + ${nf(3 * G)} = <b>${nf(2 * A + 3 * G)}</b>.`];
    },
    '1.5': (n) => {
      if (n.length < 1) return null; const N = n[0];
      return [`Qo‘sh zanjirda N = ${nf(N)} nukleotid, ya’ni bitta zanjirda n = N : 2 = ${nf(N / 2)} nukleotid.`,
        `n ta nukleotidni ulash uchun n − 1 ta fosfodiefir bog‘ kerak. Bitta zanjirda: ${nf(N / 2)} − 1 = <b>${nf(N / 2 - 1)}</b>.`,
        `Ikkala zanjirda: 2·(${nf(N / 2)} − 1) = ${nf(N - 2)}, ya’ni F = N − 2 = ${nf(N)} − 2 = <b>${nf(N - 2)}</b>.`];
    },
    '2.1': (n) => {
      if (n.length < 1) return null; const L = n[0], k = L / 0.34;
      return [`Uzunlik bitta zanjir bo‘yicha o‘lchanadi, har nukleotid 0,34 nm. Bitta zanjirdagi nukleotidlar n = L : 0,34 = ${nf(L)} : 0,34 = <b>${nf(k)}</b>.`,
        `DNK ikki zanjirli: N = 2n = 2·${nf(k)} = <b>${nf(2 * k)}</b>.`,
        `Fosfodiefir bog‘lar: F = N − 2 = ${nf(2 * k)} − 2 = <b>${nf(2 * k - 2)}</b>.`];
    },
    '3.2': (n) => {
      if (n.length < 1) return null; const L = n[0], k = L / 0.34;
      return [`Bitta zanjirdagi nukleotidlar: n = L : 0,34 = ${nf(L)} : 0,34 = <b>${nf(k)}</b>.`,
        `i-RNK DNKning bitta zanjiridan nusxa olinadi, shuning uchun i-RNKda ham ${nf(k)} nukleotid bor.`,
        `3 nukleotid = 1 kodon = 1 aminokislota: AK = ${nf(k)} : 3 = <b>${nf(k / 3)}</b>.`];
    },
    '3.4': (n) => {
      if (n.length < 1) return null; const F = n[0], N = F + 1;
      return [`n nukleotidli zanjirda n − 1 ta fosfodiefir bog‘ bor, demak i-RNK nukleotidlari = ${nf(F)} + 1 = <b>${nf(N)}</b>.`,
        `Kodonlar (aminokislotalar) soni: ${nf(N)} : 3 = <b>${nf(N / 3)}</b>.`,
        `Peptid bog‘lar = AK − 1 = ${nf(N / 3)} − 1 = <b>${nf(N / 3 - 1)}</b>.`,
        `Gen uzunligi (bitta zanjir): L = ${nf(N)}·0,34 = <b>${nf(N * 0.34)} nm</b>.`];
    },
    '4.2': (n) => {
      if (n.length < 2) return null; const d = n[0], H = n[1], y = (H - d) / 5, x = y + d / 2;
      if (!(y > 0) || !isFinite(x)) return null;
      return [`A = x, G = y deb belgilaymiz (A = T, G = C).`,
        `1-tenglama: (A + T) − (G + C) = ${nf(d)} → 2x − 2y = ${nf(d)} → x − y = ${nf(d / 2)} → <b>x = y + ${nf(d / 2)}</b>.`,
        `2-tenglama: H = 2x + 3y = ${nf(H)} (A–T da 2 ta, G–C da 3 ta bog‘).`,
        `1-tenglamadagi x ni 2-ga qo‘yamiz: 2·(y + ${nf(d / 2)}) + 3y = ${nf(H)} → 2y + ${nf(d)} + 3y = ${nf(H)} → 5y = ${nf(H - d)} → <b>y = ${nf(y)}</b>.`,
        `x = y + ${nf(d / 2)} = ${nf(y)} + ${nf(d / 2)} = <b>${nf(x)}</b>.`,
        `Bitta zanjirdagi nukleotidlar = A + G = x + y = ${nf(x + y)}.`,
        `L = (x + y)·0,34 = ${nf(x + y)}·0,34 = <b>${nf((x + y) * 0.34)} nm</b>.`];
    },
    '4.6': (n, txt) => {
      if (/A va T nukleotidlar yig‘indisidan/.test(txt)) {
        if (n.length < 2) return null; const d = n[0], H = n[1], G = (d + 2) / 2, A = (H - 3 * G) / 2;
        if (!(A > 0) || !isFinite(G)) return null;
        return [`Fosfodiefir bog‘lar F = N − 2, A va T yig‘indisi = 2A. Shart: F − 2A = ${nf(d)}.`,
          `N = 2A + 2G bo‘lgani uchun F − 2A = (2A + 2G − 2) − 2A = 2G − 2 = ${nf(d)} → 2G = ${nf(d + 2)} → <b>G = ${nf(G)}</b>.`,
          `Vodorod bog‘lar: H = 2A + 3G = ${nf(H)} → 2A = ${nf(H)} − 3·${nf(G)} = ${nf(H - 3 * G)}.`,
          `A = ${nf(H - 3 * G)} : 2 = <b>${nf(A)}</b>.`];
      }
      if (/farqi/.test(txt) && /nisbatda/.test(txt) && n.length >= 3) {
        const d = n[0], p = n[1], q = n[2], G = d - 2, A = G * p / q, H = 2 * A + 3 * G;
        if (!(G > 0) || !isFinite(H)) return null;
        return [`H − F = (N + G) − (N − 2) = G + 2 (H = N + G, F = N − 2 ekanini yuqoridagi tushuntirishdan qarang).`,
          `G + 2 = ${nf(d)} → <b>G = ${nf(G)}</b>.`,
          `A : G = ${nf(p)} : ${nf(q)} → A = G·${nf(p)}/${nf(q)} = ${nf(G)}·${nf(p)}/${nf(q)} = <b>${nf(A)}</b>.`,
          `H = 2A + 3G = 2·${nf(A)} + 3·${nf(G)} = ${nf(2 * A)} + ${nf(3 * G)} = <b>${nf(H)}</b>.`];
      }
      if (!/yig‘indisi/.test(txt) || !/ayirmasi/.test(txt) || n.length < 2) return null;
      const S = n[0], D = n[1]; if (S < D) return null;
      const V = (S + D) / 2, F = (S - D) / 2;
      const out = [`V + F = ${nf(S)} va V − F = ${nf(D)} — ikki tenglama.`,
        `Ikkalasini qo‘shamiz: (V + F) + (V − F) = ${nf(S)} + ${nf(D)} → 2V = ${nf(S + D)} → <b>V = ${nf(V)}</b>.`,
        `Birinchisidan ikkinchisini ayiramiz: 2F = ${nf(S - D)} → <b>F = ${nf(F)}</b>.`,
        `Tekshirish: V + F = ${nf(V)} + ${nf(F)} = ${nf(S)} ✓.`];
      if (/Adenin|\(A\)/.test(txt)) {
        const G = D - 2, A = (V - 3 * G) / 2;
        out.push(`Endi A ni topamiz. H − F = G + 2 (chunki H = N + G, F = N − 2), shuning uchun G = ${nf(D)} − 2 = <b>${nf(G)}</b>.`);
        out.push(`H = 2A + 3G → 2A = ${nf(V)} − 3·${nf(G)} = ${nf(V - 3 * G)} → <b>A = ${nf(A)}</b>.`);
      }
      return out;
    }
  };

  const EXTRA = {};   // V9.7: yangi yo'nalishlar kartalari (masala_explain_ext.js orqali ro'yxatga olinadi)
  function registerCards(dom, cards, terms) { EXTRA[dom] = { cards: cards || {}, terms: terms || [] }; }

  function panelHtml(ctx) {
    const dom = ctx.domain || 'dnk';
    const q = ctx.q || {};
    const stageId = ctx.stageId || (ctx.stage && ctx.stage.id) || '';
    const cards = EXTRA[dom] ? EXTRA[dom].cards : (dom === 'gen' ? GEN_CARDS : (dom === 'atf' ? ATF_CARDS : DNK_CARDS));
    const parts = stageId.split('.');
    const key = (dom !== 'dnk') ? parts[0] + '.' + parts[1] : stageId;
    const card = cards[key] || GENERIC_CARD;
    const task = ctx.task || q._task || null;
    const problemText = q.problemText || (task && task.question && task.question.problemText) || '';
    const sol = q.fullSolution || ctx.solution || '';
    let html = '';

    // 1) Masala nimani so‘raydi
    if (problemText || task) {
      const sp = splitProblem(problemText || (task ? 'Gametalarni yoki Pennet katagini to‘ldiring.' : ''));
      const given = sp.given.length ? '<ul class="mx-list">' + sp.given.map((g) => '<li>' + esc(g) + '</li>').join('') + '</ul>' : (task ? '' : '<div class="mx-note">Berilganlar savol ichida aytilgan — sonlarni va harflarni alohida yozib oling.</div>');
      let tHtml = '';
      if (task && task.kind === 'gamete') tHtml = `<div class="mx-note">Berilgan genotip: <b>${root.MG_CORE.htmlStr(task.genotype)}</b>${task.linkText ? ' (' + esc(task.linkText) + ')' : ''}. So‘raladi: shu organizm hosil qiladigan gametalar.</div>`;
      if (task && task.kind === 'punnett') tHtml = `<div class="mx-note">Berilgan: ♂ <b>${root.MG_CORE.htmlStr(task.father)}</b> × ♀ <b>${root.MG_CORE.htmlStr(task.mother)}</b>. So‘raladi: Pennet katagi va undan kelib chiqadigan natija.</div>`;
      html += sec('🎯', 'Masala nima so‘raydi?', `<div class="mx-sub">Berilgan:</div>${given}${tHtml}<div class="mx-sub">Topish kerak:</div><div class="mx-ask">${esc(sp.ask)}</div>`);
      if (dom === 'dnk') {
        const symHay = problemText + ' ' + sol + ' ' + (ctx.formula || '');
        const syms = SYM_DNK.filter((x) => x[0].test(symHay)).map((x) => x[1]);
        if (syms.length) html += sec('🔤', 'Belgilar nimani bildiradi?', '<ul class="mx-list">' + syms.map((x) => '<li>' + x + '</li>').join('') + '</ul>');
      }
    }

    // 2) Mavzu va reja
    html += sec('📚', 'Bu mavzu nima haqida?', `<p>${card.w}</p>`);
    html += sec('🧭', 'Shunday masala qanday yechiladi? (reja)', li(card.s));
    if (card.e) html += sec('✏️', 'Mini misol (sodda sonlar bilan)', `<div class="mx-ex">${esc(card.e)}</div>`);

    // 3) Shu masalaning yechimi
    if (task && task.kind === 'gamete') {
      html += sec('🧪', 'Shu masalaning batafsil yechimi', gameteExplain(task));
    } else if (task && task.kind === 'punnett') {
      html += sec('🧪', 'Shu masalaning batafsil yechimi', punnettExplain(task));
    } else if (sol) {
      const nums = (problemText.match(NUM_RE) || []).map((x) => parseFloat(normNum(x)));
      const auto = dom === 'dnk' && AUTO[stageId] ? AUTO[stageId](nums, problemText) : null;
      if (auto) html += sec('🧮', 'To‘liq hisob — shu masala sonlari bilan', li(auto));
      const cset = (dom === 'atf' || EXTRA[dom]) ? CONST_ATF : null;
      const fmtM = (l) => { const nt = dom === 'dnk' ? stepNote(l) : ''; return colorNumbers(l, problemText, cset) + (nt ? '<div class="mx-note">↳ ' + esc(nt) + '</div>' : ''); };
      const stepsH = root.MASALA_STEPS ? root.MASALA_STEPS.html(sol, { lang: 'uz', fmt: fmtM }) : li(sentences(sol).map((l) => colorNumbers(l, problemText, cset)));
      html += sec('🧪', 'Shu masalaning yechimi — qadamma-qadam', LEGEND + stepsH);
      if (q.hint1 && /[=+·×]/.test(q.hint1)) html += `<div class="mx-note">Asosiy formula: <b>${esc(q.hint1)}</b></div>`;
    }

    // 4) Formulalar qayerdan
    const hay = [problemText, sol, q.hint1 || '', q.hint2 || '', ctx.formula || '', card.w, (card.s || []).join(' ')].join(' ');
    const terms = pickTerms(EXTRA[dom] ? EXTRA[dom].terms : (dom === 'gen' ? TERMS_GEN : (dom === 'atf' ? TERMS_ATF : TERMS_DNK)), hay, dom === 'dnk' ? 6 : 5);
    if (terms.length) {
      html += sec('🔍', 'Formulalar va tushunchalar qayerdan kelib chiqadi?', terms.map((t) => `<div class="mx-term"><div class="mx-term-t">${esc(t.t)}</div><div>${t.b}</div></div>`).join(''));
    }

    html += `<div class="mx-foot">💡 Tushunmagan joyingiz bo‘lsa, «📖 Namuna» tugmasidan foydalanib, shu bosqichning namunaviy yechimini qayta o‘qing.</div>`;
    return html;
  }

  function mount(slot, ctx) {
    if (!slot) return;
    const labelOpen = '📖 Yechimni batafsil tushuntir';
    const labelClose = '🔽 Tushuntirishni yopish';
    slot.innerHTML = `<button type="button" class="mx-btn">${labelOpen}</button><div class="mx-panel hidden"></div>`;
    const b = slot.querySelector('.mx-btn'), p = slot.querySelector('.mx-panel');
    b.addEventListener('click', () => {
      if (!p.getAttribute('data-ready')) {
        try { p.innerHTML = panelHtml(ctx); } catch (e) { p.innerHTML = '<div class="mx-note">Tushuntirishni yuklab bo‘lmadi.</div>'; }
        p.setAttribute('data-ready', '1');
      }
      const hidden = p.classList.toggle('hidden');
      b.textContent = hidden ? labelOpen : labelClose;
    });
  }

  root.MASALA_EXPLAIN = { registerCards, C, mount, panelHtml, DNK_CARDS, GEN_CARDS, ATF_CARDS, TERMS_DNK, TERMS_GEN, TERMS_ATF, splitProblem, colorNumbers, sentences };
})(typeof window !== 'undefined' ? window : globalThis);
