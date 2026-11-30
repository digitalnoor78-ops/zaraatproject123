import type {
  Announcement,
  Crop,
  CropCalendarEntry,
  CropCategory,
  CropImage,
  DiseaseGuide,
  FarmingVideo,
  KnowledgeArticle,
  ManagementTopic,
  SeasonalInfo,
  WebsiteSettings,
} from '../types/zaraa';

export const ZARAA_IMAGES = {
  hero: '/src/assets/images/hero_hd_farmland_1795589365573.jpg',
  wheat: '/src/assets/images/crop_wheat_gandum_1795502151428.jpg',
  rice: '/src/assets/images/crop_rice_chawal_1795502152269.jpg',
  cotton: '/src/assets/images/crop_cotton_kapas_1795502152265.jpg',
  maize: '/src/assets/images/crop_maize_makai_1795502153435.jpg',
  sugarcane: '/src/assets/images/crop_sugarcane_ganna_1795502153071.jpg',
  irrigation: '/src/assets/images/farming_drip_irrigation_1795502153587.jpg',
  diseaseInspection: '/src/assets/images/farming_disease_inspection_1795502154615.jpg',
};

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    message: 'Rabi Wheat Advisory: Apply first crown-root irrigation 21 days after sowing for stronger tillering.',
    link: '/crops/wheat-gandum',
    enabled: true,
    order: 1,
  },
  {
    id: 'ann-2',
    message: 'ZARAA AI Leaf Diagnostics: Upload a clear crop leaf photo to screen for rust, blight, or leaf curl.',
    link: '/disease-detection',
    enabled: true,
    order: 2,
  },
  {
    id: 'ann-3',
    message: 'Bilingual Urdu & English Voice Guide is ready — ask farming questions hands-free from the field.',
    link: '/voice-guide',
    enabled: true,
    order: 3,
  },
];

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  id: 'main',
  siteName: 'ZARAA',
  tagline: 'Intelligent Crop Care & Practical Field Guidance',
  logoUrl: '',
  logoWidth: 36,
  logoHeight: 36,
  faviconUrl: '',
  heroHeading: 'Grow Smarter. Farm Better. Harvest More.',
  heroSubheading:
    'Your intelligent farming companion. Get AI-powered crop guidance, instant plant disease detection, seasonal farming calendars, irrigation recommendations, and expert agricultural support — all in one place.',
  heroCtaText: 'Explore Crop Library',
  heroCtaLink: '/crops',
  heroImageUrl: ZARAA_IMAGES.hero,
  aboutHeading: 'Built for Real Fields, Grounded in Agronomy',
  aboutContent:
    'ZARAA bridges practical regional agriculture with modern artificial intelligence. From soil preparation and certified seed selection to drip irrigation planning and early leaf disease identification, every guide is structured for clarity in everyday farming.',
  whyChooseHeading: 'Why Farmers Trust ZARAA',
  whyChoosePoints: [
    {
      title: 'Instant Vision Disease Screening',
      description: 'Upload leaf photographs from the field to review symptom patterns, causes, prevention, and cautious treatment options.',
    },
    {
      title: 'Clear Reading & Voice Farming Guide',
      description: 'Read structured field guides or listen hands-free through our Voice Guide built for everyday agricultural terminology.',
    },
    {
      title: 'Crop-Specific Irrigation & NPK Schedules',
      description: 'Stage-by-stage water and nutrient guidance tailored around soil testing and regional planting windows.',
    },
    {
      title: 'Direct Agronomy Support Workflow',
      description: 'Send crop, soil, or pest questions directly to our agronomy support team and get practical field guidance.',
    },
  ],
  contactEmail: 'support@zaraa-agri.org',
  contactPhone: '+92 300 450 8820',
  contactAddress: 'Agri Innovation Center, Canal Road, Lahore, Pakistan',
  socialLinks: {
    facebook: 'https://facebook.com',
    youtube: 'https://youtube.com',
    instagram: 'https://instagram.com',
    whatsapp: 'https://whatsapp.com',
  },
  footerDescription:
    'ZARAA – AI Agriculture & Farming Assistant delivers practical crop education, AI leaf diagnostics, water conservation strategies, and direct farmer support.',
  footerCopyright: '© 2026 ZARAA Agriculture Platform. All rights reserved.',
  seoTitle: 'ZARAA – AI Agriculture & Farming Assistant',
  seoDescription:
    'Intelligent Crop Care & Practical Field Guidance. AI-powered agriculture assistant, crop disease detection, voice guide, seasonal calendars, and farmer knowledge platform.',
  defaultLanguage: 'en',
  voiceWelcomeEnglish: 'Welcome to ZARAA Voice Guide. Ask any question about crops, irrigation, soil, or plant health.',
  voiceWelcomeUrdu: 'زراعت وائس گائیڈ میں خوش آمدید۔ فصلوں، آبپاشی، کھاد یا بیماریوں کے بارے میں سوال پوچھیں۔',
  banners: [
    {
      id: 'banner-1',
      heading: 'Intelligent Crop Care & Practical Field Guidance',
      description: 'AI crop diagnostics, seasonal crop calendars, and precision irrigation schedules.',
      imageUrl: ZARAA_IMAGES.hero,
      buttonText: 'Explore Crop Library',
      buttonLink: '/crops',
      enabled: true,
      order: 1,
    },
    {
      id: 'banner-2',
      heading: 'Precision Water & Drip Irrigation',
      description: 'Reduce water loss by up to 40% with stage-timed irrigation planning.',
      imageUrl: ZARAA_IMAGES.irrigation,
      buttonText: 'Water Management',
      buttonLink: '/water-management',
      enabled: true,
      order: 2,
    },
  ],
};

export const DEFAULT_CROP_CATEGORIES: CropCategory[] = [
  { id: 'cereal-crops', name: 'Cereal Crops', slug: 'cereal-crops', description: 'Staple grain crops including wheat, rice, and maize.' },
  { id: 'fiber-crops', name: 'Fiber Crops', slug: 'fiber-crops', description: 'Commercial fiber crops led by upland cotton.' },
  { id: 'cash-crops', name: 'Cash & Sugar Crops', slug: 'cash-crops', description: 'High-value industrial crops such as sugarcane.' },
];

