import { getLanguageDefinition, normalizeLanguageTag } from '../i18n/languageRegistry.ts';
import type { DomainId, ModularReportSection, ReportSectionId } from '../types/cosmic.ts';

type BaseLang = 'en' | 'hi' | 'bn' | 'ta' | 'es' | 'fr' | 'de' | 'ar';

function baseLang(code?: string): BaseLang {
  const norm = normalizeLanguageTag(code || 'en').split('-')[0];
  if (norm === 'hi' || norm === 'bn' || norm === 'ta' || norm === 'es' || norm === 'fr' || norm === 'de' || norm === 'ar') {
    return norm;
  }
  return 'en';
}

const SECTION_TITLES: Record<ReportSectionId, Record<BaseLang, string>> = {
  executive_summary: {
    en: 'Executive Summary',
    hi: 'कार्यकारी सारांश',
    bn: 'কার্যকরী সারসংক্ষেপ',
    ta: 'நிர்வாகச் சுருக்கம்',
    es: 'Resumen Ejecutivo',
    fr: 'Résumé Exécutif',
    de: 'Zusammenfassung',
    ar: 'الملخص التنفيذي',
  },
  user_profile_inputs: {
    en: 'User Profile & Verified Inputs',
    hi: 'प्रोफ़ाइल एवं सत्यापित विवरण',
    bn: 'প্রোফাইল ও যাচাইকৃত তথ্য',
    ta: 'சுயவிவரம் & சரிபார்க்கப்பட்ட விவரங்கள்',
    es: 'Perfil e Insumos Verificados',
    fr: 'Profil & Données Vérifiées',
    de: 'Profil & Geprüfte Eingaben',
    ar: 'الملف الشخصي والمدخلات المؤكدة',
  },
  main_question: {
    en: 'Main Question & Intent',
    hi: 'मुख्य प्रश्न एवं उद्देश्य',
    bn: 'মূল প্রশ্ন ও উদ্দেশ্য',
    ta: 'முதன்மைக் கேள்வி & நோக்கம்',
    es: 'Pregunta Principal e Intención',
    fr: 'Question Principale & Intention',
    de: 'Hauptfrage & Zielsetzung',
    ar: 'السؤال الرئيسي والهدف',
  },
  relevant_systems: {
    en: 'Relevant Knowledge Systems (Included & Excluded)',
    hi: 'संबद्ध ज्ञान प्रणालियाँ (शामिल और छोड़ी गई)',
    bn: 'সংশ্লিষ্ট জ্ঞান পদ্ধতি (অন্তর্ভুক্ত ও বাদ)',
    ta: 'தொடர்புடைய அறிவு முறைகள் (சேர்க்கப்பட்டவை & தவிர்க்கப்பட்டவை)',
    es: 'Sistemas Relevantes (Incluidos y Excluidos)',
    fr: 'Systèmes Pertinents (Inclus & Exclus)',
    de: 'Relevante Systeme (Ein- & Ausgeschlossen)',
    ar: 'الأنظمة المعرفية ذات الصلة',
  },
  domain_analysis: {
    en: 'Individual Domain Analysis (Separated Lenses)',
    hi: 'पृथक क्षेत्र विश्लेषण',
    bn: 'পৃথক ক্ষেত্র বিশ্লেষণ',
    ta: 'தனிப்பட்ட துறை பகுப்பாய்வு',
    es: 'Análisis por Disciplina (Lentes Separadas)',
    fr: 'Analyse par Domaine (Approches Séparées)',
    de: 'Einzelbereichsanalyse (Getrennte Perspektiven)',
    ar: 'تحليل كل مجال بشكل منفصل',
  },
  cross_domain: {
    en: 'Cross-Domain Observations & Conflicts',
    hi: 'अंतर-प्रणाली निष्कर्ष एवं मतभेद',
    bn: 'আন্তঃ-পদ্ধতি পর্যবেক্ষণ ও পার্থক্য',
    ta: 'பன்முறை அவதானிப்புகள் & வேறுபாடுகள்',
    es: 'Observaciones Cruzadas y Divergencias',
    fr: 'Observations Croisées & Divergences',
    de: 'Systemübergreifende Beobachtungen & Spannungen',
    ar: 'الملاحظات المتقاطعة والاختلافات المنهجية',
  },
  strengths_resources: {
    en: 'Strengths & Resources',
    hi: 'सबल पक्ष एवं संसाधन',
    bn: 'শক্তি ও সম্পদ',
    ta: 'பலங்கள் & வளங்கள்',
    es: 'Fortalezas y Recursos',
    fr: 'Forces & Ressources',
    de: 'Stärken & Ressourcen',
    ar: 'نقاط القوة والموارد',
  },
  challenges_constraints: {
    en: 'Challenges & Constraints',
    hi: 'चुनौतियाँ एवं सीमाएँ',
    bn: 'চ্যালেঞ্জ ও সীমাবদ্ধতা',
    ta: 'சவால்கள் & வரம்புகள்',
    es: 'Retos y Restricciones',
    fr: 'Défis & Contraintes',
    de: 'Herausforderungen & Rahmenbedingungen',
    ar: 'التحديات والقيود العملية',
  },
  current_situation: {
    en: 'Current Situation',
    hi: 'वर्तमान परिस्थिति',
    bn: 'বর্তমান পরিস্থিতি',
    ta: 'தற்போதைய சூழல்',
    es: 'Situación Actual',
    fr: 'Situation Actuelle',
    de: 'Aktuelle Situation',
    ar: 'الوضع الحالي',
  },
  historical_context: {
    en: 'Historical Context (Recorded vs. Calculated)',
    hi: 'ऐतिहासिक संदर्भ (अभिलेखित बनाम गणितीय)',
    bn: 'ঐতিহাসিক প্রেক্ষাপট (নথিভুক্ত বনাম গণনাকৃত)',
    ta: 'வரலாற்றுச் சூழல் (பதிவானவை எதிர் கணக்கீடு)',
    es: 'Contexto Histórico (Registrado vs. Calculado)',
    fr: 'Contexte Historique (Vécu vs Calculé)',
    de: 'Historischer Kontext (Aufgezeichnet vs. Berechnet)',
    ar: 'السياق التاريخي (المسجل مقابل المحسوب)',
  },
  opportunities: {
    en: 'Opportunities',
    hi: 'सकारात्मक अवसर',
    bn: 'সম্ভাবনা ও সুযোগ',
    ta: 'வாய்ப்புகள்',
    es: 'Oportunidades',
    fr: 'Opportunités',
    de: 'Chancen & Möglichkeiten',
    ar: 'الفرص المتاحة',
  },
  risks_limitations: {
    en: 'Potential Risks & Epistemic Limitations',
    hi: 'संभावित जोखिम एवं वैज्ञानिक सीमाएँ',
    bn: 'সম্ভাব্য ঝুঁকি ও সীমাবদ্ধতা',
    ta: 'அபாயங்கள் & அறிவு எல்லைகள்',
    es: 'Riesgos y Límites Epistémicos',
    fr: 'Risques & Limites Épistémiques',
    de: 'Risiken & Erkenntnisgrenzen',
    ar: 'المخاطر والحدود المعرفية',
  },
  short_term_outlook: {
    en: 'Short-Term Outlook (Next 30–90 Days)',
    hi: 'अल्पकालिक दृष्टिकोण (आगामी ३०–९० दिन)',
    bn: 'স্বল্পমেয়াদী দৃষ্টিভঙ্গি (৩০–৯০ দিন)',
    ta: 'குறுகிய காலப் பார்வை (30–90 நாட்கள்)',
    es: 'Perspectiva a Corto Plazo (30–90 Días)',
    fr: 'Perspective à Court Terme (30–90 Jours)',
    de: 'Kurzfristiger Ausblick (30–90 Tage)',
    ar: 'النظرة قصيرة المدى (30–90 يوماً)',
  },
  long_term_outlook: {
    en: 'Long-Term Outlook (1–5 Years)',
    hi: 'दीर्घकालिक दृष्टिकोण (१–५ वर्ष)',
    bn: 'দীর্ঘমেয়াদী দৃষ্টিভঙ্গি (১–৫ বছর)',
    ta: 'நீண்ட காலப் பார்வை (1–5 ஆண்டுகள்)',
    es: 'Perspectiva a Largo Plazo (1–5 Años)',
    fr: 'Perspective à Long Terme (1–5 Ans)',
    de: 'Langfristiger Ausblick (1–5 Jahre)',
    ar: 'النظرة طويلة المدى (1–5 سنوات)',
  },
  recommended_actions: {
    en: 'Recommended Actions (Constraint-Aware)',
    hi: 'अनुशंसित व्यावहारिक कदम',
    bn: 'প্রস্তাবিত বাস্তব পদক্ষেপ',
    ta: 'பரிந்துரைக்கப்பட்ட நடைமுறைப் படிகள்',
    es: 'Acciones Recomendadas',
    fr: 'Actions Recommandées',
    de: 'Empfohlene Schritte',
    ar: 'الإجراءات العملية الموصى بها',
  },
  practical_roadmap: {
    en: 'Practical Roadmap (Phased Execution)',
    hi: 'चरणबद्ध कार्य-योजना',
    bn: 'ধাপভিত্তিক কর্মপরিকল্পনা',
    ta: 'படிப்படியான செயல் திட்டம்',
    es: 'Hoja de Ruta Práctica',
    fr: 'Feuille de Route Pratique',
    de: 'Praktischer Fahrplan',
    ar: 'خارطة الطريق التنفيذية',
  },
  personalized_checklist: {
    en: 'Personalized Checklist',
    hi: 'व्यक्तिगत जाँच-सूची',
    bn: 'ব্যক্তিগত চেকলিস্ট',
    ta: 'தனிப்பயன் சரிபார்ப்புப் பட்டியல்',
    es: 'Lista de Verificación Personal',
    fr: 'Liste de Contrôle Personnelle',
    de: 'Persönliche Checkliste',
    ar: 'قائمة التحقق الشخصية',
  },
  sources_references: {
    en: 'Sources & References',
    hi: 'स्रोत एवं प्रमाणित संदर्भ',
    bn: 'উৎস ও তথ্যসূত্র',
    ta: 'ஆதாரங்கள் & மேற்கோள்கள்',
    es: 'Fuentes y Referencias',
    fr: 'Sources & Références',
    de: 'Quellen & Referenzen',
    ar: 'المصادر والمراجع المعتمدة',
  },
  methodology_uncertainty: {
    en: 'Methodology & Uncertainty Disclosure',
    hi: 'गणना पद्धति एवं अनिश्चितता विवरण',
    bn: 'পদ্ধতি ও অনিশ্চয়তা বিবরণ',
    ta: 'செயல்முறை & நிச்சயமற்ற எல்லைகள்',
    es: 'Metodología y Límites de Incertidumbre',
    fr: 'Méthodologie & Incertitudes',
    de: 'Methodik & Unsicherheitshinweis',
    ar: 'المنهجية وإفصاح الحدود العلمية',
  },
  final_summary: {
    en: 'Final Summary',
    hi: 'अंतिम निष्कर्ष',
    bn: 'চূড়ান্ত সারসংক্ষেপ',
    ta: 'இறுதிச் சுருக்கம்',
    es: 'Conclusión Final',
    fr: 'Synthèse Finale',
    de: 'Schlussfazit',
    ar: 'الخلاصة النهائية',
  },
};

