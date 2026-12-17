// ============================================================================
// BIOHELIX V8.0 — MARKAZIY 3 TILLIK INFRATUZILMA (UZ / EN / RU)
// Barcha 8 ta fan bo'limi, yangi kalkulyatorlar, 52 ta irsiy belgi,
// 9 ta 60 FPS 3D o'yin va BioChess 3D (Multik Organlar + 3 AI) lug'ati
// ============================================================================

const I18N = {
  uz: {
    "appSubtitle": "BIOLOGIYA YORDAMCHISI V8.0",
    "menuTitle": "BO‘LIMLAR MENYUSI",
    "chooseSection": "Bo‘limni tanlang (8 ta fan moduli + 9 ta 3D o‘yin)",
    "sec_dnk": "DNK va RNK",
    "sec_dnk_sub": "Mantiqiy hisob, bog‘lar ayirmasi, 3D zanjir",
    "sec_masala": "Masala yechishni o‘rganish",
    "sec_masala_sub": "DNK/RNK, Genetika va ATF • Nazorat kodi",
    "orb_masala": "Masalalar",
    "sec_gen": "Genetika",
    "sec_gen_sub": "3-belgili Pennet, Krossingover, Teskari Qon, Epistaz, X-V",
    "sec_ene": "Energiya almashinuvi",
    "sec_ene_sub": "2 noma'lumli (Chala + To‘liq) va Oddiy rejim",
    "sec_oziq": "Oziq zanjiri",
    "sec_oziq_sub": "Ekologik piramida, 10% qoidasi va ekotizim maydoni (m²)",
    "sec_lab": "Laboratoriya",
    "sec_lab_sub": "7 ta 3D tajriba + Osmos/Plazmoliz grafigi",
    "sec_sis": "Sistematika",
    "sec_sis_sub": "O‘simliklar va hayvonlar taksonomiyasi",
    "sec_mit": "Mitoz va Meyoz",
    "sec_mit_sub": "G₁, S/G₂, Profaza–Telofaza (n va c) jadvali",
    "sec_fot": "Fotosintez & 52 Irsiy belgi",
    "sec_fot_sub": "Autosoma (34), X (12), Y (6) filtri + Pennet katagi",
    "sec_games": "3D O‘yinlar & BioChess 3D",
    "sec_games_sub": "Yangi: Qon yo‘li, DNK tikuvchi, Bog‘ qo‘riqchilari + 7 ta 3D o‘yin va BioChess 3D",
    "dailyTermLabel": "KUNLIK BIOLOGIYA ATAMASI",
    "dragDnaHint": "3D DNK • Aylantirish uchun suring",
    "orb_dnk": "DNK",
    "orb_gen": "Genetika",
    "orb_fot": "Fotosintez",
    "orb_sis": "Sistematika",
    "backHome": "Ishchi stol",
    "toLandscape": "Albom rejimi",
    "toPortrait": "Knijniy rejim",
    "dock_calc": "Kalkulyator",
    "dock_punnett": "Pennet katagi",
    "dock_game": "3D O‘yinlar",
    "calcTabStd": "Kalkulyator",
    "calcTabSci": "Ilmiy / Bio",
    "copyBtn": "Nusxalash",
    "copiedToast": "Nusxalandi!",
    "clearBtn": "Tozalash",
    "solveBtn": "Hisoblash",
    "sampleBtn": "Namuna",
    "closeBtn": "Yopish",
    "rulesBtn": "Qoidalar",
    "restartBtn": "Qayta boshlash",
    "undoBtn": "Orqaga (Undo)",
    "rotateCamBtn": "Kamerani aylantirish",
    "invalidInputWarn": "Iltimos, kamida bitta to‘g‘ri sonli ko‘rsatkich kiriting!",
    "twoInputsWarn": "Iltimos, bir-biriga bog‘liq bo‘lmagan 2 ta ko‘rsatkich kiriting!",
    "helpTitle": "BioHelix v8.0 — Qo‘llanma",
    "helpBody": "1. Yuqoridagi 'Bo‘limlar menyusi' yoki 3D DNK atrofidagi tugmalar orqali 8 ta fan moduliga kiring.<br><br>2. Barcha bo‘limlar, 52 ta irsiy belgi va 9 ta 3D o‘yin UZ / RU / EN tillarida bir zumda yangilanadi.<br><br>3. '3D O‘yinlar' bo‘limida 8 ta biologik o‘yin hamda 3 xil AI rejimli BioChess 3D shaxmati mavjud.",
    "moduleReadyMsg": "Modul faol.",
    "tbl_param": "Ko‘rsatkich",
    "tbl_value": "Qiymat",
    "tbl_unit": "Birlik",
    "tbl_formula": "Formula / Izoh",
    "tbl_genotype": "Genotip",
    "tbl_phenotype": "Fenotip",
    "tbl_ratio": "Nisbat",
    "tbl_percent": "Ulush (%)",
    "tbl_count": "Individlar soni (N)",
    "tbl_phase": "Faza",
    "tbl_chrom": "Xromosomalar (n)",
    "tbl_dna": "DNK molekulalari (c)",
    "dna_tabNum": "Sonli hisob (23 ko‘rsatkich)",
    "dna_tabSeq": "Harfli zanjir & Mutatsiya",
    "dna_hint": "Istalgan 1 ta ko‘rsatkichni kiriting — topilishi mumkin bo‘lgan barcha natijalar chiqadi",
    "dna_akWeight": "1 AK massasi:",
    "dna_live3d": "Jonli 3D DNK",
    "dna_f_A": "Adenin (A) soni",
    "dna_f_T": "Timin (T) soni",
    "dna_f_G": "Guanin (G) soni",
    "dna_f_C": "Sitozin (S / C) soni",
    "dna_f_N": "Jami nukleotidlar (N, 2 zanjir)",
    "dna_f_N2": "1 zanjir nukleotidlari (N / 2)",
    "dna_f_L": "DNK uzunligi (L, nm)",
    "dna_f_massDNA": "DNK massasi (Da)",
    "dna_f_H": "Vodorod bog‘lari soni (V)",
    "dna_f_P2": "Jami fosfodiefir bog‘lar (F, 2 zanjir)",
    "dna_f_P1": "1 zanjir fosfodiefir bog‘lari (F₁)",
    "dna_f_diffHP": "Vodorod va fosfodiefir bog‘lar ayirmasi (|V − F|)",
    "dna_f_mRNA": "i-RNK nukleotidlari soni",
    "dna_f_codon": "Kodonlar (tripletlar) soni",
    "dna_f_AA": "Aminokislotalar soni (AK)",
    "dna_f_pep": "Peptid bog‘lar soni",
    "gen_tabPunnett": "Universal Pennet katagi",
    "gen_tabCross": "Birikkan irsiylanish (Krossingover)",
    "gen_tabBlood": "Qon guruhi (AB0 + Rh)",
    "gen_tabInter": "Epistaz, Komplementarlik, Polimeriya",
    "gen_tabHW": "Xardi–Vaynberg qonuni",
    "gen_landscapeTip": "💡 3 belgili (8×8 = 64 katak) jadvalni qulay ko‘rish uchun «Albom rejimi»ni bosing.",
    "gen_traitCount": "Belgilar soni:",
    "gen_trait1": "1 belgili (2×2)",
    "gen_trait2": "2 belgili (4×4)",
    "gen_trait3": "3 belgili (8×8)",
    "gen_sexMode": "Jinsiy xromosomalar (XᴴXʰ × XʰY)",
    "gen_p1": "Ona genotipi (♀):",
    "gen_p2": "Ota genotipi (♂):",
    "gen_offspringN": "Avlodlar soni (N, ixtiyoriy):",
    "gen_filterGeno": "Aniq genotipni ajratib ko‘rsatish (masalan: AaBbCc yoki XᴴY):",
    "gen_gametesF": "♀ Gametalar:",
    "gen_gametesM": "♂ Gametalar:",
    "gen_genoRatio": "Genotipik nisbat:",
    "gen_phenoRatio": "Fenotipik nisbat:",
    "gen_filteredCount": "Ajratilgan genotip soni / ulushi:",
    "gen_linkGenes": "Birikkan genlar soni:",
    "gen_link2": "2 ta gen (AB/ab)",
    "gen_link3": "3 ta gen (ABC/abc)",
    "gen_cisTrans": "Genlar joylashuvi:",
    "gen_cis": "Sis-holat (AB/ab)",
    "gen_trans": "Trans-holat (Ab/aB)",
    "gen_coHint": "Quyidagi 6 ta ko‘rsatkichdan istalgan 1–2 tasini kiriting — qolganlari avtomatik yechiladi:",
    "gen_coPercent": "Krossingover foizi (A–B masofa, % / morganida):",
    "gen_coDistBC": "B–C genlar orasidagi masofa (morganida):",
    "gen_coTotalN": "Jami avlodlar soni (N):",
    "gen_coCrossN": "Krossover avlodlar soni:",
    "gen_coNonCrossN": "Nokrossover avlodlar soni:",
    "gen_coRecN": "Retsessiv gomozigota (ab/ab) soni:",
    "gen_coStepsTitle": "Bosqichma-bosqich yechim:",
    "gen_bloodModeForward": "Ota-ona → Farzandni topish",
    "gen_bloodModeReverse": "Bola → Ota-onani topish (Teskari qidiruv)",
    "gen_bgP1": "Ona (♀) qon guruhi / genotipi:",
    "gen_bgP2": "Ota (♂) qon guruhi / genotipi:",
    "gen_rhP1": "Ona (♀) Rezus-faktori:",
    "gen_rhP2": "Ota (♂) Rezus-faktori:",
    "gen_childKnownGroup": "Bolaning qon guruhi (AB0):",
    "gen_childKnownRh": "Bolaning Rezus-faktori (Rh):",
    "gen_knownParent": "Ma'lum bo‘lgan ota yoki ona:",
    "gen_parentMother": "Ona (♀) ma'lum",
    "gen_parentFather": "Ota (♂) ma'lum",
    "gen_possibleParentRes": "Ikkinchi ota-onaning MUMKIN bo‘lgan qon guruhlari:",
    "gen_impossibleParentRes": "Ikkinchi ota-onada MUTLAQO MUMKIN EMAS guruhlar:",
    "gen_rhConflictWarn": "⚠️ Diqqat: Ona Rh− (dd), ota Rh+ (D_) bo‘lsa homilada Rezus-konflikt xavfi bor!",
    "gen_rhSafeMsg": "✅ Rezus-konflikt xavfi mavjud emas.",
    "gen_interSelect": "Genetik o‘zaro ta'sir shabloni (8 ta nisbat):",
    "gen_tpl_13_3": "13 : 3 — Dominant epistaz (ingibitor gen ta'siri)",
    "gen_tpl_12_3_1": "12 : 3 : 1 — Dominant epistaz (qovoq rangi)",
    "gen_tpl_9_3_4": "9 : 3 : 4 — Retsessiv epistaz (kriptomeriya)",
    "gen_tpl_9_7": "9 : 7 — Komplementarlik (xushbo‘y no‘xat guli)",
    "gen_tpl_9_6_1": "9 : 6 : 1 — Komplementarlik (qovoq shakli)",
    "gen_tpl_15_1": "15 : 1 — Nokumulyativ polimeriya",
    "gen_tpl_1_4_6_4_1": "1 : 4 : 6 : 4 : 1 — Kumulyativ polimeriya (teri rangi)",
    "gen_tpl_9_3_3_1": "9 : 3 : 3 : 1 — Klassik digibrid mustaqil irsiylanish",
    "gen_ruleNote": "Biologik qoida izohi:",
    "gen_hwMode": "Kiritish bosqichini tanlang:",
    "gen_hwStage1": "1-bosqich: Allel chastotalari (p yoki q)",
    "gen_hwStage2": "2-bosqich: Genotip ulushlari (AA%, Aa%, aa%)",
    "gen_hwStage3": "3-bosqich: Individlar soni (Jami N va retsessiv aa)",
    "gen_hwFreqP": "Dominant allel chastotasi (p):",
    "gen_hwFreqQ": "Retsessiv allel chastotasi (q):",
    "gen_hwTotalN": "Populyatsiyadagi jami individlar soni (N):",
    "gen_hwRecCount": "Retsessiv fenotipli individlar soni (aa):",
    "gen_hwDomCount": "Dominant fenotipli individlar soni (AA + Aa):",
    "ene_modeDual": "2 noma'lumli (Chala + To‘liq)",
    "ene_modeSimple": "Oddiy rejim (1 ko‘rsatkich)",
    "ene_dualHint": "Quyidagi 9 ta ko‘rsatkichdan istalgan 2 tasini kiriting — chala (x) va to‘liq (y) parchalangan glyukoza tenglamalar tizimi avtomatik yechiladi:",
    "ene_simpleHint": "Istalgan 1 ta ko‘rsatkichni kiriting — qolgan barcha energiya qiymatlari chiqadi:",
    "ene_m1_totalGluc": "1. Jami parchalangan glyukoza (mol)",
    "ene_m2_anaGluc": "2. Chala (anaerob) parchalangan glyukoza (x, mol)",
    "ene_m3_aerGluc": "3. To‘liq (aerob) parchalangan glyukoza (y, mol)",
    "ene_m4_o2": "4. Sarflangan O₂ miqdori (mol)",
    "ene_m5_co2": "5. Ajralgan CO₂ miqdori (mol)",
    "ene_m6_lactate": "6. Hosil bo‘lgan sut kislota C₃H₆O₃ (mol)",
    "ene_m7_totalAtp": "7. Jami sintezlangan ATF (mol)",
    "ene_m8_glycAtp": "8. Glikoliz bosqichida hosil bo‘lgan ATF (mol)",
    "ene_m9_oxyAtp": "9. Kislorodli bosqichda hosil bo‘lgan ATF (mol)",
    "ene_enAtp": "ATF da to‘plangan energiya (kJ)",
    "ene_enHeat": "Issiqlik sifatida tarqalgan energiya (kJ)",
    "ene_enTotal": "Umumiy ajralgan energiya (kJ)",
    "oziq_levels": "Trofik darajalar soni:",
    "oziq_lvl3": "3 daraja (Produtsent → 1-konsument → 2-konsument)",
    "oziq_lvl4": "4 daraja (Produtsent → 1- → 2- → 3-konsument)",
    "oziq_lvl5": "5 daraja (Produtsent → 1- → 2- → 3- → 4-konsument)",
    "oziq_targetMass": "Oxirgi konsument massasi (kg):",
    "oziq_waterPct": "Organizm tanasidagi suv ulushi (%):",
    "oziq_bioDensity": "1 m² maydondagi produtsent biomassasi (g/m²):",
    "oziq_reqAreaM2": "Zarur ekotizim maydoni (m²):",
    "oziq_reqAreaHa": "Zarur ekotizim maydoni (gektar):",
    "oziq_dryMass": "Quruq modda massasi (kg):",
    "oziq_wetMass": "Ho‘l (tirik) biomassa (kg):",
    "mit_init2n": "Boshlang‘ich xromosomalar to‘plami (2n):",
    "mit_initC": "Boshlang‘ich DNK molekulalari soni (c):",
    "mit_tblTitle": "Mitoz va Meyoz fazalari bo‘yicha qiyosiy jadval",
    "mit_ph_g1": "Interfaza — Presintetik davr (G₁)",
    "mit_ph_sg2": "Interfaza — Sintetik va Postsintetik davr (S / G₂)",
    "mit_ph_mit_pm": "Mitoz: Profaza va Metafaza",
    "mit_ph_mit_a": "Mitoz: Anafaza",
    "mit_ph_mit_t": "Mitoz: Telofaza (har bir qiz hujayra)",
    "mit_ph_mei1_pm": "Meyoz I: Profaza I va Metafaza I (bivalentlar)",
    "mit_ph_mei1_a": "Meyoz I: Anafaza I",
    "mit_ph_mei1_t": "Meyoz I: Telofaza I",
    "mit_ph_mei2_pm": "Meyoz II: Profaza II va Metafaza II",
    "mit_ph_mei2_a": "Meyoz II: Anafaza II",
    "mit_ph_mei2_t": "Meyoz II: Telofaza II (gameta / spora)",
    "lab_selectLbl": "Virtual 3D tajribani tanlang (7 ta):",
    "lab_startBtn": "Tajribani boshlash / Yangilash",
    "lab_obsTitle": "Kuzatuv va ilmiy xulosa:",
    "lab_osm_title": "Osmos va Plazmoliz dinamik tajribasi",
    "lab_osm_hypo": "Gipotonik (0.1% NaCl)",
    "lab_osm_iso": "Izotonik (0.9% NaCl)",
    "lab_osm_hyper": "Gipertonik (5.0% NaCl)",
    "lab_osm_concLbl": "Tashqi eritma konsentratsiyasi (% NaCl):",
    "lab_osm_chartTitle": "Hujayra massasi o‘zgarishi (Δm %) dinamik grafigi",
    "lab_osm_stateTurgor": "Holat: Turgor (suv hujayra ichiga kirmoqda, Δm > 0)",
    "lab_osm_stateIso": "Holat: Dinamik muvozanat (Izotonik muhit, Δm ≈ 0)",
    "lab_osm_statePlasm": "Holat: Plazmoliz (suv hujayradan chiqmoqda, Δm < 0)",
    "lab_exp1": "1. Osmos va Plazmoliz (O‘simlik va eritrotsit hujayrasi)",
    "lab_exp2": "2. Katalaza fermenti faolligi (H₂O₂ parchalanishi)",
    "lab_exp3": "3. Fotosintez intensivligi (Yorug‘lik va CO₂ ta'siri)",
    "lab_exp4": "4. Mikroskopiya: Mitoz fazalarini aniqlash",
    "lab_exp5": "5. DNK ajratib olish (Lisis va etanol cho‘kmasi)",
    "lab_exp6": "6. Transpiratsiya tezligi (Barg og‘izchalari)",
    "lab_exp7": "7. Yurak avtomatiyasi va EKG impulslari",
    "sis_searchPh": "Sinf, oila yoki organizm nomini qidiring...",
    "sis_all": "Barchasi",
    "sis_plants": "O‘simliklar dunyosi",
    "sis_animals": "Hayvonlar dunyosi",
    "fot_tabCalc": "Fotosintez kalkulyatori",
    "fot_tabTraits": "52 ta irsiy belgi va kasalliklar",
    "fot_hint": "Istalgan 1 ta ko‘rsatkichni kiriting — fotosintez tenglamasi (6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂) bo‘yicha barchasi chiqadi",
    "trait_filterAll": "Barchasi (52)",
    "trait_filterAuto": "Autosoma (34)",
    "trait_filterX": "X-xromosoma (12)",
    "trait_filterY": "Y-xromosoma (6)",
    "trait_searchPh": "Belgi yoki kasallik nomini qidiring...",
    "trait_punnettTitle": "Tanlangan belgi bo‘yicha Pennet katagi",
    "trait_motherGeno": "Ona (♀) genotipi:",
    "trait_fatherGeno": "Ota (♂) genotipi:",
    "trait_type_dominant": "Dominant",
    "trait_type_recessive": "Retsessiv",
    "trait_type_holandric": "Golandrik (Y-birikkan)",
    "games_hubTitle": "Biologik o‘yinlar va BioChess 3D",
    "games_hubSub": "3 ta yangi o‘yin, 7 ta 3D o‘yin va BioChess 3D — barchasi oflayn ishlaydi",
    "game_score": "Ochko",
    "game_best": "Rekord",
    "game_level": "Bosqich",
    "game_moves": "Yurishlar",
    "game_over": "O‘yin tugadi!",
    "game_win": "G‘alaba!",
    "game_paused": "Pauza (Energiya tejash rejimi)",
    "game_1_title": "1. Evolyutsiya 2048 (3D Kublar)",
    "game_1_rule": "Bir xil biologik darajadagi 3D kublarni birlashtiring: Nukleotid → DNK → Gen → Xromosoma → Hujayra → To‘qima → Organ → Organizm!",
    "game_2_title": "2. Bio Match-3 (3D Molekulalar)",
    "game_2_rule": "3 va undan ortiq bir xil 3D biomolekulalarni (ATF, Glyukoza, O₂, DNK, Aminokislota) ketma-ket joylashtirib energiya to‘plang.",
    "game_3_title": "3. Bio-Kvest (3D Laboratoriya)",
    "game_3_rule": "3D laboratoriyadagi obyektlarni tekshiring, biologik topishmoqlarni yeching va kodli qulfni oching.",
    "game_4_title": "4. DNK Sprint (3D Nukleotidlar)",
    "game_4_rule": "3D qo‘sh spiral yo‘lak bo‘ylab harakatlanib, A–T va G–S komplementar nukleotidlarni yig‘ing, mutatsiya to‘siqlaridan chetlaning.",
    "game_5_title": "5. Bio-Detektiv (3D Dalillar)",
    "game_5_rule": "3D dalillarni (qon guruhi, DNK namunasi, mikroskop slaydi) aylantirib tahlil qiling va to‘g‘ri ilmiy xulosani tanlang.",
    "game_6_title": "6. Mikro-Dunyo: Fagotsit Ovi",
    "game_6_rule": "3D qon tomiri muhitida oq qon tanachasi (Leykotsit) ni boshqarib zararli bakteriyalarni yuting, eritrotsitlarga tegmang!",
    "game_7_title": "7. Bio-Blok (3D Organoidlar)",
    "game_7_rule": "Tushayotgan 3D hujayra organoidlarini (Mitoxondriya, Yadro, Ribosoma) to‘g‘ri joylashtirib gorizontal qatorlarni to‘ldiring.",
    "game_8_title": "8. Neyron Ritmi (3D Akson)",
    "game_8_rule": "3D akson bo‘ylab kelayotgan Na⁺/K⁺ ion impulslari sinaps halqasiga yetgan lahza ekran tugmasini bosing.",
    "game_9_title": "9. BioChess 3D (Ichki Organlar Shaxmati)",
    "game_9_rule": "Multik ichki organlardan iborat 3D shaxmat. 2 kishilik yoki 3 xil AI (Oddiy, O‘rtacha, Haqiqatda Qiyin) rejimida o‘ynang.",
    "chess_title": "BioChess 3D — Ichki Organlar Shaxmati",
    "chess_modeLabel": "O‘yin rejimi:",
    "chess_mode2P": "2 Kishilik (Pass & Play)",
    "chess_modeAI": "AI ga qarshi",
    "chess_aiDiff": "AI qiyinlik darajasi:",
    "chess_aiEasy": "Oddiy (Easy)",
    "chess_aiMedium": "O‘rtacha (Medium)",
    "chess_aiHard": "Haqiqatda Qiyin (Hard)",
    "chess_sideLabel": "Sizning jamoangiz:",
    "chess_sideWhite": "Oq organlar (1-yurish)",
    "chess_sideBlack": "Qora organlar",
    "chess_turnWhite": "Navbat: Oq organlar",
    "chess_turnBlack": "Navbat: Qora organlar",
    "chess_aiThinking": "AI chuqur tahlil qilmoqda...",
    "chess_check": "SHOH! (Check)",
    "chess_checkmate": "SHOH VA MAT! (Checkmate)",
    "chess_stalemate": "DURANG! (Pat / Stalemate)",
    "chess_draw": "DURANG!",
    "chess_promoTitle": "Piyoda (Oshqozon) aylanishi — Organ tanlang:",
    "chess_organ_king": "Miya (Shoh)",
    "chess_organ_queen": "Yurak (Farzin)",
    "chess_organ_rook": "Jigar (Ruh)",
    "chess_organ_bishop": "O‘pka (Fil)",
    "chess_organ_knight": "Buyrak (Ot)",
    "chess_organ_pawn": "Oshqozon (Piyoda)"
},
  en: {
    "appSubtitle": "BIOLOGY ASSISTANT V8.0",
    "menuTitle": "SECTIONS MENU",
    "chooseSection": "Choose a section (8 science modules + 9x 3D games)",
    "sec_dnk": "DNA & RNA",
    "sec_masala": "Problem-Solving Trainer",
    "sec_masala_sub": "DNA/RNA, Genetics & ATP • Control Code",
    "orb_masala": "Problems",
    "sec_dnk_sub": "Smart solver, bond difference, 3D double helix",
    "sec_gen": "Genetics",
    "sec_gen_sub": "3-Trait Punnett, Crossing-over, Reverse Blood, Epistasis, H-W",
    "sec_ene": "Energy Metabolism",
    "sec_ene_sub": "2-Unknown (Anaerobic + Aerobic) & Simple mode",
    "sec_oziq": "Food Chain",
    "sec_oziq_sub": "Ecological pyramid, 10% rule & ecosystem area (m²)",
    "sec_lab": "Virtual Lab",
    "sec_lab_sub": "7x 3D experiments + Osmosis/Plasmolysis chart",
    "sec_sis": "Systematics",
    "sec_sis_sub": "Plant & Animal taxonomy explorer",
    "sec_mit": "Mitosis & Meiosis",
    "sec_mit_sub": "G₁, S/G₂, Prophase–Telophase (n & c) phase table",
    "sec_fot": "Photosynthesis & 52 Traits",
    "sec_fot_sub": "Autosomal (34), X (12), Y (6) filter + Punnett square",
    "sec_games": "3D Games & BioChess 3D",
    "sec_games_sub": "New: Blood Route, DNA Stitcher, Garden Guardians + 7 3D games and BioChess 3D",
    "dailyTermLabel": "DAILY BIOLOGY TERM",
    "dragDnaHint": "3D DNA • Drag to rotate",
    "orb_dnk": "DNA",
    "orb_gen": "Genetics",
    "orb_fot": "Photosynthesis",
    "orb_sis": "Systematics",
    "backHome": "Desktop",
    "toLandscape": "Landscape mode",
    "toPortrait": "Portrait mode",
    "dock_calc": "Calculator",
    "dock_punnett": "Punnett Square",
    "dock_game": "3D Games",
    "calcTabStd": "Calculator",
    "calcTabSci": "Scientific / Bio",
    "copyBtn": "Copy",
    "copiedToast": "Copied!",
    "clearBtn": "Clear",
    "solveBtn": "Calculate",
    "sampleBtn": "Sample",
    "closeBtn": "Close",
    "rulesBtn": "Rules",
    "restartBtn": "Restart",
    "undoBtn": "Undo",
    "rotateCamBtn": "Rotate Camera",
    "invalidInputWarn": "Please enter at least one valid numeric parameter!",
    "twoInputsWarn": "Please enter 2 independent parameters to solve the system!",
    "helpTitle": "BioHelix v8.0 — User Guide",
    "helpBody": "1. Open any of the 8 science modules via the top Sections Menu or the orbital buttons around the 3D DNA.<br><br>2. All calculators, 52 hereditary traits, and 9x 3D games synchronize instantly across UZ / RU / EN.<br><br>3. Open '3D Games' to play 8 biology games plus BioChess 3D with 3 AI difficulty modes.",
    "moduleReadyMsg": "Module active.",
    "tbl_param": "Parameter",
    "tbl_value": "Value",
    "tbl_unit": "Unit",
    "tbl_formula": "Formula / Note",
    "tbl_genotype": "Genotype",
    "tbl_phenotype": "Phenotype",
    "tbl_ratio": "Ratio",
    "tbl_percent": "Share (%)",
    "tbl_count": "Offspring Count (N)",
    "tbl_phase": "Phase",
    "tbl_chrom": "Chromosomes (n)",
    "tbl_dna": "DNA Molecules (c)",
    "dna_tabNum": "Numeric Solver (23 metrics)",
    "dna_tabSeq": "Sequence & Mutation",
    "dna_hint": "Enter any single known parameter — all solvable DNA/RNA/protein metrics calculate automatically",
    "dna_akWeight": "1 AA mass:",
    "dna_live3d": "Live 3D DNA",
    "dna_f_A": "Adenine (A) count",
    "dna_f_T": "Thymine (T) count",
    "dna_f_G": "Guanine (G) count",
    "dna_f_C": "Cytosine (C) count",
    "dna_f_N": "Total nucleotides (N, double strand)",
    "dna_f_N2": "Single-strand nucleotides (N / 2)",
    "dna_f_L": "DNA length (L, nm)",
    "dna_f_massDNA": "DNA molecular mass (Da)",
    "dna_f_H": "Hydrogen bonds count (H)",
    "dna_f_P2": "Total phosphodiester bonds (2 strands)",
    "dna_f_P1": "Single-strand phosphodiester bonds",
    "dna_f_diffHP": "Difference |Hydrogen − Phosphodiester|",
    "dna_f_mRNA": "mRNA nucleotides count",
    "dna_f_codon": "Codons (triplets) count",
    "dna_f_AA": "Amino acids count (AA)",
    "dna_f_pep": "Peptide bonds count",
    "gen_tabPunnett": "Universal Punnett Square",
    "gen_tabCross": "Linked Genes (Crossing-over)",
    "gen_tabBlood": "Blood Groups (AB0 + Rh)",
    "gen_tabInter": "Epistasis, Complementarity, Polymeria",
    "gen_tabHW": "Hardy–Weinberg Law",
    "gen_landscapeTip": "💡 Switch to «Landscape mode» above for comfortable viewing of 3-trait (8×8 = 64 cells) Punnett squares.",
    "gen_traitCount": "Number of traits:",
    "gen_trait1": "1-Trait (2×2)",
    "gen_trait2": "2-Trait (4×4)",
    "gen_trait3": "3-Trait (8×8)",
    "gen_sexMode": "Sex chromosomes (XᴴXʰ × XʰY)",
    "gen_p1": "Mother genotype (♀):",
    "gen_p2": "Father genotype (♂):",
    "gen_offspringN": "Total offspring (N, optional):",
    "gen_filterGeno": "Highlight exact offspring genotype (e.g. AaBbCc or XᴴY):",
    "gen_gametesF": "♀ Gametes:",
    "gen_gametesM": "♂ Gametes:",
    "gen_genoRatio": "Genotypic ratio:",
    "gen_phenoRatio": "Phenotypic ratio:",
    "gen_filteredCount": "Highlighted genotype count / share:",
    "gen_linkGenes": "Number of linked genes:",
    "gen_link2": "2 linked genes (AB/ab)",
    "gen_link3": "3 linked genes (ABC/abc)",
    "gen_cisTrans": "Gene arrangement:",
    "gen_cis": "Cis configuration (AB/ab)",
    "gen_trans": "Trans configuration (Ab/aB)",
    "gen_coHint": "Enter any 1–2 of the 6 metrics below — all remaining unknowns are solved automatically:",
    "gen_coPercent": "Crossing-over % (A–B distance, cM):",
    "gen_coDistBC": "B–C gene distance (cM):",
    "gen_coTotalN": "Total offspring (N):",
    "gen_coCrossN": "Recombinant (crossover) offspring:",
    "gen_coNonCrossN": "Parental (non-crossover) offspring:",
    "gen_coRecN": "Homozygous recessive (ab/ab) offspring:",
    "gen_coStepsTitle": "Step-by-step solution:",
    "gen_bloodModeForward": "Parents → Find Offspring",
    "gen_bloodModeReverse": "Child → Find Missing Parent (Reverse Search)",
    "gen_bgP1": "Mother (♀) AB0 group / genotype:",
    "gen_bgP2": "Father (♂) AB0 group / genotype:",
    "gen_rhP1": "Mother (♀) Rhesus factor:",
    "gen_rhP2": "Father (♂) Rhesus factor:",
    "gen_childKnownGroup": "Child's blood group (AB0):",
    "gen_childKnownRh": "Child's Rhesus factor (Rh):",
    "gen_knownParent": "Known parent:",
    "gen_parentMother": "Mother (♀) is known",
    "gen_parentFather": "Father (♂) is known",
    "gen_possibleParentRes": "POSSIBLE blood groups for the other parent:",
    "gen_impossibleParentRes": "IMPOSSIBLE blood groups for the other parent:",
    "gen_rhConflictWarn": "⚠️ Warning: Mother is Rh− (dd) and Father is Rh+ (D_) — risk of Rhesus incompatibility!",
    "gen_rhSafeMsg": "✅ No Rhesus incompatibility risk.",
    "gen_interSelect": "Gene interaction ratio template (8 templates):",
    "gen_tpl_13_3": "13 : 3 — Dominant epistasis (inhibitor gene)",
    "gen_tpl_12_3_1": "12 : 3 : 1 — Dominant epistasis (squash color)",
    "gen_tpl_9_3_4": "9 : 3 : 4 — Recessive epistasis (cryptomeria)",
    "gen_tpl_9_7": "9 : 7 — Complementarity (sweet pea flower color)",
    "gen_tpl_9_6_1": "9 : 6 : 1 — Complementarity (squash fruit shape)",
    "gen_tpl_15_1": "15 : 1 — Non-cumulative polymeria",
    "gen_tpl_1_4_6_4_1": "1 : 4 : 6 : 4 : 1 — Cumulative polymeria (skin pigmentation)",
    "gen_tpl_9_3_3_1": "9 : 3 : 3 : 1 — Classic dihybrid independent assortment",
    "gen_ruleNote": "Biological rule explanation:",
    "gen_hwMode": "Select input stage:",
    "gen_hwStage1": "Stage 1: Allele frequencies (p or q)",
    "gen_hwStage2": "Stage 2: Genotype percentages (AA%, Aa%, aa%)",
    "gen_hwStage3": "Stage 3: Individual counts (Total N & recessive aa)",
    "gen_hwFreqP": "Dominant allele frequency (p):",
    "gen_hwFreqQ": "Recessive allele frequency (q):",
    "gen_hwTotalN": "Total population size (N):",
    "gen_hwRecCount": "Recessive phenotype count (aa):",
    "gen_hwDomCount": "Dominant phenotype count (AA + Aa):",
    "ene_modeDual": "2-Unknown System (Anaerobic + Aerobic)",
    "ene_modeSimple": "Simple Mode (1 Metric)",
    "ene_dualHint": "Enter any 2 of the 9 metrics below to solve the system of equations for anaerobic (x) and aerobic (y) glucose breakdown:",
    "ene_simpleHint": "Enter any single parameter — all energy metabolism metrics compute automatically:",
    "ene_m1_totalGluc": "1. Total glucose broken down (mol)",
    "ene_m2_anaGluc": "2. Anaerobic glucose breakdown (x, mol)",
    "ene_m3_aerGluc": "3. Aerobic glucose breakdown (y, mol)",
    "ene_m4_o2": "4. Oxygen (O₂) consumed (mol)",
    "ene_m5_co2": "5. Carbon dioxide (CO₂) released (mol)",
    "ene_m6_lactate": "6. Lactic acid C₃H₆O₃ formed (mol)",
    "ene_m7_totalAtp": "7. Total ATP synthesized (mol)",
    "ene_m8_glycAtp": "8. Glycolysis ATP synthesized (mol)",
    "ene_m9_oxyAtp": "9. Aerobic respiration ATP synthesized (mol)",
    "ene_enAtp": "Energy stored in ATP (kJ)",
    "ene_enHeat": "Energy dissipated as heat (kJ)",
    "ene_enTotal": "Total energy released (kJ)",
    "oziq_levels": "Number of trophic levels:",
    "oziq_lvl3": "3 levels (Producer → Primary → Secondary consumer)",
    "oziq_lvl4": "4 levels (Producer → 1st → 2nd → 3rd consumer)",
    "oziq_lvl5": "5 levels (Producer → 1st → 2nd → 3rd → 4th consumer)",
    "oziq_targetMass": "Top consumer body mass (kg):",
    "oziq_waterPct": "Body water content (%):",
    "oziq_bioDensity": "Producer biomass per 1 m² (g/m²):",
    "oziq_reqAreaM2": "Required ecosystem area (m²):",
    "oziq_reqAreaHa": "Required ecosystem area (hectares):",
    "oziq_dryMass": "Dry biomass (kg):",
    "oziq_wetMass": "Wet (living) biomass (kg):",
    "mit_init2n": "Initial chromosome set (2n):",
    "mit_initC": "Initial DNA molecule count (c):",
    "mit_tblTitle": "Comparative Mitosis & Meiosis Phase Table",
    "mit_ph_g1": "Interphase — Pre-synthetic phase (G₁)",
    "mit_ph_sg2": "Interphase — Synthetic & Post-synthetic (S / G₂)",
    "mit_ph_mit_pm": "Mitosis: Prophase & Metaphase",
    "mit_ph_mit_a": "Mitosis: Anaphase",
    "mit_ph_mit_t": "Mitosis: Telophase (each daughter cell)",
    "mit_ph_mei1_pm": "Meiosis I: Prophase I & Metaphase I (bivalents)",
    "mit_ph_mei1_a": "Meiosis I: Anaphase I",
    "mit_ph_mei1_t": "Meiosis I: Telophase I",
    "mit_ph_mei2_pm": "Meiosis II: Prophase II & Metaphase II",
    "mit_ph_mei2_a": "Meiosis II: Anaphase II",
    "mit_ph_mei2_t": "Meiosis II: Telophase II (gamete / spore)",
    "lab_selectLbl": "Select virtual 3D experiment (7):",
    "lab_startBtn": "Start / Reset Experiment",
    "lab_obsTitle": "Observation & Scientific Conclusion:",
    "lab_osm_title": "Dynamic Osmosis & Plasmolysis Experiment",
    "lab_osm_hypo": "Hypotonic (0.1% NaCl)",
    "lab_osm_iso": "Isotonic (0.9% NaCl)",
    "lab_osm_hyper": "Hypertonic (5.0% NaCl)",
    "lab_osm_concLbl": "External solution concentration (% NaCl):",
    "lab_osm_chartTitle": "Cell Mass Change (Δm %) Dynamic Curve",
    "lab_osm_stateTurgor": "State: Turgor (water enters cell, Δm > 0)",
    "lab_osm_stateIso": "State: Dynamic Equilibrium (Isotonic, Δm ≈ 0)",
    "lab_osm_statePlasm": "State: Plasmolysis (water exits cell, Δm < 0)",
    "lab_exp1": "1. Osmosis & Plasmolysis (Plant cell & Erythrocyte)",
    "lab_exp2": "2. Catalase Enzyme Activity (H₂O₂ breakdown)",
    "lab_exp3": "3. Photosynthesis Rate (Light & CO₂ factors)",
    "lab_exp4": "4. Microscopy: Identifying Mitosis Phases",
    "lab_exp5": "5. DNA Extraction (Lysis & ethanol precipitation)",
    "lab_exp6": "6. Transpiration Rate (Stomatal regulation)",
    "lab_exp7": "7. Cardiac Automaticity & ECG Impulses",
    "sis_searchPh": "Search class, family, or species name...",
    "sis_all": "All",
    "sis_plants": "Plant Kingdom",
    "sis_animals": "Animal Kingdom",
    "fot_tabCalc": "Photosynthesis Calculator",
    "fot_tabTraits": "52 Hereditary Traits & Disorders",
    "fot_hint": "Enter any single parameter — all values from 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ calculate automatically",
    "trait_filterAll": "All (52)",
    "trait_filterAuto": "Autosomal (34)",
    "trait_filterX": "X-linked (12)",
    "trait_filterY": "Y-linked (6)",
    "trait_searchPh": "Search trait or disorder name...",
    "trait_punnettTitle": "Punnett Square for Selected Trait",
    "trait_motherGeno": "Mother (♀) genotype:",
    "trait_fatherGeno": "Father (♂) genotype:",
    "trait_type_dominant": "Dominant",
    "trait_type_recessive": "Recessive",
    "trait_type_holandric": "Holandric (Y-linked)",
    "games_hubTitle": "Biology Games & BioChess 3D",
    "games_hubSub": "3 new games, 7 3D games and BioChess 3D — all work offline",
    "game_score": "Score",
    "game_best": "Best",
    "game_level": "Level",
    "game_moves": "Moves",
    "game_over": "Game Over!",
    "game_win": "Victory!",
    "game_paused": "Paused (Battery Saver Mode)",
    "game_1_title": "1. Evolution 2048 (3D Cubes)",
    "game_1_rule": "Merge matching 3D biological cubes: Nucleotide → DNA → Gene → Chromosome → Cell → Tissue → Organ → Organism!",
    "game_2_title": "2. Bio Match-3 (3D Molecules)",
    "game_2_rule": "Align 3 or more identical 3D biomolecules (ATP, Glucose, O₂, DNA, Amino Acid) to synthesize cellular energy.",
    "game_3_title": "3. Bio-Quest (3D Escape Lab)",
    "game_3_rule": "Inspect 3D lab instruments, solve biological riddles, and unlock the genetic vault code.",
    "game_4_title": "4. DNA Sprint (3D Nucleotides)",
    "game_4_rule": "Dash along the 3D double helix track collecting complementary A–T and G–C nucleotides while dodging mutagens.",
    "game_5_title": "5. Bio-Detective (3D Forensics)",
    "game_5_rule": "Rotate and examine 3D forensic evidence (blood typing, DNA fingerprint, slide) to deduce the scientific solution.",
    "game_6_title": "6. Micro-World: Phagocyte Hunt",
    "game_6_rule": "Guide a 3D white blood cell (Leukocyte) through the bloodstream to engulf pathogens while sparing red blood cells.",
    "game_7_title": "7. Bio-Block (3D Organelles)",
    "game_7_rule": "Arrange falling 3D cell organelles (Mitochondria, Nucleus, Ribosome) to complete full cellular layers.",
    "game_8_title": "8. Neuron Rhythm (3D Axon)",
    "game_8_rule": "Tap in sync as Na⁺/K⁺ action potential waves travel down the 3D axon and cross the synaptic ring.",
    "game_9_title": "9. BioChess 3D (Cartoon Organs Chess)",
    "game_9_rule": "Full 3D chess with cartoon human organs. Play 2-Player Pass & Play or challenge 3 AI difficulty levels.",
    "chess_title": "BioChess 3D — Cartoon Organs Chess",
    "chess_modeLabel": "Game Mode:",
    "chess_mode2P": "2 Players (Pass & Play)",
    "chess_modeAI": "Play vs AI",
    "chess_aiDiff": "AI Difficulty:",
    "chess_aiEasy": "Easy",
    "chess_aiMedium": "Medium",
    "chess_aiHard": "Hard (Grandmaster AI)",
    "chess_sideLabel": "Your Side:",
    "chess_sideWhite": "White Organs (1st move)",
    "chess_sideBlack": "Black Organs",
    "chess_turnWhite": "Turn: White Organs",
    "chess_turnBlack": "Turn: Black Organs",
    "chess_aiThinking": "AI is calculating deep lines...",
    "chess_check": "CHECK!",
    "chess_checkmate": "CHECKMATE!",
    "chess_stalemate": "DRAW! (Stalemate)",
    "chess_draw": "DRAW!",
    "chess_promoTitle": "Pawn (Stomach) Promotion — Choose Organ:",
    "chess_organ_king": "Brain (King)",
    "chess_organ_queen": "Heart (Queen)",
    "chess_organ_rook": "Liver (Rook)",
    "chess_organ_bishop": "Lungs (Bishop)",
    "chess_organ_knight": "Kidney (Knight)",
    "chess_organ_pawn": "Stomach (Pawn)"
},
  ru: {
    "appSubtitle": "ПОМОЩНИК ПО БИОЛОГИИ V8.0",
    "menuTitle": "МЕНЮ РАЗДЕЛОВ",
    "chooseSection": "Выберите раздел (8 научных модулей + 9 3D-игр)",
    "sec_dnk": "ДНК и РНК",
    "sec_masala": "Обучение решению задач",
    "sec_masala_sub": "ДНК/РНК, Генетика и АТФ • Контрольный код",
    "orb_masala": "Задачи",
    "sec_dnk_sub": "Логический расчёт, разность связей, 3D цепь",
    "sec_gen": "Генетика",
    "sec_gen_sub": "Пеннет (3 признака), Кроссинговер, Обратный поиск крови, Эпистаз, Х-В",
    "sec_ene": "Энергетический обмен",
    "sec_ene_sub": "Система с 2 неизвестными (Неполный + Полный) и Простой режим",
    "sec_oziq": "Пищевая цепь",
    "sec_oziq_sub": "Экологическая пирамида, правило 10% и площадь экосистемы (м²)",
    "sec_lab": "Лаборатория",
    "sec_lab_sub": "7 3D-опытов + динамический график Осмоса и Плазмолиза",
    "sec_sis": "Систематика",
    "sec_sis_sub": "Таксономия растений и животных",
    "sec_mit": "Митоз и Мейоз",
    "sec_mit_sub": "Таблица фаз G₁, S/G₂, Профаза–Телофаза (n и c)",
    "sec_fot": "Фотосинтез и 52 признака",
    "sec_fot_sub": "Фильтр: Аутосомные (34), X (12), Y (6) + решётка Пеннета",
    "sec_games": "3D-Игры и BioChess 3D",
    "sec_games_sub": "Новое: Путь крови, ДНК-портной, Стражи сада + 7 3D-игр и BioChess 3D",
    "dailyTermLabel": "БИОЛОГИЧЕСКИЙ ТЕРМИН ДНЯ",
    "dragDnaHint": "3D ДНК • Проведите для вращения",
    "orb_dnk": "ДНК",
    "orb_gen": "Генетика",
    "orb_fot": "Фотосинтез",
    "orb_sis": "Систематика",
    "backHome": "Рабочий стол",
    "toLandscape": "Альбомный режим",
    "toPortrait": "Книжный режим",
    "dock_calc": "Калькулятор",
    "dock_punnett": "Решётка Пеннета",
    "dock_game": "3D-Игры",
    "calcTabStd": "Калькулятор",
    "calcTabSci": "Научный / Био",
    "copyBtn": "Копировать",
    "copiedToast": "Скопировано!",
    "clearBtn": "Очистить",
    "solveBtn": "Рассчитать",
    "sampleBtn": "Пример",
    "closeBtn": "Закрыть",
    "rulesBtn": "Правила",
    "restartBtn": "Заново",
    "undoBtn": "Назад (Undo)",
    "rotateCamBtn": "Повернуть камеру",
    "invalidInputWarn": "Пожалуйста, введите хотя бы один корректный числовой показатель!",
    "twoInputsWarn": "Пожалуйста, введите 2 независимых показателя для решения системы!",
    "helpTitle": "BioHelix v8.0 — Справка",
    "helpBody": "1. Выберите любой из 8 научных модулей через верхнее меню или кнопки вокруг 3D ДНК.<br><br>2. Все калькуляторы, 52 наследственных признака и 9 3D-игр синхронно работают на UZ / RU / EN.<br><br>3. В разделе «3D-Игры» доступны 8 биологических игр и шахматы BioChess 3D с 3 уровнями ИИ.",
    "moduleReadyMsg": "Модуль активен.",
    "tbl_param": "Показатель",
    "tbl_value": "Значение",
    "tbl_unit": "Ед. изм.",
    "tbl_formula": "Формула / Пояснение",
    "tbl_genotype": "Генотип",
    "tbl_phenotype": "Фенотип",
    "tbl_ratio": "Соотношение",
    "tbl_percent": "Доля (%)",
    "tbl_count": "Число особей (N)",
    "tbl_phase": "Фаза",
    "tbl_chrom": "Хромосомы (n)",
    "tbl_dna": "Молекулы ДНК (c)",
    "dna_tabNum": "Числовой расчёт (23 показателя)",
    "dna_tabSeq": "Цепь и Мутации",
    "dna_hint": "Введите любой 1 известный параметр — все взаимосвязанные показатели ДНК/РНК/белка вычислятся автоматически",
    "dna_akWeight": "Масса 1 АК:",
    "dna_live3d": "Живая 3D ДНК",
    "dna_f_A": "Количество Аденина (А)",
    "dna_f_T": "Количество Тимина (Т)",
    "dna_f_G": "Количество Гуанина (Г)",
    "dna_f_C": "Количество Цитозина (Ц)",
    "dna_f_N": "Всего нуклеотидов (N, 2 цепи)",
    "dna_f_N2": "Нуклеотиды 1 цепи (N / 2)",
    "dna_f_L": "Длина ДНК (L, нм)",
    "dna_f_massDNA": "Масса ДНК (Да)",
    "dna_f_H": "Водородные связи (В)",
    "dna_f_P2": "Всего фосфодиэфирных связей (2 цепи)",
    "dna_f_P1": "Фосфодиэфирные связи 1 цепи",
    "dna_f_diffHP": "Разность |Водородные − Фосфодиэфирные|",
    "dna_f_mRNA": "Нуклеотиды и-РНК",
    "dna_f_codon": "Количество кодонов (триплетов)",
    "dna_f_AA": "Количество аминокислот (АК)",
    "dna_f_pep": "Количество пептидных связей",
    "gen_tabPunnett": "Универсальная решётка Пеннета",
    "gen_tabCross": "Сцепленное наследование (Кроссинговер)",
    "gen_tabBlood": "Группы крови (AB0 + Rh)",
    "gen_tabInter": "Эпистаз, Комплементарность, Полимерия",
    "gen_tabHW": "Закон Харди — Вайнберга",
    "gen_landscapeTip": "💡 Включите «Альбомный режим» сверху для удобного просмотра таблицы Пеннета на 3 признака (8×8 = 64 клетки).",
    "gen_traitCount": "Количество признаков:",
    "gen_trait1": "1 признак (2×2)",
    "gen_trait2": "2 признака (4×4)",
    "gen_trait3": "3 признака (8×8)",
    "gen_sexMode": "Половые хромосомы (XᴴXʰ × XʰY)",
    "gen_p1": "Генотип матери (♀):",
    "gen_p2": "Генотип отца (♂):",
    "gen_offspringN": "Общее число потомков (N, опционально):",
    "gen_filterGeno": "Выделить конкретный генотип потомка (напр. AaBbCc или XᴴY):",
    "gen_gametesF": "♀ Гаметы:",
    "gen_gametesM": "♂ Гаметы:",
    "gen_genoRatio": "Генотипическое расщепление:",
    "gen_phenoRatio": "Фенотипическое расщепление:",
    "gen_filteredCount": "Число / доля выделенного генотипа:",
    "gen_linkGenes": "Число сцепленных генов:",
    "gen_link2": "2 сцепленных гена (AB/ab)",
    "gen_link3": "3 сцепленных гена (ABC/abc)",
    "gen_cisTrans": "Расположение генов:",
    "gen_cis": "Цис-положение (AB/ab)",
    "gen_trans": "Транс-положение (Ab/aB)",
    "gen_coHint": "Введите любые 1–2 из 6 показателей ниже — остальные неизвестные вычислятся автоматически:",
    "gen_coPercent": "Процент кроссинговера (расстояние A–B, морганиды):",
    "gen_coDistBC": "Расстояние между генами B–C (морганиды):",
    "gen_coTotalN": "Общее число потомков (N):",
    "gen_coCrossN": "Число кроссоверных потомков:",
    "gen_coNonCrossN": "Число некроссоверных потомков:",
    "gen_coRecN": "Число рецессивных гомозигот (ab/ab):",
    "gen_coStepsTitle": "Пошаговое решение:",
    "gen_bloodModeForward": "Родители → Найти группу крови ребёнка",
    "gen_bloodModeReverse": "Ребёнок → Найти второго родителя (Обратный поиск)",
    "gen_bgP1": "Группа крови / генотип матери (♀):",
    "gen_bgP2": "Группа крови / генотип отца (♂):",
    "gen_rhP1": "Резус-фактор матери (♀):",
    "gen_rhP2": "Резус-фактор отца (♂):",
    "gen_childKnownGroup": "Группа крови ребёнка (AB0):",
    "gen_childKnownRh": "Резус-фактор ребёнка (Rh):",
    "gen_knownParent": "Известный родитель:",
    "gen_parentMother": "Известна мать (♀)",
    "gen_parentFather": "Известен отец (♂)",
    "gen_possibleParentRes": "ВОЗМОЖНЫЕ группы крови второго родителя:",
    "gen_impossibleParentRes": "ИСКЛЮЧЁННЫЕ (невозможные) группы второго родителя:",
    "gen_rhConflictWarn": "⚠️ Внимание: Мать Rh− (dd), отец Rh+ (D_) — возможен резус-конфликт при беременности!",
    "gen_rhSafeMsg": "✅ Риск резус-конфликта отсутствует.",
    "gen_interSelect": "Шаблон взаимодействия генов (8 соотношений):",
    "gen_tpl_13_3": "13 : 3 — Доминантный эпистаз (ген-ингибитор)",
    "gen_tpl_12_3_1": "12 : 3 : 1 — Доминантный эпистаз (окраска тыквы)",
    "gen_tpl_9_3_4": "9 : 3 : 4 — Рецессивный эпистаз (криптомерия)",
    "gen_tpl_9_7": "9 : 7 — Комплементарность (окраска душистого горошка)",
    "gen_tpl_9_6_1": "9 : 6 : 1 — Комплементарность (форма плодов тыквы)",
    "gen_tpl_15_1": "15 : 1 — Некумулятивная полимерия",
    "gen_tpl_1_4_6_4_1": "1 : 4 : 6 : 4 : 1 — Кумулятивная полимерия (пигментация кожи)",
    "gen_tpl_9_3_3_1": "9 : 3 : 3 : 1 — Классическое дигибридное скрещивание",
    "gen_ruleNote": "Биологическое правило:",
    "gen_hwMode": "Выберите этап ввода:",
    "gen_hwStage1": "Этап 1: Частоты аллелей (p или q)",
    "gen_hwStage2": "Этап 2: Доли генотипов (AA%, Aa%, aa%)",
    "gen_hwStage3": "Этап 3: Численность особей (Всего N и рецессивные aa)",
    "gen_hwFreqP": "Частота доминантного аллеля (p):",
    "gen_hwFreqQ": "Частота рецессивного аллеля (q):",
    "gen_hwTotalN": "Общая численность популяции (N):",
    "gen_hwRecCount": "Число рецессивных особей (aa):",
    "gen_hwDomCount": "Число доминантных особей (AA + Aa):",
    "ene_modeDual": "Система с 2 неизвестными (Неполный + Полный)",
    "ene_modeSimple": "Простой режим (1 показатель)",
    "ene_dualHint": "Введите любые 2 из 9 показателей ниже — система уравнений для анаэробной (x) и аэробной (y) глюкозы решится автоматически:",
    "ene_simpleHint": "Введите любой 1 показатель — все остальные величины энергетического обмена вычислятся автоматически:",
    "ene_m1_totalGluc": "1. Всего расщеплено глюкозы (моль)",
    "ene_m2_anaGluc": "2. Неполное (анаэробное) расщепление глюкозы (x, моль)",
    "ene_m3_aerGluc": "3. Полное (аэробное) расщепление глюкозы (y, моль)",
    "ene_m4_o2": "4. Поглощено кислорода O₂ (моль)",
    "ene_m5_co2": "5. Выделено углекислого газа CO₂ (моль)",
    "ene_m6_lactate": "6. Образовалось молочной кислоты C₃H₆O₃ (моль)",
    "ene_m7_totalAtp": "7. Всего синтезировано АТФ (моль)",
    "ene_m8_glycAtp": "8. Синтезировано АТФ при гликолизе (моль)",
    "ene_m9_oxyAtp": "9. Синтезировано АТФ на кислородном этапе (моль)",
    "ene_enAtp": "Энергия, запасённая в АТФ (кДж)",
    "ene_enHeat": "Энергия, рассеянная в виде тепла (кДж)",
    "ene_enTotal": "Общая выделившаяся энергия (кДж)",
    "oziq_levels": "Количество трофических уровней:",
    "oziq_lvl3": "3 уровня (Продуцент → Консумент I → Консумент II)",
    "oziq_lvl4": "4 уровня (Продуцент → Консумент I → II → III)",
    "oziq_lvl5": "5 уровней (Продуцент → Консумент I → II → III → IV)",
    "oziq_targetMass": "Масса конечного консумента (кг):",
    "oziq_waterPct": "Содержание воды в организме (%):",
    "oziq_bioDensity": "Биомасса продуцентов на 1 м² (г/м²):",
    "oziq_reqAreaM2": "Необходимая площадь экосистемы (м²):",
    "oziq_reqAreaHa": "Необходимая площадь экосистемы (гектары):",
    "oziq_dryMass": "Сухая биомасса (кг):",
    "oziq_wetMass": "Сырая (живая) биомасса (кг):",
    "mit_init2n": "Исходный набор хромосом (2n):",
    "mit_initC": "Исходное число молекул ДНК (c):",
    "mit_tblTitle": "Сравнительная таблица фаз Митоза и Мейоза",
    "mit_ph_g1": "Интерфаза — Пресинтетический период (G₁)",
    "mit_ph_sg2": "Интерфаза — Синтетический и Постсинтетический (S / G₂)",
    "mit_ph_mit_pm": "Митоз: Профаза и Метафаза",
    "mit_ph_mit_a": "Митоз: Анафаза",
    "mit_ph_mit_t": "Митоз: Телофаза (каждая дочерняя клетка)",
    "mit_ph_mei1_pm": "Мейоз I: Профаза I и Метафаза I (биваленты)",
    "mit_ph_mei1_a": "Мейоз I: Анафаза I",
    "mit_ph_mei1_t": "Мейоз I: Телофаза I",
    "mit_ph_mei2_pm": "Мейоз II: Профаза II и Метафаза II",
    "mit_ph_mei2_a": "Мейоз II: Анафаза II",
    "mit_ph_mei2_t": "Мейоз II: Телофаза II (гамета / спора)",
    "lab_selectLbl": "Выберите виртуальный 3D-опыт (7):",
    "lab_startBtn": "Запустить / Сбросить опыт",
    "lab_obsTitle": "Наблюдение и научный вывод:",
    "lab_osm_title": "Динамический опыт: Осмос и Плазмолиз",
    "lab_osm_hypo": "Гипотонический (0.1% NaCl)",
    "lab_osm_iso": "Изотонический (0.9% NaCl)",
    "lab_osm_hyper": "Гипертонический (5.0% NaCl)",
    "lab_osm_concLbl": "Концентрация внешнего раствора (% NaCl):",
    "lab_osm_chartTitle": "Динамический график изменения массы клетки (Δm %)",
    "lab_osm_stateTurgor": "Состояние: Тургор (вода поступает в клетку, Δm > 0)",
    "lab_osm_stateIso": "Состояние: Динамическое равновесие (Изотония, Δm ≈ 0)",
    "lab_osm_statePlasm": "Состояние: Плазмолиз (вода выходит из клетки, Δm < 0)",
    "lab_exp1": "1. Осмос и плазмолиз (Растительная клетка и эритроцит)",
    "lab_exp2": "2. Активность фермента каталазы (расщепление H₂O₂)",
    "lab_exp3": "3. Интенсивность фотосинтеза (влияние света и CO₂)",
    "lab_exp4": "4. Микроскопия: Определение фаз митоза",
    "lab_exp5": "5. Выделение ДНК (лизис и осаждение этанолом)",
    "lab_exp6": "6. Скорость транспирации (работа устьиц)",
    "lab_exp7": "7. Автоматия сердца и импульсы ЭКГ",
    "sis_searchPh": "Поиск класса, семейства или организма...",
    "sis_all": "Все",
    "sis_plants": "Царство Растения",
    "sis_animals": "Царство Животные",
    "fot_tabCalc": "Калькулятор фотосинтеза",
    "fot_tabTraits": "52 наследственных признака и болезни",
    "fot_hint": "Введите любой 1 параметр — все показатели уравнения 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ вычислятся автоматически",
    "trait_filterAll": "Все (52)",
    "trait_filterAuto": "Аутосомные (34)",
    "trait_filterX": "X-хромосома (12)",
    "trait_filterY": "Y-хромосома (6)",
    "trait_searchPh": "Поиск признака или заболевания...",
    "trait_punnettTitle": "Решётка Пеннета для выбранного признака",
    "trait_motherGeno": "Генотип матери (♀):",
    "trait_fatherGeno": "Генотип отца (♂):",
    "trait_type_dominant": "Доминантный",
    "trait_type_recessive": "Рецессивный",
    "trait_type_holandric": "Голандрический (Y-сцепленный)",
    "games_hubTitle": "Биологические игры и BioChess 3D",
    "games_hubSub": "3 новые игры, 7 3D-игр и BioChess 3D — всё работает офлайн",
    "game_score": "Очки",
    "game_best": "Рекорд",
    "game_level": "Уровень",
    "game_moves": "Ходы",
    "game_over": "Игра окончена!",
    "game_win": "Победа!",
    "game_paused": "Пауза (режим энергосбережения)",
    "game_1_title": "1. Эволюция 2048 (3D Кубы)",
    "game_1_rule": "Объединяйте одинаковые 3D-кубы: Нуклеотид → ДНК → Ген → Хромосома → Клетка → Ткань → Орган → Организм!",
    "game_2_title": "2. Bio Match-3 (3D Молекулы)",
    "game_2_rule": "Собирайте ряды из 3 и более одинаковых 3D-биомолекул (АТФ, Глюкоза, O₂, ДНК, Аминокислота) для синтеза энергии.",
    "game_3_title": "3. Био-Квест (3D Лаборатория)",
    "game_3_rule": "Исследуйте приборы 3D-лаборатории, решайте биологические загадки и подберите код к сейфу.",
    "game_4_title": "4. ДНК Спринт (3D Нуклеотиды)",
    "game_4_rule": "Двигайтесь по 3D двойной спирали, собирая комплементарные нуклеотиды А–Т и Г–Ц, избегая мутагенов.",
    "game_5_title": "5. Био-Детектив (3D Улики)",
    "game_5_rule": "Вращайте и изучайте 3D-улики (группа крови, ДНК-профиль, микропрепарат), чтобы сделать научный вывод.",
    "game_6_title": "6. Микро-Мир: Охота Фагоцита",
    "game_6_rule": "Управляйте 3D-лейкоцитом в кровотоке, поглощайте бактерии и вирусы, не задевая эритроциты!",
    "game_7_title": "7. Био-Блок (3D Органоиды)",
    "game_7_rule": "Укладывайте падающие 3D-органоиды клетки (Митохондрия, Ядро, Рибосома) в плотные горизонтальные ряды.",
    "game_8_title": "8. Ритм Нейрона (3D Аксон)",
    "game_8_rule": "Нажимайте в такт, когда волны потенциала действия (Na⁺/K⁺) по 3D-аксону достигают синаптического кольца.",
    "game_9_title": "9. BioChess 3D (Шахматы Органов)",
    "game_9_rule": "Полные 3D-шахматы с мультяшными органами человека. Играйте вдвоём или против 3 уровней ИИ.",
    "chess_title": "BioChess 3D — Шахматы Внутренних Органов",
    "chess_modeLabel": "Режим игры:",
    "chess_mode2P": "На двоих (Pass & Play)",
    "chess_modeAI": "Против ИИ (AI)",
    "chess_aiDiff": "Сложность ИИ:",
    "chess_aiEasy": "Лёгкий (Easy)",
    "chess_aiMedium": "Средний (Medium)",
    "chess_aiHard": "Сложный (Гроссмейстер AI)",
    "chess_sideLabel": "Ваша сторона:",
    "chess_sideWhite": "Белые органы (1-й ход)",
    "chess_sideBlack": "Чёрные органы",
    "chess_turnWhite": "Ход: Белые органы",
    "chess_turnBlack": "Ход: Чёрные органы",
    "chess_aiThinking": "ИИ просчитывает варианты...",
    "chess_check": "ШАХ! (Check)",
    "chess_checkmate": "ШАХ И МАТ! (Checkmate)",
    "chess_stalemate": "НИЧЬЯ! (Пат / Stalemate)",
    "chess_draw": "НИЧЬЯ!",
    "chess_promoTitle": "Превращение пешки (Желудок) — Выберите орган:",
    "chess_organ_king": "Мозг (Король)",
    "chess_organ_queen": "Сердце (Ферзь)",
    "chess_organ_rook": "Печень (Ладья)",
    "chess_organ_bishop": "Лёгкие (Слон)",
    "chess_organ_knight": "Почка (Конь)",
    "chess_organ_pawn": "Желудок (Пешка)"
}
};

