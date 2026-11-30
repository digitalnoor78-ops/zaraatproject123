import { localizeCrop, localizeDisease } from '../data/urduContent';
import type {
  Crop,
  CropCalendarEntry,
  DiseaseGuide,
  KnowledgeArticle,
  LanguageCode,
  ManagementTopic,
} from '../types/zaraa';

export interface OfflineKnowledgeBundle {
  crops: Crop[];
  diseases: DiseaseGuide[];
  articles: KnowledgeArticle[];
  cropCalendar: CropCalendarEntry[];
  waterTopics: ManagementTopic[];
  fertilizerTopics: ManagementTopic[];
  cropManagementTopics: ManagementTopic[];
}

const CROP_SYNONYMS: Array<{ id: string; terms: string[] }> = [
  { id: 'wheat-gandum', terms: ['wheat', 'gandum', 'گندم', 'rabi', 'rust', 'kongi'] },
  { id: 'rice-chawal', terms: ['rice', 'chawal', 'paddy', 'dhan', 'دھان', 'چاول', 'zinc', 'basmati'] },
  { id: 'cotton-kapas', terms: ['cotton', 'kapas', 'کپاس', 'curl', 'clcv', 'whitefly', 'makhi', 'مکھی', 'bollworm'] },
  { id: 'maize-makai', terms: ['maize', 'makai', 'corn', 'مکئی', 'ridge', 'kheli', 'spring maize'] },
  { id: 'sugarcane-ganna', terms: ['sugarcane', 'ganna', 'گنا', 'ratoon', 'earthing', 'setts'] },
];