export const DEFAULT_CROPS: Crop[] = [
  {
    id: 'wheat-gandum',
    slug: 'wheat-gandum',
    name: 'Wheat',
    localName: 'Wheat',
    category: 'Cereal Crops',
    season: 'Rabi',
    imageUrl: ZARAA_IMAGES.wheat,
    introduction:
      'Wheat is the primary winter staple cereal crop providing essential grain and straw. Optimal yields depend on timely November sowing, balanced nitrogen-phosphorus nutrition, and critical-stage irrigation.',
    climate:
      'Cool and moist weather during vegetative tillering (12°C–22°C), followed by warm, dry, sunny conditions during grain filling and ripening (25°C–30°C).',
    soilRequirements:
      'Well-drained fertile loam to clay-loam soils with neutral to slightly alkaline pH (6.5–7.8). Avoid waterlogged or highly saline patches without prior gypsum amendment.',
    sowingSeason:
      'Optimal window: November 1 to November 25 across irrigated plains. Late sowing after December 10 reduces grain weight by roughly 1% per day.',
    seedSelection:
      'Use certified, disease-resistant varieties approved by regional seed councils. Clean seed and apply recommended seed-dressing fungicide against loose smut before drilling at 45–50 kg/acre.',
    landPreparation:
      'Perform laser land leveling, followed by 2–3 cultivator ploughings with planking after pre-sowing irrigation to achieve a fine, weed-free seedbed.',
    irrigationSchedule:
      '4–5 critical irrigations: (1) Crown Root Initiation 20–25 DAS, (2) Tillering 45–50 DAS, (3) Booting 70–75 DAS, (4) Flowering/Anthesis 95–100 DAS, and (5) Milky/Dough stage 115–120 DAS.',
    fertilizerInfo:
      'Confirm exact doses with soil testing. General benchmark: 2 bags DAP + 1 bag SOP at sowing; split Urea across 1st and 2nd irrigations for high nitrogen efficiency.',
    commonPestsDiseases:
      'Yellow/Stripe Rust, Brown/Leaf Rust, Loose Smut, Aphids, and Armyworm during grain maturation.',
    diseasePrevention:
      'Plant rust-tolerant certified varieties, avoid excess late nitrogen, scout fields weekly from February onward, and eliminate grassy weeds along field bunds.',
    harvestingInfo:
      'Harvest when grains harden (moisture 12–14%) and stalks turn golden-yellow, typically mid-April to early May. Thresh promptly to prevent shattering or unseasonal rain loss.',
    growingDuration: '140 – 155 days',
    farmerTips:
      'Prioritize timely November sowing and zero-tillage drilling after rice to save fuel, conserve residual soil moisture, and boost yields.',
    published: true,
    featured: true,
  },
  {
    id: 'rice-chawal',
    slug: 'rice-chawal',
    name: 'Rice',
    localName: 'Rice',
    category: 'Cereal Crops',
    season: 'Kharif',
    imageUrl: ZARAA_IMAGES.rice,
    introduction:
      'Rice is a cornerstone summer cereal encompassing aromatic Basmati and high-yielding coarse varieties. Proper nursery management, balanced zinc nutrition, and controlled water depth drive strong panicle development.',
    climate:
      'Warm humid climate (22°C–35°C) with abundant sunshine during vegetative and grain-filling stages; cooler nights benefit Basmati aroma development.',
    soilRequirements:
      'Heavy clay-loam or silty-clay soils with low water percolation (pH 5.5–7.5) that retain standing moisture during transplanting and early establishment.',
    sowingSeason:
      'Nursery sowing: May 20 to June 15. Transplanting into puddled main fields at 25–30 days seedling age (June 20 to July 20).',
    seedSelection:
      'Select certified high-purity seed. Soak seed in clean water (or mild brine test to skim floating empty grains) for 24 hours and incubate for sprouting before nursery broadcast.',
    landPreparation:
      'Laser level fields, flood and puddle soil with 2–3 wet cultivations and planking to reduce percolation loss and suppress early weeds.',
    irrigationSchedule:
      'Maintain 2–3 cm shallow water during the first 2 weeks post-transplanting, then adopt Alternate Wetting and Drying (AWD) to save 20–30% water. Drain fields 12–15 days before harvest.',
    fertilizerInfo:
      'Confirm exact NPK via soil testing. Incorporate Phosphorus and Potash before final puddling; apply Zinc Sulfate (ZnSO4) 10–15 days post-transplanting; split Nitrogen across early tillering and panicle initiation.',
    commonPestsDiseases:
      'Rice Stem Borer, Leaf Folder, Brown Planthopper, Bacterial Leaf Blight (BLB), and Rice Blast.',
    diseasePrevention:
      'Maintain 9x9 inch plant spacing (around 80,000 hills/acre) for airflow, avoid excessive nitrogen, and monitor light traps for borer moths.',
    harvestingInfo:
      'Harvest when 80–85% of panicle spikelets turn straw-gold and lower grains are firm (around 20% moisture), then dry paddy to 12–13% for safe storage.',
    growingDuration: '115 – 140 days (including nursery)',
    farmerTips:
      'Never skip Zinc application in puddled paddy soils—zinc deficiency causes bronzing and stunted tillering within 3 weeks of transplanting.',
    published: true,
    featured: true,
  },
  {
    id: 'cotton-kapas',
    slug: 'cotton-kapas',
    name: 'Cotton',
    localName: 'Cotton',
    category: 'Fiber Crops',
    season: 'Kharif',
    imageUrl: ZARAA_IMAGES.cotton,
    introduction:
      'Cotton is a vital industrial fiber and oilseed crop. Successful cotton cultivation requires warm dry weather during boll opening, disciplined integrated pest management (IPM), and drainage protection during monsoon rains.',
    climate:
      'Hot, sunny climate (25°C–38°C) with at least 180 frost-free days. Heavy rain or prolonged cloudiness during flowering triggers square and boll shedding.',
    soilRequirements:
      'Deep, well-drained alluvial sandy-loam to clay-loam soils (pH 6.5–8.0). Cotton roots are highly sensitive to standing water.',
    sowingSeason:
      'Early sowing: March 15 – April 15; Main season sowing: April 15 – May 31 on ridges or raised beds.',
    seedSelection:
      'Plant certified, delinted Bt or non-Bt varieties with high germination (>75%) and tolerance to Cotton Leaf Curl Virus (CLCuV) and heat stress.',
    landPreparation:
      'Deep chisel ploughing every 2–3 years to break hardpans, followed by rotavator and bed-furrow shaping at 75 cm row spacing.',
    irrigationSchedule:
      'First irrigation 30–35 days after sowing (on flat) or light furrow wetting on beds; thereafter every 12–18 days depending on temperature, stopping 2–3 weeks before final picking.',
    fertilizerInfo:
      'Based on soil test reports, apply Phosphorus and Potash at bed preparation and split Nitrogen across squaring, flowering, and peak boll formation. Foliar Boron supports boll retention.',
    commonPestsDiseases:
      'Whitefly, Pink Bollworm, Jassid, Thrips, Mealybug, and Cotton Leaf Curl Virus (CLCuV).',
    diseasePrevention:
      'Destroy previous season cotton sticks early to eliminate overwintering pink bollworm, install pheromone traps, conserve ladybird beetles/lacewings, and spray only when economic threshold levels (ETL) are crossed.',
    harvestingInfo:
      'Pick dry, fully opened bolls from late morning onward after dew evaporates. Keep trash, leaves, and stained lint separate in clean cotton bags.',
    growingDuration: '160 – 190 days',
    farmerTips:
      'Never mix incompatible pesticides blindly; weekly leaf scouting prevents costly secondary whitefly flare-ups.',
    published: true,
    featured: true,
  },
  {
    id: 'maize-makai',
    slug: 'maize-makai',
    name: 'Maize',
    localName: 'Maize',
    category: 'Cereal Crops',
    season: 'Spring & Kharif',
    imageUrl: ZARAA_IMAGES.maize,
    introduction:
      'Maize is a fast-growing, high-yielding cereal used for grain, silage, and starch industries. Hybrid maize responds strongly to precise plant population, ridge planting, and timely moisture during tasseling and silking.',
    climate:
      'Warm daytime temperatures (22°C–32°C). Extreme heat above 38°C during pollination reduces silk viability and kernel set.',
    soilRequirements:
      'Fertile, well-drained, aerated loamy soils rich in organic matter (pH 6.0–7.5). Zero tolerance for waterlogging during seedling emergence.',
    sowingSeason:
      'Spring Maize: January 20 – February 28. Autumn/Kharif Maize: July 15 – August 15.',
    seedSelection:
      'Use certified single-cross hybrid seed suited to your target season (spring vs. autumn) at 8–10 kg/acre, treated against soil-borne damping-off.',
    landPreparation:
      'Deep plough, level, and form 70–75 cm ridges for precision dibbling at 18–20 cm plant-to-plant spacing (32,000–35,000 plants/acre).',
    irrigationSchedule:
      'Irrigate lightly immediately after ridge sowing, then every 7–10 days in spring or 10–14 days in autumn. Never allow moisture stress during knee-high, tasseling, silking, and grain-filling stages.',
    fertilizerInfo:
      'Maize is a heavy feeder. Guided by soil analysis, apply full Phosphorus + Potash + Zinc at sowing and split Nitrogen at V4 (4-leaf), V8 (knee-high), and pre-tasseling.',
    commonPestsDiseases:
      'Fall Armyworm, Maize Stem Borer, Shoot Fly, Stalk Rot, and Northern Corn Leaf Blight.',
    diseasePrevention:
      'Scout whorls twice weekly for Fall Armyworm window-pane feeding, maintain clean weed-free ridges during the first 35 days, and rotate with legumes.',
    harvestingInfo:
      'Harvest for grain when cob husks dry and a dark black layer forms at the base of kernels (20–24% moisture), then shell and dry to 12–13%.',
    growingDuration: '95 – 115 days',
    farmerTips:
      'Keep the first 35 days completely weed-free and maintain uniform ridge spacing for maximum cob uniformity.',
    published: true,
    featured: true,
  },
  {
    id: 'sugarcane-ganna',
    slug: 'sugarcane-ganna',
    name: 'Sugarcane',
    localName: 'Sugarcane',
    category: 'Cash & Sugar Crops',
    season: 'Annual (Spring & Autumn)',
    imageUrl: ZARAA_IMAGES.sugarcane,
    introduction:
      'Sugarcane is a long-duration high-biomass cash crop demanding deep soil preparation, healthy disease-free setts, and steady summer irrigation for high cane tonnage and sugar recovery.',
    climate:
      'Tropical to subtropical warm climate (25°C–38°C) during grand growth, followed by cool dry sunny days during autumn/winter sucrose accumulation.',
    soilRequirements:
      'Deep, well-drained medium to heavy loam soils (pH 6.5–7.8) with good organic matter and sub-soil drainage.',
    sowingSeason:
      'Autumn planting: September 1 – October 15 (yields 20–25% higher). Spring planting: February 15 – March 31.',
    seedSelection:
      'Select healthy, 8–10 month old immature canes free of Red Rot and Whip Smut. Cut 2- or 3-budded setts and treat with recommended fungicide before trench placement.',
    landPreparation:
      'Deep sub-soiling (chiseling) followed by 3–4 ploughings and deep trench formation at 90–120 cm row spacing (pit or dual-row trench system).',
    irrigationSchedule:
      'Requires 16–20 irrigations depending on rainfall: every 10–12 days during hot May–June growth, reduced during monsoon, and withheld 25–30 days prior to harvesting to concentrate sucrose.',
    fertilizerInfo:
      'Apply well-rotted farmyard manure before ploughing. Guided by soil tests, band Phosphorus and Potash in trenches at planting and split Nitrogen across germination, tillering, and earthing-up.',
    commonPestsDiseases:
      'Top Borer, Gurdaspur Borer, Pyrilla, Whitefly, Red Rot, and Whip Smut.',
    diseasePrevention:
      'Use hot-water or fungicide-treated seed setts, rogue out smut-whip plants immediately, release Trichogramma biological cards against borers, and avoid ratooning red-rot-infected fields.',
    harvestingInfo:
      'Harvest cleanly at ground level once Brix readings stabilize and lower leaves dry (November to March). Crush within 24–48 hours of cutting to prevent sucrose inversion.',
    growingDuration: '10 – 14 months',
    farmerTips:
      'Mulching cane trash between trench rows conserves soil moisture, suppresses summer weeds, and enriches soil organic carbon.',
    published: true,
    featured: true,
  },
];