// Odamdagi 52 ta irsiy belgi va kasalliklar bazasi (34 Autosoma, 12 X-xromosoma, 6 Y-xromosoma)
const HEREDITARY_TRAITS_52 = [
  {
    "id": 1,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Qo‘ng‘ir ko‘z rangi",
      "en": "Brown eye color",
      "ru": "Карий цвет глаз"
    },
    "desc": {
      "uz": "Qo‘ng‘ir ko‘z (B) ko‘k/kulrang ko‘z (b) ustidan dominantlik qiladi.",
      "en": "Brown eye allele (B) is dominant over blue/grey eyes (b).",
      "ru": "Карий цвет глаз (B) доминирует над голубым/серым (b)."
    }
  },
  {
    "id": 2,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Jingalak soch",
      "en": "Curly hair",
      "ru": "Кудрявые волосы"
    },
    "desc": {
      "uz": "Jingalak soch (A) silliq soch (a) ustidan to‘liq yoki chala dominant.",
      "en": "Curly hair allele (A) is dominant over straight hair (a).",
      "ru": "Кудрявые волосы (A) доминируют над прямыми (a)."
    }
  },
  {
    "id": 3,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Sepkil (efelidlar)",
      "en": "Freckles",
      "ru": "Веснушки"
    },
    "desc": {
      "uz": "Yuz va terida sepkillar paydo bo‘lishi autosoma-dominant irsiylanadi.",
      "en": "Presence of freckles on skin is inherited as autosomal dominant.",
      "ru": "Наличие веснушек наследуется по аутосомно-доминантному типу."
    }
  },
  {
    "id": 4,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Yonoqdagi kulgichlar",
      "en": "Cheek dimples",
      "ru": "Ямочки на щеках"
    },
    "desc": {
      "uz": "Kulganda yonoqda chuqurcha hosil bo‘lishi dominant belgi.",
      "en": "Facial dimples on cheeks are inherited as a dominant trait.",
      "ru": "Ямочки на щеках при улыбке — доминантный признак."
    }
  },
  {
    "id": 5,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Tilni naycha qilib bukish",
      "en": "Tongue rolling",
      "ru": "Свёртывание языка трубочкой"
    },
    "desc": {
      "uz": "Til chetlarini naycha shaklida ko‘tarish qobiliyati dominant.",
      "en": "Ability to roll the lateral edges of the tongue into a tube.",
      "ru": "Способность сворачивать язык в трубочку — доминантный признак."
    }
  },
  {
    "id": 6,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Burun qirrasining do‘ngligi",
      "en": "Aquiline (Roman) nose",
      "ru": "Горбинка на носу"
    },
    "desc": {
      "uz": "Qirra burun shakli tekis burun ustidan dominantlik qiladi.",
      "en": "Prominent nasal bridge is dominant over straight nose profile.",
      "ru": "Нос с горбинкой доминирует над прямым профилем носа."
    }
  },
  {
    "id": 7,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "O‘ng qo‘llik (o‘naqaylik)",
      "en": "Right-handedness",
      "ru": "Праворукость"
    },
    "desc": {
      "uz": "O‘ng qo‘lning ustun rivojlanishi chapaqaylik ustidan dominant.",
      "en": "Right-hand dominance is dominant over left-handedness.",
      "ru": "Праворукость доминирует над леворукостью."
    }
  },
  {
    "id": 8,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Rezus musbat (Rh+)",
      "en": "Rhesus positive (Rh+)",
      "ru": "Резус-положительный (Rh+)"
    },
    "desc": {
      "uz": "Eritrotsitlarda D-antigen mavjudligi (DD yoki Dd) dominant.",
      "en": "Presence of D-antigen on red blood cells (DD or Dd) is dominant.",
      "ru": "Наличие D-антигена на эритроцитах (DD или Dd) доминантно."
    }
  },
  {
    "id": 9,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Polidaktiliya (ko‘p barmoqlilik)",
      "en": "Polydactyly",
      "ru": "Полидактилия (многопалость)"
    },
    "desc": {
      "uz": "Qo‘l yoki oyoqda 6 va undan ortiq barmoq bo‘lishi (autosoma-dominant).",
      "en": "Presence of extra fingers or toes (autosomal dominant).",
      "ru": "Наличие лишних пальцев на руках или ногах (аутосомно-доминантный)."
    }
  },
  {
    "id": 10,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Braxidaktiliya (kalta barmoqlilik)",
      "en": "Brachydactyly",
      "ru": "Брахидактилия (короткопалость)"
    },
    "desc": {
      "uz": "Barmoq falangalarining qisqa bo‘lishi; gomozigota (BB) embrionda letal.",
      "en": "Shortened finger bones; homozygous dominant (BB) is embryonically lethal.",
      "ru": "Укорочение фаланг пальцев; гомозигота (BB) летальна в эмбриогенезе."
    }
  },
  {
    "id": 11,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Sindaktiliya (barmoqlar qo‘shilishi)",
      "en": "Syndactyly",
      "ru": "Синдактилия (сращение пальцев)"
    },
    "desc": {
      "uz": "Barmoqlarning teri yoki suyak orqali birikib qolishi (dominant).",
      "en": "Webbing or fusion of adjacent fingers or toes (dominant).",
      "ru": "Сращение соседних пальцев кисти или стопы (доминантный)."
    }
  },
  {
    "id": 12,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Axondroplaziya (pakana bo‘ylilik)",
      "en": "Achondroplasia",
      "ru": "Ахондроплазия (карликовость)"
    },
    "desc": {
      "uz": "Naychasimon suyaklar o‘sishining buzilishi (autosoma-dominant).",
      "en": "Disorder of bone growth causing disproportionate short stature.",
      "ru": "Нарушение роста трубчатых костей (аутосомно-доминантный тип)."
    }
  },
  {
    "id": 13,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Marfan sindromi",
      "en": "Marfan syndrome",
      "ru": "Синдром Марфана"
    },
    "desc": {
      "uz": "FBN1 geni mutatsiyasi: baland bo‘y, uzun barmoqlar (araxnodaktiliya).",
      "en": "FBN1 mutation causing tall stature, long limbs and arachnodactyly.",
      "ru": "Мутация гена FBN1: высокий рост, длинные пальцы (арахнодактилия)."
    }
  },
  {
    "id": 14,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Gentingon xoreyasi",
      "en": "Huntington's disease",
      "ru": "Хорея Гентингтона"
    },
    "desc": {
      "uz": "Markaziy asab tizimining progressiv degenerativ kasalligi (dominant).",
      "en": "Progressive neurodegenerative disorder inherited as autosomal dominant.",
      "ru": "Прогрессирующее нейродегенеративное заболевание (доминантное)."
    }
  },
  {
    "id": 15,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Neyrofibromatoz I turi",
      "en": "Neurofibromatosis type 1",
      "ru": "Нейрофиброматоз I типа"
    },
    "desc": {
      "uz": "Terida «sutli qahva» dog‘lari va asab tolalarida tugunchalar hosil bo‘lishi.",
      "en": "Café-au-lait skin spots and benign nerve sheath tumors (dominant).",
      "ru": "Пятна цвета «кофе с молоком» и нейрофибромы (доминантный тип)."
    }
  },
  {
    "id": 16,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Mioplegiya (davriy falajlik)",
      "en": "Periodic paralysis",
      "ru": "Миоплегия (периодический паралич)"
    },
    "desc": {
      "uz": "Qonda kaliy darajasi o‘zgarishi bilan bog‘liq vaqtinchalik mushak kuchsizligi.",
      "en": "Episodic muscle weakness linked to ion channel mutations.",
      "ru": "Эпизодическая мышечная слабость, связанная с ионными каналами."
    }
  },
  {
    "id": 17,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Peshonada oq soch tutami",
      "en": "White forelock (Piebaldism)",
      "ru": "Белая прядь волос на лбу"
    },
    "desc": {
      "uz": "Peshona qismida melanotsitlar yo‘qligi sababli oq tutam bo‘lishi.",
      "en": "Congenital patch of white hair at the front hairline (dominant).",
      "ru": "Врождённая белая прядь волос у лба (доминантный признак)."
    }
  },
  {
    "id": 18,
    "category": "autosomal",
    "inheritance": "dominant",
    "name": {
      "uz": "Quloq yumshog‘ining erkinligi",
      "en": "Free earlobes",
      "ru": "Свободная мочка уха"
    },
    "desc": {
      "uz": "Quloq yumshog‘ining yuz terisiga yopishmagan holati dominant.",
      "en": "Detached/free earlobes are dominant over attached earlobes.",
      "ru": "Свободная мочка уха доминирует над приросшей мочкой."
    }
  },
  {
    "id": 19,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Ko‘k yoki kulrang ko‘z",
      "en": "Blue or grey eyes",
      "ru": "Голубые или серые глаза"
    },
    "desc": {
      "uz": "Kamalak pardada melanin kamligi; faqat gomozigota (bb) holatda yuzaga chiqadi.",
      "en": "Low iris melanin; expressed only in homozygous recessive (bb) state.",
      "ru": "Низкое содержание меланина в радужке; проявляется в гомозиготе (bb)."
    }
  },
  {
    "id": 20,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Silliq (to‘g‘ri) soch",
      "en": "Straight hair",
      "ru": "Прямые волосы"
    },
    "desc": {
      "uz": "Soch follikulasi shakli tekis bo‘lishi (autosoma-retsessiv).",
      "en": "Round hair follicle cross-section producing straight hair (aa).",
      "ru": "Прямые волосы наследуются как аутосомно-рецессивный признак (aa)."
    }
  },
  {
    "id": 21,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Chapaqaylik (chap qo‘llik)",
      "en": "Left-handedness",
      "ru": "Левшество"
    },
    "desc": {
      "uz": "Chap qo‘lning yetakchi bo‘lishi retsessiv belgi sifatida irsiylanadi.",
      "en": "Preference for using the left hand (recessive allele combination).",
      "ru": "Преобладание левой руки наследуется по рецессивному типу."
    }
  },
  {
    "id": 22,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Rezus manfiy (Rh−)",
      "en": "Rhesus negative (Rh−)",
      "ru": "Резус-отрицательный (Rh−)"
    },
    "desc": {
      "uz": "Eritrotsitlarda D-antigen yo‘qligi (dd gomozigota holat).",
      "en": "Absence of D-antigen on erythrocytes (homozygous recessive dd).",
      "ru": "Отсутствие D-антигена на эритроцитах (гомозигота dd)."
    }
  },
  {
    "id": 23,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Albinizm",
      "en": "Albinism",
      "ru": "Альбинизм"
    },
    "desc": {
      "uz": "Tirozinaza fermenti yetishmasligi tufayli melanin sintezlanmasligi (aa).",
      "en": "Lack of melanin pigment due to tyrosinase deficiency (aa).",
      "ru": "Отсутствие меланина из-за дефицита фермента тирозиназы (aa)."
    }
  },
  {
    "id": 24,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Fenilketonuriya (FKU)",
      "en": "Phenylketonuria (PKU)",
      "ru": "Фенилкетонурия (ФКУ)"
    },
    "desc": {
      "uz": "Fenilalanin aminokislotasi almashinuvining buzilishi; parhez bilan davolanadi.",
      "en": "Inability to metabolize phenylalanine; treatable with early diet.",
      "ru": "Нарушение обмена фенилаланина; корректируется специальной диетой."
    }
  },
  {
    "id": 25,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "O‘roqsimon hujayrali anemiya",
      "en": "Sickle-cell anemia",
      "ru": "Серповидноклеточная анемия"
    },
    "desc": {
      "uz": "Beta-globin genida nuqtali mutatsiya; geterozigota (HbA HbS) bezgakka chidamli.",
      "en": "Point mutation in beta-globin; carriers (HbA HbS) resist malaria.",
      "ru": "Точечная мутация бета-глобина; гетерозиготы устойчивы к малярии."
    }
  },
  {
    "id": 26,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Mukovistsidoz (Kistoz fibroz)",
      "en": "Cystic fibrosis",
      "ru": "Муковисцидоз"
    },
    "desc": {
      "uz": "CFTR xlor kanali oqsili mutatsiyasi tufayli bezlar sekretining quyuqlashishi.",
      "en": "CFTR chloride channel defect causing thick mucus in lungs and pancreas.",
      "ru": "Мутация гена CFTR, вызывающая сгущение секретов экзокринных желёз."
    }
  },
  {
    "id": 27,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Galaktozemiya",
      "en": "Galactosemia",
      "ru": "Галактоземия"
    },
    "desc": {
      "uz": "Sut qandi (galaktoza) ni parchalovchi ferment yetishmasligi.",
      "en": "Deficiency of enzymes required to metabolize galactose sugar.",
      "ru": "Недостаточность ферментов расщепления галактозы."
    }
  },
  {
    "id": 28,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Tey-Saks kasalligi",
      "en": "Tay-Sachs disease",
      "ru": "Болезнь Тея — Сакса"
    },
    "desc": {
      "uz": "Lizosoma fermenti (geksozaminidaza A) yetishmasligi (autosoma-retsessiv).",
      "en": "Deficiency of lysosomal enzyme hexosaminidase A (recessive).",
      "ru": "Дефицит лизосомного фермента гексозаминидазы А (рецессивный)."
    }
  },
  {
    "id": 29,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Tug‘ma kar-soqovlik",
      "en": "Congenital deafness",
      "ru": "Врождённая глухонемота"
    },
    "desc": {
      "uz": "Eshitish retseptorlari rivojlanishining retsessiv genlar (dd yoki ee) bilan buzilishi.",
      "en": "Hereditary sensorineural hearing loss caused by recessive alleles.",
      "ru": "Наследственная глухота, обусловленная рецессивными генами."
    }
  },
  {
    "id": 30,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "I tip qandli diabetga moyillik",
      "en": "Type 1 diabetes susceptibility",
      "ru": "Предрасположенность к диабету 1 типа"
    },
    "desc": {
      "uz": "Oshqozon osti bezi beta-hujayralarida insulin sintezining buzilishi.",
      "en": "Genetic predisposition to autoimmune insulin deficiency.",
      "ru": "Генетическая предрасположенность к дефициту инсулина."
    }
  },
  {
    "id": 31,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Shizofreniyaga irsiy moyillik",
      "en": "Schizophrenia susceptibility",
      "ru": "Предрасположенность к шизофрении"
    },
    "desc": {
      "uz": "Ruhiy faoliyat va neyromediatorlar almashinuvi buzilishiga retsessiv moyillik.",
      "en": "Recessive polygenic susceptibility affecting neurotransmitter balance.",
      "ru": "Рецессивная предрасположенность к нарушению нейромедиаторного обмена."
    }
  },
  {
    "id": 32,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Fridreyx ataksiyasi",
      "en": "Friedreich's ataxia",
      "ru": "Атаксия Фридрейха"
    },
    "desc": {
      "uz": "Harakat koordinatsiyasi va muvozanatning progressiv buzilishi (retsessiv).",
      "en": "Progressive damage to nervous system affecting movement coordination.",
      "ru": "Прогрессирующее нарушение координации движений (рецессивный тип)."
    }
  },
  {
    "id": 33,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Talassemiya",
      "en": "Thalassemia",
      "ru": "Талассемия"
    },
    "desc": {
      "uz": "Gemoglobin zanjirlari sintezining kamayishi bilan kechuvchi irsiy anemiya.",
      "en": "Inherited blood disorder characterized by reduced hemoglobin synthesis.",
      "ru": "Наследственная анемия со снижением синтеза цепей гемоглобина."
    }
  },
  {
    "id": 34,
    "category": "autosomal",
    "inheritance": "recessive",
    "name": {
      "uz": "Kseroderma pigmentozum",
      "en": "Xeroderma pigmentosum",
      "ru": "Пигментная ксеродерма"
    },
    "desc": {
      "uz": "UB-nurlar ta'sirida shikastlangan DNK ni tiklash (reparatsiya) fermenti nuqsoni.",
      "en": "Defective DNA nucleotide excision repair upon UV light exposure.",
      "ru": "Дефект ферментов репарации ДНК при воздействии УФ-лучей."
    }
  },
  {
    "id": 35,
    "category": "x_linked",
    "inheritance": "recessive",
    "name": {
      "uz": "Gemofiliya A (qon ivimasligi)",
      "en": "Hemophilia A",
      "ru": "Гемофилия А"
    },
    "desc": {
      "uz": "X-xromosomadagi VIII qon ivish omili genining retsessiv mutatsiyasi (Xʰ).",
      "en": "X-linked recessive deficiency of clotting factor VIII (Xʰ).",
      "ru": "Х-сцепленный рецессивный дефицит фактора свёртывания крови VIII (Xʰ)."
    }
  },
  {
    "id": 36,
    "category": "x_linked",
    "inheritance": "recessive",
    "name": {
      "uz": "Gemofiliya B (Kristmas kasalligi)",
      "en": "Hemophilia B",
      "ru": "Гемофилия B"
    },
    "desc": {
      "uz": "X-xromosomadagi IX qon ivish omili yetishmasligi; asosan o‘g‘il bolalarda uchraydi.",
      "en": "X-linked recessive deficiency of clotting factor IX.",
      "ru": "Х-сцепленный рецессивный дефицит фактора свёртывания IX."
    }
  },
  {
    "id": 37,
    "category": "x_linked",
    "inheritance": "recessive",
    "name": {
      "uz": "Daltonizm (qizil-yashil ko‘rlik)",
      "en": "Daltonism (Color blindness)",
      "ru": "Дальтонизм (цветовая слепота)"
    },
    "desc": {
      "uz": "Ko‘z to‘r pardasida qizil va yashil rang kolbachalarining nuqsoni (Xᵈ).",
      "en": "X-linked recessive red-green color vision deficiency (Xᵈ).",
      "ru": "Х-сцепленное рецессивное нарушение восприятия красного и зелёного цветов (Xᵈ)."
    }
  },
  {
    "id": 38,
    "category": "x_linked",
    "inheritance": "recessive",
    "name": {
      "uz": "Dyushenn mushak distrofiyasi",
      "en": "Duchenne muscular dystrophy",
      "ru": "Мышечная дистрофия Дюшенна"
    },
    "desc": {
      "uz": "Distrofin oqsili sintezi buzilishi tufayli mushaklarning progressiv zaiflashuvi.",
      "en": "X-linked recessive dystrophin gene mutation causing muscle degeneration.",
      "ru": "Х-сцепленная рецессивная мутация гена дистрофина."
    }
  },
  {
    "id": 39,
    "category": "x_linked",
    "inheritance": "recessive",
    "name": {
      "uz": "Beker mushak distrofiyasi",
      "en": "Becker muscular dystrophy",
      "ru": "Мышечная дистрофия Беккера"
    },
    "desc": {
      "uz": "Dyushenn shakliga nisbatan yengilroq va kechroq boshlanadigan X-birikkan distrofiya.",
      "en": "Milder X-linked allelic variant of dystrophinopathy.",
      "ru": "Более лёгкая Х-сцепленная форма мышечной дистрофии."
    }
  },
  {
    "id": 40,
    "category": "x_linked",
    "inheritance": "recessive",
    "name": {
      "uz": "G6PD fermenti yetishmovchiligi (Favizm)",
      "en": "G6PD deficiency (Favism)",
      "ru": "Дефицит Г6ФД (Фавизм)"
    },
    "desc": {
      "uz": "Glyukoza-6-fosfatdegidrogenaza yetishmasligi tufayli eritrotsitlar gemolizi.",
      "en": "X-linked enzyme deficiency causing hemolytic anemia under oxidative stress.",
      "ru": "Х-сцепленный дефицит фермента Г6ФД, вызывающий гемолиз эритроцитов."
    }
  },
  {
    "id": 41,
    "category": "x_linked",
    "inheritance": "recessive",
    "name": {
      "uz": "Lesh-Nixan sindromi",
      "en": "Lesch-Nyhan syndrome",
      "ru": "Синдром Леша — Нихана"
    },
    "desc": {
      "uz": "Purin asoslari almashinuvi fermenti (HPRT1) yetishmasligi (X-retsessiv).",
      "en": "X-linked recessive deficiency of purine salvage enzyme HPRT1.",
      "ru": "Х-сцепленный рецессивный дефицит фермента пуринового обмена HPRT1."
    }
  },
  {
    "id": 42,
    "category": "x_linked",
    "inheritance": "recessive",
    "name": {
      "uz": "X-birikkan ixtioz",
      "en": "X-linked ichthyosis",
      "ru": "Х-сцепленный ихтиоз"
    },
    "desc": {
      "uz": "Steroid sulfataza fermenti yetishmasligi sababli terining quruq tangachali bo‘lishi.",
      "en": "Skin scaling disorder caused by steroid sulfatase gene deletion on X.",
      "ru": "Шелушение кожи из-за делеции гена стероидной сульфатазы на Х-хромосоме."
    }
  },
  {
    "id": 43,
    "category": "x_linked",
    "inheritance": "recessive",
    "name": {
      "uz": "Optik atrofiyasi (Leber turi)",
      "en": "X-linked optic atrophy",
      "ru": "Х-сцепленная атрофия зрительного нерва"
    },
    "desc": {
      "uz": "Ko‘ruv nervi tolalarining irsiy zaiflashuvi (X-xromosoma retsessiv).",
      "en": "Progressive visual acuity loss inherited via X-linked recessive allele.",
      "ru": "Наследственное ослабление зрительного нерва (Х-рецессивный тип)."
    }
  },
  {
    "id": 44,
    "category": "x_linked",
    "inheritance": "dominant",
    "name": {
      "uz": "Tish emalining qo‘ng‘ir (qoraygan) bo‘lishi",
      "en": "Hypoplastic brown tooth enamel",
      "ru": "Коричневая эмаль зубов"
    },
    "desc": {
      "uz": "X-xromosoma dominant geni (Xᴰ): ota barcha qizlariga o‘tkazadi, o‘g‘illariga o‘tmaydi.",
      "en": "X-linked dominant (Xᴰ): affected fathers pass it to all daughters, no sons.",
      "ru": "Х-сцепленный доминантный (Xᴰ): отец передаёт признак всем дочерям, но не сыновьям."
    }
  },
  {
    "id": 45,
    "category": "x_linked",
    "inheritance": "dominant",
    "name": {
      "uz": "D-vitaminga chidamli raxit (Gipofosfatemiya)",
      "en": "Vitamin D-resistant rickets",
      "ru": "Витамин D-резистентный рахит"
    },
    "desc": {
      "uz": "Buyrakda fosfatlar qayta so‘rilishining buzilishi (X-dominant).",
      "en": "X-linked dominant renal phosphate wasting causing bone deformities.",
      "ru": "Х-сцепленный доминантный фосфат-диабет с деформацией костей."
    }
  },
  {
    "id": 46,
    "category": "x_linked",
    "inheritance": "dominant",
    "name": {
      "uz": "Rett sindromi",
      "en": "Rett syndrome",
      "ru": "Синдром Ретта"
    },
    "desc": {
      "uz": "MECP2 geni mutatsiyasi bilan bog‘liq X-dominant nevrologik holat.",
      "en": "X-linked dominant neurodevelopmental disorder linked to MECP2 gene.",
      "ru": "Х-сцепленное доминантное нарушение развития, связанное с геном MECP2."
    }
  },
  {
    "id": 47,
    "category": "y_linked",
    "inheritance": "holandric",
    "name": {
      "uz": "Gipertrixoz (quloq suprasida tuklar)",
      "en": "Hypertrichosis pinnae (Hairy ears)",
      "ru": "Гипертрихоз ушных раковин"
    },
    "desc": {
      "uz": "Golandrik belgi: Y-xromosoma orqali faqat otadan barcha o‘g‘illarga 100% o‘tadi.",
      "en": "Holandric Y-linked trait passed exclusively from father to all sons.",
      "ru": "Голандрический признак: передаётся по Y-хромосоме от отца ко всем сыновьям."
    }
  },
  {
    "id": 48,
    "category": "y_linked",
    "inheritance": "holandric",
    "name": {
      "uz": "Oyoq barmoqlari orasidagi suzgich parda",
      "en": "Webbed toes (Y-linked)",
      "ru": "Перепонки между пальцами ног (Y-сцепл.)"
    },
    "desc": {
      "uz": "2- va 3-oyoq barmoqlari orasida teri parda bo‘lishi (Y-xromosoma).",
      "en": "Y-linked syndactyly between second and third toes in males.",
      "ru": "Кожная перепонка между 2 и 3 пальцами стопы (передаётся по Y-хромосоме)."
    }
  },
  {
    "id": 49,
    "category": "y_linked",
    "inheritance": "holandric",
    "name": {
      "uz": "SRY jinsni belgilovchi omil",
      "en": "SRY sex-determining region",
      "ru": "SRY — фактор развития семенников"
    },
    "desc": {
      "uz": "Y-xromosomaning qisqa yelkasida joylashgan erkak jinsini belgilovchi asosiy gen.",
      "en": "Master male sex-determining gene located on the short arm of Y chromosome.",
      "ru": "Ключевой ген мужского пола на коротком плече Y-хромосомы."
    }
  },
  {
    "id": 50,
    "category": "y_linked",
    "inheritance": "holandric",
    "name": {
      "uz": "AZF spermatogenez omili",
      "en": "AZF spermatogenesis factor",
      "ru": "AZF — фактор сперматогенеза"
    },
    "desc": {
      "uz": "Y-xromosomadagi spermatozoidlar yetilishini boshqaruvchi genlar hududi.",
      "en": "Azoospermia factor region on Y chromosome essential for sperm production.",
      "ru": "Участок Y-хромосомы (AZF), контролирующий нормальный сперматогенез."
    }
  },
  {
    "id": 51,
    "category": "y_linked",
    "inheritance": "holandric",
    "name": {
      "uz": "H-Y to‘qima moslik antigeni",
      "en": "H-Y histocompatibility antigen",
      "ru": "H-Y антиген гистосовместимости"
    },
    "desc": {
      "uz": "Faqat erkak organizm hujayralari yuzasida uchraydigan Y-birikkan antigen.",
      "en": "Male-specific minor histocompatibility antigen encoded on Y chromosome.",
      "ru": "Мужской специфический антиген гистосовместимости на Y-хромосоме."
    }
  },
  {
    "id": 52,
    "category": "y_linked",
    "inheritance": "holandric",
    "name": {
      "uz": "Y-birikkan ixtioz (tikanli teri)",
      "en": "Ichthyosis hystrix gravior (Y-linked)",
      "ru": "Ихтиоз иглистый (Y-сцепленный)"
    },
    "desc": {
      "uz": "Teri qatlamining qalinlashuvi bilan kechuvchi noyob golandrik belgi.",
      "en": "Rare holandric skin keratinization disorder transmitted father-to-son.",
      "ru": "Редкий голандрический признак ороговения кожи (только у мужчин)."
    }
  }
];