const DOMAIN_TITLES: Record<DomainId, Record<BaseLang, string>> = {
  astrology: {
    en: 'Sidereal Vedic Astrology (Parashari)',
    hi: 'निरयण वैदिक ज्योतिष (पराशरी)',
    bn: 'নিরয়ণ বৈদিক জ্যোতিষ (পরাশরী)',
    ta: 'நிரயன வேத ஜோதிடம் (பராசரி)',
    es: 'Astrología Védica Sideral (Parashari)',
    fr: 'Astrologie Védique Sidérale (Parashari)',
    de: 'Siderische Vedische Astrologie (Parashari)',
    ar: 'التنجيم الفيدي الفلكي (باراشاري)',
  },
  numerology: {
    en: 'Numerology & Lo Shu Matrix',
    hi: 'अंक ज्योतिष एवं लो शु चक्र',
    bn: 'সংখ্যাতত্ত্ব ও লো শু গ্রিড',
    ta: 'எண் கணிதம் & லோ ஷு கட்டம்',
    es: 'Numerología y Cuadrícula Lo Shu',
    fr: 'Numérologie & Grille Lo Shu',
    de: 'Numerologie & Lo-Shu-Matrix',
    ar: 'علم الأعداد ومصفوفة لو شو',
  },
  vastu: {
    en: 'Vastu Shastra & Environmental Alignment',
    hi: 'वास्तु शास्त्र एवं पंचतत्व संतुलन',
    bn: 'বাস্তুশাস্ত্র ও পরিবেশগত ভারসাম্য',
    ta: 'வாஸ்து சாஸ்திரம் & இடவியல் சமநிலை',
    es: 'Vastu Shastra y Armonía Espacial',
    fr: 'Vastu Shastra & Harmonie Spatiale',
    de: 'Vastu Shastra & Raumharmonie',
    ar: 'فاستو شاسترا والتوازن المكاني',
  },
  panchang: {
    en: 'Panchang & Electional Timing',
    hi: 'पंचांग एवं मुहूर्त समय',
    bn: 'পঞ্চাঙ্গ ও মুহূর্ত সময়',
    ta: 'பஞ்சாங்கம் & முகூர்த்த நேரம்',
    es: 'Panchang y Ventanas de Tiempo',
    fr: 'Panchang & Fenêtres Temporelles',
    de: 'Panchang & Tageszeitfenster',
    ar: 'التقويم الفيدي وأوقات التوقيت',
  },
  lalkitab: {
    en: 'Lal Kitab Karmic Frame',
    hi: 'लाल किताब एवं पक्का घर',
    bn: 'লাল কিতাব ও পক্কা ঘর',
    ta: 'லால் கிதாப் & பக்கா கர்',
    es: 'Marco Kármico Lal Kitab',
    fr: 'Cadre Lal Kitab',
    de: 'Lal-Kitab-Rahmen',
    ar: 'إطار لال كتاب العملي',
  },
  palmistry: {
    en: 'Hastarekha (Palmistry) Iconography',
    hi: 'हस्तरेखा सांस्कृतिक प्रतीक',
    bn: 'হস্তরেখা প্রতীকবাদ',
    ta: 'கைரேகை மரபுக் குறியீடுகள்',
    es: 'Iconografía de Quiromancia (Hastarekha)',
    fr: 'Iconographie de Chiromancie',
    de: 'Hastarekha-Ikonografie',
    ar: 'رموز قراءة الكف التقليدية',
  },
  samudrika: {
    en: 'Samudrika Tilaka Cultural Lens',
    hi: 'सामुद्रिक शास्त्र सांस्कृतिक संदर्भ',
    bn: 'সামুদ্রিক শাস্ত্রের সাংস্কৃতিক দৃষ্টি',
    ta: 'சாமுத்ரிகா மரபுப் பார்வை',
    es: 'Lente Cultural Samudrika Tilaka',
    fr: 'Approche Culturelle Samudrika',
    de: 'Samudrika-Kulturperspektive',
    ar: 'المنظور الثقافي لسامودريكا',
  },
  psychology: {
    en: 'Behavioral Psychology (IPIP & Habit Loop)',
    hi: 'व्यावहारिक मनोविज्ञान एवं आदत निर्माण',
    bn: 'আচরণগত মনোবিজ্ঞান ও অভ্যাস পরিকল্পনা',
    ta: 'நடத்தை உளவியல் & பழக்கத் திட்டம்',
    es: 'Psicología Conductual (Big Five y Hábitos)',
    fr: 'Psychologie Comportementale (Big Five & Habitudes)',
    de: 'Verhaltenspsychologie (Big Five & Gewohnheiten)',
    ar: 'علم النفس السلوكي وبناء العادات',
  },
  gemstones: {
    en: 'Ratna Shastra & Ethical Remedies',
    hi: 'रत्न शास्त्र एवं निशुल्क आचरण उपाय',
    bn: 'রত্নশাস্ত্র ও নৈতিক উপায়',
    ta: 'ரத்ன சாஸ்திரம் & நெறிமுறை உபாயம்',
    es: 'Ratna Shastra y Remedios Éticos',
    fr: 'Ratna Shastra & Remèdes Éthiques',
    de: 'Ratna Shastra & Ethische Impulse',
    ar: 'علوم الأحجار والممارسات الأخلاقية',
  },
  scriptures: {
    en: 'Vedic & Philosophical Grounding',
    hi: 'वैदिक एवं दार्शनिक आधार',
    bn: 'বৈদিক ও দার্শনিক ভিত্তি',
    ta: 'வேத & தத்துவ அடிப்படை',
    es: 'Fundamento Védico y Filosófico',
    fr: 'Fondement Védique & Philosophique',
    de: 'Vedische & Philosophische Grundlage',
    ar: 'الأساس الفيدي والفلسفي',
  },
};

