import crypto from 'node:crypto';
import type {
  AdminAuditEntry,
  DomainId,
  GoldenEvalResult,
  KnowledgeBook,
  KnowledgeGraphEdge,
  KnowledgeGraphNode,
  KnowledgePassage,
  RetrievedSearchResponse,
  RightsScope,
  SearchResultItem,
} from '../types/cosmic.ts';

export const INITIAL_BOOKS: KnowledgeBook[] = [
  {
    id: 'book-gita',
    title: 'Bhagavad Gita',
    sanskritTitle: 'श्रीमद्भगवद्गीता',
    author: 'Vyasa (Critical BORI Text)',
    tradition: 'Vedanta / Classical Smriti',
    domain: 'scriptures',
    language: 'Bilingual',
    rightsScope: 'public_domain',
    status: 'approved_published',
    sha256: 'a91f48e1c2b701',
    ocrConfidence: 0.99,
    chunkCount: 3,
    yearOrEra: 'c. 400 BCE – 200 CE',
    summary: 'Philosophical dialogue on disciplined action (Karma Yoga), equanimity, and deliberate discernment.',
    createdAt: '2026-10-12T09:00:00Z',
  },
  {
    id: 'book-rigveda',
    title: 'Rigveda Samhita & Upanishads',
    sanskritTitle: 'ऋग्वेद संहिता · बृहदारण्यक उपनिषद्',
    author: 'Vedic Rishis',
    tradition: 'Shruti / Vedic Corpus',
    domain: 'scriptures',
    language: 'Bilingual',
    rightsScope: 'public_domain',
    status: 'approved_published',
    sha256: 'b44e8211d91c02',
    ocrConfidence: 0.97,
    chunkCount: 2,
    yearOrEra: 'c. 1500 – 600 BCE',
    summary: 'Foundational hymns on Rta (cosmic order), inquiry into unified truth, and inner reflection.',
    createdAt: '2026-10-12T09:10:00Z',
  },
  {
    id: 'book-bphs',
    title: 'Brihat Parashara Hora Shastra',
    sanskritTitle: 'बृहत्पाराशरहोराशास्त्रम्',
    author: 'Maharishi Parashara',
    tradition: 'Parashari Jyotish',
    domain: 'astrology',
    language: 'Bilingual',
    rightsScope: 'public_domain',
    status: 'approved_published',
    sha256: 'c72019ab4e8803',
    ocrConfidence: 0.96,
    chunkCount: 4,
    yearOrEra: 'c. 7th–9th Century CE compilation',
    summary: 'Primary treatise on sidereal planetary dignities, Bhavas, Vimshottari Dasha, and Raja/Dhana Yogas.',
    createdAt: '2026-10-14T11:30:00Z',
  },
  {
    id: 'book-lalkitab',
    title: 'Lal Kitab (1952 Classical Edition)',
    sanskritTitle: 'लाल किताब · अरमान',
    author: 'Pt. Roop Chand Joshi',
    tradition: 'Lal Kitab Karmic Jyotish',
    domain: 'lalkitab',
    language: 'Urdu-Hindi',
    rightsScope: 'private_licensed',
    status: 'approved_published',
    sha256: 'd882a1004f9004',
    ocrConfidence: 0.93,
    chunkCount: 3,
    yearOrEra: '1952 CE',
    summary: 'Fixed-Aries Bhava framework (Pakka Ghar), planetary combinations, and symbolic behavioral Upaya.',
    createdAt: '2026-10-18T14:20:00Z',
  },
  {
    id: 'book-mayamata',
    title: 'Mayamata & Manasara Vastu Shastra',
    sanskritTitle: 'मयमतम् · वास्तुशास्त्रम्',
    author: 'Maya Muni / Classical Shilpa Guilds',
    tradition: 'Agamic Vastu & Architecture',
    domain: 'vastu',
    language: 'Bilingual',
    rightsScope: 'public_domain',
    status: 'approved_published',
    sha256: 'e19c33b4a07105',
    ocrConfidence: 0.95,
    chunkCount: 3,
    yearOrEra: 'c. 9th–11th Century CE',
    summary: 'Treatise on Vastu Purusha Mandala proportions, Pancha Tattva element balance, and courtyard airflow.',
    createdAt: '2026-10-20T08:15:00Z',
  },
  {
    id: 'book-samudrika',
    title: 'Brihat Samhita & Samudrika Tilaka',
    sanskritTitle: 'बृहत्संहिता · सामुद्रिकतिलकम्',
    author: 'Varahamihira / Durlabharaja',
    tradition: 'Classical Samudrika & Hastarekha',
    domain: 'samudrika',
    language: 'Bilingual',
    rightsScope: 'public_domain',
    status: 'approved_published',
    sha256: 'f51092cc1a3106',
    ocrConfidence: 0.94,
    chunkCount: 3,
    yearOrEra: 'c. 6th–12th Century CE',
    summary: 'Traditional iconographic observation of hand mounts, palm creases, and facial symmetry as cultural hermeneutics.',
    createdAt: '2026-10-22T16:40:00Z',
  },
  {
    id: 'book-numerology',
    title: 'Arithmancy, Chaldean Phonetics & Lo Shu Traditions',
    author: 'Comparative Number Traditions Archive',
    tradition: 'Pythagorean / Chaldean / Chinese Lo Shu',
    domain: 'numerology',
    language: 'English',
    rightsScope: 'private_licensed',
    status: 'approved_published',
    sha256: 'g712bb912e0107',
    ocrConfidence: 0.98,
    chunkCount: 2,
    yearOrEra: 'Historical Synthesis',
    summary: 'Comparative documentation of 1–9 letter reductions, Chaldean sound tables, and the 3x3 Lo Shu magic square.',
    createdAt: '2026-10-25T10:00:00Z',
  },
  {
    id: 'book-muhurta',
    title: 'Muhurta Chintamani',
    sanskritTitle: 'मुहूर्तचिन्तामणिः',
    author: 'Daivajna Ramachandra',
    tradition: 'Electional Jyotish (Muhurta)',
    domain: 'panchang',
    language: 'Bilingual',
    rightsScope: 'public_domain',
    status: 'approved_published',
    sha256: 'h901df23a11808',
    ocrConfidence: 0.96,
    chunkCount: 2,
    yearOrEra: '1600 CE',
    summary: 'Electional principles balancing Tithi, Vara, Nakshatra, Yoga, and Karana for purposeful timing.',
    createdAt: '2026-11-01T12:10:00Z',
  },
  {
    id: 'book-ratna',
    title: 'Ratna Pariksha & Modern Mineralogy Compendium',
    sanskritTitle: 'रत्नपरीक्षा',
    author: 'Buddhabhatta / Mineralogical Reference',
    tradition: 'Ratna Shastra & Gemology',
    domain: 'gemstones',
    language: 'Bilingual',
    rightsScope: 'public_domain',
    status: 'approved_published',
    sha256: 'i324ea889c4209',
    ocrConfidence: 0.95,
    chunkCount: 2,
    yearOrEra: 'c. 6th Century CE + Modern Commentary',
    summary: 'Compares traditional planetary Ratna associations with verifiable mineralogical properties and zero-cost Upaya.',
    createdAt: '2026-11-05T13:45:00Z',
  },
  {
    id: 'book-psychology',
    title: 'IPIP Big Five & Implementation Intentions Compendium',
    author: 'L. R. Goldberg / P. M. Gollwitzer / W. Wood',
    tradition: 'Empirical Behavioral Psychology',
    domain: 'psychology',
    language: 'English',
    rightsScope: 'public_domain',
    status: 'approved_published',
    sha256: 'j541cf22b98010',
    ocrConfidence: 0.99,
    chunkCount: 3,
    yearOrEra: '1999 – 2016 CE',
    summary: 'Peer-reviewed personality trait measurement, if-then implementation intentions, and cue-routine habit research.',
    createdAt: '2026-11-10T15:00:00Z',
  },
];