// Kunlik biologiya atamalari (3 tilda)
const SAMPLE_TERMS = [
  {
    "cat": {
      "uz": "Mikrobiologiya / Genetika",
      "ru": "Микробиология / Генетика",
      "en": "Microbiology / Genetics"
    },
    "text": {
      "uz": "Plazmid — bakteriya hujayrasida xromosomadan tashqari joylashgan kichik halqasimon ikki zanjirli DNK molekulasidir.",
      "ru": "Плазмида — небольшая кольцевая двуцепочечная молекула ДНК в бактериальной клетке, расположенная вне хромосомы.",
      "en": "Plasmid — a small circular double-stranded DNA molecule in bacteria separate from chromosomal DNA."
    }
  },
  {
    "cat": {
      "uz": "Sitologiya",
      "ru": "Цитология",
      "en": "Cytology"
    },
    "text": {
      "uz": "Krista — mitoxondriya ichki membranasining burmalari bo‘lib, ularda ATF sintaza fermentlari joylashgan.",
      "ru": "Кристы — складки внутренней мембраны митохондрий, на которых расположены ферменты АТФ-синтазы.",
      "en": "Cristae — folds of the inner mitochondrial membrane housing ATP synthase complexes."
    }
  },
  {
    "cat": {
      "uz": "Genetika",
      "ru": "Генетика",
      "en": "Genetics"
    },
    "text": {
      "uz": "Krossingover — meyozning profaza I bosqichida gomologik xromosomalar o‘rtasida genlar almashinuvi jarayoni.",
      "ru": "Кроссинговер — обмен участками гомологичных хромосом в профазе I мейоза.",
      "en": "Crossing-over — exchange of genetic segments between homologous chromosomes during prophase I of meiosis."
    }
  },
  {
    "cat": {
      "uz": "Fiziologiya / Osmos",
      "ru": "Физиология / Осмос",
      "en": "Physiology / Osmosis"
    },
    "text": {
      "uz": "Plazmoliz — o‘simlik hujayrasi gipertonik eritmaga solinganda suv yo‘qotishi natijasida sitoplazmaning hujayra qobig‘idan ajralishi.",
      "ru": "Плазмолиз — отделение протопласта от клеточной стенки растительной клетки при потере воды в гипертоническом растворе.",
      "en": "Plasmolysis — contraction of the protoplast away from the plant cell wall due to water loss in a hypertonic solution."
    }
  },
  {
    "cat": {
      "uz": "Ekologiya",
      "ru": "Экология",
      "en": "Ecology"
    },
    "text": {
      "uz": "Lindeman 10% qoidasi — ekologik piramidaning bir trofik darajasidan keyingisiga energiyaning o‘rtacha 10 foizi o‘tadi.",
      "ru": "Правило 10% Линдемана — с одного трофического уровня экологической пирамиды на следующий переходит в среднем 10% энергии.",
      "en": "Lindeman's 10% law — on average, only 10% of energy is transferred from one trophic level to the next."
    }
  }
];

// Joriy til holati va dinamik tarjima funksiyasi t(key, lang)
window.BIOHELIX_LANG = window.BIOHELIX_LANG || 'uz';

function setBioHelixLang(lang) {
  if (I18N[lang]) {
    window.BIOHELIX_LANG = lang;
  }
  return window.BIOHELIX_LANG;
}

function t(key, lang) {
  const activeLang = (lang && I18N[lang]) ? lang : (window.BIOHELIX_LANG || 'uz');
  const dict = I18N[activeLang] || I18N.uz;
  if (Object.prototype.hasOwnProperty.call(dict, key)) {
    return dict[key];
  }
  if (Object.prototype.hasOwnProperty.call(I18N.uz, key)) {
    return I18N.uz[key];
  }
  return key;
}

// Global eksport (barcha modullar uchun)
if (typeof window !== 'undefined') {
  window.I18N = I18N;
  window.HEREDITARY_TRAITS_52 = HEREDITARY_TRAITS_52;
  window.SAMPLE_TERMS = SAMPLE_TERMS;
  window.t = t;
  window.setBioHelixLang = setBioHelixLang;
}
