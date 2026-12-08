// Tekan content: the points, the complaints, and what is known about each.
// One file, read by the app (app.js) and by the Telegram bot. Plain data, no code.
//
// Locations follow the WHO Standard Acupuncture Point Locations in the Western Pacific Region (2008),
// rewritten in everyday words. Three points are "extra" points outside that standard's 361: Yintang and
// Taiyang (named in the WHO nomenclature of 1991) and Anmian; those follow the usual textbook location.
// Every "find" line was read against the WHO wording on 8 Dec 2026 (docs/point-audit.md). "Traditional view" lines say what Chinese medicine teaches; "studies" lines
// say what trials found, each with its source. Nothing here promises a cure.

export const VERSION = "1.0.1";

// technique: hold = steady pressure, circle = small circles, squeeze = pinch between thumb and finger
// side: both = one on each side of the body, mid = on the midline
// pregnancy: "skip" = traditionally avoided in pregnancy
export const POINTS = {
  li4: {
    code: "LI4", hanzi: "合谷", pinyin: "Hégǔ", side: "both", technique: "squeeze", seconds: 45, pregnancy: "skip",
    name: { en: "Joining Valley", id: "Lembah Bertemu" },
    find: {
      en: "On the back of the hand, in the fleshy web between thumb and index finger. Bring thumb and finger together: it is the top of the bulge.",
      id: "Di punggung tangan, di daging antara ibu jari dan telunjuk. Rapatkan ibu jari dan telunjuk: titiknya di puncak tonjolan otot.",
    },
    press: {
      en: "Pinch it between the thumb (on top) and index finger (underneath) of your other hand. Press towards the index-finger bone until it feels dull and achy.",
      id: "Jepit dengan ibu jari (di atas) dan telunjuk (di bawah) tangan satunya. Tekan ke arah tulang telunjuk sampai terasa pegal.",
    },
  },
  li11: {
    code: "LI11", hanzi: "曲池", pinyin: "Qūchí", side: "both", technique: "circle", seconds: 45,
    name: { en: "Pool at the Bend", id: "Kolam di Tikungan" },
    find: {
      en: "Bend your elbow. The point is at the outer end of the elbow crease, just before the bony knob.",
      id: "Tekuk siku. Titiknya di ujung luar lipatan siku, tepat sebelum tonjolan tulang.",
    },
    press: {
      en: "Cup the elbow with your other hand and press in with the thumb, making small circles.",
      id: "Pegang siku dengan tangan satunya, tekan dengan ibu jari sambil memutar kecil.",
    },
  },
  lu7: {
    code: "LU7", hanzi: "列缺", pinyin: "Lièquē", side: "both", technique: "circle", seconds: 45,
    name: { en: "Broken Sequence", id: "Celah Berderet" },
    guide: { ticks: 2, label: { en: "wrist crease, 2 finger-widths up", id: "lipatan pergelangan, naik 2 jari" } },
    find: {
      en: "On the thumb side of the forearm, about two finger-widths above the wrist crease, in a small notch just above the wrist bone.",
      id: "Di sisi ibu jari lengan bawah, kira-kira dua jari di atas lipatan pergelangan, di cekungan kecil tepat di atas tulang pergelangan.",
    },
    press: {
      en: "Press with the tip of your index finger and rub in small circles. The spot is shallow, so keep it gentle.",
      id: "Tekan dengan ujung telunjuk dan putar kecil. Titiknya dangkal, jadi cukup pelan.",
    },
  },
  pc6: {
    code: "PC6", hanzi: "内关", pinyin: "Nèiguān", side: "both", technique: "hold", seconds: 60,
    name: { en: "Inner Gate", id: "Gerbang Dalam" },
    guide: { ticks: 3, label: { en: "wrist crease, 3 finger-widths up", id: "lipatan pergelangan, naik 3 jari" } },
    find: {
      en: "On the inner forearm, three finger-widths above the wrist crease, between the two tendons you feel when you make a fist.",
      id: "Di sisi dalam lengan bawah, tiga jari di atas lipatan pergelangan, di antara dua urat yang terasa saat mengepal.",
    },
    press: {
      en: "Press straight down with your thumb, firmly but without pain. Hold, breathe slowly, then ease off.",
      id: "Tekan lurus dengan ibu jari, mantap tapi tidak sakit. Tahan, bernapas pelan, lalu lepaskan perlahan.",
    },
  },
  te6: {
    code: "TE6", hanzi: "支沟", pinyin: "Zhīgōu", side: "both", technique: "hold", seconds: 45,
    name: { en: "Branch Ditch", id: "Parit Cabang" },
    guide: { ticks: 4, label: { en: "back of the wrist, 4 finger-widths up", id: "punggung pergelangan, naik 4 jari" } },
    find: {
      en: "On the outer forearm, four finger-widths above the back of the wrist, in the groove between the two forearm bones.",
      id: "Di sisi luar lengan bawah, empat jari di atas punggung pergelangan, di lekukan antara dua tulang lengan bawah.",
    },
    press: {
      en: "Press into the groove with your thumb and hold.",
      id: "Tekan lekukan itu dengan ibu jari dan tahan.",
    },
  },
  ht7: {
    code: "HT7", hanzi: "神门", pinyin: "Shénmén", side: "both", technique: "hold", seconds: 45,
    name: { en: "Spirit Gate", id: "Gerbang Jiwa" },
    find: {
      en: "On the palm side of the wrist crease, in line with the little finger, in the small hollow on the thumb side of the tendon you feel there.",
      id: "Di lipatan pergelangan sisi telapak, segaris dengan kelingking, di cekungan kecil di sisi ibu jari dari urat yang teraba di situ.",
    },
    press: {
      en: "Press lightly with your thumb. This spot is small and tender: light pressure is enough.",
      id: "Tekan ringan dengan ibu jari. Titik ini kecil dan peka: tekanan ringan sudah cukup.",
    },
  },
  si3: {
    code: "SI3", hanzi: "后溪", pinyin: "Hòuxī", side: "both", technique: "hold", seconds: 45,
    name: { en: "Back Stream", id: "Sungai Belakang" },
    find: {
      en: "Make a loose fist. On the little-finger edge of the hand, at the end of the main palm crease, just behind the little-finger knuckle (on its wrist side).",
      id: "Kepalkan tangan dengan longgar. Di tepi tangan sisi kelingking, di ujung garis telapak utama, tepat di belakang buku jari kelingking (di sisi yang mengarah ke pergelangan).",
    },
    press: {
      en: "Press in with your thumbnail side or a knuckle while slowly turning your head left and right.",
      id: "Tekan dengan sisi kuku ibu jari atau buku jari sambil menoleh pelan ke kiri dan kanan.",
    },
  },
  yintang: {
    code: "EX-HN3", hanzi: "印堂", pinyin: "Yìntáng", side: "mid", technique: "circle", seconds: 60,
    name: { en: "Hall of Impression", id: "Balai Kesan" },
    find: {
      en: "On the forehead, exactly midway between the inner ends of the two eyebrows.",
      id: "Di dahi, tepat di tengah antara ujung dalam kedua alis.",
    },
    press: {
      en: "Rest a middle finger on it and make slow, light circles. Close your eyes and let the jaw loosen.",
      id: "Letakkan jari tengah di sana dan putar pelan dan ringan. Pejamkan mata, kendurkan rahang.",
    },
  },
  bl2: {
    code: "BL2", hanzi: "攒竹", pinyin: "Cuánzhú", side: "both", technique: "hold", seconds: 30,
    name: { en: "Gathered Bamboo", id: "Bambu Terkumpul" },
    find: {
      en: "At the inner end of each eyebrow, in the small notch you can feel in the bone above the inner corner of the eye.",
      id: "Di ujung dalam tiap alis, di cekungan kecil pada tulang di atas sudut dalam mata.",
    },
    press: {
      en: "Press upwards into the notch with both thumbs or index fingers at once. Never press on the eyeball.",
      id: "Tekan ke atas ke cekungan itu dengan kedua ibu jari atau telunjuk sekaligus. Jangan menekan bola mata.",
    },
  },
  taiyang: {
    code: "EX-HN5", hanzi: "太阳", pinyin: "Tàiyáng", side: "both", technique: "circle", seconds: 45,
    name: { en: "Great Sun (temple)", id: "Matahari Besar (pelipis)" },
    find: {
      en: "In the soft hollow of the temple, about a thumb-width behind the point midway between the end of the eyebrow and the outer corner of the eye.",
      id: "Di cekungan lunak pelipis, kira-kira selebar ibu jari di belakang titik tengah antara ujung alis dan sudut luar mata.",
    },
    press: {
      en: "Use the pads of two fingers on both temples and make slow circles. Light to medium pressure only.",
      id: "Pakai ujung dua jari di kedua pelipis dan putar pelan. Tekanan ringan sampai sedang saja.",
    },
  },
  li20: {
    code: "LI20", hanzi: "迎香", pinyin: "Yíngxiāng", side: "both", technique: "circle", seconds: 30,
    name: { en: "Welcome Fragrance", id: "Sambut Harum" },
    find: {
      en: "In the groove beside each nostril, level with the widest part of the nose.",
      id: "Di lekukan di samping tiap lubang hidung, sejajar bagian hidung yang paling lebar.",
    },
    press: {
      en: "Press both sides at once with your index fingers, angled slightly towards the nose, and make small circles.",
      id: "Tekan kedua sisi sekaligus dengan telunjuk, sedikit miring ke arah hidung, sambil memutar kecil.",
    },
  },
  gv20: {
    code: "GV20", hanzi: "百会", pinyin: "Bǎihuì", side: "mid", technique: "circle", seconds: 45,
    name: { en: "Hundred Meetings", id: "Seratus Pertemuan" },
    find: {
      en: "On the top of the head, where a line joining the tops of both ears crosses the midline.",
      id: "Di puncak kepala, di tempat garis yang menghubungkan puncak kedua telinga memotong garis tengah.",
    },
    press: {
      en: "Rest two fingertips there and make slow circles, or tap lightly.",
      id: "Letakkan dua ujung jari di sana dan putar pelan, atau ketuk ringan.",
    },
  },
  gb20: {
    code: "GB20", hanzi: "风池", pinyin: "Fēngchí", side: "both", technique: "hold", seconds: 60,
    name: { en: "Wind Pool", id: "Kolam Angin" },
    find: {
      en: "At the back of the head, under the base of the skull, in the two hollows on either side of the thick neck muscles.",
      id: "Di belakang kepala, di bawah dasar tengkorak, di dua cekungan di kiri dan kanan otot leher yang tebal.",
    },
    press: {
      en: "Hold the head with both hands, thumbs in the hollows. Press up and in towards the opposite eye, and let the head rest back onto the thumbs.",
      id: "Pegang kepala dengan kedua tangan, ibu jari di cekungan. Tekan ke atas ke arah mata seberang, biarkan kepala bersandar pada ibu jari.",
    },
  },
  anmian: {
    code: "EX-HN22", hanzi: "安眠", pinyin: "Ānmián", side: "both", technique: "circle", seconds: 45,
    name: { en: "Peaceful Sleep", id: "Tidur Tenang" },
    find: {
      en: "Behind the ear, just behind the bony bump (mastoid), halfway between the earlobe and the hollow at the base of the skull.",
      id: "Di belakang telinga, tepat di belakang tonjolan tulang (mastoid), di tengah antara cuping telinga dan cekungan dasar tengkorak.",
    },
    press: {
      en: "Use the index and middle fingers on both sides and make slow, light circles.",
      id: "Pakai telunjuk dan jari tengah di kedua sisi dan putar pelan dan ringan.",
    },
  },
  gb21: {
    code: "GB21", hanzi: "肩井", pinyin: "Jiānjǐng", side: "both", technique: "squeeze", seconds: 45, pregnancy: "skip",
    name: { en: "Shoulder Well", id: "Sumur Bahu" },
    find: {
      en: "On top of the shoulder, at the highest point of the muscle, halfway between the base of the neck and the tip of the shoulder.",
      id: "Di atas bahu, di titik tertinggi otot, di tengah antara pangkal leher dan ujung bahu.",
    },
    press: {
      en: "Reach across with the opposite hand, hook the fingers over the muscle and squeeze it against the palm. Let the shoulder drop.",
      id: "Raih dengan tangan seberang, kaitkan jari di atas otot dan remas ke arah telapak. Biarkan bahu turun.",
    },
  },
  cv17: {
    code: "CV17", hanzi: "膻中", pinyin: "Dànzhōng", side: "mid", technique: "circle", seconds: 60,
    name: { en: "Chest Centre", id: "Tengah Dada" },
    find: {
      en: "In the middle of the breastbone, level with the nipples (the fourth space between the ribs).",
      id: "Di tengah tulang dada, sejajar puting (sela iga keempat).",
    },
    press: {
      en: "Rest three fingertips flat on the bone and make slow circles. Breathe out longer than you breathe in.",
      id: "Letakkan tiga ujung jari rata di tulang dan putar pelan. Buang napas lebih panjang daripada menarik napas.",
    },
  },
  cv12: {
    code: "CV12", hanzi: "中脘", pinyin: "Zhōngwǎn", side: "mid", technique: "circle", seconds: 60, pregnancy: "skip",
    name: { en: "Middle of the Stomach", id: "Tengah Lambung" },
    guide: { ticks: 0, label: { en: "navel, halfway up to the breastbone", id: "pusar, setengah jalan ke tulang dada" } },
    find: {
      en: "On the midline of the belly, halfway between the navel and the lower end of the breastbone.",
      id: "Di garis tengah perut, di tengah antara pusar dan ujung bawah tulang dada.",
    },
    press: {
      en: "Use the flat of three fingers and make slow clockwise circles. Gentle only, and not on a full stomach.",
      id: "Pakai tiga jari yang rata dan putar pelan searah jarum jam. Pelan saja, dan jangan saat perut penuh.",
    },
  },
  st25: {
    code: "ST25", hanzi: "天枢", pinyin: "Tiānshū", side: "both", technique: "circle", seconds: 45, pregnancy: "skip",
    name: { en: "Heaven's Pivot", id: "Poros Langit" },
    guide: { ticks: 3, label: { en: "navel, 3 finger-widths to the side", id: "pusar, 3 jari ke samping" } },
    find: {
      en: "Level with the navel, three finger-widths to each side of it.",
      id: "Sejajar pusar, tiga jari di kiri dan kanannya.",
    },
    press: {
      en: "Press both sides with three fingers each and make slow circles, sinking in as you breathe out.",
      id: "Tekan kedua sisi dengan tiga jari dan putar pelan, tekan lebih dalam saat buang napas.",
    },
  },
  cv6: {
    code: "CV6", hanzi: "气海", pinyin: "Qìhǎi", side: "mid", technique: "hold", seconds: 60, pregnancy: "skip",
    name: { en: "Sea of Qi", id: "Lautan Qi" },
    guide: { ticks: 2, label: { en: "navel, 2 finger-widths down", id: "pusar, turun 2 jari" } },
    find: {
      en: "On the midline of the belly, two finger-widths below the navel.",
      id: "Di garis tengah perut, dua jari di bawah pusar.",
    },
    press: {
      en: "Lay three fingers flat and press in slowly as you breathe out. A warm palm resting there works as well.",
      id: "Letakkan tiga jari rata dan tekan pelan saat buang napas. Telapak tangan yang hangat juga boleh.",
    },
  },
  bl23: {
    code: "BL23", hanzi: "肾俞", pinyin: "Shènshū", side: "both", technique: "circle", seconds: 60, pregnancy: "skip",
    name: { en: "Kidney Transport", id: "Titik Ginjal" },
    guide: { ticks: 2, label: { en: "spine at waist level, 2 finger-widths out", id: "tulang belakang setinggi pinggang, 2 jari ke samping" } },
    find: {
      en: "On the lower back at waist level, two finger-widths out from the spine on each side, on the long muscles.",
      id: "Di punggung bawah setinggi pinggang, dua jari dari tulang belakang di tiap sisi, pada otot panjang.",
    },
    press: {
      en: "Put your hands on your waist with the thumbs behind, and rub firm circles on the muscles. Never press on the spine itself.",
      id: "Letakkan tangan di pinggang dengan ibu jari di belakang, gosok memutar dengan mantap pada otot. Jangan menekan tulang belakang.",
    },
  },
  st36: {
    code: "ST36", hanzi: "足三里", pinyin: "Zúsānlǐ", side: "both", technique: "circle", seconds: 60,
    name: { en: "Leg Three Miles", id: "Tiga Mil Kaki" },
    guide: { ticks: 4, label: { en: "lower edge of the kneecap, 4 finger-widths down", id: "tepi bawah tempurung lutut, turun 4 jari" } },
    find: {
      en: "Four finger-widths below the kneecap, one finger-width to the outside of the shin bone. The muscle there twitches when you lift your foot.",
      id: "Empat jari di bawah tempurung lutut, satu jari di sisi luar tulang kering. Ototnya bergerak saat telapak kaki diangkat.",
    },
    press: {
      en: "Press firmly with the thumb or a knuckle and make circles. This is a strong muscle: firm pressure is fine.",
      id: "Tekan mantap dengan ibu jari atau buku jari sambil memutar. Ototnya kuat: tekanan mantap tidak apa-apa.",
    },
  },
  bl40: {
    code: "BL40", hanzi: "委中", pinyin: "Wěizhōng", side: "both", technique: "hold", seconds: 45,
    name: { en: "Bend Middle", id: "Tengah Lekukan" },
    find: {
      en: "In the middle of the crease at the back of the knee.",
      id: "Di tengah lipatan belakang lutut.",
    },
    press: {
      en: "Sit with the knee bent. Press lightly with two fingers. You may feel a pulse here: keep it gentle, and skip it if you have varicose veins.",
      id: "Duduk dengan lutut ditekuk. Tekan ringan dengan dua jari. Mungkin terasa denyut: cukup pelan, dan lewati kalau ada varises.",
    },
  },
  sp6: {
    code: "SP6", hanzi: "三阴交", pinyin: "Sānyīnjiāo", side: "both", technique: "hold", seconds: 60, pregnancy: "skip",
    name: { en: "Three Yin Crossing", id: "Persilangan Tiga Yin" },
    guide: { ticks: 4, label: { en: "tip of the inner ankle bone, 4 finger-widths up", id: "ujung mata kaki dalam, naik 4 jari" } },
    find: {
      en: "On the inner leg, four finger-widths above the tip of the inner ankle bone, just behind the edge of the shin bone.",
      id: "Di sisi dalam kaki, empat jari di atas ujung mata kaki dalam, tepat di belakang tepi tulang kering.",
    },
    press: {
      en: "Press in with the thumb behind the bone edge. It is often tender: stay below the point of pain.",
      id: "Tekan dengan ibu jari di belakang tepi tulang. Sering terasa nyeri: jangan sampai sakit.",
    },
  },
  ki3: {
    code: "KI3", hanzi: "太溪", pinyin: "Tàixī", side: "both", technique: "hold", seconds: 45,
    name: { en: "Great Stream", id: "Sungai Besar" },
    guide: { ticks: 0, label: { en: "tip of the inner ankle bone", id: "ujung mata kaki dalam" } },
    find: {
      en: "In the hollow between the inner ankle bone and the Achilles tendon, level with the tip of the ankle bone.",
      id: "Di cekungan antara mata kaki dalam dan urat Achilles, sejajar ujung mata kaki.",
    },
    press: {
      en: "Pinch the hollow with thumb on the inside and fingers on the outside of the ankle, and hold.",
      id: "Jepit cekungan itu dengan ibu jari di sisi dalam dan jari lain di sisi luar pergelangan kaki, lalu tahan.",
    },
  },
  lr3: {
    code: "LR3", hanzi: "太冲", pinyin: "Tàichōng", side: "both", technique: "hold", seconds: 45,
    name: { en: "Great Surge", id: "Arus Besar" },
    find: {
      en: "On top of the foot, in the hollow between the big toe and second toe bones. Slide a finger back from the web until it stops where the bones meet.",
      id: "Di punggung kaki, di cekungan antara tulang jempol dan jari kedua. Geser jari dari sela jari ke belakang sampai tertahan di pertemuan tulang.",
    },
    press: {
      en: "Press down into the hollow with the thumb and hold. It is often tender.",
      id: "Tekan ke dalam cekungan dengan ibu jari dan tahan. Sering terasa nyeri.",
    },
  },
  ki1: {
    code: "KI1", hanzi: "涌泉", pinyin: "Yǒngquán", side: "both", technique: "circle", seconds: 60,
    name: { en: "Bubbling Spring", id: "Mata Air" },
    find: {
      en: "On the sole, in the dip that appears just behind the ball of the foot when you curl your toes, a third of the way from toes to heel.",
      id: "Di telapak kaki, di cekungan yang muncul tepat di belakang bantalan kaki saat jari kaki ditekuk, sepertiga jarak dari jari ke tumit.",
    },
    press: {
      en: "Sit, rest the foot on the other knee, and rub firm circles with the thumb. Good before bed.",
      id: "Duduk, letakkan kaki di lutut satunya, dan gosok memutar mantap dengan ibu jari. Bagus sebelum tidur.",
    },
  },
};