export function getLocalizedSectionTitle(sectionId: ReportSectionId, languageCode?: string): string {
  const b = baseLang(languageCode);
  return SECTION_TITLES[sectionId]?.[b] || SECTION_TITLES[sectionId]?.en || sectionId;
}

export function getLocalizedDomainTitle(domain: DomainId, languageCode?: string): string {
  const b = baseLang(languageCode);
  return DOMAIN_TITLES[domain]?.[b] || DOMAIN_TITLES[domain]?.en || domain;
}

export function deterministicTranslateReportFallback(
  title: string,
  summary: string,
  sections: ModularReportSection[] | undefined,
  targetLanguage: string
): { title: string; summary: string; sections?: ModularReportSection[] } {
  const def = getLanguageDefinition(targetLanguage);
  const b = baseLang(def.code);

  const prefixMap: Record<BaseLang, string> = {
    en: '',
    hi: `[${def.nativeName} अनुवाद] `,
    bn: `[${def.nativeName} অনুবাদ] `,
    ta: `[${def.nativeName} மொழிபெயர்ப்பு] `,
    es: `[Traducción al ${def.nativeName}] `,
    fr: `[Traduction en ${def.nativeName}] `,
    de: `[Übersetzung ins ${def.nativeName}] `,
    ar: `[ترجمة إلى ${def.nativeName}] `,
  };

  return {
    title: `${prefixMap[b]}${title}`,
    summary: `${prefixMap[b]}${summary}`,
    sections: sections?.map((s) => ({
      ...s,
      title: getLocalizedSectionTitle(s.id, def.code),
    })),
  };
}
