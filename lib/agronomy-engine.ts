import type {
  CaseStatus,
  CropId,
  CropInfo,
  DiagnosisResult,
  FieldCase,
  Language,
  LocalizedText,
  SeverityLevel,
  SymptomId,
  SymptomInfo,
  YieldPlanInput,
  YieldPlanResult,
} from './types';

export const RWANDA_DISTRICTS: string[] = [
  'Bugesera', 'Burera', 'Gakenke', 'Gasabo', 'Gatsibo', 'Gicumbi',
  'Gisagara', 'Huye', 'Kamonyi', 'Karongi', 'Kayonza', 'Kicukiro',
  'Kirehe', 'Muhanga', 'Musanze', 'Ngoma', 'Ngororero', 'Nyabihu',
  'Nyagatare', 'Nyamagabe', 'Nyamasheke', 'Nyanza', 'Nyarugenge',
  'Nyaruguru', 'Rubavu', 'Ruhango', 'Rulindo', 'Rusizi', 'Rutsiro',
  'Rwamagana',
];

export const CROPS: CropInfo[] = [
  {
    id: 'beans',
    name: { rw: 'Ibishyimbo', en: 'Climbing & Bush Beans', fr: 'Haricots' },
    baseYieldKgPerAre: 18,
    esokoPriceRwfPerKg: 780,
    fertilizerCode: 'DAP + NPK 17-17-17',
    sampleImage: '/samples/bean-rust.jpg',
  },
  {
    id: 'maize',
    name: { rw: 'Ibigori', en: 'Maize', fr: 'Maïs' },
    baseYieldKgPerAre: 42,
    esokoPriceRwfPerKg: 460,
    fertilizerCode: 'DAP + Urea 46%',
    sampleImage: '/samples/maize-blight.jpg',
  },
  {
    id: 'potatoes',
    name: { rw: 'Ibirayi', en: 'Irish Potatoes', fr: 'Pommes de terre' },
    baseYieldKgPerAre: 185,
    esokoPriceRwfPerKg: 420,
    fertilizerCode: 'NPK 17-17-17 + Mancozeb',
    sampleImage: '/samples/potato-blight.jpg',
  },
  {
    id: 'cassava',
    name: { rw: 'Imyumbati', en: 'Cassava', fr: 'Manioc' },
    baseYieldKgPerAre: 160,
    esokoPriceRwfPerKg: 350,
    fertilizerCode: 'NPK 17-17-17 + Compost',
    sampleImage: '/samples/cassava.jpg',
  },
  {
    id: 'rice',
    name: { rw: 'Umuceri', en: 'Paddy Rice', fr: 'Riz' },
    baseYieldKgPerAre: 55,
    esokoPriceRwfPerKg: 680,
    fertilizerCode: 'DAP + Urea + KCl',
    sampleImage: '/samples/rice.jpg',
  },
  {
    id: 'tomatoes',
    name: { rw: 'Inyanya', en: 'Tomatoes', fr: 'Tomates' },
    baseYieldKgPerAre: 210,
    esokoPriceRwfPerKg: 620,
    fertilizerCode: 'NPK 17-17-17 + Calcium Nitrate',
    sampleImage: '/samples/tomatoes.jpg',
  },
  {
    id: 'coffee',
    name: { rw: 'Ikawa', en: 'Arabica Coffee', fr: 'Café' },
    baseYieldKgPerAre: 28,
    esokoPriceRwfPerKg: 1450,
    fertilizerCode: 'NPK 20-10-10 + Mulch',
    sampleImage: '/samples/coffee.jpg',
  },
  {
    id: 'bananas',
    name: { rw: 'Igitoki', en: 'Cooking Bananas', fr: 'Bananes' },
    baseYieldKgPerAre: 170,
    esokoPriceRwfPerKg: 320,
    fertilizerCode: 'Organic Manure + KCl',
    sampleImage: '/samples/bananas.jpg',
  },
];


  {
    id: 'sweet_potatoes', name: { rw: 'Ibijumba', en: 'Sweet potatoes', fr: 'Patates douces' }, baseYieldKgPerAre: 120, esokoPriceRwfPerKg: 400, fertilizerCode: 'Compost + balanced NPK',
  },
  {
    id: 'sorghum', name: { rw: 'Amasaka', en: 'Sorghum', fr: 'Sorgho' }, baseYieldKgPerAre: 18, esokoPriceRwfPerKg: 550, fertilizerCode: 'Compost + locally recommended NPK',
  },
  {
    id: 'wheat', name: { rw: 'Ingano', en: 'Wheat', fr: 'Blé' }, baseYieldKgPerAre: 28, esokoPriceRwfPerKg: 600, fertilizerCode: 'DAP + split nitrogen per soil test',
  },
  {
    id: 'millet', name: { rw: 'Uburo', en: 'Millet', fr: 'Mil' }, baseYieldKgPerAre: 12, esokoPriceRwfPerKg: 700, fertilizerCode: 'Compost + balanced nutrients',
  },
  {
    id: 'soybeans', name: { rw: 'Soya', en: 'Soybeans', fr: 'Soja' }, baseYieldKgPerAre: 18, esokoPriceRwfPerKg: 850, fertilizerCode: 'Inoculated seed + phosphorus per soil test',
  },
  {
    id: 'groundnuts', name: { rw: 'Ubunyobwa', en: 'Groundnuts', fr: 'Arachide' }, baseYieldKgPerAre: 16, esokoPriceRwfPerKg: 1100, fertilizerCode: 'Gypsum/calcium where soil test indicates',
  },
  {
    id: 'peas', name: { rw: 'Amashaza', en: 'Peas', fr: 'Pois' }, baseYieldKgPerAre: 20, esokoPriceRwfPerKg: 900, fertilizerCode: 'Compost + balanced NPK',
  },
  {
    id: 'onions', name: { rw: 'Ibitunguru', en: 'Onions', fr: 'Oignons' }, baseYieldKgPerAre: 180, esokoPriceRwfPerKg: 650, fertilizerCode: 'Well-cured compost + balanced NPK',
  },
  {
    id: 'cabbage', name: { rw: 'Amashu', en: 'Cabbage', fr: 'Chou' }, baseYieldKgPerAre: 250, esokoPriceRwfPerKg: 450, fertilizerCode: 'Compost + split nitrogen per soil test',
  },
  {
    id: 'carrots', name: { rw: 'Karoti', en: 'Carrots', fr: 'Carottes' }, baseYieldKgPerAre: 220, esokoPriceRwfPerKg: 500, fertilizerCode: 'Mature compost + balanced NPK',
  },
  {
    id: 'peppers', name: { rw: 'Urusenda', en: 'Sweet and hot peppers', fr: 'Poivrons et piments' }, baseYieldKgPerAre: 150, esokoPriceRwfPerKg: 900, fertilizerCode: 'Compost + balanced NPK',
  },
  {
    id: 'eggplant', name: { rw: 'Intoryi', en: 'Eggplant', fr: 'Aubergine' }, baseYieldKgPerAre: 180, esokoPriceRwfPerKg: 650, fertilizerCode: 'Compost + balanced NPK',
  },
  {
    id: 'avocado', name: { rw: 'Avoka', en: 'Avocado', fr: 'Avocat' }, baseYieldKgPerAre: 55, esokoPriceRwfPerKg: 700, fertilizerCode: 'Mulch + mature manure based on tree age',
  },
  {
    id: 'citrus', name: { rw: 'Amacunga n’indimu', en: 'Citrus', fr: 'Agrumes' }, baseYieldKgPerAre: 70, esokoPriceRwfPerKg: 600, fertilizerCode: 'Mature manure + balanced nutrients by tree age',
  },
  {
    id: 'sunflower', name: { rw: 'Izuba-rirashe', en: 'Sunflower', fr: 'Tournesol' }, baseYieldKgPerAre: 12, esokoPriceRwfPerKg: 900, fertilizerCode: 'Compost + balanced NPK',
  },
  {
    id: 'sugarcane', name: { rw: 'Ibisheke', en: 'Sugarcane', fr: 'Canne à sucre' }, baseYieldKgPerAre: 450, esokoPriceRwfPerKg: 120, fertilizerCode: 'Organic matter + split nutrients per soil test',
  },