// Sources that were opened and read for this file. Evidence lines may only cite these.
export const SOURCES = {
  cochranePc6: {
    label: "Lee et al. Cochrane Database of Systematic Reviews, 2025",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12427171/",
  },
  hsieh2006: {
    label: "Hsieh et al. BMJ, 2006",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC1410852/",
  },
  zick2016: {
    label: "Zick et al. JAMA Oncology, 2016",
    url: "https://doi.org/10.1001/jamaoncol.2016.1867",
  },
  au2015: {
    label: "Au et al. Acupuncture in Medicine, 2015",
    url: "https://pubmed.ncbi.nlm.nih.gov/26002571/",
  },
  smith2016: {
    label: "Smith et al. Cochrane Database of Systematic Reviews, 2016",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8406933/",
  },
  song2015: {
    label: "Song et al. Complementary Therapies in Medicine, 2015",
    url: "https://pubmed.ncbi.nlm.nih.gov/25637155/",
  },
};

// guide: the landmark the point is measured from (see GUIDE_GEO in points_geo.js) and how many finger-widths away
// level: studied = a trial or review supports it, mixed = studied but unclear, traditional = little research
// kind: local = the point is where the problem is felt, distal = a point far from it (drawn with a line)
// target: the part of the body the complaint is about (see REGION_GEO in points_geo.js)
export const AILMENTS = [
  {
    id: "headache", target: "head",
    name: { en: "Tension headache", id: "Sakit kepala tegang" },
    view: {
      en: "Chinese medicine reads a dull, band-like headache as qi and blood not moving freely through the channels of the head and neck. Local points loosen the area; a far point on the hand is used to draw the congestion down and out.",
      id: "Pengobatan Tiongkok memandang sakit kepala tumpul seperti diikat sebagai qi dan darah yang tidak lancar di saluran kepala dan leher. Titik setempat melonggarkan daerah itu; titik jauh di tangan dipakai untuk menarik sumbatan turun dan keluar.",
    },
    points: [
      { id: "li4", kind: "distal", why: { en: "The classic far point for the face and head: its channel runs from the hand up to the face.", id: "Titik jauh klasik untuk wajah dan kepala: salurannya naik dari tangan ke wajah." } },
      { id: "gb20", kind: "local", why: { en: "Sits where the neck muscles attach to the skull, the usual start of a tension headache.", id: "Terletak di tempat otot leher menempel di tengkorak, awal umum sakit kepala tegang." } },
      { id: "taiyang", kind: "local", why: { en: "A local point for pain felt in the temples and around the eyes.", id: "Titik setempat untuk nyeri di pelipis dan sekitar mata." } },
      { id: "yintang", kind: "local", why: { en: "Calms and eases pressure felt in the forehead.", id: "Menenangkan dan meredakan rasa tertekan di dahi." } },
    ],
    evidence: {
      level: "traditional", source: "song2015",
      text: {
        en: "Research on finger pressure for headaches is limited. A 2015 review of self-acupressure found it promising for several symptoms and asked for better trials.",
        id: "Penelitian tentang tekanan jari untuk sakit kepala masih terbatas. Tinjauan 2015 tentang akupresur mandiri menilainya menjanjikan untuk beberapa gejala dan meminta uji yang lebih baik.",
      },
    },
    doctor: {
      en: "Get urgent help for a sudden, worst-ever headache, a headache after a head injury, or one with fever and a stiff neck, weakness, numbness, confusion, or trouble seeing or speaking.",
      id: "Segera cari pertolongan untuk sakit kepala mendadak yang paling hebat, sakit kepala setelah cedera kepala, atau yang disertai demam dan leher kaku, lemah, kebas, bingung, atau gangguan melihat atau bicara.",
    },
  },
  {
    id: "nausea", target: "stomach",
    name: { en: "Nausea and motion sickness", id: "Mual dan mabuk perjalanan" },
    view: {
      en: "Stomach qi should move downward. Nausea is read as stomach qi rising the wrong way. These points are used to settle the stomach and send its qi back down.",
      id: "Qi lambung seharusnya bergerak turun. Mual dipandang sebagai qi lambung yang naik ke arah yang salah. Titik-titik ini dipakai untuk menenangkan lambung dan menurunkan qi-nya.",
    },
    points: [
      { id: "pc6", kind: "distal", why: { en: "The main point for nausea. Its channel passes through the chest and upper belly; travel wristbands press here.", id: "Titik utama untuk mual. Salurannya melewati dada dan perut atas; gelang anti mabuk menekan titik ini." } },
      { id: "st36", kind: "distal", why: { en: "The chief point of the Stomach channel, used to steady digestion as a whole.", id: "Titik utama saluran Lambung, dipakai untuk menstabilkan pencernaan secara keseluruhan." } },
      { id: "cv12", kind: "local", why: { en: "Lies directly over the stomach. Use only light circles when you feel sick.", id: "Terletak tepat di atas lambung. Cukup putaran ringan saat mual." } },
    ],
    evidence: {
      level: "studied", source: "cochranePc6",
      text: {
        en: "The best-studied point in this app. A Cochrane review, updated in 2025 with 77 trials, found that stimulating PC6, with needles or without (pressure wristbands, for example), may reduce nausea and vomiting after surgery compared with a sham treatment. The authors rate their confidence in that as low, and the trials were not about travel sickness.",
        id: "Titik yang paling banyak diteliti di aplikasi ini. Tinjauan Cochrane, diperbarui pada 2025 dengan 77 uji, menemukan bahwa rangsangan PC6, dengan jarum atau tanpa jarum (misalnya gelang tekan), mungkin mengurangi mual dan muntah setelah operasi dibanding perlakuan pura-pura. Penulisnya menilai keyakinan atas hasil itu rendah, dan uji-uji itu bukan tentang mabuk perjalanan.",
      },
    },
    doctor: {
      en: "See a doctor if vomiting lasts more than a day, you cannot keep fluids down, or there is blood, severe belly pain, chest pain or a bad headache. If you are pregnant, ask your midwife or doctor first.",
      id: "Periksa ke dokter bila muntah lebih dari sehari, tidak bisa minum, atau ada darah, nyeri perut hebat, nyeri dada, atau sakit kepala berat. Bila hamil, tanyakan dulu ke bidan atau dokter.",
    },
  },
  {
    id: "insomnia", target: "head",
    name: { en: "Trouble falling asleep", id: "Susah tidur" },
    view: {
      en: "Sleep comes when the shen (the mind, housed in the Heart) settles at night. A busy mind is read as shen that cannot settle, often with heat rising to the head. These points calm the mind and draw energy down to the feet.",
      id: "Tidur datang saat shen (pikiran, yang bersemayam di Jantung) tenang di malam hari. Pikiran yang sibuk dipandang sebagai shen yang tidak tenang, sering dengan panas naik ke kepala. Titik-titik ini menenangkan pikiran dan menarik energi turun ke kaki.",
    },
    points: [
      { id: "ht7", kind: "distal", why: { en: "\"Spirit Gate\", the source point of the Heart channel and the first choice for a restless mind.", id: "\"Gerbang Jiwa\", titik sumber saluran Jantung dan pilihan pertama untuk pikiran gelisah." } },
      { id: "anmian", kind: "local", why: { en: "Its name means \"peaceful sleep\"; an extra point used almost only for this.", id: "Namanya berarti \"tidur tenang\"; titik ekstra yang hampir khusus untuk ini." } },
      { id: "yintang", kind: "local", why: { en: "Quiets the forehead and the stream of thoughts.", id: "Menenangkan dahi dan arus pikiran." } },
      { id: "ki1", kind: "distal", why: { en: "The lowest point of the body, used to pull rising energy down. Rub it last, in bed.", id: "Titik terendah di tubuh, dipakai untuk menarik energi yang naik ke bawah. Gosok terakhir, di tempat tidur." } },
    ],
    evidence: {
      level: "mixed", source: "song2015",
      text: {
        en: "A 2015 review of self-acupressure trials found it promising for sleep problems, but the trials were small and the authors asked for more rigorous research.",
        id: "Tinjauan 2015 atas uji akupresur mandiri menilainya menjanjikan untuk gangguan tidur, tetapi ujinya kecil dan penulis meminta penelitian yang lebih ketat.",
      },
    },
    doctor: {
      en: "See a doctor if poor sleep lasts more than a few weeks, affects your days, or comes with loud snoring and pauses in breathing, or low mood.",
      id: "Periksa ke dokter bila susah tidur berlangsung lebih dari beberapa minggu, mengganggu aktivitas, atau disertai dengkuran keras dengan henti napas, atau suasana hati yang murung.",
    },
  },
  {
    id: "stress", target: "chest",
    name: { en: "Stress and a tight chest", id: "Stres dan dada sesak karena tegang" },
    view: {
      en: "Stress is read as Liver qi that stops flowing smoothly and gathers in the chest, with the mind unsettled. These points open the chest, move the stuck qi and calm the shen.",
      id: "Stres dipandang sebagai qi Hati yang tidak mengalir lancar dan menumpuk di dada, dengan pikiran yang tidak tenang. Titik-titik ini melapangkan dada, menggerakkan qi yang tersumbat, dan menenangkan shen.",
    },
    points: [
      { id: "yintang", kind: "local", why: { en: "The usual first point for calming the mind.", id: "Titik pertama yang biasa dipakai untuk menenangkan pikiran." } },
      { id: "cv17", kind: "local", why: { en: "The gathering point of qi in the chest; pressed with slow breathing to loosen a tight chest.", id: "Titik berkumpulnya qi di dada; ditekan sambil bernapas pelan untuk melonggarkan dada yang sesak." } },
      { id: "pc6", kind: "distal", why: { en: "Its channel wraps the heart; used for a fluttery, uneasy chest.", id: "Salurannya menyelubungi jantung; dipakai untuk dada yang berdebar dan tidak nyaman." } },
      { id: "lr3", kind: "distal", why: { en: "The source point of the Liver channel, the main point for getting stuck qi moving.", id: "Titik sumber saluran Hati, titik utama untuk menggerakkan qi yang tersumbat." } },
    ],
    evidence: {
      level: "studied", source: "au2015",
      text: {
        en: "A 2015 meta-analysis of five trials found that acupressure eased anxiety straight away in adults waiting for surgery or another treatment. It was not tested as a treatment for anxiety disorders.",
        id: "Meta-analisis 2015 atas lima uji menemukan akupresur langsung meredakan cemas pada orang dewasa yang menunggu operasi atau tindakan lain. Ini tidak diuji sebagai terapi gangguan cemas.",
      },
    },
    doctor: {
      en: "Chest pain or pressure, especially with breathlessness, sweating or pain spreading to the arm or jaw, is an emergency. Talk to a doctor if worry or low mood lasts for weeks, and seek help at once for thoughts of harming yourself.",
      id: "Nyeri atau rasa tertekan di dada, terutama dengan sesak, keringat dingin, atau nyeri menjalar ke lengan atau rahang, adalah keadaan darurat. Bicarakan dengan dokter bila cemas atau murung berlangsung berminggu-minggu, dan segera cari pertolongan bila ada pikiran menyakiti diri.",
    },
  },
  {
    id: "neck", target: "neck",
    name: { en: "Stiff neck and shoulders", id: "Leher dan bahu kaku" },
    view: {
      en: "Hours at a desk or a cold draught are said to block qi and blood in the channels that cross the neck and shoulders, so the muscles tighten and ache. Local points release the muscle; a point on the hand opens the channel that runs up the back of the neck.",
      id: "Duduk berjam-jam atau terkena angin dingin dikatakan menyumbat qi dan darah di saluran yang melintasi leher dan bahu, sehingga otot tegang dan pegal. Titik setempat mengendurkan otot; titik di tangan membuka saluran yang naik di belakang leher.",
    },
    points: [
      { id: "gb21", kind: "local", why: { en: "Right on the top of the shoulder muscle, where most desk tension sits.", id: "Tepat di puncak otot bahu, tempat sebagian besar ketegangan kerja menumpuk." } },
      { id: "gb20", kind: "local", why: { en: "Releases the muscles at the base of the skull.", id: "Mengendurkan otot di dasar tengkorak." } },
      { id: "si3", kind: "distal", why: { en: "A far point for the back of the neck: press it while slowly turning the head.", id: "Titik jauh untuk tengkuk: tekan sambil menoleh pelan." } },
    ],
    evidence: {
      level: "traditional", source: "song2015",
      text: {
        en: "Mostly traditional use: research on finger pressure for a stiff neck is limited.",
        id: "Sebagian besar berdasarkan tradisi: penelitian tentang tekanan jari untuk leher kaku masih terbatas.",
      },
    },
    doctor: {
      en: "See a doctor for neck pain after an accident or fall, or with numbness, tingling or weakness in an arm, fever, or a severe headache.",
      id: "Periksa ke dokter bila nyeri leher muncul setelah kecelakaan atau jatuh, atau disertai kebas, kesemutan, atau lemah di lengan, demam, atau sakit kepala berat.",
    },
  },
  {
    id: "back", target: "lowback",
    name: { en: "Lower back ache", id: "Pegal punggung bawah" },
    view: {
      en: "The lower back is called the \"house of the Kidneys\". A dull, tired ache is read as weak Kidney qi or as stagnation in the Bladder channel, which runs down the back and the back of the legs. Local points warm the area; points on the leg clear the channel.",
      id: "Punggung bawah disebut \"rumah Ginjal\". Pegal yang tumpul dan lelah dipandang sebagai qi Ginjal yang lemah atau sumbatan di saluran Kandung Kemih, yang turun di punggung dan belakang kaki. Titik setempat menghangatkan daerah itu; titik di kaki melancarkan salurannya.",
    },
    points: [
      { id: "bl23", kind: "local", why: { en: "The back point of the Kidneys, on the muscles beside the spine at waist level.", id: "Titik punggung untuk Ginjal, pada otot di samping tulang belakang setinggi pinggang." } },
      { id: "bl40", kind: "distal", why: { en: "The classic far point for the back: \"for the back and lumbar region, look to Weizhong\".", id: "Titik jauh klasik untuk punggung: \"untuk punggung dan pinggang, carilah Weizhong\"." } },
      { id: "ki3", kind: "distal", why: { en: "The source point of the Kidney channel, used for a weak, achy lower back.", id: "Titik sumber saluran Ginjal, dipakai untuk punggung bawah yang lemah dan pegal." } },
    ],
    evidence: {
      level: "studied", source: "hsieh2006",
      text: {
        en: "In a randomised trial published in the BMJ (129 people with long-lasting low back pain), six sessions of acupressure from one senior therapist reduced pain and disability more than physical therapy, and the benefit was still there six months later. That was therapist treatment, not self-pressure.",
        id: "Dalam uji acak yang terbit di BMJ (129 orang dengan nyeri punggung bawah menahun), enam sesi akupresur oleh satu terapis senior mengurangi nyeri dan keterbatasan gerak lebih baik daripada fisioterapi, dan manfaatnya masih ada enam bulan kemudian. Itu perawatan oleh terapis, bukan tekanan sendiri.",
      },
    },
    doctor: {
      en: "Get urgent help for back pain with numbness around the groin, loss of bladder or bowel control, or weakness in the legs. See a doctor after a fall, or for pain with fever or unexplained weight loss.",
      id: "Segera cari pertolongan bila nyeri punggung disertai kebas di sekitar selangkangan, tidak bisa menahan kencing atau buang air besar, atau kaki lemah. Periksa ke dokter setelah jatuh, atau bila nyeri disertai demam atau berat badan turun tanpa sebab.",
    },
  },
  {
    id: "period", target: "lowerbelly",
    name: { en: "Period cramps", id: "Nyeri haid" },
    view: {
      en: "\"Where there is no free flow, there is pain.\" Cramps are read as qi and blood stagnating in the lower belly. These points are used to move blood and qi in the pelvis and to warm the lower belly.",
      id: "\"Di mana tidak lancar, di situ nyeri.\" Kram dipandang sebagai qi dan darah yang tersumbat di perut bawah. Titik-titik ini dipakai untuk menggerakkan darah dan qi di panggul dan menghangatkan perut bawah.",
    },
    points: [
      { id: "sp6", kind: "distal", why: { en: "Where the three yin channels of the leg cross; the main point for period problems.", id: "Tempat tiga saluran yin kaki bersilangan; titik utama untuk masalah haid." } },
      { id: "lr3", kind: "distal", why: { en: "Moves stuck Liver qi, which is said to drive cramping pain.", id: "Menggerakkan qi Hati yang tersumbat, yang dikatakan memicu nyeri kram." } },
      { id: "cv6", kind: "local", why: { en: "Lies over the lower belly: gentle pressure or a warm hand.", id: "Terletak di atas perut bawah: tekanan lembut atau tangan yang hangat." } },
    ],
    evidence: {
      level: "mixed", source: "smith2016",
      text: {
        en: "A Cochrane review concluded there is not enough good-quality evidence to say whether acupressure helps period pain. Some small trials reported less pain.",
        id: "Tinjauan Cochrane menyimpulkan belum cukup bukti bermutu untuk memastikan apakah akupresur membantu nyeri haid. Beberapa uji kecil melaporkan nyeri berkurang.",
      },
    },
    doctor: {
      en: "See a doctor for very heavy bleeding, pain that is new or getting worse, pain between periods, or fever. Do not use these points if you might be pregnant.",
      id: "Periksa ke dokter bila perdarahan sangat banyak, nyeri baru atau makin berat, nyeri di luar masa haid, atau demam. Jangan pakai titik-titik ini bila mungkin hamil.",
    },
  },
  {
    id: "digestion", target: "stomach",
    name: { en: "Indigestion and bloating", id: "Begah dan kembung" },
    view: {
      en: "The Spleen and Stomach turn food into qi. When they are weak or overloaded, food \"sits\" and the belly feels full and bloated. These points strengthen the pair and get things moving.",
      id: "Limpa dan Lambung mengubah makanan menjadi qi. Bila lemah atau kelebihan beban, makanan \"mengendap\" dan perut terasa penuh dan kembung. Titik-titik ini menguatkan keduanya dan melancarkan gerakannya.",
    },
    points: [
      { id: "st36", kind: "distal", why: { en: "The best-known point for digestion: \"for the belly, keep Zusanli\".", id: "Titik pencernaan paling terkenal: \"untuk perut, peganglah Zusanli\"." } },
      { id: "cv12", kind: "local", why: { en: "The front point of the Stomach, directly over it.", id: "Titik depan Lambung, tepat di atasnya." } },
      { id: "pc6", kind: "distal", why: { en: "Opens the chest and upper belly; used for fullness and queasiness.", id: "Melapangkan dada dan perut atas; dipakai untuk rasa penuh dan mual." } },
    ],
    evidence: {
      level: "traditional", source: "song2015",
      text: {
        en: "Mostly traditional use: research on finger pressure for indigestion is limited.",
        id: "Sebagian besar berdasarkan tradisi: penelitian tentang tekanan jari untuk begah masih terbatas.",
      },
    },
    doctor: {
      en: "See a doctor for black or bloody stools, trouble swallowing, vomiting that will not stop, weight loss without trying, or severe pain. Pressure in the chest can be the heart: treat it as an emergency.",
      id: "Periksa ke dokter bila tinja hitam atau berdarah, susah menelan, muntah terus-menerus, berat badan turun tanpa sebab, atau nyeri hebat. Rasa tertekan di dada bisa dari jantung: anggap darurat.",
    },
  },
  {
    id: "constipation", target: "lowerbelly",
    name: { en: "Constipation", id: "Sembelit" },
    view: {
      en: "The Large Intestine needs qi to push and fluids to moisten. Constipation is read as qi that is stuck, or as dryness and heat in the bowel. These points move qi through the belly.",
      id: "Usus Besar butuh qi untuk mendorong dan cairan untuk melembapkan. Sembelit dipandang sebagai qi yang tersumbat, atau kering dan panas di usus. Titik-titik ini menggerakkan qi di perut.",
    },
    points: [
      { id: "st25", kind: "local", why: { en: "The front point of the Large Intestine, beside the navel.", id: "Titik depan Usus Besar, di samping pusar." } },
      { id: "te6", kind: "distal", why: { en: "The traditional far point for constipation, said to move qi through the trunk.", id: "Titik jauh tradisional untuk sembelit, dikatakan menggerakkan qi di batang tubuh." } },
      { id: "cv6", kind: "local", why: { en: "Strengthens qi in the lower belly so the bowel can push.", id: "Menguatkan qi di perut bawah agar usus bisa mendorong." } },
    ],
    evidence: {
      level: "traditional", source: "song2015",
      text: {
        en: "Mostly traditional use: research on these points for constipation is limited. Water, fibre and movement come first.",
        id: "Sebagian besar berdasarkan tradisi: penelitian tentang titik-titik ini untuk sembelit masih terbatas. Air, serat, dan gerak tetap yang utama.",
      },
    },
    doctor: {
      en: "See a doctor for blood in the stool, severe belly pain, vomiting, weight loss, or a change in bowel habit that lasts more than two weeks.",
      id: "Periksa ke dokter bila ada darah di tinja, nyeri perut hebat, muntah, berat badan turun, atau perubahan pola buang air besar lebih dari dua minggu.",
    },
  },
  {
    id: "nose", target: "nose",
    name: { en: "Stuffy nose", id: "Hidung tersumbat" },
    view: {
      en: "The nose is \"the opening of the Lung\". A blocked nose is read as wind lodged in the channels of the face. Local points open the nasal passages; the hand point clears the face.",
      id: "Hidung adalah \"gerbang Paru\". Hidung tersumbat dipandang sebagai angin yang bersarang di saluran wajah. Titik setempat membuka rongga hidung; titik di tangan membersihkan wajah.",
    },
    points: [
      { id: "li20", kind: "local", why: { en: "\"Welcome Fragrance\": the point beside the nostrils, named for bringing back the sense of smell.", id: "\"Sambut Harum\": titik di samping lubang hidung, dinamai karena mengembalikan penciuman." } },
      { id: "yintang", kind: "local", why: { en: "For pressure felt at the root of the nose.", id: "Untuk rasa tertekan di pangkal hidung." } },
      { id: "bl2", kind: "local", why: { en: "For pressure above the eyes and in the forehead.", id: "Untuk rasa tertekan di atas mata dan di dahi." } },
      { id: "li4", kind: "distal", why: { en: "The far point for everything on the face.", id: "Titik jauh untuk semua keluhan di wajah." } },
    ],
    evidence: {
      level: "traditional", source: "song2015",
      text: {
        en: "Mostly traditional use: research on finger pressure for a blocked nose is limited.",
        id: "Sebagian besar berdasarkan tradisi: penelitian tentang tekanan jari untuk hidung tersumbat masih terbatas.",
      },
    },
    doctor: {
      en: "See a doctor if it lasts more than ten days, or comes with a high fever, strong pain in the face, or swelling around the eyes.",
      id: "Periksa ke dokter bila berlangsung lebih dari sepuluh hari, atau disertai demam tinggi, nyeri hebat di wajah, atau bengkak di sekitar mata.",
    },
  },
  {
    id: "eyes", target: "eyes",
    name: { en: "Tired eyes", id: "Mata lelah" },
    view: {
      en: "\"The Liver opens into the eyes.\" Long hours at a screen are said to use up the blood that nourishes them. Points around the eye socket move qi and blood locally; the neck point brings more up to the head.",
      id: "\"Hati bermuara di mata.\" Berjam-jam di depan layar dikatakan menguras darah yang menutrisi mata. Titik di sekitar rongga mata menggerakkan qi dan darah setempat; titik di leher membawa lebih banyak ke kepala.",
    },
    points: [
      { id: "bl2", kind: "local", why: { en: "On the inner end of the eyebrow; part of the eye exercises taught in Chinese schools.", id: "Di ujung dalam alis; bagian dari senam mata yang diajarkan di sekolah-sekolah Tiongkok." } },
      { id: "taiyang", kind: "local", why: { en: "For ache around the outer eye and temples.", id: "Untuk pegal di sekitar mata bagian luar dan pelipis." } },
      { id: "gb20", kind: "local", why: { en: "Traditionally said to \"brighten the eyes\"; also loosens the neck that stiffens at a screen.", id: "Secara tradisi dikatakan \"mencerahkan mata\"; juga mengendurkan leher yang kaku di depan layar." } },
    ],
    evidence: {
      level: "traditional", source: "song2015",
      text: {
        en: "Mostly traditional use: research on finger pressure for tired eyes is limited. Looking away from the screen regularly matters more.",
        id: "Sebagian besar berdasarkan tradisi: penelitian tentang tekanan jari untuk mata lelah masih terbatas. Rutin mengalihkan pandangan dari layar lebih penting.",
      },
    },
    doctor: {
      en: "Get urgent help for sudden loss or change of vision, eye pain, a red painful eye, or new flashes and floaters.",
      id: "Segera cari pertolongan bila penglihatan mendadak hilang atau berubah, mata nyeri, mata merah dan sakit, atau muncul kilatan dan bintik melayang baru.",
    },
  },
  {
    id: "fatigue", target: "whole",
    name: { en: "Low energy", id: "Lemas dan kurang tenaga" },
    view: {
      en: "Qi is made from food by the Spleen and Stomach and stored below the navel. Tiredness is read as too little qi, or qi that does not rise to the head. These points are the classic \"tonics\".",
      id: "Qi dibuat dari makanan oleh Limpa dan Lambung dan disimpan di bawah pusar. Lemas dipandang sebagai qi yang kurang, atau qi yang tidak naik ke kepala. Titik-titik ini adalah \"tonik\" klasik.",
    },
    points: [
      { id: "st36", kind: "distal", why: { en: "The best-known strengthening point: it supports the organs that make qi from food.", id: "Titik penguat paling terkenal: menopang organ yang membuat qi dari makanan." } },
      { id: "cv6", kind: "local", why: { en: "\"Sea of Qi\": where the body's qi is said to be stored.", id: "\"Lautan Qi\": tempat qi tubuh dikatakan disimpan." } },
      { id: "gv20", kind: "local", why: { en: "On the crown, where the yang channels meet; used to lift energy and clear a heavy head.", id: "Di ubun-ubun, tempat saluran yang bertemu; dipakai untuk mengangkat energi dan menjernihkan kepala yang berat." } },
    ],
    evidence: {
      level: "studied", source: "zick2016",
      text: {
        en: "In a randomised trial in JAMA Oncology, breast cancer survivors who did daily self-acupressure had less persistent fatigue than those on usual care. It has not been tested the same way for everyday tiredness.",
        id: "Dalam uji acak di JAMA Oncology, penyintas kanker payudara yang melakukan akupresur mandiri setiap hari mengalami kelelahan menetap yang lebih ringan daripada perawatan biasa. Ini belum diuji dengan cara yang sama untuk lelah sehari-hari.",
      },
    },
    doctor: {
      en: "See a doctor if tiredness lasts for weeks without a clear reason, or comes with breathlessness, weight loss, heavy periods or low mood.",
      id: "Periksa ke dokter bila lemas berlangsung berminggu-minggu tanpa sebab jelas, atau disertai sesak, berat badan turun, haid banyak, atau suasana hati murung.",
    },
  },
  {
    id: "cold", target: "nose",
    name: { en: "Common cold and scratchy throat", id: "Masuk angin dan tenggorokan gatal" },
    view: {
      en: "A cold is read as wind entering through the skin and the back of the neck and troubling the Lung. These points are used to \"release the exterior\": to open the surface and push the wind back out.",
      id: "Pilek dipandang sebagai angin yang masuk lewat kulit dan tengkuk lalu mengganggu Paru. Titik-titik ini dipakai untuk \"melepaskan permukaan\": membuka permukaan tubuh dan mendorong angin keluar.",
    },
    points: [
      { id: "li4", kind: "distal", why: { en: "Paired with LU7 as the standard pair for the first day of a cold.", id: "Dipasangkan dengan LU7 sebagai pasangan baku untuk hari pertama pilek." } },
      { id: "lu7", kind: "distal", why: { en: "On the Lung channel; the command point for the head and the back of the neck.", id: "Di saluran Paru; titik utama untuk kepala dan tengkuk." } },
      { id: "li11", kind: "distal", why: { en: "Used to clear heat: a sore, hot throat or a slight fever.", id: "Dipakai untuk meredakan panas: tenggorokan yang sakit dan panas atau demam ringan." } },
      { id: "gb20", kind: "local", why: { en: "\"Wind Pool\": where wind is said to enter, at the base of the skull.", id: "\"Kolam Angin\": tempat angin dikatakan masuk, di dasar tengkorak." } },
    ],
    evidence: {
      level: "traditional", source: "song2015",
      text: {
        en: "Traditional use only: Tekan found no good trial showing that finger pressure shortens a cold. Rest and fluids come first.",
        id: "Hanya berdasarkan tradisi: Tekan tidak menemukan uji yang baik yang menunjukkan tekanan jari mempersingkat pilek. Istirahat dan minum tetap yang utama.",
      },
    },
    doctor: {
      en: "See a doctor for trouble breathing, chest pain, a fever above 39 °C or lasting more than three days, or symptoms beyond ten days.",
      id: "Periksa ke dokter bila sesak napas, nyeri dada, demam di atas 39 °C atau lebih dari tiga hari, atau gejala lebih dari sepuluh hari.",
    },
  },
];