export const DEFAULT_CROP_IMAGES: CropImage[] = [
  {
    id: 'img-wheat-field',
    title: 'Golden Wheat Ripening Stage',
    description: 'Uniform wheat ears filling in well-leveled irrigated loam field prior to April harvest.',
    category: 'Wheat',
    stage: 'Grain Filling',
    imageUrl: ZARAA_IMAGES.wheat,
  },
  {
    id: 'img-rice-paddy',
    title: 'Irrigated Rice Paddy Terrace',
    description: 'Healthy transplanted rice rows managed under shallow water conservation.',
    category: 'Rice',
    stage: 'Vegetative Growth',
    imageUrl: ZARAA_IMAGES.rice,
  },
  {
    id: 'img-cotton-bolls',
    title: 'Mature Cotton Boll Opening',
    description: 'Clean white lint opening on healthy cotton plants ready for selective picking.',
    category: 'Cotton',
    stage: 'Boll Opening',
    imageUrl: ZARAA_IMAGES.cotton,
  },
  {
    id: 'img-maize-rows',
    title: 'Hybrid Maize Tasseling & Ear Set',
    description: 'Precision ridge-planted maize showing uniform stalks, tassels, and developing cobs.',
    category: 'Maize',
    stage: 'Silking & Ear Fill',
    imageUrl: ZARAA_IMAGES.maize,
  },
  {
    id: 'img-sugarcane-stand',
    title: 'High-Density Sugarcane Crop',
    description: 'Vigorous sugarcane stalks during the grand growth phase with clean inter-row cultivation.',
    category: 'Sugarcane',
    stage: 'Grand Growth',
    imageUrl: ZARAA_IMAGES.sugarcane,
  },
  {
    id: 'img-drip-irrigation',
    title: 'Modern Micro-Sprinkler & Drip Irrigation',
    description: 'Targeted root-zone moisture delivery minimizing evaporation losses in row crops.',
    category: 'Irrigation',
    stage: 'Precision Watering',
    imageUrl: ZARAA_IMAGES.irrigation,
  },
  {
    id: 'img-leaf-inspection',
    title: 'Field Leaf Disease Scouting',
    description: 'Close-up agronomy inspection identifying foliar lesions before economic threshold is reached.',
    category: 'Crop Health',
    stage: 'Monitoring',
    imageUrl: ZARAA_IMAGES.diseaseInspection,
  },
  {
    id: 'img-farmland-panorama',
    title: 'Integrated Irrigated Farmland',
    description: 'Canal-fed agricultural blocks balancing cereal rotations and precision field layouts.',
    category: 'Modern Farming',
    stage: 'Landscape Overview',
    imageUrl: ZARAA_IMAGES.hero,
  },
];