\nexport const SYMPTOMS: SymptomInfo[] = [
  {
    id: 'yellow_leaves',
    label: { rw: 'Amababi ahinduka umuhondo', en: 'Yellowing leaves', fr: 'Jaunissement des feuilles' },
    shortHint: { rw: 'Ikibazo cy’intungamubiri cyangwa virusi', en: 'Nutrient deficit or early virus', fr: 'Carence ou virus' },
  },
  {
    id: 'brown_spots',
    label: { rw: 'Utudomo tw’ikigina cyangwa umukara', en: 'Dark brown leaf spots', fr: 'Taches brunes sur feuilles' },
    shortHint: { rw: 'Imyanda y’ibihumyo (Blight)', en: 'Fungal blight lesions', fr: 'Mildiou ou taches fongiques' },
  },
  {
    id: 'wilting',
    label: { rw: 'Igihingwa kirarabirana', en: 'Sudden plant wilting', fr: 'Flétrissement soudain' },
    shortHint: { rw: 'Bakteriya mu mizi cyangwa kubura amazi', en: 'Bacterial wilt or root stress', fr: 'Flétrissement bactérien' },
  },
  {
    id: 'white_mold',
    label: { rw: 'Uruhumbu rw’umweru ku mababi', en: 'White powdery mold', fr: 'Moisissure blanche' },
    shortHint: { rw: 'Powdery mildew mu gihe cy’ubukonje', en: 'Mildew in humid weather', fr: 'Oïdium par temps humide' },
  },
  {
    id: 'rust_pustules',
    label: { rw: 'Ibimeze nk’ingese ku mababi', en: 'Reddish-brown rust bumps', fr: 'Pustules de rouille' },
    shortHint: { rw: 'Indwara y’ingese (Rust)', en: 'Fungal rust pustules', fr: 'Rouille fongique' },
  },
  {
    id: 'leaf_curl',
    label: { rw: 'Amababi ahinamirana', en: 'Curling or distorted leaves', fr: 'Enroulement des feuilles' },
    shortHint: { rw: 'Udusimba tunyunyuza cyangwa virusi', en: 'Aphids, whiteflies, or mosaic', fr: 'Pucerons ou virose' },
  },
  {
    id: 'stem_rot',
    label: { rw: 'Igihimba kiboze hasi', en: 'Stem base rot', fr: 'Pourriture du collet' },
    shortHint: { rw: 'Ubushyuhe n’amazi menshi mu butaka', en: 'Waterlogged collar rot', fr: 'Pourriture humide' },
  },
  {
    id: 'insect_holes',
    label: { rw: 'Imyenge yacukuwe n’udusimba', en: 'Chewed holes & caterpillars', fr: 'Trous de chenilles' },
    shortHint: { rw: 'Nkongwa (Fall Armyworm) cyangwa udusimba', en: 'Armyworm or leaf beetles', fr: 'Chenille légionnaire' },
  },
  {
    id: 'mosaic_streaks',
    label: { rw: 'Imirongo y’umuhondo n’icyatsi', en: 'Mosaic streaks on foliage', fr: 'Mosaïque jaune-vert' },
    shortHint: { rw: 'Indwara ya virusi (CMD / MLN)', en: 'Viral mosaic pattern', fr: 'Virose en mosaïque' },
  },
  {
    id: 'fruit_lesions',
    label: { rw: 'Amabara ku mbuto cyangwa imisogwe', en: 'Lesions on pods or fruits', fr: 'Lésions sur fruits/gousses' },
    shortHint: { rw: 'Anthracnose cyangwa imibu y’imbuto', en: 'Anthracnose or fruit rot', fr: 'Anthracnose' },
  },
];