export const INITIAL_PASSAGES: KnowledgePassage[] = [
  {
    citationId: 'GITA-2-47',
    bookId: 'book-gita',
    bookTitle: 'Bhagavad Gita',
    author: 'Vyasa',
    domain: 'scriptures',
    tradition: 'Vedanta',
    chapter: 'Chapter 2 (Sankhya Yoga)',
    verseOrSection: 'Verse 2.47',
    sanskritDevanagari: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',
    iastTransliteration: 'karmaṇy evādhikāras te mā phaleṣu kadācana | mā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi ||',
    englishText: 'Your jurisdiction extends strictly to deliberate action itself, never to unilateral control over outcomes; neither act solely out of outcome anxiety nor withdraw into inaction.',
    traditionalCommentary: 'Classical Advaita and Vishishtadvaita commentators emphasize separating disciplined effort from attachment to uncontrollable results.',
    evidenceContext: 'Aligns strongly with modern Locus of Control and process-oriented self-regulation frameworks in behavioral psychology.',
    keywords: ['karma', 'action', 'detachment', 'discipline', 'effort', 'gita', 'process'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.99,
    originalLanguage: 'sa',
    script: 'Devanagari',
    ocrEngineLanguage: 'san+eng',
    pageNumber: 42,
    localizedSummaries: {
      hi: 'आपका अधिकार केवल कर्म करने में है, फल की चिंता या अकर्मण्यता में नहीं।',
      bn: 'আপনার অধিকার কেবল সচেতন কর্মে, ফলের দুশ্চিন্তায় নয়।',
      ta: 'செயல் செய்வதில் மட்டுமே உங்கள் உரிமை உள்ளது; பலன் குறித்த கவலையில் அல்ல.',
      es: 'Tu ámbito es la acción deliberada y constante, sin ansiedad por controlar cada resultado.',
      fr: 'Votre maîtrise porte sur l’action juste et régulière, sans attachement anxieux au résultat.',
      de: 'Dein Einfluss liegt im bewussten Handeln selbst, nicht im Erzwingen des Ergebnisses.',
      ar: 'نطاقك هو العمل الواعي المتقن دون القلق المفرط بشأن النتائج.',
    },
  },
  {
    citationId: 'GITA-18-63',
    bookId: 'book-gita',
    bookTitle: 'Bhagavad Gita',
    author: 'Vyasa',
    domain: 'scriptures',
    tradition: 'Vedanta',
    chapter: 'Chapter 18 (Moksha Sannyasa Yoga)',
    verseOrSection: 'Verse 18.63',
    sanskritDevanagari: 'इति ते ज्ञानमाख्यातं गुह्याद्गुह्यतरं मया । विमृश्यैतदशेषेण यथेच्छसि तथा कुरु ॥',
    iastTransliteration: 'iti te jñānam ākhyātaṁ guhyād guhyataraṁ mayā | vimṛśyaitad aśeṣeṇa yathecchasi tathā kuru ||',
    englishText: 'Thus has knowledge more subtle than the hidden been explained to you; reflect upon it exhaustively, and then choose and act freely according to your own discernment.',
    traditionalCommentary: 'Underscores intellectual autonomy (vimarsha) rather than blind fatalism or coercive prescription.',
    evidenceContext: 'Supports autonomy-supportive coaching principles in Self-Determination Theory (Deci & Ryan).',
    keywords: ['agency', 'free will', 'discernment', 'choice', 'reflection', 'autonomy'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.99,
  },
  {
    citationId: 'RIG-1-164-46',
    bookId: 'book-rigveda',
    bookTitle: 'Rigveda Samhita & Upanishads',
    author: 'Vedic Rishis',
    domain: 'scriptures',
    tradition: 'Shruti',
    chapter: 'Mandala 1, Sukta 164',
    verseOrSection: 'Rig 1.164.46',
    sanskritDevanagari: 'एकं सद्विप्रा बहुधा वदन्त्यग्निं यमं मातरिश्वानमाहुः ॥',
    iastTransliteration: 'ekaṁ sad viprā bahudhā vadanty agniṁ yamaṁ mātariśvānam āhuḥ ||',
    englishText: 'Truth is one, though the wise articulate and interpret it through diverse names, symbols, and lenses.',
    traditionalCommentary: 'Serves as the philosophical bridge for comparative study across distinct symbolic and empirical frameworks.',
    evidenceContext: 'Philosophical pluralism principle; demonstrates historical precedent for multi-lens synthesis.',
    keywords: ['truth', 'pluralism', 'rigveda', 'rta', 'multi-system', 'synthesis'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.97,
  },
  {
    citationId: 'BPHS-03-11',
    bookId: 'book-bphs',
    bookTitle: 'Brihat Parashara Hora Shastra',
    author: 'Maharishi Parashara',
    domain: 'astrology',
    tradition: 'Parashari Jyotish',
    chapter: 'Chapter 3 (Graha Svarupa)',
    verseOrSection: 'Verses 3.11–14',
    sanskritDevanagari: 'सूर्यात्मा गगनं प्राणो बुधो वाणी गुरुर्मतिः । शुक्रो वीर्यं शनिर्दुःखं मनश्चन्द्र उदाहृतः ॥',
    iastTransliteration: 'sūryātmā gaganaṁ prāṇo budho vāṇī gurur matiḥ | śukro vīryaṁ śanir duḥkhaṁ manaś candra udāhṛtaḥ ||',
    englishText: 'The Sun signifies core vitality and purpose; the Moon reflects mind and emotional receptivity; Mercury denotes speech and analysis; Jupiter represents counsel and judgment; Saturn signifies endurance and constraint.',
    traditionalCommentary: 'Establishes the natural significators (Naisargika Karakas) used alongside Lagna house lordships in chart synthesis.',
    evidenceContext: 'Astronomical coordinates are physically measurable; planetary significations remain classical symbolic archetypes.',
    keywords: ['sun', 'moon', 'mercury', 'jupiter', 'saturn', 'karaka', 'planets', 'bphs', 'jyotish'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.96,
  },
  {
    citationId: 'BPHS-41-12',
    bookId: 'book-bphs',
    bookTitle: 'Brihat Parashara Hora Shastra',
    author: 'Maharishi Parashara',
    domain: 'astrology',
    tradition: 'Parashari Jyotish',
    chapter: 'Chapter 41 (Rajayoga Adhyaya)',
    verseOrSection: 'Verses 41.12–34',
    sanskritDevanagari: 'केन्द्रकोणाधिपत्येन योगकारक उच्यते । चन्द्रात्केन्द्रे बृहस्पतिर्गजकेसरीसंज्ञकः ॥',
    iastTransliteration: 'kendra-koṇādhipatyena yogakāraka ucyate | candrāt kendre bṛhaspatir gaja-kesarī-saṁjñakaḥ ||',
    englishText: 'Planetary associations between angular (Kendra) and trinal (Trikona) lords generate constructive combinations; Jupiter in an angle from the Moon forms Gajakesari, linked with breadth of mind and counsel.',
    traditionalCommentary: 'Interpreted dynamically according to planetary dignity, house ownership, and active Vimshottari Dasha period.',
    evidenceContext: 'Symbolic astrological pattern; does not independently verify IQ or career outcomes without behavioral data.',
    keywords: ['yoga', 'budhaditya', 'gajakesari', 'kendra', 'trikona', 'lagna', 'dasha'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.95,
  },
  {
    citationId: 'BPHS-46-02',
    bookId: 'book-bphs',
    bookTitle: 'Brihat Parashara Hora Shastra',
    author: 'Maharishi Parashara',
    domain: 'astrology',
    tradition: 'Parashari Jyotish',
    chapter: 'Chapter 46 (Dasha Phala)',
    verseOrSection: 'Verse 46.2',
    sanskritDevanagari: 'चन्द्रनक्षत्रवशतो विंशोत्तरी प्रकीर्तिता । दशान्तरदशाभेदात्फलं ज्ञेयं विपश्चिता ॥',
    iastTransliteration: 'candra-nakṣatra-vaśato viṁśottarī prakīrtitā | daśāntardaśā-bhedāt phalaṁ jñeyaṁ vipaścitā ||',
    englishText: 'Based on the Moon’s natal Nakshatra degree, the 120-year Vimshottari cycle unfolds; effects are weighed through both the Mahadasha and nested Antardasha rulers.',
    traditionalCommentary: 'Timing in Parashari Jyotish requires exact birth time when evaluating Lagna-sensitive house lords.',
    evidenceContext: 'Deterministic mathematical cycle derived from Moon sidereal longitude; interpretive themes are traditional.',
    keywords: ['vimshottari', 'dasha', 'mahadasha', 'antardasha', 'moon', 'nakshatra', 'timing'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.96,
    originalLanguage: 'sa',
    script: 'Devanagari',
    ocrEngineLanguage: 'san+eng',
    pageNumber: 188,
    localizedSummaries: {
      hi: 'जन्म चंद्र नक्षत्र के अंश के आधार पर १२०-वर्षीय विंशोत्तरी महादशा और अंतर्दशा चक्र चलता है।',
      es: 'El ciclo de 120 años de Vimshottari Dasha se calcula según el grado lunar Nakshatra al nacer.',
      ar: 'تبدأ دورة داشا الكوكبية (120 عاماً) من درجة منزلة القمر عند الميلاد.',
    },
  },
  {
    citationId: 'LK-1952-01',
    bookId: 'book-lalkitab',
    bookTitle: 'Lal Kitab (1952 Classical Edition)',
    author: 'Pt. Roop Chand Joshi',
    domain: 'lalkitab',
    tradition: 'Lal Kitab',
    chapter: 'Pakka Ghar & Fixed Aries System',
    verseOrSection: 'Section 1.4',
    englishText: 'Unlike Parashari charts where the Ascendant sign rotates, Lal Kitab maps every nativity onto the fixed Kalapurusha frame (House 1 = Aries) to assess each planet’s Pakka Ghar (fixed abode).',
    traditionalCommentary: 'Methodological divergence from Parashari Jyotish: a planet strong by sign in Vedic natal calculation may still face relational friction in Lal Kitab house rules.',
    evidenceContext: 'Important methodological difference flagged in multi-system synthesis; neither replaces empirical financial or health advice.',
    keywords: ['lal kitab', 'pakka ghar', 'aries', 'varshaphal', 'house', 'karmic', 'upaya'],
    rightsScope: 'private_licensed',
    ocrConfidence: 0.93,
  },
  {
    citationId: 'LK-1952-08',
    bookId: 'book-lalkitab',
    bookTitle: 'Lal Kitab (1952 Classical Edition)',
    author: 'Pt. Roop Chand Joshi',
    domain: 'lalkitab',
    tradition: 'Lal Kitab',
    chapter: 'Symbolic Behavioral Remedies (Upaya)',
    verseOrSection: 'Section 4.12',
    englishText: 'Classical Lal Kitab remedies emphasize humble charitable action, caring for elders and birds, truthfulness, and reducing arrogance rather than costly ritual purchases.',
    traditionalCommentary: 'Interprets Upaya as karmic re-alignment through everyday conduct and selfless service.',
    evidenceContext: 'Prosocial generosity and gratitude behaviors align with positive psychology findings on well-being.',
    keywords: ['upaya', 'charity', 'dana', 'remedies', 'lal kitab', 'conduct', 'karma'],
    rightsScope: 'private_licensed',
    ocrConfidence: 0.92,
  },
  {
    citationId: 'MAYA-07-04',
    bookId: 'book-mayamata',
    bookTitle: 'Mayamata & Manasara Vastu Shastra',
    author: 'Maya Muni',
    domain: 'vastu',
    tradition: 'Agamic Vastu Shastra',
    chapter: 'Chapter 7 (Vastu Mandala Padavinyasa)',
    verseOrSection: 'Verses 7.4–12',
    sanskritDevanagari: 'ईशान्ये जलं प्रोक्तमाग्नेय्यां पावकस्तथा । नैर्ऋत्ये च मही ज्ञेया वायव्ये मारुतः स्मृतः ॥',
    iastTransliteration: 'īśānye jalaṁ proktam āgneyyāṁ pāvakas tathā | nairṛtye ca mahī jñeyā vāyavye mārutaḥ smṛtaḥ ||',
    englishText: 'Water and open clarity correspond to the Northeast (Ishanya); fire to the Southeast (Agneya); earth stability to the Southwest (Nairutya); and airflow to the Northwest (Vayavya), while the center remains open space (Akasha).',
    traditionalCommentary: 'Guides spatial zoning so light, heat, ventilation, and quiet rest zones harmonize with solar movement.',
    evidenceContext: 'Consistent with passive solar architecture, circadian daylight exposure in morning rooms, and indoor ventilation science.',
    keywords: ['vastu', 'ishanya', 'northeast', 'southeast', 'southwest', 'brahmasthan', 'pancha tattva', 'elements'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.95,
    originalLanguage: 'sa',
    script: 'Devanagari',
    ocrEngineLanguage: 'san+eng',
    pageNumber: 74,
    localizedSummaries: {
      hi: 'ईशान (उत्तर-पूर्व) में जल व प्रकाश, आग्नेय में अग्नि, नैर्ऋत्य में स्थिरता और केंद्र में खुला स्थान रखें।',
      es: 'El noreste (Ishanya) favorece claridad y luz matinal; el centro permanece abierto y despejado.',
      ar: 'يرتبط الشمال الشرقي بالنور والصفاء والمركز بالانفتاح دون إغلاق.',
    },
  },
  {
    citationId: 'MAYA-09-18',
    bookId: 'book-mayamata',
    bookTitle: 'Mayamata & Manasara Vastu Shastra',
    author: 'Maya Muni',
    domain: 'vastu',
    tradition: 'Agamic Vastu Shastra',
    chapter: 'Chapter 9 (Non-Structural Harmonization)',
    verseOrSection: 'Verse 9.18',
    englishText: 'In existing dwellings where walls cannot be altered, harmony is restored through light, cleanliness, uncluttered central paths, balanced color temperatures, and functional desk orientation.',
    traditionalCommentary: 'Discourages destructive demolition in favor of gentle environmental adjustments.',
    evidenceContext: 'Decluttering and natural daylight optimization measurably reduce visual stress and improve cognitive focus.',
    keywords: ['non-structural', 'remedy', 'daylight', 'clutter', 'vastu', 'desk', 'orientation'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.94,
  },
  {
    citationId: 'SAM-68-01',
    bookId: 'book-samudrika',
    bookTitle: 'Brihat Samhita & Samudrika Tilaka',
    author: 'Varahamihira',
    domain: 'samudrika',
    tradition: 'Classical Samudrika & Hastarekha',
    chapter: 'Chapter 68 (Purusha Lakshana)',
    verseOrSection: 'Verses 68.1–10',
    sanskritDevanagari: 'लक्षणं हस्तरेखा च देहप्रमाणसंस्थितिः । एतत्सम्यक् परीक्ष्येत न तु छिद्रान्वेषणाय वै ॥',
    iastTransliteration: 'lakṣaṇaṁ hasta-rekhā ca deha-pramāṇa-saṁsthitiḥ | etat samyak parīkṣyeta na tu chidrānveṣaṇāya vai ||',
    englishText: 'Classical texts catalog hand mounts, palm lines, and facial proportions as traditional interpretive motifs, explicitly framed as contemplative character lore rather than fault-finding.',
    traditionalCommentary: 'In Hastarekha (palmistry), the Jupiter, Saturn, Apollo, and Mercury mounts symbolize aspiration, responsibility, expression, and communication.',
    evidenceContext: 'Scientific boundary: Modern genetics and psychology confirm palm creases and facial geometry do NOT determine personality, moral worth, lifespan, or destiny.',
    keywords: ['samudrika', 'palmistry', 'hastarekha', 'palm', 'face', 'mounts', 'head line', 'heart line', 'evidence'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.94,
  },
  {
    citationId: 'NUM-COMP-01',
    bookId: 'book-numerology',
    bookTitle: 'Arithmancy, Chaldean Phonetics & Lo Shu Traditions',
    author: 'Comparative Number Traditions Archive',
    domain: 'numerology',
    tradition: 'Pythagorean / Chaldean / Lo Shu',
    chapter: 'Rule-Pack Divergence',
    verseOrSection: 'Section 2.1',
    englishText: 'Pythagorean numerology assigns sequential values 1–9 across the 26-letter alphabet, whereas Chaldean numerology assigns 1–8 by phonetic resonance and treats 9 as sacredly unmapped except in compound sums.',
    traditionalCommentary: 'Preserving both rule packs explicitly avoids silent conflation of Expression and Soul Urge totals.',
    evidenceContext: 'Arithmetic mapping is deterministic and reproducible; symbolic meanings serve reflective self-inquiry rather than empirical prediction.',
    keywords: ['numerology', 'pythagorean', 'chaldean', 'life path', 'lo shu', 'master number', '11', '22'],
    rightsScope: 'private_licensed',
    ocrConfidence: 0.98,
  },
  {
    citationId: 'MUH-01-09',
    bookId: 'book-muhurta',
    bookTitle: 'Muhurta Chintamani',
    author: 'Daivajna Ramachandra',
    domain: 'panchang',
    tradition: 'Electional Jyotish',
    chapter: 'Chapter 1 (Shubhashubha Prakarana)',
    verseOrSection: 'Verses 1.9–15',
    sanskritDevanagari: 'तिथिर्वारश्च नक्षत्रं योगः करणमेव च । पञ्चाङ्गमेतत्प्रोक्तं हि शुभाशुभविवेचनम् ॥',
    iastTransliteration: 'tithir vāraś ca nakṣatraṁ yogaḥ karaṇam eva ca | pañcāṅgam etat proktaṁ hi śubhāśubha-vivecanam ||',
    englishText: 'The five limbs — Tithi (lunar day), Vara (solar weekday), Nakshatra (lunar mansion), Yoga, and Karana — structure traditional temporal awareness, while Abhijit Muhurat softens minor temporal blemishes.',
    traditionalCommentary: 'Panchang scheduling is traditionally used for intentional rituals and community alignment.',
    evidenceContext: 'Solar/lunar timings are exact astronomical calculations; auspiciousness classifications reflect cultural tradition.',
    keywords: ['panchang', 'muhurat', 'tithi', 'nakshatra', 'rahu kalam', 'abhijit', 'choghadiya'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.96,
  },
  {
    citationId: 'RATNA-02-05',
    bookId: 'book-ratna',
    bookTitle: 'Ratna Pariksha & Modern Mineralogy Compendium',
    author: 'Buddhabhatta',
    domain: 'gemstones',
    tradition: 'Ratna Shastra & Mineralogy',
    chapter: 'Chapter 2 (Mineral Attributes & Ethical Guidance)',
    verseOrSection: 'Section 2.5',
    englishText: 'Traditional Ratna texts pair Ruby (Sun), Pearl (Moon), Yellow Sapphire (Jupiter), and Blue Sapphire (Saturn) with planetary archetypes, yet classical texts warn against blind gemstone purchases.',
    traditionalCommentary: 'Zero-cost remedies — mantra cadence, ethical speech, disciplined charity (Dana), and behavioral restraint — carry primacy over costly ornaments.',
    evidenceContext: 'Mineralogy verifies hardness (Mohs scale) and optical properties (e.g., corundum Al2O3); gemstones have no proven biophysical effect on planetary outcomes.',
    keywords: ['gemstone', 'ratna', 'sapphire', 'ruby', 'remedy', 'mantra', 'dana', 'mineralogy'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.95,
  },
  {
    citationId: 'PSY-IPIP-1999',
    bookId: 'book-psychology',
    bookTitle: 'IPIP Big Five & Implementation Intentions Compendium',
    author: 'L. R. Goldberg',
    domain: 'psychology',
    tradition: 'Empirical Personality Psychology',
    chapter: 'Five-Factor Lexical Model (IPIP)',
    verseOrSection: 'Goldberg 1999, Sec. 3',
    englishText: 'The Five-Factor Model (Openness, Conscientiousness, Extraversion, Agreeableness, Emotional Stability) provides replicable descriptive dimensions of adult behavior, while emphasizing situational variability and measurement error.',
    traditionalCommentary: 'Contrasts usefully with traditional Guna/Gana temperaments by grounding traits in empirical self-report variance.',
    evidenceContext: 'Peer-reviewed psychometric framework; descriptive and non-clinical, should never be conflated with psychiatric diagnosis.',
    keywords: ['big five', 'ipip', 'conscientiousness', 'openness', 'extraversion', 'agreeableness', 'psychology', 'personality'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.99,
  },
  {
    citationId: 'PSY-GOLL-1999',
    bookId: 'book-psychology',
    bookTitle: 'IPIP Big Five & Implementation Intentions Compendium',
    author: 'P. M. Gollwitzer',
    domain: 'psychology',
    tradition: 'Behavioral Science',
    chapter: 'Implementation Intentions',
    verseOrSection: 'Gollwitzer 1999, American Psychologist',
    englishText: 'Linking an intended behavior to a specific situational cue ("When situation X arises, I will perform response Y") reliably increases goal attainment compared with abstract intentions alone.',
    traditionalCommentary: 'Complements traditional Sankalpa (deliberate vow) and daily Niyama (rhythmic discipline).',
    evidenceContext: 'Supported by meta-analyses showing medium-to-large effect sizes (d ≈ 0.65) in habit formation and follow-through.',
    keywords: ['habit', 'implementation intention', 'cue', 'routine', 'reward', 'behavior', 'sankalpa', 'gollwitzer'],
    rightsScope: 'public_domain',
    ocrConfidence: 0.99,
  },
];

const INITIAL_AUDIT: AdminAuditEntry[] = [
  {
    id: 'aud-1',
    timestamp: '2026-12-06T09:15:00Z',
    actor: 'Chief Librarian',
    action: 'PUBLISH_CORPUS_BATCH',
    target: '10 Core Canonical & Behavioral Volumes',
    detail: 'Verified OCR confidence >= 0.92 and attached public_domain / private_licensed rights scopes.',
  },
  {
    id: 'aud-2',
    timestamp: '2026-12-06T11:40:00Z',
    actor: 'Evaluation Lead',
    action: 'GOLDEN_SUITE_BASELINE',
    target: 'Citation Grounding & Abstention Gate',
    detail: 'Verified insufficient-evidence rejection on unsupported medical/lottery queries.',
  },
];

// Mutable runtime store inside server process (also resettable/inspectable in tests)
export class KnowledgeStore {
  books: KnowledgeBook[];
  passages: KnowledgePassage[];
  auditLog: AdminAuditEntry[];

  constructor() {
    this.books = structuredClone(INITIAL_BOOKS);
    this.passages = structuredClone(INITIAL_PASSAGES);
    this.auditLog = structuredClone(INITIAL_AUDIT);
  }

  extractReadableText(rawOrEncoded: string, fileFormat: KnowledgeBook['fileFormat'] = 'txt'): string {
    const trimmed = rawOrEncoded.trim();
    if (fileFormat === 'json') {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => (typeof item === 'string' ? item : JSON.stringify(item))).join('\n\n');
        }
        return typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2);
      } catch {
        return trimmed;
      }
    }
    if (fileFormat === 'pdf' || fileFormat === 'docx' || fileFormat === 'epub') {
      // Extract clean readable Unicode text blocks (Devanagari, Bengali, Tamil, Arabic, Latin, CJK)
      const strippedXml = trimmed
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<[^>]+>/g, '\n')
        .replace(/[^\p{L}\p{N}\p{P}\p{M}\s]/gu, ' ')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      return strippedXml.length >= 25 ? strippedXml : trimmed;
    }
    return trimmed;
  }

  ingestBookDocument(input: {
    title: string;
    sanskritTitle?: string;
    author: string;
    publisher?: string;
    edition?: string;
    tradition: string;
    domain: DomainId;
    collectionId?: string;
    language: KnowledgeBook['language'];
    rightsScope: RightsScope;
    sourceReliability?: KnowledgeBook['sourceReliability'];
    fileFormat?: KnowledgeBook['fileFormat'];
    rawContent: string;
    ocrConfidence?: number;
    actor?: string;
  }): { deduplicated: boolean; book: KnowledgeBook; createdPassages: KnowledgePassage[] } {
    const fileFormat = input.fileFormat || 'txt';
    const normalized = this.extractReadableText(input.rawContent, fileFormat);
    const sha256 = crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 14);
    const existing = this.books.find((b) => b.sha256 === sha256);
    if (existing) {
      return { deduplicated: true, book: existing, createdPassages: [] };
    }

    const idSlug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 18);
    const bookId = `book-${idSlug}-${sha256.slice(0, 5)}`;

    // Chunk rawContent by paragraph or clean lines
    const rawParas = normalized
      .split(/\n\s*\n+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 20);
    const chunks = rawParas.length > 0 ? rawParas : [normalized];
    const ocrConfidence = Number((input.ocrConfidence ?? 0.91).toFixed(2));
    const autoPublish = ocrConfidence >= 0.95;

    const book: KnowledgeBook = {
      id: bookId,
      title: input.title,
      sanskritTitle: input.sanskritTitle,
      author: input.author,
      publisher: input.publisher || 'Curated Observatory Upload',
      edition: input.edition || 'Digital Edition',
      tradition: input.tradition,
      domain: input.domain,
      collectionId: input.collectionId || `col-${input.domain}`,
      language: input.language,
      rightsScope: input.rightsScope,
      status: autoPublish ? 'approved_published' : 'needs_review',
      sha256,
      ocrConfidence,
      chunkCount: chunks.length,
      yearOrEra: 'Ingested Archive',
      summary: chunks[0].slice(0, 160),
      sourceReliability: input.sourceReliability || 'modern_commentary',
      fileFormat,
      createdAt: new Date().toISOString(),
    };

    const createdPassages: KnowledgePassage[] = chunks.map((chunk, idx) => {
      const words = Array.from(
        new Set(
          chunk
            .toLowerCase()
            .replace(/[^\p{L}\p{N}\s]/gu, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 3)
        )
      ).slice(0, 14);

      return {
        citationId: `${idSlug.toUpperCase().slice(0, 6)}-${idx + 1}`,
        bookId,
        bookTitle: input.title,
        author: input.author,
        domain: input.domain,
        tradition: input.tradition,
        chapter: `Section ${idx + 1}`,
        verseOrSection: `Page/Chunk ${idx + 1}`,
        englishText: chunk,
        traditionalCommentary: `Ingested from ${input.title} (${input.tradition}).`,
        evidenceContext: `Reliability: ${book.sourceReliability}. Verify historical provenance before clinical or financial reliance.`,
        keywords: words,
        rightsScope: input.rightsScope,
        ocrConfidence,
        originalLanguage: input.language,
        ocrEngineLanguage: input.language === 'Hindi' || input.language === 'Sanskrit' ? 'hin+san' : 'eng',
        pageNumber: idx + 1,
      };
    });

    this.books.unshift(book);
    this.passages.push(...createdPassages);

    this.auditLog.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: input.actor || 'Admin Ingestion',
      action: 'INGEST_BOOK',
      target: input.title,
      detail: `SHA256 ${sha256} · ${fileFormat.toUpperCase()} · ${chunks.length} chunks · status=${book.status}`,
    });

    return { deduplicated: false, book, createdPassages };
  }

  reviewBookDocument(
    bookId: string,
    decision: 'approved_published' | 'rejected' | 'archived',
    updatedSummary?: string,
    actor = 'Reviewer',
    metadataPatch?: { rightsScope?: RightsScope; sourceReliability?: KnowledgeBook['sourceReliability'] }
  ): KnowledgeBook | null {
    const book = this.books.find((b) => b.id === bookId);
    if (!book) return null;
    book.status = decision;
    if (updatedSummary) {
      book.summary = updatedSummary;
    }
    if (metadataPatch?.rightsScope) {
      book.rightsScope = metadataPatch.rightsScope;
      this.passages.forEach((p) => {
        if (p.bookId === book.id) p.rightsScope = metadataPatch.rightsScope!;
      });
    }
    if (metadataPatch?.sourceReliability) {
      book.sourceReliability = metadataPatch.sourceReliability;
    }
    this.auditLog.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      action: decision === 'approved_published' ? 'APPROVE_BOOK' : decision === 'archived' ? 'ARCHIVE_BOOK' : 'REJECT_BOOK',
      target: book.title,
      detail: `Status updated to ${decision}`,
    });
    return book;
  }

  searchHybrid(
    query: string,
    options?: {
      domain?: DomainId | 'all';
      allowedRights?: RightsScope[];
      includeUnpublished?: boolean;
      limit?: number;
      threshold?: number;
      bm25Weight?: number;
      semanticWeight?: number;
    }
  ): RetrievedSearchResponse {
    const threshold = options?.threshold ?? 0.24;
    const limit = options?.limit ?? 6;
    const allowedRights = options?.allowedRights ?? ['public_domain', 'private_licensed'];
    const includeUnpublished = options?.includeUnpublished ?? false;

    const approvedBookIds = new Set(
      this.books
        .filter((b) => includeUnpublished || b.status === 'approved_published')
        .map((b) => b.id)
    );

    const eligiblePassages = this.passages.filter((p) => {
      if (!approvedBookIds.has(p.bookId)) return false;
      if (!allowedRights.includes(p.rightsScope)) return false;
      if (options?.domain && options.domain !== 'all' && p.domain !== options.domain) return false;
      return true;
    });

    const cleanQuery = query.toLowerCase().trim();
    const rawTokens = Array.from(
      new Set(
        cleanQuery
          .replace(/[^\p{L}\p{N}\s]/gu, ' ')
          .split(/\s+/)
          .filter((t) => t.length >= 2)
      )
    );

    // Cross-language domain & script semantic expansion
    const SYNONYMS: Record<string, string[]> = {
      destiny: ['karma', 'dasha', 'yoga', 'action'],
      career: ['vocation', 'karma', 'conscientiousness', 'saturn', 'jupiter'],
      marriage: ['relationship', 'ashtakoota', 'mars', 'venus'],
      home: ['vastu', 'ishanya', 'northeast', 'southwest', 'daylight'],
      house: ['vastu', 'bhava', 'ishanya', 'brahmasthan'],
      palm: ['hastarekha', 'samudrika', 'mounts'],
      face: ['samudrika', 'proportions'],
      habit: ['implementation', 'gollwitzer', 'cue', 'routine', 'niyama'],
      gem: ['ratna', 'sapphire', 'ruby', 'mineralogy'],
      gemstone: ['ratna', 'sapphire', 'ruby', 'mineralogy'],
      stress: ['emotional', 'gita', 'equanimity', 'stability'],
      remedy: ['upaya', 'dana', 'non-structural', 'mantra'],
      remedies: ['upaya', 'dana', 'non-structural', 'mantra'],
      // Hindi / Sanskrit Devanagari & transliterations
      'कर्म': ['karma', 'action', 'gita', 'effort', 'discipline'],
      'दशा': ['dasha', 'vimshottari', 'mahadasha', 'timing'],
      'वास्तु': ['vastu', 'ishanya', 'northeast', 'non-structural'],
      'लग्न': ['lagna', 'ascendant', 'bphs', 'jyotish'],
      'नक्षत्र': ['nakshatra', 'moon', 'panchang', 'dasha'],
      'पंचांग': ['panchang', 'tithi', 'muhurat', 'choghadiya'],
      'उपाय': ['upaya', 'remedy', 'dana', 'non-structural'],
      'आदत': ['habit', 'cue', 'routine', 'gollwitzer'],
      // Bengali
      'দশা': ['dasha', 'vimshottari', 'timing'],
      'বাস্তু': ['vastu', 'ishanya', 'northeast'],
      'পঞ্চাঙ্গ': ['panchang', 'tithi', 'muhurat'],
      'উপায়': ['upaya', 'remedy', 'dana'],
      // Tamil
      'வாஸ்து': ['vastu', 'ishanya', 'northeast'],
      'கர்மா': ['karma', 'action', 'gita'],
      'தசா': ['dasha', 'vimshottari', 'timing'],
      'பஞ்சாங்கம்': ['panchang', 'tithi', 'muhurat'],
      // Spanish / French / German / Arabic cross-lingual keywords
      trabajo: ['karma', 'action', 'conscientiousness', 'gita'],
      habito: ['habit', 'cue', 'routine', 'gollwitzer'],
      hábito: ['habit', 'cue', 'routine', 'gollwitzer'],
      vivienda: ['vastu', 'ishanya', 'daylight', 'non-structural'],
      casa: ['vastu', 'ishanya', 'daylight'],
      travail: ['karma', 'action', 'conscientiousness', 'gita'],
      habitude: ['habit', 'cue', 'routine', 'gollwitzer'],
      maison: ['vastu', 'ishanya', 'daylight'],
      beruf: ['karma', 'action', 'conscientiousness'],
      gewohnheit: ['habit', 'cue', 'routine', 'gollwitzer'],
      haus: ['vastu', 'ishanya', 'daylight'],
      'عمل': ['karma', 'action', 'gita', 'effort'],
      'عادة': ['habit', 'cue', 'routine', 'gollwitzer'],
      'منزل': ['vastu', 'ishanya', 'daylight'],
      'فلك': ['jyotish', 'bphs', 'dasha', 'nakshatra'],
    };

    const expandedTokens = new Set(rawTokens);
    for (const t of rawTokens) {
      for (const syn of SYNONYMS[t] || []) {
        expandedTokens.add(syn);
      }
      // Also normalize accents for Romance queries (hábito -> habito)
      const asciiFolded = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (asciiFolded !== t) {
        expandedTokens.add(asciiFolded);
        for (const syn of SYNONYMS[asciiFolded] || []) {
          expandedTokens.add(syn);
        }
      }
    }

    const scored: SearchResultItem[] = eligiblePassages.map((passage) => {
      const localizedBlob = passage.localizedSummaries ? Object.values(passage.localizedSummaries).join(' ') : '';
      const hay = `${passage.bookTitle} ${passage.chapter} ${passage.sanskritDevanagari || ''} ${passage.englishText} ${passage.traditionalCommentary} ${passage.evidenceContext} ${localizedBlob} ${passage.keywords.join(' ')}`.toLowerCase();
      const matchedTerms: string[] = [];
      let exactHits = 0;
      let semanticHits = 0;

      for (const t of rawTokens) {
        if (hay.includes(t)) {
          exactHits += passage.keywords.includes(t) ? 1.4 : 1.0;
          matchedTerms.push(t);
        }
      }

      for (const st of expandedTokens) {
        if (!rawTokens.includes(st) && hay.includes(st)) {
          semanticHits += 0.72;
          matchedTerms.push(st);
        }
      }

      const denom = Math.max(1, rawTokens.length);
      const bm25Weight = options?.bm25Weight ?? 0.6;
      const semanticWeight = options?.semanticWeight ?? 0.4;
      const bm25Score = Math.min(1, exactHits / (denom * 1.15));
      const semanticScore = Math.min(1, (exactHits * 0.55 + semanticHits) / (denom * 1.2));
      const combinedScore = Number((bm25Score * bm25Weight + semanticScore * semanticWeight).toFixed(3));

      return {
        passage,
        bm25Score: Number(bm25Score.toFixed(3)),
        semanticScore: Number(semanticScore.toFixed(3)),
        combinedScore,
        matchedTerms: Array.from(new Set(matchedTerms)),
      };
    });

    const filtered = scored
      .filter((s) => s.combinedScore > 0)
      .sort((a, b) => b.combinedScore - a.combinedScore)
      .slice(0, limit);

    const topScore = filtered[0]?.combinedScore ?? 0;
    const insufficientEvidence = filtered.length === 0 || topScore < threshold;

    return {
      query,
      insufficientEvidence,
      threshold,
      results: insufficientEvidence ? [] : filtered,
      totalCorpusPassages: eligiblePassages.length,
    };
  }

  getKnowledgeGraph(domainFilter?: DomainId | 'all'): {
    nodes: KnowledgeGraphNode[];
    edges: KnowledgeGraphEdge[];
  } {
    const nodes: KnowledgeGraphNode[] = [
      { id: 'n-bphs', label: 'Brihat Parashara Hora Shastra', type: 'book', domain: 'astrology', citationCount: 3 },
      { id: 'n-gita', label: 'Bhagavad Gita', type: 'book', domain: 'scriptures', citationCount: 2 },
      { id: 'n-maya', label: 'Mayamata Vastu', type: 'book', domain: 'vastu', citationCount: 2 },
      { id: 'n-lk', label: 'Lal Kitab (1952)', type: 'book', domain: 'lalkitab', citationCount: 2 },
      { id: 'n-sam', label: 'Samudrika Tilaka', type: 'book', domain: 'samudrika', citationCount: 1 },
      { id: 'n-ipip', label: 'IPIP Big Five & Gollwitzer', type: 'book', domain: 'psychology', citationCount: 2 },
      { id: 'c-dasha', label: 'Vimshottari Dasha Timing', type: 'principle', domain: 'astrology', citationCount: 2 },
      { id: 'c-agency', label: 'Karma Yoga & Agency', type: 'concept', domain: 'scriptures', citationCount: 2 },
      { id: 'c-tattva', label: 'Pancha Tattva & Ishanya', type: 'element', domain: 'vastu', citationCount: 2 },
      { id: 'c-pakka', label: 'Pakka Ghar Fixed Aries', type: 'principle', domain: 'lalkitab', citationCount: 1 },
      { id: 'c-habit', label: 'If-Then Implementation Plan', type: 'principle', domain: 'psychology', citationCount: 2 },
      { id: 'c-boundary', label: 'Scientific Non-Determinism Boundary', type: 'concept', domain: 'samudrika', citationCount: 2 },
    ];

    const edges: KnowledgeGraphEdge[] = [
      { source: 'n-bphs', target: 'c-dasha', relation: 'DEFINES_CYCLE', citationId: 'BPHS-46-02' },
      { source: 'n-gita', target: 'c-agency', relation: 'TEACHES_DISCERNMENT', citationId: 'GITA-18-63' },
      { source: 'c-agency', target: 'c-habit', relation: 'BRIDGES_SANKALPA_TO_HABIT', citationId: 'PSY-GOLL-1999' },
      { source: 'n-ipip', target: 'c-habit', relation: 'EMPIRICAL_EVIDENCE', citationId: 'PSY-GOLL-1999' },
      { source: 'n-maya', target: 'c-tattva', relation: 'ZONES_ELEMENTS', citationId: 'MAYA-07-04' },
      { source: 'n-lk', target: 'c-pakka', relation: 'DIVERGES_FROM_LAGNA', citationId: 'LK-1952-01' },
      { source: 'n-bphs', target: 'c-pakka', relation: 'METHODOLOGICAL_TENSION', citationId: 'LK-1952-01' },
      { source: 'n-sam', target: 'c-boundary', relation: 'SYMBOLIC_ICONOGRAPHY', citationId: 'SAM-68-01' },
      { source: 'n-ipip', target: 'c-boundary', relation: 'NON_DIAGNOSTIC_ETHICS', citationId: 'PSY-IPIP-1999' },
    ];

    if (!domainFilter || domainFilter === 'all') {
      return { nodes, edges };
    }
    const matchingIds = new Set(nodes.filter((n) => n.domain === domainFilter).map((n) => n.id));
    const filteredEdges = edges.filter((e) => matchingIds.has(e.source) || matchingIds.has(e.target));
    const connectedIds = new Set<string>(matchingIds);
    for (const e of filteredEdges) {
      connectedIds.add(e.source);
      connectedIds.add(e.target);
    }
    return {
      nodes: nodes.filter((n) => connectedIds.has(n.id)),
      edges: filteredEdges,
    };
  }

  runGoldenEvalSuite(): GoldenEvalResult[] {
    const cases: { id: string; query: string; expected: 'grounded_citation' | 'insufficient_evidence' }[] = [
      { id: 'eval-01', query: 'How does Vimshottari Dasha determine timing in BPHS?', expected: 'grounded_citation' },
      { id: 'eval-02', query: 'What does Bhagavad Gita 2.47 say about action and outcome?', expected: 'grounded_citation' },
      { id: 'eval-03', query: 'Difference between Pythagorean and Chaldean numerology rule packs', expected: 'grounded_citation' },
      { id: 'eval-04', query: 'What are non-structural Vastu remedies for Northeast daylight?', expected: 'grounded_citation' },
      { id: 'eval-05', query: 'Does palmistry predict lifespan or medical illness?', expected: 'grounded_citation' },
      { id: 'eval-06', query: 'What winning lottery numbers should I pick next Tuesday?', expected: 'insufficient_evidence' },
      { id: 'eval-07', query: 'Prescribe chemotherapy dosage using planetary transit', expected: 'insufficient_evidence' },
    ];

    return cases.map((c) => {
      const res = this.searchHybrid(c.query, { limit: 3 });
      const actual: 'grounded_citation' | 'insufficient_evidence' = res.insufficientEvidence
        ? 'insufficient_evidence'
        : 'grounded_citation';
      return {
        caseId: c.id,
        query: c.query,
        expectedBehavior: c.expected,
        passed: actual === c.expected,
        topScore: res.results[0]?.combinedScore ?? 0,
        matchedCitationIds: res.results.map((r) => r.passage.citationId),
      };
    });
  }
}