export const DEFAULT_DISEASES: DiseaseGuide[] = [
  {
    id: 'dis-wheat-rust',
    name: 'Wheat Yellow (Stripe) Rust',
    crop: 'Wheat',
    pathogenType: 'Fungal (Puccinia striiformis)',
    symptoms: 'Bright yellow-orange pustules arranged in narrow parallel stripes along wheat leaves.',
    causes: 'Cool humid weather (10°C–18°C), susceptible varieties, and windborne urediniospores.',
    prevention: 'Sow rust-resistant wheat varieties, avoid late excessive nitrogen, and inspect early patches.',
    treatment: 'Consult local agronomy extension for targeted triazole/strobilurin fungicide spot-sprays at first detection.',
    imageUrl: ZARAA_IMAGES.wheat,
    published: true,
  },
  {
    id: 'dis-rice-blb',
    name: 'Rice Bacterial Leaf Blight',
    crop: 'Rice',
    pathogenType: 'Bacterial (Xanthomonas oryzae)',
    symptoms: 'Water-soaked yellow to white wavy lesions progressing inward from leaf tips and margins.',
    causes: 'High nitrogen levels, storm wind damage, and infected paddy water movement.',
    prevention: 'Use resistant cultivars, avoid excessive urea, drain standing water temporarily during outbreak.',
    treatment: 'Withhold nitrogen top-dressing immediately, manage field water carefully, and seek extension guidance.',
    imageUrl: ZARAA_IMAGES.rice,
    published: true,
  },
  {
    id: 'dis-cotton-clcuv',
    name: 'Cotton Leaf Curl Virus (CLCuV)',
    crop: 'Cotton',
    pathogenType: 'Viral (Begomovirus vectored by Whitefly)',
    symptoms: 'Upward or downward leaf curling, thickened dark green veins, and stunted enations under leaves.',
    causes: 'Transmission by sweetpotato whitefly (Bemisia tabaci) from alternate weed hosts.',
    prevention: 'Plant tolerant varieties, control weeds before sowing, and manage whitefly populations early.',
    treatment: 'No chemical cure exists once infected; focus on whitefly vector control and field sanitation.',
    imageUrl: ZARAA_IMAGES.cotton,
    published: true,
  },
];

export const DEFAULT_VIDEOS: FarmingVideo[] = [
  {
    id: 'vid-wheat-guide',
    title: 'Wheat Farming Guide',
    hook: 'Wheat sowing & the first 21-day irrigation — one mistake can cost you 5 to 7 maunds per acre!',
    description:
      'Complete narrated winter wheat guide covering laser leveling, November sowing window, 21-day crown-root irrigation timing, and yellow rust scouting.',
    category: 'Wheat',
    thumbnailUrl: ZARAA_IMAGES.wheat,
    videoUrl: '/videos/wheat-farming-guide.mp4?v=2',
    isPlaceholder: false,
    published: true,
    duration: '02:27',
    chapters: [
      { timeSeconds: 0, label: '00:00 · Wheat Hook' },
      { timeSeconds: 28, label: '00:28 · Laser Level & Seed' },
      { timeSeconds: 71, label: '01:11 · 21-Day Water & NPK' },
      { timeSeconds: 111, label: '01:51 · Rust Scouting' },
    ],
    takeaways: [
      'Sow certified seed (50 kg/acre) between Nov 1–20 after laser leveling.',
      'Never miss the first crown-root irrigation at 20–25 days after sowing.',
      'Split Nitrogen (Urea) across the first and second irrigations; check leaves weekly for rust.',
    ],
  },
  {
    id: 'vid-rice-guide',
    title: 'Rice Cultivation Guide',
    hook: 'Save up to 30% paddy water and double your rice tillering with exact Zinc application timing!',
    description:
      'Step-by-step narrated summer paddy guide covering healthy nursery raising, 25-day transplanting spacing, Zinc application, and AWD irrigation.',
    category: 'Rice',
    thumbnailUrl: ZARAA_IMAGES.rice,
    videoUrl: '/videos/rice-cultivation-guide.mp4?v=2',
    isPlaceholder: false,
    published: true,
    duration: '02:30',
    chapters: [
      { timeSeconds: 0, label: '00:00 · Rice Hook' },
      { timeSeconds: 30, label: '00:30 · 25-Day Nursery' },
      { timeSeconds: 76, label: '01:16 · Zinc & Nitrogen' },
      { timeSeconds: 114, label: '01:54 · Water Saving (AWD)' },
    ],
    takeaways: [
      'Transplant 25–30 day seedlings at 9×9 inch spacing for maximum productive tillers.',
      'Apply Zinc Sulfate 10–15 days post-transplant to prevent khaira stunting.',
      'Use Alternate Wetting and Drying (AWD) to cut diesel & water costs safely.',
    ],
  },
  {
    id: 'vid-modern-irrigation',
    title: 'Modern Irrigation Techniques',
    hook: 'For any crop, cut diesel and tubewell water expenses by 40% with this drip & laser irrigation formula!',
    description:
      'Practical narrated demonstration of drip lines, sprinklers, laser land leveling, and moisture conservation to cut water waste and fertilizer leaching.',
    category: 'Irrigation',
    thumbnailUrl: ZARAA_IMAGES.irrigation,
    videoUrl: '/videos/modern-irrigation-techniques.mp4?v=2',
    isPlaceholder: false,
    published: true,
    duration: '02:18',
    chapters: [
      { timeSeconds: 0, label: '00:00 · Crop Water Hook' },
      { timeSeconds: 28, label: '00:28 · Laser Leveling' },
      { timeSeconds: 66, label: '01:06 · Drip & Sprinkler Setup' },
      { timeSeconds: 104, label: '01:44 · Moisture Retention' },
    ],
    takeaways: [
      'Laser land leveling alone saves 20–25% irrigation water and evens germination.',
      'Drip fertigation delivers water and soluble NPK right to the active root zone.',
      'Irrigate early morning or evening and use mulch to cut evaporation losses.',
    ],
  },
];