interface OfflineRule {
  code: string;
  cropIds: CropId[];
  triggers: SymptomId[];
  severity: SeverityLevel;
  pathogenType: LocalizedText;
  diseaseName: LocalizedText;
  summary: LocalizedText;
  immediateActions: LocalizedText[];
  treatmentPlan: LocalizedText[];
  yieldProtectionAdvice: LocalizedText[];
  smartNkunganireInput: string;
}

const OFFLINE_DISEASE_RULES: OfflineRule[] = [
  {
    code: 'POTATO_LATE_BLIGHT',
    cropIds: ['potatoes', 'tomatoes'],
    triggers: ['brown_spots', 'white_mold', 'stem_rot'],
    severity: 'high',
    pathogenType: {
      rw: 'Igihumyo (Phytophthora infestans)',
      en: 'Oomycete Fungus (Phytophthora infestans)',
      fr: 'Mildiou (Phytophthora infestans)',
    },
    diseaseName: {
      rw: 'Imvura y’Ibirayi / Kirabiranya (Late Blight)',
      en: 'Late Blight (Phytophthora)',
      fr: 'Mildiou de la pomme de terre / tomate',
    },
    summary: {
      rw: 'Indwara ikwirakwira vuba mu gihe cy’imvura n’ubukonje, igatera amababi kubora no kugabanya umusaruro hejuru ya 60%.',
      en: 'Rapidly spreading wet-weather blight causing dark lesions and severe tuber or fruit loss if untreated.',
      fr: 'Maladie fongique rapide par temps humide provoquant des nécroses foliaires sévères.',
    },
    immediateActions: [
      {
        rw: 'Katira kandi ukure mu murima amababi yanduye cyane kugira ngo utayakwirakwiza.',
        en: 'Prune and safely remove heavily infected lower leaves away from the plot.',
        fr: 'Retirez et détruisez les feuilles fortement infectées hors de la parcelle.',
      },
      {
        rw: 'Irinda kuhira amazi hejuru y’amababi nijoro.',
        en: 'Avoid overhead watering in the late afternoon or evening.',
        fr: 'Évitez d’arroser le feuillage en fin de journée.',
      },
    ],
    treatmentPlan: [
      {
        rw: 'Tera umuti wa Mancozeb (cyangwa Ridomil Gold wemejwe na RAB) buri minsi 7 igihe imvura ikomeje.',
        en: 'Apply RAB-approved Mancozeb or Metalaxyl-M + Mancozeb at 7-day intervals during rainy spells.',
        fr: 'Appliquez du Mancozèbe ou Métalaxyl-M homologué RAB tous les 7 jours par temps pluvieux.',
      },
      {
        rw: 'Menyesha Agronome w’Umurenge niba irenga 20% by’umurima byafashwe.',
        en: 'Notify the Sector Agronomist if over 20% of the field shows active lesions.',
        fr: 'Alertez l’Agronome de secteur si plus de 20 % de la parcelle est touchée.',
      },
    ],
    yieldProtectionAdvice: [
      {
        rw: 'Koresha imbuto zirobanuye za RAB (Kinigi, Kirundo) kandi wongere NPK 17-17-17 mu gihe cy’ihinga.',
        en: 'Plant certified RAB seed varieties (Kinigi, Kirundo) with balanced NPK 17-17-17.',
        fr: 'Utilisez des semences certifiées RAB (Kinigi, Kirundo) avec NPK 17-17-17.',
      },
    ],
    smartNkunganireInput: 'Mancozeb 80% WP (2.5 kg/ha) + NPK 17-17-17',
  },
  {
    code: 'MAIZE_FALL_ARMYWORM',
    cropIds: ['maize'],
    triggers: ['insect_holes', 'leaf_curl'],
    severity: 'high',
    pathogenType: {
      rw: 'Agasimba ka Nkongwa (Spodoptera frugiperda)',
      en: 'Insect Pest (Fall Armyworm)',
      fr: 'Ravageur (Chenille légionnaire d’automne)',
    },
    diseaseName: {
      rw: 'Nkongwa Idasanzwe mu Bigori (Fall Armyworm)',
      en: 'Fall Armyworm Infestation',
      fr: 'Chenille légionnaire du maïs',
    },
    summary: {
      rw: 'Nkongwa irya umutima w’ikigori igatuma kidakura neza kandi ikagabanya umusaruro.',
      en: 'Larvae feed deep inside the maize whorl, creating ragged windowpane holes and sawdust-like frass.',
      fr: 'Les larves dévorent le cornet du maïs et réduisent fortement la production d’épis.',
    },
    immediateActions: [
      {
        rw: 'Sura umurima kare mu gitondo utore nkongwa ziboneka mu mutima w’ikigori.',
        en: 'Scout early morning and hand-crush visible larvae inside the maize whorl.',
        fr: 'Inspectez le matin tôt et éliminez manuellement les chenilles visibles.',
      },
      {
        rw: 'Shyira ivu rivanze n’umusenyi cyangwa ifu y’ibibabi bya neem mu mutima w’ikigori.',
        en: 'Apply wood ash + fine sand or neem extract directly into the whorl on small plots.',
        fr: 'Appliquez de la cendre tamisée ou du neem dans le cornet sur petites surfaces.',
      },
    ],
    treatmentPlan: [
      {
        rw: 'Koresha umuti wemejwe na RAB (Emamectin benzoate cyangwa Pyrethrin) werekeje mu mutima w’ikigori.',
        en: 'Spray RAB-approved Emamectin benzoate or Bt bio-insecticide directly into the whorl.',
        fr: 'Pulvérisez Emamectine benzoate ou Bt homologué RAB dans le cornet.',
      },
    ],
    yieldProtectionAdvice: [
      {
        rw: 'Vanga ibigori n’ibishyimbo cyangwa Desmodium (Push-Pull) kugira ngo ugabanye nkongwa.',
        en: 'Intercrop maize with beans or Desmodium (Push-Pull) to disrupt pest egg-laying.',
        fr: 'Associez maïs et haricots ou Desmodium pour freiner les pontes.',
      },
    ],
    smartNkunganireInput: 'Emamectin Benzoate 5% SG + Urea 46% top-dressing',
  },
  {
    code: 'MAIZE_LEAF_BLIGHT',
    cropIds: ['maize'],
    triggers: ['brown_spots', 'yellow_leaves'],
    severity: 'medium',
    pathogenType: {
      rw: 'Igihumyo (Exserohilum turcicum)',
      en: 'Fungal Pathogen (Exserohilum turcicum)',
      fr: 'Champignon (Exserohilum turcicum)',
    },
    diseaseName: {
      rw: 'Urubobi rw’Amababi y’Ibigori (Northern Corn Leaf Blight)',
      en: 'Northern Corn Leaf Blight',
      fr: 'Helminthosporiose du maïs',
    },
    summary: {
      rw: 'Amabara maremare asa n’ikigina cyangwa ivu ku mababi y’ibigori agabanya imbaraga zo gukora intungamubiri.',
      en: 'Long cigar-shaped gray-tan lesions reduce photosynthetic leaf area during grain filling.',
      fr: 'Longues lésions gris-brun en forme de cigare réduisant le remplissage des grains.',
    },
    immediateActions: [
      {
        rw: 'Ntugashyire ibisigazwa by’ibigori byarwaye mu murima utabanje kubibora neza mu ifumbire.',
        en: 'Deep-bury or compost infected maize stover after harvest instead of leaving it on top.',
        fr: 'Enfouissez ou compostez les résidus infectés après récolte.',
      },
    ],
    treatmentPlan: [
      {
        rw: 'Niba uburwayi bukomeye mbere y’uko ibigori bimera imisatsi, gisha inama Agronome ku muti w’ibihumyo.',
        en: 'Consult your Sector Agronomist for targeted triazole/azoxystrobin fungicide before tasseling.',
        fr: 'Consultez l’Agronome pour un fongicide adapté avant la floraison.',
      },
    ],
    yieldProtectionAdvice: [
      {
        rw: 'Simburanya ibigori n’ibishyimbo buri gihembwe cy’ihinga kandi ukoreshe Urea igihe ibigori bigeze ku mavi.',
        en: 'Rotate maize with climbing beans and apply split Urea top-dressing at knee height.',
        fr: 'Pratiquez la rotation avec les haricots et fractionnez l’apport d’Urée.',
      },
    ],
    smartNkunganireInput: 'Hybrid Maize Seed (RHM) + DAP + Urea 46%',
  },
  {
    code: 'BEAN_RUST_ANTHRACNOSE',
    cropIds: ['beans'],
    triggers: ['rust_pustules', 'brown_spots', 'fruit_lesions'],
    severity: 'medium',
    pathogenType: {
      rw: 'Igihumyo (Uromyces appendiculatus)',
      en: 'Fungal Rust / Anthracnose',
      fr: 'Rouille / Anthracnose du haricot',
    },
    diseaseName: {
      rw: 'Ingese y’Ibishyimbo (Bean Rust)',
      en: 'Bean Rust & Pod Spot',
      fr: 'Rouille du haricot',
    },
    summary: {
      rw: 'Utudomo duto tumeze nk’ingese hasi ku mababi dutera amababi kuma kare no guhunguka.',
      en: 'Reddish-brown powdery pustules on leaf undersides cause premature leaf drop and shriveled pods.',
      fr: 'Pustules brun-rougeâtre sous les feuilles provoquant une chute prématurée du feuillage.',
    },
    immediateActions: [
      {
        rw: 'Ntukinjire mu murima w’ibishyimbo igihe amababi agifite ikime kugira ngo utanduze ibindi.',
        en: 'Avoid working inside bean rows while foliage is wet with morning dew or rain.',
        fr: 'Évitez de travailler dans la parcelle lorsque les feuilles sont humides.',
      },
    ],
    treatmentPlan: [
      {
        rw: 'Tera umuti urwanya ibihumyo wemejwe (Mancozeb cyangwa Copper oxychloride) hasi y’amababi.',
        en: 'Spray Mancozeb or Copper-based fungicide focusing on leaf undersides at first pustules.',
        fr: 'Appliquez du Mancozèbe ou du Cuivre sous les feuilles dès les premières pustules.',
      },
    ],
    yieldProtectionAdvice: [
      {
        rw: 'Koresha imbuto zifite ubudahangarwa za RAB (RWV / MAC) kandi wubahirize intera yo gutera.',
        en: 'Use RAB rust-tolerant climbing bean varieties and maintain proper row spacing for airflow.',
        fr: 'Utilisez les variétés résistantes RAB et respectez l’espacement pour aérer.',
      },
    ],
    smartNkunganireInput: 'RAB Certified Climbing Bean Seed + Copper Oxychloride',
  },
  {
    code: 'CASSAVA_MOSAIC',
    cropIds: ['cassava'],
    triggers: ['mosaic_streaks', 'leaf_curl', 'yellow_leaves'],
    severity: 'high',
    pathogenType: {
      rw: 'Virusi (Cassava Mosaic Virus)',
      en: 'Viral Disease (CMD / CBSD)',
      fr: 'Virose (Mosaïque du manioc)',
    },
    diseaseName: {
      rw: 'Uburwayi bwa Kabore mu Myumbati (Cassava Mosaic)',
      en: 'Cassava Mosaic Disease (CMD)',
      fr: 'Mosaïque du manioc',
    },
    summary: {
      rw: 'Imirongo y’umuhondo n’icyatsi hamwe no guhinamirana kw’amababi biterwa n’isazi y’umweru n’imbuto zanduye.',
      en: 'Mottled yellow-green leaf distortion transmitted by whiteflies and infected stem cuttings.',
      fr: 'Déformation et marbrure des feuilles transmises par les mouches blanches et boutures infectées.',
    },
    immediateActions: [
      {
        rw: 'Randura kandi utwike ibiti by’imyumbati bifite ibimenyetso igihe bikiri bito.',
        en: 'Rogue out and destroy infected cassava plants early if under 15% of the plot is affected.',
        fr: 'Arrachez et détruisez les plants infectés tôt si moins de 15 % est touché.',
      },
    ],
    treatmentPlan: [
      {
        rw: 'Ntukafate ingemwe z’imyumbati zikomoka ku giti cyagaragaje kabore kugira ngo utayikwirakwiza.',
        en: 'Never take stem cuttings from symptomatic plants; source clean cuttings from RAB nurseries.',
        fr: 'Ne prélevez jamais de boutures sur des plants atteints ; prenez des boutures saines RAB.',
      },
    ],
    yieldProtectionAdvice: [
      {
        rw: 'Tera imbuto za RAB zirwanya kabore (Nderabantu, NASE 14) kandi ubagare ku gihe.',
        en: 'Plant RAB-certified CMD-tolerant varieties (NASE 14 / NAROCASS 1) with timely weeding.',
        fr: 'Plantez les variétés tolérantes certifiées RAB avec un désherbage régulier.',
      },
    ],
    smartNkunganireInput: 'RAB Clean Cassava Cuttings + NPK 17-17-17',
  },
  {
    code: 'BANANA_XANTHOMONAS_WILT',
    cropIds: ['bananas'],
    triggers: ['wilting', 'yellow_leaves', 'fruit_lesions'],
    severity: 'high',
    pathogenType: {
      rw: 'Bakteriya (Xanthomonas vasicola)',
      en: 'Bacterial Wilt (BXW / Kirabiranya)',
      fr: 'Flétrissement bactérien du bananier (BXW)',
    },
    diseaseName: {
      rw: 'Kirabiranya y’Insina (Banana Xanthomonas Wilt)',
      en: 'Banana Xanthomonas Wilt (BXW)',
      fr: 'Bactériose du bananier (BXW)',
    },
    summary: {
      rw: 'Igihingwa kirahinduka umuhondo kikarabirana, imihokore ikabamo amazi y’umuhondo, igitoki kikabora imbere.',
      en: 'Bacterial infection causing rapid leaf yellowing, premature fruit ripening, and yellow ooze in stems.',
      fr: 'Infection bactérienne causant jaunissement rapide, maturation précoce et exsudat jaune.',
    },
    immediateActions: [
      {
        rw: 'Sukura umuhoro ukoresha ukoresheje Jik (1:5) cyangwa umuriro mbere yo gutema indi nsina.',
        en: 'Disinfect machetes and pruning knives with bleach (1:5) or flame between every single stool.',
        fr: 'Désinfectez les machettes à l’eau de Javel (1:5) ou au feu entre chaque touffe.',
      },
      {
        rw: 'Kura akana k’inyuma k’igitoki (Male bud) ukoresheje igiti gifite agasate aho gukoresha icyuma.',
        en: 'Twist off male buds early with a forked wooden stick to stop insect transmission.',
        fr: 'Supprimez le bourgeon mâle avec une fourche en bois dès la formation des régimes.',
      },
    ],
    treatmentPlan: [
      {
        rw: 'Temagura kandi utabe insina yafashwe (Single Diseased Stem Removal) uyishyire hanze y’urutoki, umenyeshe Agronome.',
        en: 'Cut infected stems at ground level (SDSR protocol) and report immediately to RAB / Sector Agronomist.',
        fr: 'Coupez les tiges infectées au ras du sol (protocole SDSR) et alertez l’Agronome.',
      },
    ],
    yieldProtectionAdvice: [
      {
        rw: 'Shyira isaso ihagije mu rutoki kandi ukoreshe ifumbire y’imborera hamwe na KCl.',
        en: 'Maintain deep organic mulch and potassium-rich fertilizer to strengthen healthy mats.',
        fr: 'Maintenez un paillage épais et un apport potassique pour renforcer les touffes saines.',
      },
    ],
    smartNkunganireInput: 'Sodium Hypochlorite Disinfectant + Organic Compost + KCl',
  },
];