// Shown before the first session and under the i button.
export const SAFETY = {
  en: [
    "This is a self-care guide, not medical advice. It does not diagnose or replace treatment.",
    "Press firmly but never to the point of pain. A dull ache is normal; sharp pain means stop.",
    "Do not press on broken skin, bruises, swelling, varicose veins, or a recent injury or operation.",
    "Pregnant: skip the points marked \"not in pregnancy\" and ask your midwife or doctor first.",
    "On blood thinners, or living with a heart condition, cancer or a bleeding disorder: check with your doctor first.",
    "If the problem is severe, new, or not getting better, see a doctor.",
  ],
  id: [
    "Ini panduan perawatan diri, bukan nasihat medis. Tidak mendiagnosis dan tidak menggantikan pengobatan.",
    "Tekan mantap tapi jangan sampai sakit. Rasa pegal itu wajar; nyeri tajam berarti berhenti.",
    "Jangan menekan kulit yang luka, memar, bengkak, varises, atau bekas cedera atau operasi baru.",
    "Hamil: lewati titik bertanda \"jangan saat hamil\" dan tanyakan dulu ke bidan atau dokter.",
    "Minum pengencer darah, atau punya penyakit jantung, kanker, atau gangguan perdarahan: tanyakan dokter dulu.",
    "Bila keluhan berat, baru muncul, atau tidak membaik, periksakan ke dokter.",
  ],
};