export const DEFAULT_KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'kb-soil-preparation',
    slug: 'soil-preparation',
    title: 'Soil Preparation & Laser Leveling',
    titleUrdu: 'زمین کی تیاری اور لیزر لیولنگ',
    category: 'Soil Preparation',
    excerpt: 'How proper tillage, organic matter incorporation, and laser leveling improve germination and save irrigation water.',
    content:
      'Healthy yields start below the soil surface. Begin by testing soil pH and electrical conductivity, breaking compacted plough pans with chiseling every 2–3 years, incorporating well-rotted compost or green manure, and laser leveling fields to achieve uniform water distribution without low-spot waterlogging.',
    contentUrdu:
      'بہتر پیداوار کا دارومدار زمین کی درست تیاری پر ہے۔ بوائی سے پہلے مٹی کا تجزیہ کروائیں، دو سے تین سال بعد گہرا ہل چلا کر سخت تہہ توڑیں، گلی سڑی گوبر کی کھاد شامل کریں اور لیزر لیولر سے زمین ہموار کریں تاکہ پانی ہر حصے میں برابر پہنچے۔',
    readTime: '5 min read',
    published: true,
  },
  {
    id: 'kb-seed-selection',
    slug: 'seed-selection',
    title: 'Certified Seed Selection & Seed Treatment',
    titleUrdu: 'تصدیق شدہ بیج کا انتخاب اور زہر لگانا',
    category: 'Seed Selection',
    excerpt: 'Selecting high-germination certified varieties and protecting seedlings against seed-borne fungal diseases.',
    content:
      'Always purchase certified, fresh seed with at least 80% germination from verified agricultural depots. Clean out broken kernels and weed seeds, then apply recommended seed-treatment fungicide prior to sowing to prevent smut, damping-off, and early root rot.',
    contentUrdu:
      'ہمیشہ تصدیق شدہ اور بیماریوں سے پاک بیج استعمال کریں جس کی اُگاؤ کی شرح کم از کم 80 فیصد ہو۔ بوائی سے پہلے بیج کو صاف کریں اور سفارش کردہ پھپھوندی کش دوا لگا کر کاشت کریں تاکہ ابتدائی بیماریاں نہ لگیں۔',
    readTime: '4 min read',
    published: true,
  },
  {
    id: 'kb-sowing-methods',
    slug: 'sowing-methods',
    title: 'Precision Sowing Methods: Drill vs. Ridge Planting',
    titleUrdu: 'کاشت کے جدید طریقے: ڈرل اور کھیلیوں پر بوائی',
    category: 'Sowing Methods',
    excerpt: 'Comparing seed drill, raised-bed, and ridge sowing techniques for uniform emergence and weed control.',
    content:
      'Broadcasting often wastes seed and causes uneven depth. Using calibrated seed drills for wheat or raised-bed/ridge planters for cotton and maize ensures accurate seed-to-soil contact, faster emergence, better root aeration, and easier inter-row weeding.',
    contentUrdu:
      'چھٹہ کے طریقے سے بیج ضائع ہوتا ہے اور اُگاؤ یکساں نہیں ہوتا۔ گندم کے لیے ڈرل اور مکئی یا کپاس کے لیے کھیلیوں پر کاشت سے پودوں کی تعداد پوری رہتی ہے، جڑیں مضبوط ہوتی ہیں اور گوڈی آسان ہو جاتی ہے۔',
    readTime: '5 min read',
    published: true,
  },
  {
    id: 'kb-irrigation',
    slug: 'irrigation-scheduling',
    title: 'Critical-Stage Irrigation & Water Efficiency',
    titleUrdu: 'نازک مراحل پر آبپاشی اور پانی کی بچت',
    category: 'Irrigation',
    excerpt: 'Timing irrigation at crown root, flowering, and grain-filling stages while preventing over-watering.',
    content:
      'Crops suffer most when deprived of water during flowering and grain formation, while over-irrigation leaches nitrogen and suffocates roots. Follow critical-stage schedules and check root-zone soil moisture by hand before opening canal or tubewell water.',
    contentUrdu:
      'پھول آنے اور دانہ بننے کے مراحل پر پانی کی کمی پیداوار کو شدید نقصان پہنچاتی ہے، جبکہ ضرورت سے زیادہ پانی کھاد کو بہا لے جاتا ہے۔ آبپاشی ہمیشہ فصل کے نازک مراحل اور زمین کی نمی دیکھ کر کریں۔',
    readTime: '6 min read',
    published: true,
  },
  {
    id: 'kb-fertilizer-use',
    slug: 'fertilizer-use',
    title: 'Balanced NPK & Micronutrient Application',
    titleUrdu: 'متوازن کھاد (این پی کے) اور خوردنی اجزاء کا استعمال',
    category: 'Fertilizer Use',
    excerpt: 'Understanding Nitrogen, Phosphorus, Potassium, and Zinc timing based on soil laboratory testing.',
    content:
      'Apply Phosphorus and Potash at sowing where roots can intercept them immediately. Split Nitrogen (Urea) into 2–3 doses aligned with active tillering or vegetative growth to reduce volatilization losses. Exact quantities should always follow soil laboratory test reports.',
    contentUrdu:
      'فاسفورس اور پوٹاش بوائی کے وقت زمین میں ملائیں جبکہ نائٹروجن (یوریا) کو دو یا تین قسطوں میں آبپاشی کے ساتھ دیں۔ کھاد کی صحیح مقدار کا تعین مٹی کے لیبارٹری ٹیسٹ کی بنیاد پر کریں۔',
    readTime: '6 min read',
    published: true,
  },
  {
    id: 'kb-crop-diseases',
    slug: 'crop-diseases',
    title: 'Early Identification of Crop Diseases',
    titleUrdu: 'فصل کی بیماریوں کی بروقت شناخت',
    category: 'Crop Diseases',
    excerpt: 'Distinguishing fungal rusts, bacterial blights, viral leaf curl, and nutrient deficiencies in the field.',
    content:
      'Inspect lower and upper leaf surfaces weekly. Fungal infections typically display powdery spores or concentric rings, bacterial infections show water-soaked margins, and nutrient deficiencies appear symmetrically across entire blocks. Use ZARAA AI Disease Detection for preliminary screening.',
    contentUrdu:
      'ہفتے میں کم از کم ایک بار فصل کے پتوں کا معائنہ کریں۔ پھپھوندی کی بیماریوں میں دھبے یا سفوف نظر آتا ہے جبکہ غذائی کمی پورے کھیت میں یکساں علامات دکھاتی ہے۔ ابتدائی جانچ کے لیے زراعت ایپ کا بیماری شناخت ٹول استعمال کریں۔',
    readTime: '5 min read',
    published: true,
  },
  {
    id: 'kb-pest-management',
    slug: 'pest-management',
    title: 'Integrated Pest Management (IPM) Basics',
    titleUrdu: 'کیڑوں کا مربوط انسداد (آئی پی ایم)',
    category: 'Pest Management',
    excerpt: 'Using pheromone traps, beneficial insects, and threshold-based spraying to protect farm margins.',
    content:
      'Spraying insecticides on a fixed calendar destroys beneficial predators like ladybird beetles and increases pest resistance. Combine crop residue destruction, yellow sticky/pheromone traps, and weekly pest scouting so sprays are applied only when Economic Threshold Levels (ETL) are exceeded.',
    contentUrdu:
      'بغیر معائنے کے زہر کا سپرے دوست کیڑوں کو ختم کر دیتا ہے۔ کیڑوں کے موثر کنٹرول کے لیے فصل کی باقیات تلف کریں، جنسی پھندے لگائیں اور نقصان کی معاشی حد (ETL) عبور ہونے پر ہی ماہر کے مشورے سے سپرے کریں۔',
    readTime: '6 min read',
    published: true,
  },
  {
    id: 'kb-crop-monitoring',
    slug: 'crop-monitoring',
    title: 'Weekly Field Scouting & Crop Monitoring',
    titleUrdu: 'ہفتہ وار کھیت کا معائنہ اور نگرانی',
    category: 'Crop Monitoring',
    excerpt: 'A systematic W-pattern field walk checklist to spot moisture stress, weeds, and pests early.',
    content:
      'Walk your field in a W-pattern at least once a week, inspecting 5–10 plants at each stop. Record plant height, leaf color, weed density, soil moisture at 10 cm depth, and insect counts to make proactive decisions before damage spreads.',
    contentUrdu:
      'ہر ہفتے کھیت میں انگریزی حرف W کے انداز میں چکر لگائیں اور مختلف جگہوں سے پودوں کی رنگت، جڑی بوٹیاں، نمی اور کیڑوں کی تعداد نوٹ کریں تاکہ مسئلہ بڑھنے سے پہلے حل کیا جا سکے۔',
    readTime: '4 min read',
    published: true,
  },
  {
    id: 'kb-harvesting',
    slug: 'harvesting-postharvest',
    title: 'Harvest Timing & Post-Harvest Storage',
    titleUrdu: 'کٹائی کا صحیح وقت اور محفوظ ذخیرہ اندوزی',
    category: 'Harvesting',
    excerpt: 'Measuring grain moisture and minimizing shattering, bruising, and fungal mycotoxins after harvest.',
    content:
      'Harvesting too early yields shriveled grains; waiting too long increases lodging and shattering. Dry harvested grain down to 12% moisture on clean tarpaulins before storing in aerated, rodent-proof, hermetic bags or clean silos.',
    contentUrdu:
      'کچی فصل کاٹنے سے دانہ کمزور رہ جاتا ہے اور زیادہ دیر کرنے سے دانہ جھڑتا ہے۔ کٹائی کے بعد دانے کو 12 فیصد نمی تک خشک کر کے صاف اور محفوظ گودام یا ایئر ٹائٹ بیگز میں ذخیرہ کریں۔',
    readTime: '5 min read',
    published: true,
  },
  {
    id: 'kb-modern-techniques',
    slug: 'modern-farming-techniques',
    title: 'Modern Precision Farming Techniques',
    titleUrdu: 'جدید زراعت اور سمارٹ ٹیکنالوجی',
    category: 'Modern Farming',
    excerpt: 'Leveraging soil sensors, zero-tillage drills, drone scouting, and AI advisory on everyday farms.',
    content:
      'Modern farming combines mechanical precision—such as Happy Seeder zero-tillage sowing and laser leveling—with digital decision tools like satellite moisture maps, AI leaf diagnostics, and seasonal crop calendars to lower input costs per acre.',
    contentUrdu:
      'جدید زراعت میں زیرو ٹلج ڈرل، لیزر لیولنگ اور ڈیجیٹل زرعی ایپس کا استعمال شامل ہے جو فی ایکڑ لاگت کم کر کے پیداوار اور منافع میں اضافہ کرتے ہیں۔',
    readTime: '5 min read',
    published: true,
  },
  {
    id: 'kb-organic-farming',
    slug: 'organic-farming',
    title: 'Organic Farming & Compost Enrichment',
    titleUrdu: 'قدرتی زراعت اور نامیاتی کھاد کی تیاری',
    category: 'Organic Farming',
    excerpt: 'Building living soil health through composting, green manuring, neem extracts, and crop rotation.',
    content:
      'Increasing soil organic matter above 1% dramatically improves water retention and microbial nutrient cycling. Incorporate farmyard compost, grow leguminous green-manure crops like Sesbania before rice or wheat, and apply neem-based botanical sprays for gentle pest deterrence.',
    contentUrdu:
      'زمین میں نامیاتی مادہ بڑھانے سے پانی جذب کرنے کی صلاحیت بہتر ہوتی ہے۔ گلی سڑی گوبر کی کھاد، جنتر کی سبز کھاد اور نیم کے تیل کا سپرے زمین کی زرخیزی اور قدرتی کاشتکاری کو فروغ دیتا ہے۔',
    readTime: '5 min read',
    published: true,
  },
  {
    id: 'kb-water-conservation',
    slug: 'water-conservation',
    title: 'Farm Water Conservation & Mulching',
    titleUrdu: 'پانی کا تحفظ اور ملچنگ کے فوائد',
    category: 'Water Conservation',
    excerpt: 'Practical techniques to reduce evaporation, line water channels, and capture monsoon rainfall.',
    content:
      'Up to 30% of canal and tubewell water is lost in unlined sandy watercourses. Clean and line field channels, adopt raised-bed furrow irrigation, retain crop residue mulch on soil surfaces, and irrigate during cool morning or evening hours.',
    contentUrdu:
      'کچے کھالوں میں تقریباً 30 فیصد پانی ضائع ہو جاتا ہے۔ کھالوں کی صفائی و پختگی، کھیلیوں میں آبپاشی، فصل کی باقیات کی ملچنگ اور صبح یا شام کے اوقات میں پانی لگانے سے پانی کی بڑی بچت ہوتی ہے۔',
    readTime: '5 min read',
    published: true,
  },
];

