// ============================================================================
// BIOHELIX V9.1 — "YECHIMNI BATAFSIL TUSHUNTIR" (DNK va Genetika uchun umumiy modul)
// 1) Har bir son rang bilan ajratiladi: 🔵 shartdan, 🟢 hisoblab topilgan, ⚪ qoida/doimiy.
// 2) "Bu qoida nima uchun?" — formula va doimiy sonlar (0,34; 345; 3 ta H bog‘ ...) qayerdan kelgani.
// 3) Tenglama yechish yo‘riqnomasi (noma’lum x ni qanday topish).
// 4) Atamalar lug‘ati (Genetika va DNK).
// ============================================================================
(function (root) {
  'use strict';
  const Lg = (lang, a) => (lang === 'ru' ? (a[1] || a[0]) : lang === 'en' ? (a[2] || a[0]) : a[0]);
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const normNum = (s) => { let t = String(s).replace(',', '.'); if (t.indexOf('.') >= 0) t = t.replace(/0+$/, '').replace(/\.$/, ''); return t; };
  const CONST = ['0.34', '345', '110', '120', '138', '100', '1', '2', '3', '4', '6', '8', '10', '20', '36', '38', '16', '64', '12', '18', '9', '30', '0.5', '2.9'];
  const numsOf = (txt) => (String(txt || '').replace(/\(\d\)/g, ' ').match(/\d+(?:[.,]\d+)?/g) || []).map(normNum);

  const T_LEG = ['🔵 shartda berilgan son  •  🟢 hisoblab topilgan son  •  ⚪ qoida / doimiy son', '🔵 число из условия  •  🟢 вычисленное число  •  ⚪ правило / константа', '🔵 given in the problem  •  🟢 calculated  •  ⚪ rule / constant'];

  function fmtLine(text, given, color) {
    let h = esc(text);
    if (color) {
      h = h.replace(/(\d+(?:[.,]\d+)?)/g, (m) => {
        const n = normNum(m);
        const cls = given.has(n) ? 'mx-g' : (CONST.indexOf(n) >= 0 ? 'mx-c' : 'mx-k');
        return '<span class="mx-n ' + cls + '">' + m + '</span>';
      });
    }
    return h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }

  function render(steps, lang, opt) {
    opt = opt || {};
    const given = new Set(numsOf(opt.problem || ''));
    const color = opt.color !== false;
    const items = steps.map((s) => '<li' + (/^(Qadam|Шаг|Step) \d/.test(s) ? ' class="mx-sub"' : '') + '>' + fmtLine(s, given, color) + '</li>').join('');
    return (color ? '<div class="mx-legend">' + esc(Lg(lang, T_LEG)) + '</div>' : '') + '<ol class="mx-steps">' + items + '</ol>';
  }

  // Tugma + yashirin quti: el ichiga joylashtiriladi
  function attach(el, lang, getSteps, opt) {
    if (!el) return;
    opt = opt || {};
    el.innerHTML = '<button type="button" class="mx-btn">📖 ' + esc(Lg(lang, ['Yechimni batafsil tushuntir', 'Подробно объяснить решение', 'Explain the solution in detail'])) + '</button><div class="mx-box" style="display:none"></div>';
    const btn = el.querySelector('.mx-btn'), box = el.querySelector('.mx-box'); let filled = false;
    function open(on) {
      if (on && !filled) { box.innerHTML = render(getSteps(), lang, opt); filled = true; }
      box.style.display = on ? 'block' : 'none';
      btn.classList.toggle('on', on);
      if (on && opt.onOpen) opt.onOpen();
    }
    btn.addEventListener('click', () => open(box.style.display === 'none'));
    if (opt.open) open(true);
  }

  // ---------------- DNK: qoida manbalari ----------------
  const DNK_WHY = [
    { re: /Chargaff|A\s*=\s*T|G\s*=\s*[CS]|komplementar|Чаргафф|complement/i, t: [
      'A = T va G = C: DNK qo‘sh zanjirida A faqat T bilan, G faqat C bilan juft bo‘ladi (bu komplementarlik). Shuning uchun bir zanjirda A nechta bo‘lsa, ikkinchisida T shuncha bo‘ladi.',
      'A = T и G = C: в двойной цепи ДНК A парен только с T, G — только с C (комплементарность), поэтому их количества равны.',
      'A = T and G = C: in double-stranded DNA A pairs only with T and G only with C (complementarity), so their counts are equal.'] },
    { re: /N\s*=\s*2|jami nukleotid|nukleotidlar soni|общее число нуклеотид|total nucleotide/i, t: [
      'N = A + T + G + C. A = T va G = C bo‘lgani uchun N = A + A + G + G = 2·(A + G). Ya’ni juftlarni sanab, 2 ga ko‘paytiramiz.',
      'N = A + T + G + C. Так как A = T и G = C, N = 2·(A + G).',
      'N = A + T + G + C. Since A = T and G = C, N = 2·(A + G).'] },
    { re: /vodorod|H\s*=\s*2|водородн|hydrogen/i, t: [
      'Vodorod bog‘lar: A–T juftlikda 2 ta, G–C juftlikda 3 ta bog‘ bor (bu kimyoviy fakt). Shuning uchun H = 2·A + 3·G (A va G — juftliklar soni).',
      'Водородные связи: между A–T 2 связи, между G–C 3 связи. Поэтому H = 2·A + 3·G.',
      'Hydrogen bonds: A–T has 2, G–C has 3. So H = 2·A + 3·G.'] },
    { re: /0[,.]34/, t: [
      '0,34 nm: DNKda ketma-ket ikki nukleotid orasidagi masofa 0,34 nm (o‘lchab topilgan doimiy). Uzunlik = (BITTA zanjirdagi nukleotidlar soni) × 0,34 nm. Qo‘sh zanjirda uzunlik ikkala zanjirni qo‘shmaymiz — ular yonma-yon turadi.',
      '0,34 нм — расстояние между соседними нуклеотидами. Длина = (число нуклеотидов ОДНОЙ цепи) × 0,34 нм.',
      '0.34 nm is the distance between neighbouring nucleotides. Length = (nucleotides in ONE strand) × 0.34 nm.'] },
    { re: /345/, t: [
      '345 Da: bitta nukleotidning o‘rtacha massasi (doimiy). Massa = nukleotidlar soni × 345.',
      '345 Да — средняя масса одного нуклеотида. Масса = число нуклеотидов × 345.',
      '345 Da is the mean mass of one nucleotide. Mass = nucleotides × 345.'] },
    { re: /\b110\b|\b120\b|\b138\b|aminokislota massa|масса аминокислот/i, t: [
      'Aminokislota massasi (110, 120 yoki 138 Da) masala shartida beriladi. Oqsil massasi = aminokislotalar soni × bitta aminokislota massasi.',
      'Масса аминокислоты (110/120/138 Да) дана в условии. Масса белка = число аминокислот × масса одной.',
      'Amino-acid mass (110/120/138 Da) is given. Protein mass = amino acids × mass of one.'] },
    { re: /triplet|kodon|codon|кодон|·\s*3\b|×\s*3\b|\/\s*3\b/i, t: [
      'Genetik kod tripletli: 1 ta aminokislotani 3 ta ketma-ket nukleotid (1 kodon) belgilaydi. Shuning uchun nukleotidlar = aminokislotalar × 3, aminokislotalar = nukleotidlar ÷ 3.',
      'Генетический код триплетный: 1 аминокислоту кодируют 3 нуклеотида (1 кодон). Нуклеотиды = аминокислоты × 3.',
      'The genetic code is a triplet: 3 nucleotides (1 codon) encode 1 amino acid. Nucleotides = amino acids × 3.'] },
    { re: /fosfodiefir|N\s*[−-]\s*2|фосфодиэфир|phosphodiester/i, t: [
      'Fosfodiefir bog‘ — qo‘shni nukleotidlarni bir zanjirda ulaydi. n ta nukleotidli bitta zanjirda n − 1 ta bog‘ bor. Qo‘sh zanjirda: 2·(n − 1) = N − 2 (N — ikkala zanjirdagi jami nukleotidlar).',
      'Фосфодиэфирная связь соединяет соседние нуклеотиды в цепи: в цепи из n нуклеотидов n − 1 связей; в двойной цепи N − 2.',
      'A phosphodiester bond joins neighbouring nucleotides in a strand: n − 1 per strand of n nucleotides; N − 2 in double-stranded DNA.'] },
    { re: /peptid|пептид|peptide|aminokislotalar soni\s*[−-]\s*1|n\s*[−-]\s*1/i, t: [
      'Peptid bog‘ ikki qo‘shni aminokislotani ulaydi, shuning uchun n ta aminokislotali zanjirda n − 1 ta peptid bog‘ bo‘ladi (har bir bog‘ hosil bo‘lganda 1 molekula H₂O ajraladi).',
      'Пептидная связь соединяет две соседние аминокислоты: в цепи из n аминокислот n − 1 связей (при каждой выделяется 1 H₂O).',
      'A peptide bond joins two neighbouring amino acids: n − 1 bonds in a chain of n (each releases 1 H₂O).'] },
    { re: /i-RNK|и-РНК|mRNA|uratsil|\bU\b/i, t: [
      'i-RNK DNKning bitta zanjiridan komplementar ko‘chiriladi: A→U, T→A, G→C, C→G (RNKda T o‘rniga U — uratsil bo‘ladi). i-RNK bir zanjirli, shu sababli uning nukleotidlari soni DNK ning bitta zanjiridagi nukleotidlar soniga teng.',
      'и-РНК копируется с одной цепи ДНК комплементарно: A→U, T→A, G→C, C→G (в РНК вместо T — U).',
      'mRNA is copied complementarily from one DNA strand: A→U, T→A, G→C, C→G (U replaces T in RNA).'] },
    { re: /t-RNK|т-РНК|tRNA|antikodon/i, t: [
      't-RNK antikodoni kodonga komplementar. Oqsil sintezida har bir kodonga bitta t-RNK molekulasi keladi, shuning uchun t-RNK soni = ma’noli kodonlar soni.',
      'Антикодон т-РНК комплементарен кодону. На каждый кодон приходит одна т-РНК.',
      'A tRNA anticodon is complementary to the codon. One tRNA per codon.'] },
    { re: /stop|STOP|UAA|UAG|UGA/, t: [
      'Stop-kodon (UAA, UAG, UGA) hech qanday aminokislotani kodlamaydi — u sintezni to‘xtatadi. Shuning uchun oqsildagi aminokislotalar soni stop-kodonsiz sanaladi.',
      'Стоп-кодон (UAA, UAG, UGA) не кодирует аминокислоту и останавливает синтез.',
      'A stop codon (UAA, UAG, UGA) encodes no amino acid and ends synthesis.'] },
    { re: /o‘ram|o'ram|turns|виток|10 juft|20 nukleotid/i, t: [
      'DNK spiralining 1 o‘ramida 10 juft nukleotid (ya’ni jami 20 ta nukleotid) bor. O‘ramlar soni = N ÷ 20.',
      'На 1 виток спирали ДНК приходится 10 пар (20 нуклеотидов). Число витков = N ÷ 20.',
      'One DNA helix turn contains 10 base pairs (20 nucleotides). Turns = N ÷ 20.'] },
    { re: /intron|ekzon|экзон|интрон|exon/i, t: [
      'Evkariotlarda gen ekzon (oqsilni kodlaydi) va intron (kodlamaydi, kesib tashlanadi) qismlardan iborat. Oqsil faqat ekzonlardan hosil bo‘ladi.',
      'У эукариот ген состоит из экзонов (кодируют белок) и интронов (вырезаются).',
      'In eukaryotes a gene has exons (coding) and introns (spliced out).'] },
    { re: /replikatsiya|reduplikatsiya|izotop|15N|репликац|replication/i, t: [
      'Replikatsiya yarim konservativ: har bir yangi DNK molekulasi 1 ta eski va 1 ta yangi zanjirdan iborat. Eski zanjirlar yo‘qolmaydi — faqat 2 ta bo‘ladi, molekulalar soni esa har bo‘linishda 2 barobar ortadi.',
      'Репликация полуконсервативна: в каждой новой молекуле одна старая и одна новая цепь.',
      'Replication is semi-conservative: each new molecule has one old and one new strand.'] },
    { re: /%|foiz|процент|percent/i, t: [
      'Foiz = (qism ÷ butun) × 100%. Qaysi son «butun» (100%) ekanini masalada aniqlang — odatda DNK dagi jami nukleotidlar yoki ikkala zanjirning yig‘indisi.',
      'Процент = (часть ÷ целое) × 100%. Определите, что считается 100%.',
      'Percent = (part ÷ whole) × 100%. Decide what the 100% is.'] },
    { re: /ATF|ATP|АТФ|glyukoza|глюкоз|glucose/i, t: [
      'ATF hisobi: glikoliz 1 mol glyukozadan 2 ATF beradi; kislorodli bosqich yana 36 ATF qo‘shadi (jami to‘liq parchalanishda 38). Masalada chala va to‘liq parchalangan glyukoza alohida sanaladi.',
      'АТФ: гликолиз даёт 2 АТФ с 1 моль глюкозы, кислородный этап ещё 36 (всего 38).',
      'ATP: glycolysis gives 2 ATP per mole of glucose, the oxygen stage adds 36 more (38 total).'] }
  ];

  const EQ_HELP = ['**Tenglamani qanday yechamiz (har safar shu tartibda):**\n1) Noma’lum miqdorni harf bilan belgilang (masalan x).\n2) Masala shartidagi bog‘liqlikni tenglama qilib yozing.\n3) Qavs bo‘lsa oching.\n4) Noma’lumli hadlarni bir tomonga, sonlarni ikkinchi tomonga o‘tkazing (o‘tganda ishora teskari bo‘ladi: + → −).\n5) Ikkala tomonni x oldidagi songa bo‘ling.\n6) Tekshiring: topilgan x ni boshlang‘ich tenglamaga qo‘yib ko‘ring, ikki tomon teng chiqsa to‘g‘ri.',
    '**Как решаем уравнение:** 1) обозначьте неизвестное x; 2) запишите условие уравнением; 3) раскройте скобки; 4) неизвестные влево, числа вправо (знак меняется); 5) разделите на коэффициент при x; 6) проверьте подстановкой.',
    '**How we solve the equation:** 1) call the unknown x; 2) write the condition as an equation; 3) expand brackets; 4) unknowns left, numbers right (sign flips); 5) divide by the coefficient of x; 6) check by substituting back.'];

  function lastQuestion(prob) {
    const sents = String(prob || '').split(/(?<=[.?!])\s+/).filter(Boolean);
    for (let i = sents.length - 1; i >= 0; i--) if (/\?|toping|aniqlang|hisoblang|ko‘rsating|yozing|Найдите|Определите|Вычислите|Find|Determine|Calculate/i.test(sents[i])) return sents[i];
    return sents.length ? sents[sents.length - 1] : '';
  }
  function splitSolution(sol) {
    const out = [];
    String(sol || '').split('\n').forEach((ln) => { ln.split(/(?<=[.;])\s+(?=[A-ZА-Яa-zа-я0-9(])/).forEach((p) => { p = p.trim(); if (p) out.push(p); }); });
    return out;
  }

  function dnkDetail(stage, q, lang) {
    const L = (a, b, c) => Lg(lang, [a, b, c]);
    const prob = q.problemText || ''; const steps = [];
    steps.push(L('📌 **Masala nimani so‘rayapti?**  ', '📌 **Что требуется найти?**  ', '📌 **What is asked?**  ') + lastQuestion(prob));
    const given = Array.from(new Set(numsOf(prob)));
    if (given.length) steps.push(L('🔢 **Masalada berilgan sonlar:** ' + given.join(', ') + '. Ular 🔵 rangda ko‘rinadi — hisobga aynan shu sonlar qo‘yiladi.', '🔢 **Числа из условия:** ' + given.join(', ') + ' (🔵) — именно они подставляются в формулы.', '🔢 **Numbers given:** ' + given.join(', ') + ' (🔵) — these go into the formulas.'));
    const formula = (stage && stage.formula) || q.hint1 || '';
    if (formula) steps.push(L('📐 **Ishlatiladigan formula:** ', '📐 **Формулы:** ', '📐 **Formulas:** ') + formula);
    const hay = [formula, q.hint1, q.hint2, q.fullSolution, prob].join(' ');
    const why = DNK_WHY.filter((w) => w.re.test(hay)).slice(0, 7);
    if (why.length) steps.push(L('🔎 **Formuladagi har bir qoida va doimiy son qayerdan kelgan:**\n', '🔎 **Откуда берутся правила и константы:**\n', '🔎 **Where each rule and constant comes from:**\n') + why.map((w) => '• ' + Lg(lang, w.t)).join('\n'));
    const parts = splitSolution(q.fullSolution);
    steps.push(L('🧮 **Hisoblash — qadam-baqadam** (har bir son qayerdan kelganini rangidan bilib oling):', '🧮 **Вычисление по шагам** (цвет числа показывает его происхождение):', '🧮 **Step-by-step calculation** (colour shows where each number came from):'));
    parts.forEach((p, i) => steps.push(L('Qadam ', 'Шаг ', 'Step ') + (i + 1) + ': ' + p));
    if (/(^|[^A-Za-zА-Яа-я])[xy]([^A-Za-zА-Яа-я]|$)|tenglama|уравнен|equation/i.test(q.fullSolution + ' ' + prob)) steps.push(Lg(lang, EQ_HELP));
    steps.push(L('✅ **Javob:** ', '✅ **Ответ:** ', '✅ **Answer:** ') + (q.options ? q.options[q.correctIndex] : ''));
    steps.push(L('🔁 **O‘zingizni tekshiring:** javobni masala shartiga qaytarib qo‘yib ko‘ring — shart bajarilsa, yechim to‘g‘ri.', '🔁 **Проверка:** подставьте ответ обратно в условие.', '🔁 **Check:** substitute the answer back into the condition.'));
    return steps;
  }

  // ---------------- Atamalar lug'ati ----------------
  const GLOSS_GEN = [
    ['Gen va allel', 'Ген и аллель', 'Gene and allele', 'Gen — belgini (masalan, ko‘z rangi) belgilovchi irsiyat birligi. Allel — shu genning varianti. Harf bilan yoziladi: A, a.', 'Ген определяет признак; аллель — вариант гена (A, a).', 'A gene determines a trait; an allele is a variant of it (A, a).'],
    ['Dominant va retsessiv', 'Доминантный и рецессивный', 'Dominant and recessive', 'Bosh harf (A) — dominant: bitta bo‘lsa ham belgi ko‘rinadi. Kichik harf (a) — retsessiv: faqat ikkala allel ham «a» bo‘lsa (aa) ko‘rinadi.', 'Заглавная буква — доминантный (проявляется даже в одном экземпляре), строчная — рецессивный (проявляется только в aa).', 'Capital letter = dominant (shows with one copy); lowercase = recessive (shows only as aa).'],
    ['Gomozigota va geterozigota', 'Гомо- и гетерозигота', 'Homo- and heterozygote', 'Juft allel bir xil bo‘lsa (AA, aa) — gomozigota. Har xil bo‘lsa (Aa) — geterozigota. Geterozigota 2 xil gameta beradi, gomozigota — 1 xil.', 'AA, aa — гомозигота; Aa — гетерозигота. Гетерозигота даёт 2 типа гамет, гомозигота — 1.', 'AA, aa = homozygous; Aa = heterozygous. Heterozygotes make 2 gamete types, homozygotes 1.'],
    ['Genotip va fenotip', 'Генотип и фенотип', 'Genotype and phenotype', 'Genotip — allellar to‘plami (Aa). Fenotip — tashqarida ko‘rinadigan belgi (masalan, qora ko‘z). Bir xil fenotip turli genotiplardan bo‘lishi mumkin: AA va Aa — ikkalasi ham dominant belgi.', 'Генотип — набор аллелей (Aa); фенотип — проявившийся признак. AA и Aa дают один фенотип.', 'Genotype = alleles (Aa); phenotype = visible trait. AA and Aa look the same.'],
    ['Gameta', 'Гамета', 'Gamete', 'Jinsiy hujayra (spermiy, tuxum hujayra). Meyozda xromosoma juftlari ajraladi, shu sababli gametada har bir juftdan faqat BITTA allel bo‘ladi.', 'Половая клетка; в гамете из каждой пары по одному аллелю.', 'A sex cell; carries one allele from each pair.'],
    ['P, F1, F2 va ×', 'P, F1, F2 и ×', 'P, F1, F2 and ×', 'P — ota-onalar. × — chatishtirish. F1 — ularning birinchi avlodi, F2 — F1 ni o‘zaro chatishtirishdan olingan ikkinchi avlod. ♀ — ona (urg‘ochi), ♂ — ota (erkak).', 'P — родители, × — скрещивание, F1/F2 — поколения, ♀ — мать, ♂ — отец.', 'P = parents, × = cross, F1/F2 = generations, ♀ = mother, ♂ = father.'],
    ['Pennet katagi', 'Решётка Пеннета', 'Punnett square', 'Jadval: satrlarda ona gametalari, ustunlarda ota gametalari. Har bir katak — bitta mumkin bo‘lgan avlod (satr + ustun harflari). Barcha kataklar teng ehtimolli.', 'Таблица: строки — гаметы матери, столбцы — отца; каждая клетка — возможный потомок.', 'A table: rows = mother gametes, columns = father gametes; each cell is one possible offspring.'],
    ['A_ belgisi', 'Запись A_', 'The A_ symbol', '«A_» — A bor, ikkinchi harf istalgan (AA yoki Aa) degani. Ya’ni dominant belgi ko‘rinadi. «aa» — retsessiv belgi.', 'A_ означает AA или Aa.', 'A_ means AA or Aa.'],
    ['Nisbatni soddalashtirish', 'Сокращение соотношения', 'Simplifying ratios', 'Sinflar sonini sanab, hammasini umumiy bo‘luvchiga bo‘lamiz: 12 : 4 → 3 : 1; 6 : 2 : 2 : 2 → 3 : 1 : 1 : 1.', 'Разделите числа на общий делитель: 12 : 4 → 3 : 1.', 'Divide by the common factor: 12 : 4 → 3 : 1.'],
    ['Jinsga birikkan irsiyat', 'Наследование, сцепленное с полом', 'Sex-linked inheritance', 'Ayolda XX, erkakda XY. Gen X xromosomada joylashgan va Y da juftligi yo‘q: Xᴴ — normal, Xʰ — kasal (retsessiv). Erkakda bitta X bo‘lgani uchun retsessiv gen yagona bo‘lsa ham namoyon bo‘ladi. O‘g‘il X ni faqat onadan oladi.', 'У женщин XX, у мужчин XY; ген в X без пары в Y, поэтому у мужчин рецессивный аллель проявляется сразу.', 'Females XX, males XY; the gene is on X with no partner on Y, so one recessive copy shows in males.'],
    ['Qon guruhlari', 'Группы крови', 'Blood groups', 'Allellar: Iᴬ, Iᴮ (dominant, bir-biriga nisbatan kodominant) va i (retsessiv). I guruh = ii; II = IᴬIᴬ yoki Iᴬi; III = IᴮIᴮ yoki Iᴮi; IV = IᴬIᴮ.', 'Аллели Iᴬ, Iᴮ (кодоминантны) и i: I = ii; II = IᴬIᴬ/Iᴬi; III = IᴮIᴮ/Iᴮi; IV = IᴬIᴮ.', 'Alleles Iᴬ, Iᴮ (codominant) and i: I = ii; II = IᴬIᴬ/Iᴬi; III = IᴮIᴮ/Iᴮi; IV = IᴬIᴮ.'],
    ['Krossingover', 'Кроссинговер', 'Crossing over', 'Bitta xromosomadagi genlar odatda birga o‘tadi (birikkan). Meyozda xromosomalar qismlarni almashishi — krossingover; u yangi gametalar hosil qiladi. 1% krossingover = 1 morganida. Krossoverli gametalar kam: har biri k/2 %.', 'Гены одной хромосомы наследуются вместе; обмен участками — кроссинговер; кроссоверные гаметы — по k/2 %.', 'Genes on one chromosome stay together; swapping segments is crossing over; each crossover gamete is k/2 %.']
  ];
  function glossaryHtml(lang) {
    return '<div class="mx-gloss">' + GLOSS_GEN.map((g) => {
      const i = lang === 'ru' ? 1 : lang === 'en' ? 2 : 0; const t = g[i], d = g[3 + i];
      return '<div class="mx-gl-item"><b>' + esc(t) + '</b><div>' + esc(d) + '</div></div>';
    }).join('') + '</div>';
  }

  root.MasalaExplain = { render, attach, dnkDetail, glossaryHtml, esc, Lg, numsOf };
})(typeof window !== 'undefined' ? window : globalThis);