export function localize(text: LocalizedText, lang: Language): string {
  return text[lang] || text.rw || text.en;
}

export function getCropById(cropId: CropId): CropInfo {
  return CROPS.find((c) => c.id === cropId) ?? CROPS[0];
}

export function diagnoseCropOffline(params: {
  cropId: CropId;
  symptomIds: SymptomId[];
  district: string;
  language: Language;
}): DiagnosisResult {
  const { cropId, symptomIds, district, language } = params;
  const crop = getCropById(cropId);

  let bestRule: OfflineRule | null = null;
  let bestScore = 0;

  for (const rule of OFFLINE_DISEASE_RULES) {
    if (!rule.cropIds.includes(cropId)) continue;
    const matchCount = rule.triggers.filter((t) => symptomIds.includes(t)).length;
    if (matchCount > bestScore) {
      bestScore = matchCount;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore > 0) {
    const confidencePct = Math.min(94, 66 + bestScore * 11);
    return {
      diseaseCode: bestRule.code,
      diseaseName: localize(bestRule.diseaseName, language),
      pathogenType: localize(bestRule.pathogenType, language),
      confidencePct,
      severity: bestRule.severity,
      summary: localize(bestRule.summary, language),
      immediateActions: bestRule.immediateActions.map((a) => localize(a, language)),
      treatmentPlan: bestRule.treatmentPlan.map((t) => localize(t, language)),
      yieldProtectionAdvice: bestRule.yieldProtectionAdvice.map((y) => localize(y, language)),
      smartNkunganireInput: bestRule.smartNkunganireInput,
      source: 'offline-engine',
    };
  }

  // Fallback general agronomic stress/nutrient advisory when specific symptoms don't match a high-risk rule
  const hasWiltingOrRot = symptomIds.includes('wilting') || symptomIds.includes('stem_rot');
  const severity: SeverityLevel = hasWiltingOrRot ? 'medium' : 'low';

  const fallbackName: LocalizedText = hasWiltingOrRot
    ? {
        rw: `Ihungabana ry’Imizi cyangwa Bakteriya (${localize(crop.name, 'rw')})`,
        en: `Root Stress or Early Wilt (${localize(crop.name, 'en')})`,
        fr: `Stress racinaire ou flétrissement (${localize(crop.name, 'fr')})`,
      }
    : {
        rw: `Ikibazo cy’Intungamubiri cyangwa Indwara y’Ibanze (${localize(crop.name, 'rw')})`,
        en: `Nutrient Deficiency or Early Foliar Stress (${localize(crop.name, 'en')})`,
        fr: `Carence nutritive ou stress foliaire (${localize(crop.name, 'fr')})`,
      };

  const fallbackSummary: LocalizedText = {
    rw: `Ibimenyetso byabonetse mu karere ka ${district} byerekana ko igihingwa gikeneye gusuzumwa n’Agronome no kongererwa intungamubiri zihagije.`,
    en: `Observed symptoms in ${district} indicate early nutrient or environmental stress requiring field verification by your Agronomist.`,
    fr: `Les symptômes observés à ${district} indiquent un stress précoce nécessitant un suivi agronomique.`,
  };

  return {
    diseaseCode: `${cropId.toUpperCase()}_GENERAL_STRESS`,
    diseaseName: localize(fallbackName, language),
    pathogenType: localize(
      {
        rw: 'Isuzuma ry’ibanze (Offline RAB Knowledge Base)',
        en: 'Preliminary Assessment (Offline RAB Knowledge Base)',
        fr: 'Évaluation préliminaire (Base locale RAB)',
      },
      language
    ),
    confidencePct: symptomIds.length > 0 ? 68 : 55,
    severity,
    summary: localize(fallbackSummary, language),
    immediateActions: [
      localize(
        {
          rw: 'Reba ko ubutaka budafite amazi menshi aretse cyangwa butakaye cyane.',
          en: 'Inspect soil drainage and moisture around the root zone.',
          fr: 'Vérifiez le drainage et l’humidité autour des racines.',
        },
        language
      ),
      localize(
        {
          rw: 'Fata ifoto isobanutse yo munsi y’ikibabi igihe ubonye interineti cyangwa uyereke Agronome.',
          en: 'Capture a close underside leaf photo for Sector Agronomist verification when back online.',
          fr: 'Prenez une photo nette du revers des feuilles pour validation par l’Agronome.',
        },
        language
      ),
    ],
    treatmentPlan: [
      localize(
        {
          rw: `Shyiramo ifumbire y’imborera iboze neza hamwe na ${crop.fertilizerCode} ukurikije inama za RAB.`,
          en: `Apply well-decomposed compost alongside ${crop.fertilizerCode} per RAB dosage guidelines.`,
          fr: `Apportez du compost bien décomposé avec ${crop.fertilizerCode} selon les normes RAB.`,
        },
        language
      ),
    ],
    yieldProtectionAdvice: [
      localize(
        {
          rw: 'Komeza kubagara no gushyira isaso mu murima kugira ngo ubutaka bubike amazi.',
          en: 'Keep rows weed-free and apply light mulching to preserve soil moisture.',
          fr: 'Maintenez le désherbage et un paillage léger pour conserver l’humidité.',
        },
        language
      ),
    ],
    smartNkunganireInput: crop.fertilizerCode,
    source: 'offline-engine',
  };
}

export function calculateYieldPlan(input: YieldPlanInput): YieldPlanResult {
  const crop = getCropById(input.cropId);
  const safeArea = Math.max(1, Math.min(10000, Number.isFinite(input.areaAres) ? input.areaAres : 10));

  const soilMultiplier: Record<YieldPlanInput['soilType'], number> = {
    volcanic: 1.18,
    clay_loam: 1.05,
    marshland: 1.12,
    sandy_loam: 0.88,
  };

  const tierMultiplier: Record<YieldPlanInput['inputTier'], number> = {
    organic: 0.84,
    standard: 1.08,
    intensive: 1.28,
  };

  const expectedYieldKg = Math.round(
    crop.baseYieldKgPerAre * safeArea * soilMultiplier[input.soilType] * tierMultiplier[input.inputTier]
  );

  // 1 hectare = 100 ares
  const yieldPerHaTons = Number(((expectedYieldKg / safeArea) * 0.1).toFixed(1));
  const estimatedRevenueRwf = expectedYieldKg * crop.esokoPriceRwfPerKg;

  const seedFactorPerAre: Record<CropId, number> = {
    beans: 0.65,
    maize: 0.25,
    potatoes: 20,
    cassava: 12,
    rice: 0.45,
    tomatoes: 0.01,
    coffee: 0.16,
    bananas: 1.1,
    sweet_potatoes: 8,
    sorghum: 0.12,
    wheat: 0.18,
    millet: 0.1,
    soybeans: 0.12,
    groundnuts: 0.12,
    peas: 0.12,
    onions: 0.01,
    cabbage: 0.003,
    carrots: 0.004,
    peppers: 0.003,
    eggplant: 0.003,
    avocado: 0.002,
    citrus: 0.002,
    sunflower: 0.08,
    sugarcane: 0.04,
  };

  const fertilizerScale = input.inputTier === 'organic' ? 0 : input.inputTier === 'standard' ? 1 : 1.35;
  const npkOrDapKg = Number((safeArea * 1.5 * fertilizerScale).toFixed(1));
  const ureaKg = Number((safeArea * 0.8 * fertilizerScale).toFixed(1));
  const organicCompostKg = Math.round(safeArea * (input.inputTier === 'organic' ? 140 : 85));
  const limeKg = input.soilType === 'sandy_loam' || input.soilType === 'clay_loam' ? Math.round(safeArea * 12) : 0;

  const highRainDistricts = ['Musanze', 'Rubavu', 'Nyabihu', 'Burera', 'Gicumbi', 'Karongi', 'Rusizi'];
  const blightRiskLevel: SeverityLevel =
    highRainDistricts.includes(input.district) && (input.cropId === 'potatoes' || input.cropId === 'tomatoes' || input.cropId === 'beans')
      ? 'high'
      : highRainDistricts.includes(input.district)
      ? 'medium'
      : 'low';

  const recommendations: LocalizedText[] = [
    {
      rw: `Koresha ibiro ${organicCompostKg.toLocaleString('en-US')} kg by'ifumbire y'imborera mbere yo gutera kuri ari ${safeArea}.`,
      en: `Incorporate ${organicCompostKg.toLocaleString('en-US')} kg of well-cured organic compost before planting across ${safeArea} ares.`,
      fr: `Incorporez ${organicCompostKg.toLocaleString('en-US')} kg de compost mûr avant le semis sur ${safeArea} ares.`,
    },
    input.inputTier === 'organic'
      ? {
          rw: 'Kubera ko wahisemo ubuhinzi gakondo bw’imborera, vanga igihingwa n’ibinyamisogwe kugira ngo wongere azote mu butaka.',
          en: 'With organic management, intercrop with legumes and use compost tea to sustain nitrogen levels.',
          fr: 'En mode biologique, associez des légumineuses pour enrichir le sol en azote.',
        }
      : {
          rw: `Fata ${npkOrDapKg} kg za NPK/DAP na ${ureaKg} kg za Urea kuri Smart Nkunganire ukoresheje ikarita y’umuhinzi.`,
          en: `Redeem ${npkOrDapKg} kg NPK/DAP and ${ureaKg} kg Urea through Smart Nkunganire System (SNS).`,
          fr: `Commandez ${npkOrDapKg} kg de NPK/DAP et ${ureaKg} kg d’Urée via Smart Nkunganire.`,
        },
    {
      rw:
        blightRiskLevel === 'high'
          ? `Meteo Rwanda iraburiira igihe cy'ubukonje muri ${input.district}: teganya imiti irwanya imvura y'ibihingwa kare.`
          : `Imiterere y'ikirere muri ${input.district} iraringaniye: kurikirana amazi n'isaso kugira ngo umusaruro utagabanuka.`,
      en:
        blightRiskLevel === 'high'
          ? `Meteo Rwanda highland moisture alert in ${input.district}: schedule preventive fungal scouting every 5 days.`
          : `Weather outlook in ${input.district} is moderate: maintain mulching to conserve root moisture.`,
      fr:
        blightRiskLevel === 'high'
          ? `Alerte humidité Meteo Rwanda à ${input.district} : inspectez les feuilles tous les 5 jours.`
          : `Conditions modérées à ${input.district} : maintenez le paillage pour préserver l’humidité.`,
    },
  ];

  return {
    cropId: input.cropId,
    expectedYieldKg,
    yieldPerHaTons,
    estimatedRevenueRwf,
    seedRequiredKg: Number((safeArea * seedFactorPerAre[input.cropId]).toFixed(1)),
    npkOrDapKg,
    ureaKg,
    organicCompostKg,
    limeKg,
    blightRiskLevel,
    recommendations,
  };
}

export function formatUssdReport(fieldCase: Pick<FieldCase, 'cropId' | 'district' | 'areaAres' | 'diagnosis' | 'symptomIds'>): string {
  const diagnosis = fieldCase.diagnosis;
  const sevCode = diagnosis?.severity === 'high' ? 'H' : diagnosis?.severity === 'medium' ? 'M' : 'L';
  // AI responses can omit optional-looking fields; never call slice on untrusted data.
  const cropCode = (typeof fieldCase.cropId === 'string' ? fieldCase.cropId : 'UNK').slice(0, 3).toUpperCase();
  const distCode = (typeof fieldCase.district === 'string' ? fieldCase.district : 'NONE').slice(0, 4).toUpperCase();
  const diseaseCode = typeof diagnosis?.diseaseCode === 'string' && diagnosis.diseaseCode.trim()
    ? diagnosis.diseaseCode.trim()
    : 'UNKNOWN';
  const disCode = diseaseCode.slice(0, 14);
  const symptomCount = Array.isArray(fieldCase.symptomIds) ? fieldCase.symptomIds.length : 0;
  return `*774*1*${distCode}*${cropCode}*${Math.round(Number(fieldCase.areaAres) || 0)}A*${sevCode}*${disCode}*S${symptomCount}#`;
}

export function exportCasesToCsv(cases: FieldCase[]): string {
  const escapeCsv = (val: string | number | undefined) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headers = [
    'CaseID',
    'CreatedAt',
    'District',
    'Sector',
    'Crop',
    'AreaAres',
    'DiseaseCode',
    'DiseaseName',
    'Severity',
    'ConfidencePct',
    'SyncStatus',
    'CaseStatus',
    'Farmer',
    'AgronomeNotes',
    'USSDPayload',
  ];

  const rows = cases.map((c) =>
    [
      c.id,
      c.createdAt,
      c.district,
      c.sector,
      c.cropId,
      c.areaAres,
      c.diagnosis.diseaseCode,
      c.diagnosis.diseaseName,
      c.diagnosis.severity,
      c.diagnosis.confidencePct,
      c.syncStatus,
      c.caseStatus,
      c.farmerName,
      c.agronomeNotes ?? '',
      c.ussdPayload,
    ]
      .map(escapeCsv)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export function markCasesSynced(cases: FieldCase[]): FieldCase[] {
  return cases.map((c) => (c.syncStatus === 'pending_sync' ? { ...c, syncStatus: 'synced' } : c));
}

export function updateCaseAgronomeReview(
  cases: FieldCase[],
  caseId: string,
  updates: { caseStatus: CaseStatus; agronomeNotes: string; agronomeName: string }
): FieldCase[] {
  return cases.map((c) =>
    c.id === caseId
      ? {
          ...c,
          caseStatus: updates.caseStatus,
          agronomeNotes: updates.agronomeNotes.trim(),
          agronomeName: updates.agronomeName.trim() || 'Agronome',
        }
      : c
  );
}