export const DEFAULT_CROP_CALENDAR: CropCalendarEntry[] = [
  {
    id: 'cal-wheat',
    cropName: 'Wheat',
    season: 'Rabi',
    sowingPeriod: 'Nov 1 – Nov 25',
    growingDuration: '140–155 days',
    irrigationStages: '21 DAS (CRI), 45 DAS (Tillering), 75 DAS (Booting), 100 DAS (Flowering), 120 DAS (Milky)',
    fertilizerStages: 'Basal DAP+SOP at sowing; Urea split at 1st & 2nd irrigation',
    harvestingPeriod: 'Apr 10 – May 10',
    monthlyActivities: 'Nov: Land prep & drill sowing | Dec: 1st irrigation & weed control | Jan-Feb: 2nd irrigation & rust scouting | Mar: Grain filling check | Apr: Harvest & threshing.',
  },
  {
    id: 'cal-rice',
    cropName: 'Rice',
    season: 'Kharif',
    sowingPeriod: 'Nursery May 20 – Jun 15 | Transplant Jun 20 – Jul 20',
    growingDuration: '115–140 days',
    irrigationStages: 'Shallow 2–3 cm post-transplant, then AWD until 15 days pre-harvest',
    fertilizerStages: 'Basal P+K before puddling; Zinc at 12 DAT; Nitrogen split 20 & 45 DAT',
    harvestingPeriod: 'Oct 1 – Nov 15',
    monthlyActivities: 'May-Jun: Nursery & puddling | Jul: Transplanting & Zinc | Aug-Sep: AWD watering & borer scouting | Oct: Drain & harvest.',
  },
  {
    id: 'cal-cotton',
    cropName: 'Cotton',
    season: 'Kharif',
    sowingPeriod: 'Mar 15 – May 31',
    growingDuration: '160–190 days',
    irrigationStages: 'Every 12–18 days from squaring through boll fill; avoid waterlogging',
    fertilizerStages: 'Basal P+K on beds; Nitrogen splits at squaring, flowering, peak boll',
    harvestingPeriod: 'Sep 1 – Nov 30 (Multiple Pickings)',
    monthlyActivities: 'Apr-May: Bed shaping & sowing | Jun-Aug: IPM scouting & earthing-up | Sep-Nov: Clean dry lint pickings.',
  },
  {
    id: 'cal-maize',
    cropName: 'Maize',
    season: 'Spring & Kharif',
    sowingPeriod: 'Spring: Jan 20 – Feb 28 | Autumn: Jul 15 – Aug 15',
    growingDuration: '95–115 days',
    irrigationStages: 'Light post-sowing, then 7–12 day intervals; critical at tasseling & silking',
    fertilizerStages: 'Basal DAP+SOP+Zinc; Urea at V4, V8, and pre-tasseling',
    harvestingPeriod: 'Spring: May – Jun | Autumn: Nov',
    monthlyActivities: 'Sowing on 75cm ridges | Week 2-4: Armyworm scouting & weed control | Week 7-9: Pollination moisture | Week 14: Black-layer harvest.',
  },
  {
    id: 'cal-sugarcane',
    cropName: 'Sugarcane',
    season: 'Annual (Spring & Autumn)',
    sowingPeriod: 'Autumn: Sep – Oct | Spring: Feb – Mar',
    growingDuration: '10–14 months',
    irrigationStages: '16–20 irrigations; every 10–12 days in May–Jun; stop 30 days pre-harvest',
    fertilizerStages: 'Compost + P+K in trenches; Nitrogen split across tillering & earthing-up',
    harvestingPeriod: 'Nov – Mar',
    monthlyActivities: 'Trench planting & sett treatment | Apr-Jun: Trash mulching & earthing-up | Jul-Sep: Borer control | Nov-Mar: Brix check & clean harvest.',
  },
];

