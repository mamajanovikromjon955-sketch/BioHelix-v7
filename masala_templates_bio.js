// ============================================================================
// BIOHELIX V9.3.0 — UMUMIY BIOLOGIYA MASALALARI (masala_templates_bio.js)
// Mitoz/meyoz (n va c), ATF energetik balansi, ekologik piramida (10% qoidasi)
// ============================================================================
(function (root) {
  'use strict';
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const L = (lang, uz, ru, en) => (lang === 'ru' ? (ru || uz) : lang === 'en' ? (en || uz) : uz);

  function bioProblems(lang) {
    const n2 = pick([8, 12, 16, 20, 24]);
    const c4 = n2 * 2;
    const mol = pick([2, 3, 4, 5]);
    const atp = mol * 38;
    const mass = pick([10, 20, 50]);
    const plant = mass * 1000;
    return [
      {
        id: 'bio.1',
        question: L(lang,
          '2n = ' + n2 + ' bo‘lgan hujayrada meyoz I metafazasida DNK molekulalari (xromatidalar) soni nechta?',
          'При 2n = ' + n2 + ' в метафазе мейоза I сколько молекул ДНК (хроматид)?',
          'At 2n = ' + n2 + ', how many DNA molecules (chromatids) in meiosis I metaphase?'
        ),
        answer: String(c4),
        unit: L(lang, 'ta', '', '')
      },
      {
        id: 'bio.2',
        question: L(lang,
          mol + ' mol glyukoza to‘liq (glikoliz + aerob) parchalanganda necha mol ATF hosil bo‘ladi?',
          'При полном окислении ' + mol + ' моль глюкозы сколько моль АТФ образуется?',
          'Complete oxidation of ' + mol + ' mol glucose yields how many mol ATP?'
        ),
        answer: String(atp),
        unit: 'mol'
      },
      {
        id: 'bio.3',
        question: L(lang,
          '10% qoidasiga ko‘ra trofik zanjirda yuqori bo‘g‘in massasi ' + mass + ' kg ga ortishi uchun produtsent massasi kamida necha kg bo‘lishi kerak?',
          'По правилу 10%: для прироста ' + mass + ' кг на верхнем уровне сколько кг продуцентов нужно?',
          'By the 10% rule, for +' + mass + ' kg at top level, how many kg of producers are needed?'
        ),
        answer: String(plant),
        unit: 'kg'
      }
    ];
  }

  root.MASALA_BIO_BANK = { generateSet: bioProblems };
})(typeof window !== 'undefined' ? window : globalThis);