export function answerQuestionOffline(
  rawQuery: string,
  language: LanguageCode,
  bundle: OfflineKnowledgeBundle
): string {
  const q = rawQuery.trim();
  const ql = q.toLowerCase();
  const isUr = language === 'ur' || /[\u0600-\u06FF]/.test(q);

  // Detect crop focus from query
  const matchedCropHint = CROP_SYNONYMS.find((entry) =>
    entry.terms.some((t) => ql.includes(t))
  );
  const rawCrop =
    (matchedCropHint &&
      bundle.crops.find(
        (c) => c.id === matchedCropHint.id || c.slug === matchedCropHint.id
      )) ||
    bundle.crops.find(
      (c) =>
        ql.includes(c.name.toLowerCase()) ||
        ql.includes((c.localName || '').toLowerCase())
    );

  // Detect intent focus
  const asksSowing = /sow|plant|time|window|seed|kasht|boai|kaشت|بوائی|بیج|وقت/.test(ql);
  const asksWater = /water|irrigat|paani|pani|drip|aapashi|آبپاشی|پانی|ریگیشن/.test(ql);
  const asksFertilizer = /fertiliz|urea|dap|potash|zinc|npk|khad|کھاد|یوریا|زنک|ڈی اے پی/.test(ql);
  const asksDisease = /disease|pest|virus|curl|rust|fung|blight|insect|spray|bimari|keera|بیماری|کیڑے|وائرس|سپرے|علاج/.test(ql);
  const asksHarvest = /harvest|yield|katai|پیداوار|کٹائی/.test(ql);

  // 1. Check direct disease guide match first if asking about diseases/pests
  if (asksDisease) {
    const matchedDiseaseRaw = bundle.diseases.find((d) => {
      const ld = localizeDisease(d, true);
      const hay = `${d.name} ${d.crop} ${d.symptoms} ${ld.name} ${ld.crop} ${ld.symptoms}`.toLowerCase();
      return (
        hay.includes(ql) ||
        (matchedCropHint && d.crop.toLowerCase().includes(matchedCropHint.id.split('-')[0])) ||
        ['rust', 'curl', 'whitefly', 'borer', 'blight', 'wilt', 'kongi', 'وائرس', 'مکھی'].some(
          (kw) => ql.includes(kw) && hay.includes(kw)
        )
      );
    });

    if (matchedDiseaseRaw) {
      const d = localizeDisease(matchedDiseaseRaw, isUr);
      return isUr
        ? `📵 آف لائن زرعی گائیڈ — ${d.name} (${d.crop})\n\n• علامات: ${d.symptoms}\n• وجوہات: ${d.causes}\n• احتیاط: ${d.prevention}\n• علاج: ${d.treatment}`
        : `Offline Guide — ${d.name} (${d.crop})\n\n• Symptoms: ${d.symptoms}\n• Causes: ${d.causes}\n• Prevention: ${d.prevention}\n• Treatment: ${d.treatment}`;
    }
  }

  // 2. Match specific crop
  if (rawCrop) {
    const c = localizeCrop(rawCrop, isUr);
    if (asksSowing) {
      return isUr
        ? `📵 آف لائن گائیڈ — ${c.name} کی کاشت اور بیج:\n\n• بوائی کا وقت: ${c.sowingSeason}\n• بیج کا انتخاب: ${c.seedSelection}\n• زمین کی تیاری: ${c.landPreparation}`
        : `Offline Guide — ${c.name} Sowing & Seed:\n\n• Sowing Window: ${c.sowingSeason}\n• Seed Selection: ${c.seedSelection}\n• Land Prep: ${c.landPreparation}`;
    }
    if (asksWater) {
      return isUr
        ? `📵 آف لائن گائیڈ — ${c.name} کی آبپاشی:\n\n• شیڈول: ${c.irrigationSchedule}\n• اہم مشورہ: ${c.farmerTips}`
        : `Offline Guide — ${c.name} Irrigation:\n\n• Schedule: ${c.irrigationSchedule}\n• Tip: ${c.farmerTips}`;
    }
    if (asksFertilizer) {
      return isUr
        ? `📵 آف لائن گائیڈ — ${c.name} کے لیے کھاد:\n\n• کھاد کا استعمال: ${c.fertilizerInfo}\n• زمین: ${c.soilRequirements}`
        : `Offline Guide — ${c.name} Fertilizer Plan:\n\n• Nutrition: ${c.fertilizerInfo}\n• Soil: ${c.soilRequirements}`;
    }
    if (asksDisease) {
      return isUr
        ? `📵 آف لائن گائیڈ — ${c.name} کی بیماریاں اور بچاؤ:\n\n• عام بیماریاں: ${c.commonPestsDiseases}\n• بچاؤ: ${c.diseasePrevention}`
        : `Offline Guide — ${c.name} Pest & Disease Control:\n\n• Common Issues: ${c.commonPestsDiseases}\n• Prevention: ${c.diseasePrevention}`;
    }
    if (asksHarvest) {
      return isUr
        ? `📵 آف لائن گائیڈ — ${c.name} کی کٹائی:\n\n• کٹائی کا وقت: ${c.harvestingInfo}\n• مدت: ${c.growingDuration}`
        : `Offline Guide — ${c.name} Harvesting:\n\n• Harvest Timing: ${c.harvestingInfo}\n• Duration: ${c.growingDuration}`;
    }
    return isUr
      ? `📵 آف لائن گائیڈ — ${c.name} (${c.season}):\n\n• تعارف: ${c.introduction}\n• بوائی: ${c.sowingSeason}\n• آبپاشی: ${c.irrigationSchedule}\n• کھاد: ${c.fertilizerInfo}`
      : `Offline Guide — ${c.name} (${c.season}):\n\n• Overview: ${c.introduction}\n• Sowing: ${c.sowingSeason}\n• Irrigation: ${c.irrigationSchedule}\n• Fertilizer: ${c.fertilizerInfo}`;
  }

  // 3. Topic-level match across Water, Fertilizer, Crop Management, Articles, Calendar
  if (asksWater && bundle.waterTopics.length > 0) {
    const top = bundle.waterTopics.slice(0, 2);
    return isUr
      ? `📵 آف لائن پانی کا انتظام گائیڈ:\n\n${top.map((x) => `• ${x.summary}`).join('\n')}\n\nتفصیل کے لیے مینو میں "پانی کا انتظام" کھولیں۔`
      : `Offline Water Management Guide:\n\n${top.map((x) => `• ${x.title}: ${x.summary}`).join('\n')}`;
  }

  if (asksFertilizer && bundle.fertilizerTopics.length > 0) {
    const top = bundle.fertilizerTopics.slice(0, 2);
    return isUr
      ? `📵 آف لائن کھاد کا انتظام گائیڈ:\n\n${top.map((x) => `• ${x.summary}`).join('\n')}\n\nدرست مقدار معلوم کرنے کے لیے آف لائن "بیج اور کھاد کیلکولیٹر" استعمال کریں۔`
      : `Offline Fertilizer Guide:\n\n${top.map((x) => `• ${x.title}: ${x.summary}`).join('\n')}\n\nYou can also open the Seed & Fertilizer Calculator offline.`;
  }

  // 4. Keyword search in knowledge articles & calendar
  const words = ql.split(/\s+/).filter((w) => w.length >= 3);
  if (words.length > 0) {
    const articleHit = bundle.articles.find((a) => {
      const hay = `${a.title} ${a.titleUrdu} ${a.excerpt} ${a.content} ${a.contentUrdu}`.toLowerCase();
      return words.some((w) => hay.includes(w));
    });
    if (articleHit) {
      return isUr
        ? `📵 آف لائن مضمون — ${articleHit.titleUrdu || articleHit.title}:\n\n${(articleHit.contentUrdu || articleHit.content).slice(0, 360)}...`
        : `Offline Article — ${articleHit.title}:\n\n${articleHit.excerpt}\n\n${articleHit.content.slice(0, 320)}...`;
    }

    const calHit = bundle.cropCalendar.find((e) =>
      words.some((w) => `${e.cropName} ${e.season} ${e.monthlyActivities}`.toLowerCase().includes(w))
    );
    if (calHit) {
      return isUr
        ? `📵 آف لائن فصل کیلنڈر — ${calHit.cropName}:\n• بوائی: ${calHit.sowingPeriod}\n• آبپاشی: ${calHit.irrigationStages}\n• کٹائی: ${calHit.harvestingPeriod}`
        : `Offline Calendar — ${calHit.cropName} (${calHit.season}):\n• Sowing: ${calHit.sowingPeriod}\n• Irrigation: ${calHit.irrigationStages}\n• Harvesting: ${calHit.harvestingPeriod}`;
    }
  }

  // 5. Fallback summary listing offline features
  return isUr
    ? '📵 آپ اس وقت آف لائن ہیں، اس لیے لائیو اے آئی سرور دستیاب نہیں۔ تاہم آپ گندم، چاول، کپاس، مکئی اور گنے کی کاشت، آبپاشی، کھاد یا بیماری کے بارے میں پوچھ سکتے ہیں — یا آف لائن کیلکولیٹر، فصلوں کی لائبریری اور کیلنڈر استعمال کر سکتے ہیں۔'
    : 'Offline Mode: Live cloud AI is currently offline, but I can still answer from cached crop guides! Ask about Wheat, Rice, Cotton, Maize, or Sugarcane (sowing, irrigation, NPK fertilizer, diseases), or open the offline Crop Library, Calendar, and Seed & Fertilizer Calculator.';
}