export const DEFAULT_SEASONAL_INFO: SeasonalInfo[] = [
  {
    id: 'season-rabi',
    seasonName: 'Rabi (Winter Season)',
    months: 'October – April',
    summary:
      'Cool-season crops sown after monsoon withdrawal and harvested in spring. Timely sowing in November maximizes residual moisture use and prevents terminal heat stress during April grain filling.',
    keyCrops: 'Wheat, Mustard, Chickpea, Berseem Fodder, Winter Vegetables',
  },
  {
    id: 'season-kharif',
    seasonName: 'Kharif (Summer / Monsoon Season)',
    months: 'May – October',
    summary:
      'Warm-season crops relying on canal irrigation and monsoon rains. Drainage channels, raised beds, and proactive pest monitoring for borers and whitefly are essential during humid summer months.',
    keyCrops: 'Rice, Cotton, Autumn Maize, Sugarcane, Mungbean',
  },
  {
    id: 'season-spring',
    seasonName: 'Spring / Short Cropping Window',
    months: 'February – May',
    summary:
      'Short-duration high-efficiency spring cropping between winter harvest and summer sowing, ideal for spring hybrid maize, sunflower, and water-efficient vegetables.',
    keyCrops: 'Spring Maize, Spring Sugarcane, Sunflower, Cucurbits',
  },
];

export const DEFAULT_WATER_MANAGEMENT: ManagementTopic[] = [
  {
    id: 'wm-importance',
    title: 'Why Precision Water Management Matters',
    category: 'Fundamentals',
    summary: 'Balanced soil moisture boosts nutrient uptake while preventing root suffocation and salinity buildup.',
    details:
      'Agriculture consumes over 70% of freshwater resources. Over-irrigating washes costly nitrogen below the root zone and raises water tables, whereas moisture deficits during flowering sharply cut grain count. Laser land leveling alone improves irrigation uniformity and saves 20–25% water.',
    order: 1,
  },
  {
    id: 'wm-drip',
    title: 'Drip Irrigation Systems',
    category: 'Methods',
    summary: 'Slow, targeted water and soluble nutrient delivery directly to the plant root zone.',
    details:
      'Drip irrigation reduces evaporation and deep percolation losses, achieving up to 85–95% application efficiency. It is ideal for orchards, vegetables, cotton on raised beds, and water-scarce regions, while enabling fertigation with minimal weed growth between rows.',
    order: 2,
  },
  {
    id: 'wm-sprinkler',
    title: 'Sprinkler & Micro-Sprinkler Irrigation',
    category: 'Methods',
    summary: 'Simulated uniform rainfall suited for uneven terrain, sandy soils, and close-grown crops.',
    details:
      'Sprinkler systems distribute water evenly across undulating or light-textured soils where flood irrigation percolates too quickly. Operate sprinklers during calm morning or evening hours to minimize wind drift and evaporation.',
    order: 3,
  },
  {
    id: 'wm-conservation',
    title: 'Water Conservation & Furrow Practices',
    category: 'Conservation',
    summary: 'Practical low-cost steps every farm can adopt immediately without heavy capital.',
    details:
      'Line main watercourses, clear weeds from field channels, plant on raised beds/ridges instead of flat flood basins, practice Alternate Wetting and Drying (AWD) in rice, and retain crop residue mulch to cool soil and cut surface evaporation.',
    order: 4,
  },
  {
    id: 'wm-mistakes',
    title: 'Common Irrigation Mistakes to Avoid',
    category: 'Best Practices',
    summary: 'Avoid mid-day flooding in peak heat, unlevel basins, and missing critical reproductive stages.',
    details:
      'Never flood standing fields during scorching afternoon heat when soil temperatures peak. Do not irrigate cotton or maize when standing rainwater already saturates the root zone, and never skip the crown-root irrigation in wheat or silking irrigation in maize.',
    order: 5,
  },
];

export const DEFAULT_FERTILIZER_MANAGEMENT: ManagementTopic[] = [
  {
    id: 'fm-npk',
    title: 'NPK Basics: Nitrogen, Phosphorus & Potassium',
    category: 'Nutrients',
    summary: 'Understanding how the three primary macronutrients power leaf, root, and grain development.',
    details:
      'Nitrogen (N) fuels green leafy growth and tillering; Phosphorus (P) strengthens early root establishment, energy transfer, and flowering; Potassium (K) regulates plant water balance, disease resilience, and grain weight/sugar quality.',
    order: 1,
  },
  {
    id: 'fm-organic-chemical',
    title: 'Organic vs. Chemical Fertilizers',
    category: 'Comparison',
    summary: 'Combining organic compost for soil structure with targeted mineral fertilizers for peak yield.',
    details:
      'Organic fertilizers (compost, farmyard manure, green manure) slowly release nutrients, improve soil structure, and feed beneficial microbes. Mineral/chemical fertilizers (Urea, DAP, SOP) provide rapid, concentrated nutrient availability at peak crop demand. Integrated Nutrient Management combines both for sustainable soil fertility.',
    order: 2,
  },
  {
    id: 'fm-soil-testing',
    title: 'Soil Testing Before Every Major Season',
    category: 'Soil Testing',
    summary: 'Exact fertilizer recommendations always depend on laboratory soil testing and local expert advice.',
    details:
      'Applying blanket fertilizer bags wastes money and harms soil pH. Collect composite soil samples (0–15 cm depth) from multiple points across each block before sowing to measure pH, EC, organic matter, P, and K. Always consult a qualified agronomist or soil lab report before finalizing per-acre doses.',
    order: 3,
  },
  {
    id: 'fm-responsible',
    title: 'Responsible Application & Safety',
    category: 'Safety',
    summary: 'Following the 4R stewardship principle: Right Source, Right Rate, Right Time, Right Place.',
    details:
      'Store fertilizers in dry, ventilated rooms away from seed and feed. Wear gloves and masks when handling dusty amendments or foliar micronutrient sprays, never broadcast urea into dry cracking soil without subsequent moisture, and keep fertilizers away from open drinking water wells.',
    order: 4,
  },
];

export const DEFAULT_CROP_MANAGEMENT: ManagementTopic[] = [
  {
    id: 'cm-land-prep',
    title: '01. Land Preparation & Leveling',
    category: 'Pre-Sowing',
    summary: 'Break hardpans, incorporate organic residue, and laser-level fields for uniform germination.',
    details: 'Prepare a clean, firm, well-aerated seedbed tailored to the upcoming crop root depth and drainage needs.',
    order: 1,
  },
  {
    id: 'cm-seed',
    title: '02. Certified Seed & Treatment',
    category: 'Pre-Sowing',
    summary: 'Verify germination percentage and apply protective seed dressing prior to drilling.',
    details: 'Healthy uniform seedlings outcompete weeds and resist early damping-off pathogens.',
    order: 2,
  },
  {
    id: 'cm-sowing',
    title: '03. Timely Precision Sowing',
    category: 'Establishment',
    summary: 'Respect optimal planting calendars, row spacing, and seeding depth.',
    details: 'Planting within the recommended temperature window safeguards pollination and yield potential.',
    order: 3,
  },
  {
    id: 'cm-irrigation',
    title: '04. Stage-Timed Irrigation',
    category: 'Growth',
    summary: 'Deliver moisture during critical vegetative, flowering, and grain-filling milestones.',
    details: 'Pair soil moisture checks with raised-bed or drip efficiency to prevent drought stress or root rot.',
    order: 4,
  },
  {
    id: 'cm-fertilizer',
    title: '05. Soil-Test Guided Nutrition',
    category: 'Growth',
    summary: 'Band phosphorus at sowing and split nitrogen alongside early growth irrigations.',
    details: 'Include zinc and boron micronutrients where regional soil tests indicate deficiencies.',
    order: 5,
  },
  {
    id: 'cm-weeds',
    title: '06. Early Weed Management',
    category: 'Protection',
    summary: 'Control weeds during the critical first 30–45 days when crop canopy is still open.',
    details: 'Combine mechanical inter-row hoeing, stale seedbeds, and crop rotation to limit herbicide reliance.',
    order: 6,
  },
  {
    id: 'cm-pests',
    title: '07. Integrated Pest Management',
    category: 'Protection',
    summary: 'Monitor pest traps and spray only when Economic Threshold Levels are crossed.',
    details: 'Protect beneficial predator insects and rotate chemical modes of action carefully.',
    order: 7,
  },
  {
    id: 'cm-disease',
    title: '08. Proactive Disease Prevention',
    category: 'Protection',
    summary: 'Choose resistant varieties, improve field airflow, and scout leaves weekly.',
    details: 'Use ZARAA AI Disease Detection at early leaf spotting to confirm next diagnostic steps.',
    order: 8,
  },
  {
    id: 'cm-monitoring',
    title: '09. Regular Field Monitoring',
    category: 'Monitoring',
    summary: 'Walk fields weekly in a W-pattern to log vigor, moisture, and pest pressure.',
    details: 'Early detection prevents minor localized issues from becoming field-wide yield losses.',
    order: 9,
  },
  {
    id: 'cm-harvest',
    title: '10. Clean Harvesting & Storage',
    category: 'Harvest',
    summary: 'Harvest at physiological maturity and dry grain to safe storage moisture.',
    details: 'Clean threshing, rapid drying, and sealed storage preserve market grade and germination vigor.',
    order: 10,
  },
];
