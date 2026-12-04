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
  {
    id: 'sweet_potatoes', name: { rw: 'Ibijumba', en: 'Sweet potatoes', fr: 'Patates douces' }, baseYieldKgPerAre: 120, esokoPriceRwfPerKg: 400, fertilizerCode: 'Compost + balanced NPK', sampleImage: '/samples/sweet_potatoes.jpg',
  },
  {
    id: 'sorghum', name: { rw: 'Amasaka', en: 'Sorghum', fr: 'Sorgho' }, baseYieldKgPerAre: 18, esokoPriceRwfPerKg: 550, fertilizerCode: 'Compost + locally recommended NPK', sampleImage: '/samples/sorghum.jpg',
  },
  {
    id: 'wheat', name: { rw: 'Ingano', en: 'Wheat', fr: 'Blé' }, baseYieldKgPerAre: 28, esokoPriceRwfPerKg: 600, fertilizerCode: 'DAP + split nitrogen per soil test', sampleImage: '/samples/wheat.jpg',
  },
  {
    id: 'millet', name: { rw: 'Uburo', en: 'Millet', fr: 'Mil' }, baseYieldKgPerAre: 12, esokoPriceRwfPerKg: 700, fertilizerCode: 'Compost + balanced nutrients', sampleImage: '/samples/millet.jpg',
  },
  {
    id: 'soybeans', name: { rw: 'Soya', en: 'Soybeans', fr: 'Soja' }, baseYieldKgPerAre: 18, esokoPriceRwfPerKg: 850, fertilizerCode: 'Inoculated seed + phosphorus per soil test', sampleImage: '/samples/soybeans.jpg',
  },
  {
    id: 'groundnuts', name: { rw: 'Ubunyobwa', en: 'Groundnuts', fr: 'Arachide' }, baseYieldKgPerAre: 16, esokoPriceRwfPerKg: 1100, fertilizerCode: 'Gypsum/calcium where soil test indicates', sampleImage: '/samples/groundnuts.jpg',
  },
  {
    id: 'peas', name: { rw: 'Amashaza', en: 'Peas', fr: 'Pois' }, baseYieldKgPerAre: 20, esokoPriceRwfPerKg: 900, fertilizerCode: 'Compost + balanced NPK', sampleImage: '/samples/peas.jpg',
  },
  {
    id: 'onions', name: { rw: 'Ibitunguru', en: 'Onions', fr: 'Oignons' }, baseYieldKgPerAre: 180, esokoPriceRwfPerKg: 650, fertilizerCode: 'Well-cured compost + balanced NPK', sampleImage: '/samples/onions.jpg',
  },
  {
    id: 'cabbage', name: { rw: 'Amashu', en: 'Cabbage', fr: 'Chou' }, baseYieldKgPerAre: 250, esokoPriceRwfPerKg: 450, fertilizerCode: 'Compost + split nitrogen per soil test', sampleImage: '/samples/cabbage.jpg',
  },
  {
    id: 'carrots', name: { rw: 'Karoti', en: 'Carrots', fr: 'Carottes' }, baseYieldKgPerAre: 220, esokoPriceRwfPerKg: 500, fertilizerCode: 'Mature compost + balanced NPK', sampleImage: '/samples/carrots.jpg',
  },
  {
    id: 'peppers', name: { rw: 'Urusenda', en: 'Sweet and hot peppers', fr: 'Poivrons et piments' }, baseYieldKgPerAre: 150, esokoPriceRwfPerKg: 900, fertilizerCode: 'Compost + balanced NPK', sampleImage: '/samples/peppers.jpg',
  },
  {
    id: 'eggplant', name: { rw: 'Intoryi', en: 'Eggplant', fr: 'Aubergine' }, baseYieldKgPerAre: 180, esokoPriceRwfPerKg: 650, fertilizerCode: 'Compost + balanced NPK', sampleImage: '/samples/eggplant.jpg',
  },
  {
    id: 'avocado', name: { rw: 'Avoka', en: 'Avocado', fr: 'Avocat' }, baseYieldKgPerAre: 55, esokoPriceRwfPerKg: 700, fertilizerCode: 'Mulch + mature manure based on tree age', sampleImage: '/samples/avocado.jpg',
  },
  {
    id: 'citrus', name: { rw: 'Amacunga n’indimu', en: 'Citrus', fr: 'Agrumes' }, baseYieldKgPerAre: 70, esokoPriceRwfPerKg: 600, fertilizerCode: 'Mature manure + balanced nutrients by tree age', sampleImage: '/samples/citrus.jpg',
  },
  {
    id: 'sunflower', name: { rw: 'Izuba-rirashe', en: 'Sunflower', fr: 'Tournesol' }, baseYieldKgPerAre: 12, esokoPriceRwfPerKg: 900, fertilizerCode: 'Compost + balanced NPK', sampleImage: '/samples/sunflower.jpg',
  },
  {
    id: 'sugarcane', name: { rw: 'Ibisheke', en: 'Sugarcane', fr: 'Canne à sucre' }, baseYieldKgPerAre: 450, esokoPriceRwfPerKg: 120, fertilizerCode: 'Organic matter + split nutrients per soil test', sampleImage: '/samples/sugarcane.jpg',
  },
];

export const SYMPTOMS: SymptomInfo[] = [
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
    cropIds: ['potatoes'],
    triggers: ['brown_spots', 'white_mold', 'stem_rot'],
    severity: 'high',
    pathogenType: {
      rw: 'Igihumyo (Phytophthora infestans)',
      en: 'Oomycete Fungus (Phytophthora infestans)',
      fr: 'Mildiou (Phytophthora infestans)',
    },
    diseaseName: {
      rw: 'Kirabiranya cy’Ibirayi (Late Blight)',
      en: 'Irish Potato Late Blight',
      fr: 'Mildiou de la pomme de terre',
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
  {
    code: 'TOMATO_LATE_BLIGHT',
    cropIds: ['tomatoes'],
    triggers: ['brown_spots', 'white_mold', 'fruit_lesions', 'stem_rot'],
    severity: 'high',
    pathogenType: { rw: 'Igihumyo (Phytophthora infestans)', en: 'Oomycete Fungus (Phytophthora infestans)', fr: 'Mildiou (Phytophthora infestans)' },
    diseaseName: { rw: 'Kirabiranya cy’Inyanya (Late Blight)', en: 'Tomato Late Blight', fr: 'Mildiou de la tomate' },
    summary: { rw: 'Iyi ndwara yihuta cyane mu gihe cy’imvura n’ubukonje; itera utudomo ku mababi no ku matunda, igatuma umusaruro ugabanuka cyane.', en: 'A fast-moving cool-wet disease that spots leaves and rots fruit before harvest if not checked.', fr: 'Maladie rapide du frais et de l’humidité qui tache les feuilles et pourrit les fruits.' },
    immediateActions: [
      { rw: 'Kura amababi n’amatunda byafashwe ukabijyana kure y’umurima, ntibisigarire mu murima.', en: 'Remove infected leaves and fruit from the plot and destroy them away from the field.', fr: 'Retirez feuilles et fruits infectés et détruisez-les loin de la parcelle.' },
      { rw: 'Hira ku ma gitondo kugira ngo amababi yumuke vuba, ukureko imyanya y’umwuka ihagije.', en: 'Water at the root in the morning so foliage dries fast, and open the canopy for airflow.', fr: 'Arrosez au pied le matin et aérez la frondaison.' },
    ],
    treatmentPlan: [
      { rw: 'Tera umuti w’ibihumyo wemejwe na RAB (urugero: Mancozeb cyangwa Metalaxyl-M) ukurikije ingano iri ku karita yawo, oya ku minsi 7 mu mvura.', en: 'Apply a RAB-registered oomycete fungicide (for example mancozeb or metalaxyl-M) strictly at the label rate on a 7-day cycle while rains continue.', fr: 'Appliquez un fongicide homologué RAB (mancozèbe ou métalaxyl-M) à la dose indiquée sur l’emballage, tous les 7 jours.' },
      { rw: 'Menyesha Agronome w’Umurenge niba irenga 20% by’umurima byafashwe.', en: 'Notify the Sector Agronomist once more than 20% of the plot shows active lesions.', fr: 'Alertez l’Agronome de secteur au-delà de 20 % de la parcelle touchée.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Koresha imbuto zemejwe, ubungabuke intera iri hagati y’ibihingwa, kandi ugaragaze amababi yo hasi.', en: 'Use certified seed, keep plant spacing, and stake or prune lower leaflets off the soil.', fr: 'Semence certifiée, espacement et taille des folioles basses.' },
    ],
    smartNkunganireInput: 'Mancozeb 80% WP (rate per label) + Metalaxyl-M (rate per label)',
  },
  {
    code: 'TOMATO_BACTERIAL_WILT',
    cropIds: ['tomatoes'],
    triggers: ['wilting', 'stem_rot', 'yellow_leaves'],
    severity: 'high',
    pathogenType: { rw: 'Bakteriya (Ralstonia solanacearum)', en: 'Bacterial Pathogen (Ralstonia solanacearum)', fr: 'Bactérie (Ralstonia solanacearum)' },
    diseaseName: { rw: 'Kwararika kw’Inyanya (Bacterial Wilt)', en: 'Tomato Bacterial Wilt', fr: 'Flétrissement bactérien de la tomate' },
    summary: { rw: 'Igihingwa kirarabirana ku manywa kigakira ijoro, hanyuma kikuma burundu n’igiti gihinduka ikigina; iyi ndwara iboneka mu butaka bwinshi amazi.', en: 'Plants wilt in the heat of the day and recover overnight, then collapse with browning stems; the bacterium persists in waterlogged soil.', fr: 'Flétrissement diurne puis mort de la plante, tiges brunies ; la bactérie persiste dans les sols détrempés.' },
    immediateActions: [
      { rw: 'Kura igihingwa cyararitse ubujyane kure y’umurima, ntukibutse mu murima.', en: 'Dig out wilted plants and destroy them away from the field — never compost them in place.', fr: 'Arrachez et détruisez les plantes flétries loin de la parcelle.' },
      { rw: 'Koza intoki n’ibikoresho nyuma yo gukoraho, kuko bakteriya ikwirakwizwa n’ibikoresho.', en: 'Wash hands and tools after handling sick plants; the bacteria spread on blades.', fr: 'Lavez mains et outils après contact, la bactérie se propage par les lames.' },
    ],
    treatmentPlan: [
      { rw: 'Nta muti ushobora gukiza igihingwa cyarafashwe burundu; simbuza ubwoko bwihanganira iyi ndwara ukurikije inama za RAB n’iza Agronome.', en: 'No spray cures a plant already infected — replace with tolerant varieties on RAB and Sector Agronomist advice.', fr: 'Aucun traitement ne guérit une plante atteinte ; variétés tolérantes sur avis RAB / Agronome.' },
      { rw: 'Tangaza imirongo n’ukureho amazi yikubiriyeho kugira ngo ubutaka bwumuke.', en: 'Open drainage channels so the bed dries and standing water leaves the root zone.', fr: 'Creusez des drains pour assécher la planche.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Zunguruke inyanya n’ibihingwa bidafitanye isano (umuceri cyangwa ibigori) imyaka ibiri cyangwa irenga.', en: 'Rotate tomatoes away from solanaceous crops for two seasons or more, ideally through rice or maize.', fr: 'Rotation hors solanacées pendant deux saisons, idéalement via riz ou maïs.' },
    ],
    smartNkunganireInput: 'Tolerant certified varieties + drainage works + crop rotation',
  },
  {
    code: 'RICE_BLAST',
    cropIds: ['rice'],
    triggers: ['brown_spots', 'yellow_leaves'],
    severity: 'high',
    pathogenType: { rw: 'Igihumyo (Magnaporthe oryzae)', en: 'Fungal Pathogen (Magnaporthe oryzae)', fr: 'Champignon (Magnaporthe oryzae)' },
    diseaseName: { rw: 'Indwara y’Ibiba ry’Umuceri (Rice Blast)', en: 'Rice Blast', fr: 'Magnaporiose du riz' },
    summary: { rw: 'Itera utudomo dusa n’amaso ku mababi no ku mutwe w’umuceri, bigatuma ibara ridakura neza.', en: 'Produces eye-shaped leaf spots and neck rot that empty the panicle before grain fill.', fr: 'Taches en forme d’œil et nécrose du col qui vident la panicule.' },
    immediateActions: [
      { rw: 'Reba niba utudomo turi ku mutwe (neck blast), ukuremo ibihingwa bikomeye byafashwe.', en: 'Check the panicle neck; pull and burn severely infected plants.', fr: 'Inspectez le col de la panicule et retirez les plantes très touchées.' },
      { rw: 'Ntongere ifumbire ya azote (urea) igihe indwara iri gukuba.', en: 'Stop further nitrogen top-dressing while the outbreak is active.', fr: 'Suspendez les apports d’azote pendant l’épidémie.' },
    ],
    treatmentPlan: [
      { rw: 'Koresha umuti w’ibihumyo wemejwe na RAB ku muceri (urugero: Tricyclazole cyangwa Isoprothiolane) ukurikije ingano yo ku karita.', en: 'Use a RAB-registered rice blast fungicide (for example tricyclazole or isoprothiolane) exactly at the label dose.', fr: 'Utilisez un fongicide riz homologué RAB (tricyclazole ou isoprothiolane) à la dose de l’emballage.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera imbuto z’umuceri zirobanuye zemejwe, ungabanye ubwinshi bw’ibihingwa kuri m².', en: 'Sow certified resistant varieties and avoid over-dense transplanting.', fr: 'Semences certifiées et repiquage peu dense.' },
    ],
    smartNkunganireInput: 'Tricyclazole 75% WP (rate per label) + certified resistant seed',
  },
  {
    code: 'COFFEE_LEAF_RUST',
    cropIds: ['coffee'],
    triggers: ['rust_pustules', 'yellow_leaves'],
    severity: 'medium',
    pathogenType: { rw: 'Igihumyo (Hemileia vastatrix)', en: 'Fungal Pathogen (Hemileia vastatrix)', fr: 'Champignon (Hemileia vastatrix)' },
    diseaseName: { rw: 'Ingese y’Ikawa (Coffee Leaf Rust)', en: 'Coffee Leaf Rust', fr: 'Rouille du caféier' },
    summary: { rw: 'Igira utudomo tw’umuhondo bumeze nk’ingese munsi y’ibibabi, bigatuma ibibabi bicika n’umusaruro ukagabanuka.', en: 'Yellow-orange powdery pustules form under the leaves, causing early leaf drop and weak cherry fill.', fr: 'Pustules orangées sous les feuilles, chute foliaire et baisse de récolte.' },
    immediateActions: [
      { rw: 'Kusanya ibibabi byaguye ubijyane kure y’ikawa, ntubisigaze munsi y’igiti.', en: 'Collect and remove fallen leaves away from the coffee rows.', fr: 'Ramassez et éloignez les feuilles tombées.' },
      { rw: 'Sunika ibiti kugira ngo urumuri n’umwuka bihagire mu giti.', en: 'Prune shade and open the canopy so air and light move through.', fr: 'Taillez et aérez la frondaison.' },
    ],
    treatmentPlan: [
      { rw: 'Tera umuti w’ibihumyo wemejwe na RAB ku kawa (urugero: Copper oxychloride / Bordeaux) ukurikije ingano yo ku karita.', en: 'Apply a RAB-registered copper fungicide for coffee at the label dose.', fr: 'Appliquez une bouillie cuivrique homologuée à la dose de l’emballage.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Gira isaso n’ifumbire y’imborera kugira ngo ibiti bikomeze, ukoreshe ubworozi bwemejwe.', en: 'Maintain mulch and organic fertility, and use recommended planting material.', fr: 'Paillage, fertilité organique et matériel végétal recommandé.' },
    ],
    smartNkunganireInput: 'Copper oxychloride (rate per label) + mature compost',
  },
  {
    code: 'SWEET_POTATO_WEAVIL',
    cropIds: ['sweet_potatoes'],
    triggers: ['insect_holes', 'wilting'],
    severity: 'medium',
    pathogenType: { rw: 'Udusimba (Cylas formicarius)', en: 'Insect Pest (Sweet Potato Weevil)', fr: 'Ravageur (Charançon du patate douce)' },
    diseaseName: { rw: 'Udusimba tw’Ibijumba (Sweet Potato Weevil)', en: 'Sweet Potato Weevil', fr: 'Charançon des patates douces' },
    summary: { rw: 'Utunyamajwi turya ibiziba, bigatera impumuro mbi n’ibijumba bitari byo kurya cyangwa kubika.', en: 'Larvae bore into the storage roots, causing bitter, unmarketable tubers and poor keeping.', fr: 'Les larves forent les tubercules, rendant la récolte amère et mal conservable.' },
    immediateActions: [
      { rw: 'Cukura ibijumba vuba nyuma yo gukata, ntubisigaze mu butaka.', en: 'Lift roots promptly and never leave them exposed in the field.', fr: 'Récoltez vite et ne laissez aucun tubercule en terre.' },
      { rw: 'Kura ibihingwa byafashwe ubijyane kure, ntubyare ibiziba byafashwe.', en: 'Rogue out and destroy infested plants; never plant damaged roots.', fr: 'Détruisez les plantes touchées et ne plantez jamais des tubercules abîmés.' },
    ],
    treatmentPlan: [
      { rw: 'Ngisha Agronome w’Umurenge kuri insektiside yemejwe ku bijumba; irinde gukoresha ingano itari ku karita.', en: 'Ask the Sector Agronomist which registered insecticide fits sweet potato, and never exceed the label dose.', fr: 'Demandez à l’Agronome l’insecticide homologué et respectez la dose de l’emballage.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera ku butaka bworoshye, ukoreshe isaso, kandi uzunguruke ibihingwa (rotation).', en: 'Plant in light soil, ridge properly, mulch, and rotate away from sweet potato.', fr: 'Sol léger, buttage, paillage et rotation.' },
    ],
    smartNkunganireInput: 'Registered insecticide per label + clean planting vines',
  },
  {
    code: 'SORGHUM_ANTRACNOSE',
    cropIds: ['sorghum'],
    triggers: ['brown_spots', 'leaf_curl'],
    severity: 'medium',
    pathogenType: { rw: 'Igihumyo (Colletotrichum spp.)', en: 'Fungal Pathogen (Colletotrichum spp.)', fr: 'Champignon (Colletotrichum spp.)' },
    diseaseName: { rw: 'Indwara y’Utudomo ku Masaka (Sorghum Anthracnose)', en: 'Sorghum Anthracnose', fr: 'Anthracnose du sorgho' },
    summary: { rw: 'Itera utudomo duto tw’ikigina ku mababi no ku giti, igahindura amababi umuhondo no kugabanya uburebure bw’ikigumpe.', en: 'Small dark leaf and stalk lesions yellow the canopy and shrink grain heads.', fr: 'Petites taches foliaires et de tige, jaunissement et épis réduits.' },
    immediateActions: [
      { rw: 'Sunika ibihingwa byinshi byafashwe mbere y’uko ikigumpe kigaragara.', en: 'Cut out heavily infected plants before heading.', fr: 'Supprimez les plantes très touchées avant l’épiaison.' },
      { rw: 'Kwirinda gutera amazi hejuru y’ibihingwa nijoro.', en: 'Avoid late-day overhead watering that keeps leaves wet.', fr: 'Évitez l’irrigation tardive sur le feuillage.' },
    ],
    treatmentPlan: [
      { rw: 'Koresha umuti w’ibihumyo wemejwe na RAB ku masaka ukurikije ingano iri ku karita yawo.', en: 'Use a RAB-registered cereal fungicide at the label dose only.', fr: 'Fongicide céréales homologué RAB à la dose de l’emballage.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Hinga imbuto zemejwe, uzunguruke ibihingwa, kandi utubike neza mbere yo gutera.', en: 'Sow certified seed, rotate cereals, and cure stalks before planting.', fr: 'Semence certifiée, rotation et stockage propre des tiges.' },
    ],
    smartNkunganireInput: 'Registered cereal fungicide (rate per label) + certified seed',
  },
  {
    code: 'WHEAT_STEM_RUST',
    cropIds: ['wheat'],
    triggers: ['rust_pustules', 'yellow_leaves'],
    severity: 'high',
    pathogenType: { rw: 'Igihumyo (Puccinia graminis)', en: 'Fungal Pathogen (Puccinia graminis)', fr: 'Champignon (Puccinia graminis)' },
    diseaseName: { rw: 'Ingese y’Ingano (Wheat Stem Rust)', en: 'Wheat Stem Rust', fr: 'Rouille noire du blé' },
    summary: { rw: 'Ibimeze nk’ingese z’ikigina ku giti no ku mababi, bigatuma ingano idakura neza kandi umusaruro ugabanuka.', en: 'Reddish-brown pustules split stems and leaves, shrivelling the grain.', fr: 'Pustules brun-rouge sur tiges et feuilles, grains ridés.' },
    immediateActions: [
      { rw: 'Sura umurima inshuro ebyiri mu cyumweru, wibanda ku ngingo z’ibihingwa.', en: 'Scout twice weekly, focusing on stems and leaf sheaths.', fr: 'Surveillance deux fois par semaine sur tiges et gaines.' },
      { rw: 'Kura ibihingwa byafashwe cyane mbere y’uko ingese ikwirakwira.', en: 'Rogue severely infected plants before spores spread.', fr: 'Retirez les plantes très atteintes avant dissémination.' },
    ],
    treatmentPlan: [
      { rw: 'Tera umuti w’ingese wemejwe na RAB (urugero: Propiconazole cyangwa Tebuconazole) ku ngano, ukurikije ingano yo ku karita n’igihe cyo gutegereza.', en: 'Apply a RAB-registered cereal rust fungicide (for example propiconazole or tebuconazole) at the label dose and respect the harvest interval.', fr: 'Fongicide rouille homologué RAB à la dose de l’emballage, en respectant le délai de récolte.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera imbuto zirobanuye ku ngano, wirinde azote irenga.', en: 'Use certified resistant wheat varieties and avoid excess nitrogen.', fr: 'Variétés certifiées résistantes et azote maîtrisé.' },
    ],
    smartNkunganireInput: 'Propiconazole / Tebuconazole (rate per label) + resistant seed',
  },
  {
    code: 'MILLET_DOWNY_MILDREW',
    cropIds: ['millet'],
    triggers: ['white_mold', 'yellow_leaves', 'leaf_curl'],
    severity: 'medium',
    pathogenType: { rw: 'Igihumyo (Sclerospora graminicola)', en: 'Fungal Pathogen (Sclerospora graminicola)', fr: 'Champignon (Sclerospora graminicola)' },
    diseaseName: { rw: 'Uruhumbu rw’Umweru ku Buro (Millet Downy Mildew)', en: 'Millet Downy Mildew', fr: 'Mildiou du mil' },
    summary: { rw: 'Amababi ahinduka umuhondo hakaboneka uruhumbu rw’umweru munsi yayo, ibihingwa bikaguma bito.', en: 'Leaves pale yellow with a white downy growth underneath and stunted heads.', fr: 'Feuilles jaunies feutrées de blanc, épis chétifs.' },
    immediateActions: [
      { rw: 'Kura ibihingwa bifite uruhumbu ubijyane kure y’umurima.', en: 'Rogue out downy plants and destroy them away from the field.', fr: 'Arrachez les plantes feutrées et détruisez-les au loin.' },
      { rw: 'Ubugabanye ubwinshi bw’ibihingwa kugira ngo umwuka uhagire.', en: 'Thin the stand so the canopy dries quickly.', fr: 'Éclaircissez pour sécher le couvert.' },
    ],
    treatmentPlan: [
      { rw: 'Koresha umuti wemejwe na RAB wo kubika imbuto za mil; irinde gutera umuti utari wemezwa ku buro.', en: 'Use a RAB-approved seed treatment for millet rather than an unregistered spray.', fr: 'Traitement de semences agréé RAB plutôt qu’un produit non homologué.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera imbuto nshya zemejwe, ukurikize intera yo gutera kandi uzunguruke ibihingwa.', en: 'Sow fresh certified seed at recommended spacing and rotate.', fr: 'Semence neuve certifiée, espacement et rotation.' },
    ],
    smartNkunganireInput: 'Approved millet seed treatment + certified seed',
  },
  {
    code: 'SOYBEAN_FROGEYE_LEAF_SPOT',
    cropIds: ['soybeans'],
    triggers: ['brown_spots', 'yellow_leaves'],
    severity: 'medium',
    pathogenType: { rw: 'Igihumyo (Cercospora sojina)', en: 'Fungal Pathogen (Cercospora sojina)', fr: 'Champignon (Cercospora sojina)' },
    diseaseName: { rw: 'Utudomo tw’Amaso ku Soya (Frogeye Leaf Spot)', en: 'Soybean Frogeye Leaf Spot', fr: 'Septoriose du soja' },
    summary: { rw: 'Utudomo tumeze nk’amaso ku mababi, dufite impeta y’umukara, bigatuma ibibabi bicika kare.', en: 'Target-shaped spots with dark margins cause early leaf fall and light pods.', fr: 'Taches oculées à bord noir, chute précoce des feuilles.' },
    immediateActions: [
      { rw: 'Menya niba utudomo turi ku mababi yo hejuru, aho byangiza umusaruro kurushaho.', en: 'Check upper leaves — infection there costs the most yield.', fr: 'Contrôlez les feuilles hautes, les plus coûteuses en rendement.' },
      { rw: 'Kwirinda kunyereza ibihingwa byafashwe mu murima.', en: 'Avoid moving through wet foliage to slow spread.', fr: 'Évitez de circuler dans le feuillage mouillé.' },
    ],
    treatmentPlan: [
      { rw: 'Tera umuti w’ibihumyo wemejwe na RAB ku soya ukurikije ingano iri ku karita, cyane mu gihe cy’ubushyuhe n’ubukonje.', en: 'Apply a RAB-registered soybean fungicide at the label dose during humid flowering.', fr: 'Fongicide soja homologué à la dose de l’emballage en floraison humide.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Koresha imbuto zifite inokingo (inoculant) kandi uzunguruke soya n’ibindi bihingwa.', en: 'Inoculate seed and rotate soybeans away from previous soy plots.', fr: 'Inoculation des semences et rotation.' },
    ],
    smartNkunganireInput: 'Soybean inoculant + registered fungicide (rate per label)',
  },
  {
    code: 'GROUNDNUT_ROSETTE',
    cropIds: ['groundnuts'],
    triggers: ['mosaic_streaks', 'leaf_curl', 'yellow_leaves'],
    severity: 'high',
    pathogenType: { rw: 'Virusi iyitwa n’udusimba (Groundnut rosette virus)', en: 'Aphid-Borne Virus (Groundnut Rosette)', fr: 'Virus transmis par pucerons (Rosette de l’arachide)' },
    diseaseName: { rw: 'Indwara y’Urumuri ku Bunyobwa (Groundnut Rosette)', en: 'Groundnut Rosette', fr: 'Rosette de l’arachide' },
    summary: { rw: 'Ibibabi byikubira bikahinduka umuhondo, igihingwa kiguma gito cyane ntigitange ibinyabisi.', en: 'Leaves curl and yellow, plants stay dwarfed and produce no pods.', fr: 'Feuilles recroquevillées, plantes naines sans récolte.' },
    immediateActions: [
      { rw: 'Kura ibihingwa bifite ibimenyetso ubijyane kure y’umurima.', en: 'Pull and destroy rosette plants well away from the crop.', fr: 'Arrachez et détruisez les plantes rosettées.' },
      { rw: 'Reba udusimba tw’ibihanda (aphids) ku mababi mashya.', en: 'Inspect new growth for the aphids that carry the virus.', fr: 'Contrôlez les jeunes feuilles contre les pucerons vecteurs.' },
    ],
    treatmentPlan: [
      { rw: 'Ngisha Agronome kuri udusimba twa aphids; koresha gusa insektiside yemejwe ku bunyobwa n’ingano yo ku karita.', en: 'Confirm with the Sector Agronomist which registered aphid control suits groundnuts, applied at label dose.', fr: 'Validez avec l’Agronome un insecticide aphides homologué, à la dose de l’emballage.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera vuba mu mvura kugira ngo wirinde igihe cy’udusimba, koresha imbuto zemejwe.', en: 'Plant early with certified seed to escape peak aphid season.', fr: 'Semis précoce avec semence certifiée.' },
    ],
    smartNkunganireInput: 'Certified seed + registered aphid control (rate per label)',
  },
  {
    code: 'PEA_POWDERY_MILDEW',
    cropIds: ['peas'],
    triggers: ['white_mold', 'yellow_leaves'],
    severity: 'medium',
    pathogenType: { rw: 'Igihumyo (Erysiphe pisi)', en: 'Fungal Pathogen (Erysiphe pisi)', fr: 'Champignon (Erysiphe pisi)' },
    diseaseName: { rw: 'Uruhumbu rw’Umweru ku Mashaza (Powdery Mildew)', en: 'Pea Powdery Mildew', fr: 'Oïdium du pois' },
    summary: { rw: 'Ibibabi n’igiti bibonekaho ifu y’umweru, bigahinduka umuhondo kandi ibishyimbo bikagabanuka.', en: 'A white floury coating covers leaves and stems, yellowing them and shrinking pod fill.', fr: 'Feutrage blanc sur feuilles et tiges, jaunissement et grains petits.' },
    immediateActions: [
      { rw: 'Sunika ibihingwa bifashwe cyane hejuru kugira ngo umwuka uhagire.', en: 'Prune out the worst-covered growth to restore airflow.', fr: 'Supprimez les parties très feutrées pour aérer.' },
      { rw: 'Hira mu manywa make kugira ngo amababi atama buhoro.', en: 'Water early so leaves are not wet into the evening.', fr: 'Irriguez tôt pour un feuillage sec le soir.' },
    ],
    treatmentPlan: [
      { rw: 'Koresha umuti wemejwe na RAB ku mahaza (urugero: sulfur cyangwa fongicide y’ibihumyo) ukurikije ingano yo ku karita.', en: 'Use a RAB-registered pea mildew product (for example sulfur) at the label dose.', fr: 'Produit pois homologué RAB (soufre) à la dose de l’emballage.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera imbuto zemejwe zirobanuye, uterane intera ihagije hagati y’imirongo.', en: 'Sow resistant certified seed with wide row spacing.', fr: 'Semence résistante certifiée et larges intervalles.' },
    ],
    smartNkunganireInput: 'Sulfur-based fungicide (rate per label) + resistant seed',
  },
  {
    code: 'ONION_PURPLE_BLOTCH',
    cropIds: ['onions'],
    triggers: ['brown_spots', 'yellow_leaves', 'white_mold'],
    severity: 'medium',
    pathogenType: { rw: 'Igihumyo (Alternaria porri)', en: 'Fungal Pathogen (Alternaria porri)', fr: 'Champignon (Alternaria porri)' },
    diseaseName: { rw: 'Ibibara ry’Purupe ku Bitunguru (Purple Blotch)', en: 'Onion Purple Blotch', fr: 'Pourriture pourpre de l’oignon' },
    summary: { rw: 'Hagaragara utudomo tw’purupe ku mababi, tukahinduka umukara bigatuma ibitunguru bitakura neza.', en: 'Purple-brown leaf blotches enlarge and kill tips, thinning the bulb.', fr: 'Taches pourpres qui nécrosent le feuillage et réduisent le bulbe.' },
    immediateActions: [
      { rw: 'Kusanya amababi yumye n’ayafashwe uyajyane kure y’umurima.', en: 'Collect dead and spotted leaf tips and destroy them.', fr: 'Ramassez et détruisez les pointes nécrosées.' },
      { rw: 'Ntongere azote irenga igatuma amababi yoroha.', en: 'Avoid excess nitrogen that softens foliage.', fr: 'Évitez l’excès d’azote qui attendrit le feuillage.' },
    ],
    treatmentPlan: [
      { rw: 'Tera umuti w’ibihumyo wemejwe ku bitunguru ukurikije ingano iri ku karita, wibanda ku mababi yo hejuru.', en: 'Apply a RAB-registered onion fungicide at the label dose, covering upper leaves.', fr: 'Fongicide oignon homologué à la dose de l’emballage.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera ku butaka byuyuyunga, ukore drainage nziza, kandi ukize amababi yo hasi igihe cyo kubika.', en: 'Grow on well-drained beds and cure bulbs fully before storage.', fr: 'Planches bien drainées et séchage complet avant stockage.' },
    ],
    smartNkunganireInput: 'Onion fungicide (rate per label) + balanced NPK',
  },
  {
    code: 'CABBAGE_DIAMONDBACK_MOTH',
    cropIds: ['cabbage'],
    triggers: ['insect_holes', 'yellow_leaves'],
    severity: 'high',
    pathogenType: { rw: 'Udusimba (Plutella xylostella)', en: 'Insect Pest (Diamondback Moth)', fr: 'Ravageur (Chenille des choux)' },
    diseaseName: { rw: 'Imidende y’Amashu (Diamondback Moth)', en: 'Diamondback Moth Damage', fr: 'Chenille du chou (Plutella)' },
    summary: { rw: 'Imidende mito irya ibibabi bigatuma biba utwenge, kandi imvura n’ubukonje bwongera ibihumyo.', en: 'Small caterpillars shot-hole the leaves and open the head to rot.', fr: 'Jeunes chenilles perçant les feuilles et favorisant la pourriture.' },
    immediateActions: [
      { rw: 'Torera imidende n’amagi mu gitondo, ubijye mu mwiro w’ahantu hari umuvuduko.', en: 'Hand-pick larvae and egg clusters each morning and destroy them.', fr: 'Ramassez chenilles et œufs le matin et détruisez-les.' },
      { rw: 'Ikinge umurima n’urushundura ruto (mesh net) niba udusimba ari twinshi.', en: 'Cover beds with fine mesh where pressure is high.', fr: 'Couvrez les planches d’un filet fin si la pression est forte.' },
    ],
    treatmentPlan: [
      { rw: 'Koresha Bt (Bacillus thuringiensis) cyangwa insektiside yemejwe na RAB ku mashu, ukurikije ingano yo ku karita n’igihe cyo gutegereza mbere yo kubera.', en: 'Use Bt or a RAB-registered brassica insecticide at the label dose, respecting the pre-harvest interval.', fr: 'Bt ou insecticide crucifères homologué à la dose de l’emballage, en respectant le délai avant récolte.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Zunguruka amashu n’ibindi bihingwa, ukure ibisigazwa by’amashu ya mbere mu murima.', en: 'Rotate brassicas and clear old cabbage trash between crops.', fr: 'Rotation des crucifères et nettoyage des résidus.' },
    ],
    smartNkunganireInput: 'Bacillus thuringiensis (rate per label) + fine mesh row cover',
  },
  {
    code: 'CARROT_ALTERNARIA_LEAF_BLIGHT',
    cropIds: ['carrots'],
    triggers: ['brown_spots', 'yellow_leaves'],
    severity: 'medium',
    pathogenType: { rw: 'Igihumyo (Alternaria dauci)', en: 'Fungal Pathogen (Alternaria dauci)', fr: 'Champignon (Alternaria dauci)' },
    diseaseName: { rw: 'Amababi y’Ikigina ku Karoti (Alternaria Leaf Blight)', en: 'Carrot Alternaria Leaf Blight', fr: 'Alternariose de la carotte' },
    summary: { rw: 'Imbibi z’ikigina zikikije utudomo ku mababi, zigahinduka umuhondo no kuma, karoti ntizikure.', en: 'Dark blotches with yellow halos collapse the tops and thin the roots.', fr: 'Taches brunes halos jaunes, flétrissement du fanage et racines grêles.' },
    immediateActions: [
      { rw: 'Sunika ibibabi bikomeye byafashwe ukuremo ibyatsi by’umurima.', en: 'Remove badly spotted leaves and clear field weeds.', fr: 'Retirez les feuilles très touchées et désherbez.' },
      { rw: 'Ntuhire nijoro kugira ngo amababi atuma.', en: 'Stop evening irrigation so foliage dries.', fr: 'Évitez l’irrigation du soir.' },
    ],
    treatmentPlan: [
      { rw: 'Koresha umuti w’ibihumyo wemejwe ku karoti ukurikije ingano iri ku karita yawo.', en: 'Apply a RAB-registered carrot fungicide strictly at the label dose.', fr: 'Fongicide carotte homologué à la dose de l’emballage.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera imbuto zemejwe kandi zitagira indwara, ukore intera ihagije mu mirongo.', en: 'Sow certified disease-free seed with adequate row spacing.', fr: 'Semence certifiée saine et espacement suffisant.' },
    ],
    smartNkunganireInput: 'Carrot fungicide (rate per label) + certified seed',
  },
  {
    code: 'PEPPER_ANTHRACNOSE',
    cropIds: ['peppers'],
    triggers: ['fruit_lesions', 'brown_spots'],
    severity: 'high',
    pathogenType: { rw: 'Igihumyo (Colletotrichum spp.)', en: 'Fungal Pathogen (Colletotrichum spp.)', fr: 'Champignon (Colletotrichum spp.)' },
    diseaseName: { rw: 'Imyenge y’Umukara ku Rusenda (Anthracnose)', en: 'Pepper Anthracnose Fruit Rot', fr: 'Anthracnose du piment et poivron' },
    summary: { rw: 'Hagaragara imyenge y’umukara y’uzigamo ku tymberry, iryana umusaruro mu gihe cyo kubika.', en: 'Sunken dark rings rot the fruit late and empty the harvest in storage.', fr: 'Nécroses circulaires enfoncées pourrissant les fruits en conservation.' },
    immediateActions: [
      { rw: 'Kusanya imbuto zose zifite imyenge uzijyane kure y’umurima, ntuzigarukize nk’imbuto.', en: 'Gather every spotted fruit and destroy it — never save those as seed.', fr: 'Ramassez et détruisez tous les fruits tachés, sans en tirer de semences.' },
      { rw: 'Kura ibibabi byo hasi bifite utudomo.', en: 'Strip spotted lower leaves.', fr: 'Retirez les feuilles basses tachées.' },
    ],
    treatmentPlan: [
      { rw: 'Tera umuti w’ibihumyo wemejwe ku rusenda ukurikije ingano yo ku karita, wirinde kuytera igihe cy’ukwezi cy’umusaruro.', en: 'Use a RAB-registered solanaceous fungicide at the label dose and respect the harvest interval.', fr: 'Fongicide solanacées homologué à la dose de l’emballage, en respectant le délai de récolte.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Koresha imbuto zemejwe, ikora isaso, kandi uzunguruke ibirayi/inyanya n’urusenda.', en: 'Use certified seed, mulch, and rotate peppers away from potato and tomato.', fr: 'Semence certifiée, paillage, rotation hors solanacées.' },
    ],
    smartNkunganireInput: 'Pepper fungicide (rate per label) + organic mulch',
  },
  {
    code: 'EGGPLANT_BACTERIAL_WILT',
    cropIds: ['eggplant'],
    triggers: ['wilting', 'stem_rot'],
    severity: 'high',
    pathogenType: { rw: 'Bakteriya (Ralstonia solanacearum)', en: 'Bacterial Pathogen (Ralstonia solanacearum)', fr: 'Bactérie (Ralstonia solanacearum)' },
    diseaseName: { rw: 'Kwararika kw’Intoryi (Bacterial Wilt)', en: 'Eggplant Bacterial Wilt', fr: 'Flétrissement bactérien de l’aubergine' },
    summary: { rw: 'Igihingwa kirarabirana umunsi kigakira ijoro, hanyuma kikuma burundu; umuzi n’igiti biba umukara.', en: 'Plants wilt by day and recover at night, then collapse with brown stems.', fr: 'Flétrissement diurne puis mort de la plante, tiges brunies.' },
    immediateActions: [
      { rw: 'Kura ibihingwa bifashwe ubijyane kure, ugaragaze umwobo wabyo n’ahari amazi.', en: 'Dig out infected plants and leave the pit open; do not irrigate toward it.', fr: 'Arrachez les plantes atteintes et n’irriguez pas vers la fosse.' },
      { rw: 'Koza intoki n’ibikoresho nyuma yo gukora ku bihingwa byafashwe.', en: 'Wash hands and tools after touching sick plants.', fr: 'Lavez mains et outils après contact.' },
    ],
    treatmentPlan: [
      { rw: 'Nta muti ushobora gukiza igihingwa cyarafashwe; gusimbuza no gukoresha imbuto zirobanuye ni byo byonyine. Ngisha Agronome ku bwoko bwihanganira iyi ndwara.', en: 'No spray cures an infected plant — replace with grafted or tolerant varieties on agronomist advice.', fr: 'Aucun traitement ne guérit une plante atteinte ; variétés tolérantes/greffées sur avis agronomique.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Zunguruke ibihingwa bidafitanye isano (muceri/cereals), ukore drainage, kandi ukize ibisigazwa by’intoryi.', en: 'Rotate with non-solanaceous crops such as rice, drain beds, and clear eggplant debris.', fr: 'Rotation avec céréales, drainage et suppression des résidus.' },
    ],
    smartNkunganireInput: 'Tolerant/grafted planting material + drainage works',
  },
  {
    code: 'AVOCADO_PHYTOPHTHORA_ROOT_ROT',
    cropIds: ['avocado'],
    triggers: ['wilting', 'yellow_leaves', 'stem_rot'],
    severity: 'high',
    pathogenType: { rw: 'Igihumyo cy’Imizi (Phytophthora cinnamomi)', en: 'So-borne Oomycete (Phytophthora cinnamomi)', fr: 'Oomycète du sol (Phytophthora cinnamomi)' },
    diseaseName: { rw: 'Kubora kw’Imizi y’Avoka (Root Rot)', en: 'Avocado Phytophthora Root Rot', fr: 'Phytophtorose de l’avocatier' },
    summary: { rw: 'Amababi ahinduka umuhondo agahuma hejuru y’igiti, imizi ikabora kubera amazi menshi.', en: 'Leaves yellow and the canopy thins from the top down as roots blacken in wet soil.', fr: 'Jaunissement et dépérissement par le haut, racines noyées.' },
    immediateActions: [
      { rw: 'Hagarika kuhira hafi y’igiti kandi ukureho amazi yikubiriyeho.', en: 'Stop watering around the trunk and clear standing water.', fr: 'Stoppez l’irrigation au tronc et drainez les eaux stagnantes.' },
      { rw: 'Sunika igiti hejuru y’aho amazi ageza, ukore imirongo y’uko amazi yava.', en: 'Prune the crown and dig drainage channels away from the tree.', fr: 'Taillez la couronne et creusez des drains.' },
    ],
    treatmentPlan: [
      { rw: 'Koresha umuti wemejwe na RAB wa Phytophthora ku giti (urugero: Phosphonate injection cyangwa fosetil-Alu) ukurikije uburyo bwo ku karita; irinde kwihirira ingano.', en: 'Use a RAB-registered Phytophthora product (for example phosphonate) exactly as the label directs.', fr: 'Produit anti-Phytophthora homologué, strictement selon l’emballage.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera ku butaka bwuma neza, isaso itari hafi y’igiti, kandi koresha imbuto zitagira indwara.', en: 'Plant on well-drained land, keep mulch off the trunk, and use certified clean trees.', fr: 'Sol drainé, paillage éloigné du tronc, plants certifiés sains.' },
    ],
    smartNkunganireInput: 'Phosphonate product (label dose) + drainage works',
  },
  {
    code: 'CITRUS_CANKER',
    cropIds: ['citrus'],
    triggers: ['fruit_lesions', 'brown_spots', 'leaf_curl'],
    severity: 'high',
    pathogenType: { rw: 'Bakteriya (Xanthomonas citri)', en: 'Bacterial Pathogen (Xanthomonas citri)', fr: 'Bactérie (Xanthomonas citri)' },
    diseaseName: { rw: 'Ibisebe ry’Amacunga (Citrus Canker)', en: 'Citrus Canker', fr: 'Chancre bactérien des agrumes' },
    summary: { rw: 'Ibisebe bikomeye bifite impeta y’umuhondo ku mababi no ku tymberry, bikameneka no gutakaza amababi.', en: 'Raised corky lesions with yellow halos mark leaves and fruit, causing leaf drop.', fr: 'Croûtes liégeuses halos jaunes sur feuilles et fruits, chute foliaire.' },
    immediateActions: [
      { rw: 'Tangira ukure ibice bifite ibisebe, ubishire mu mwiro w’ahantu hari izuba.', en: 'Prune out cankered twigs and burn the material.', fr: 'Taillez les rameaux chancreux et brûlez-les.' },
      { rw: 'Ntucike ibiti igihe imvura igwa, kuko bakteriya yikwirakwiza n’amazi.', en: 'Avoid wounding trees in wet weather — bacteria spread through rain splash.', fr: 'Évitez les blessures par temps humide.' },
    ],
    treatmentPlan: [
      { rw: 'Tera umuti wa copper wemejwe na RAB ku macunga ukurikije ingano yo ku karita, kandi ugaragaze ubworozi bw’ibisebe Agronome.', en: 'Apply a RAB-registered copper programme at the label dose and report canker to the Sector Agronomist.', fr: 'Programme cuivrique homologué à la dose de l’emballage et signalement à l’Agronome.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Koresha imbuto zitagira indwara zemejwe, kandi zirinde kuzana amashami y’ahandi utayenzuye.', en: 'Plant certified disease-free stock and never move untested scionwood.', fr: 'Matériel certifié et interdiction de greffons non contrôlés.' },
    ],
    smartNkunganireInput: 'Copper bactericide (rate per label) + certified stock',
  },
  {
    code: 'SUNFLOWER_DOWNY_MILDEW',
    cropIds: ['sunflower'],
    triggers: ['white_mold', 'yellow_leaves', 'leaf_curl'],
    severity: 'medium',
    pathogenType: { rw: 'Igihumyo (Plasmopara halstedii)', en: 'Fungal Pathogen (Plasmopara halstedii)', fr: 'Champignon (Plasmopara halstedii)' },
    diseaseName: { rw: 'Uruhumbu rw’Umweru ku Zuba-rirashe (Downy Mildew)', en: 'Sunflower Downy Mildew', fr: 'Mildiou du tournesol' },
    summary: { rw: 'Ibibabi bihinduka umuhondo hejuru, hakaboneka uruhumbu rw’umweru hasi, ibiti bigagara bito.', en: 'Upper leaves pale, white down forms underneath, and plants stay stunted.', fr: 'Décoloration foliaire, feutrage blanc et nanisme.' },
    immediateActions: [
      { rw: 'Kura ibihingwa bifite uruhumbu ubijyane kure y’umurima.', en: 'Rogue and destroy downy plants away from the crop.', fr: 'Arrachez et détruisez les plantes feutrées.' },
      { rw: 'Ntuterane ubwinshi bw’ibihingwa kugira ngo umwuka uhagire.', en: 'Avoid over-dense stands so foliage dries.', fr: 'Évitez les densités excessives.' },
    ],
    treatmentPlan: [
      { rw: 'Koresha umuti wemejwe na RAB wo kubika imbuto za tournesol; irinde gutera umuti utari wemezwa.', en: 'Use a RAB-approved sunflower seed treatment rather than an unregistered spray.', fr: 'Traitement de semences tournesol agréé RAB.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Terera imbuto zirobanuye zemejwe, uzunguruke tournesol n’ibindi bihingwa.', en: 'Sow resistant certified seed and rotate sunflower.', fr: 'Semences résistantes certifiées et rotation.' },
    ],
    smartNkunganireInput: 'Sunflower seed treatment + resistant certified seed',
  },
  {
    code: 'SUGARCANE_MOSAIC',
    cropIds: ['sugarcane'],
    triggers: ['mosaic_streaks', 'yellow_leaves'],
    severity: 'medium',
    pathogenType: { rw: 'Virusi iyitwa n’udusimba (Sugarcane mosaic virus)', en: 'Aphid-Borne Virus (Sugarcane Mosaic)', fr: 'Virus transmis par pucerons (Mosaïque de la canne)' },
    diseaseName: { rw: 'Ibara ry’Amabara ku Bisheke (Sugarcane Mosaic)', en: 'Sugarcane Mosaic', fr: 'Mosaïque de la canne à sucre' },
    summary: { rw: 'Amababi agaragaza imirongo y’umuhondo n’icyatsi, igihingwa kigagara gito kandi umusharara ukagabanuka.', en: 'Yellow-green streaks appear on leaves, growth stunts and sugar yield falls.', fr: 'Stries jaunes et vertes, nanisme et baisse de richesse en sucre.' },
    immediateActions: [
      { rw: 'Kura ibishishwa bifite imirongo y’indwara ubijyane kure.', en: 'Remove and destroy badly streaked stools.', fr: 'Supprimez et détruisez les souches très striées.' },
      { rw: 'Reba udusimba tw’ibihanda ku mashami mashya.', en: 'Inspect new shoots for the aphids that transmit it.', fr: 'Contrôlez les jeunes pousses contre les pucerons.' },
    ],
    treatmentPlan: [
      { rw: 'Nta muti ukiza virusi; gukoresha imbuto zitagira virusi ni byo nyamukuru. Ngisha Agronome ku bwoko bwemejwe.', en: 'No chemical controls a virus — plant certified virus-free setts; confirm varieties with the Agronomist.', fr: 'Aucun produit contre un virus ; utiliser des boutures certifiées indemnes.' },
    ],
    yieldProtectionAdvice: [
      { rw: 'Koresha ibishishwa by’imbuto zemejwe, ukize ibisigazwa by’imyaka yashize, kandi ugaragaze ubworozi.', en: 'Use certified setts, remove old crop trash, and report outbreaks.', fr: 'Boutures certifiées, nettoyage des résidus et signalement.' },
    ],
    smartNkunganireInput: 'Certified virus-free setts + field sanitation',
  },,

  {
    code: 'RICE_YELLOW_MOTTLE_VIRUS',
    cropIds: ['rice'],
    triggers: ['yellow_leaves', 'mosaic_streaks'],
    severity: 'high',
    pathogenType: {
      rw: 'Virusi y’umuceri (Rice yellow mottle virus - RYMV)',
      en: 'Viral disease (Rice yellow mottle virus - RYMV)',
      fr: 'Maladie virale (virus de la panachure jaune du riz - RYMV)',
    },
    diseaseName: {
      rw: 'Ikivejuru cy’Umuceri (RYMV)',
      en: 'Rice Yellow Mottle Virus (RYMV)',
      fr: 'Panachure jaune du riz (RYMV)',
    },
    summary: {
      rw: 'Virusi yibasira umuceri. Ibimenyetso bishobora kuba imirongo y’umuhondo n’icyatsi ku mababi akiri mato, amababi agahinduka ibara, igihingwa kikagwingira, kikagira amashami make n’amahundo atuzuye. Ibimenyetso byonyine ntibyemeza RYMV; hakenewe ifoto n’isuzuma ry’umuhanga cyangwa laboratwari.',
      en: 'A rice virus that can cause yellow-green mottling or streaks on young leaves, stunting, fewer tillers and poorly filled or sterile grains. Symptoms alone do not confirm RYMV; image review and expert or laboratory confirmation may be needed.',
      fr: 'Virus du riz provoquant marbrures ou stries jaune-vert, nanisme, moins de talles et panicules mal remplies. Les symptômes seuls ne confirment pas le RYMV.',
    },
    immediateActions: [
      {
        rw: 'Shyira ikimenyetso ku bihingwa bikekwa ko byanduye kandi ugabanye kubikoraho cyangwa kunyura hagati yabyo ukajya ku bihingwa bizima.',
        en: 'Mark suspected plants and avoid handling them before healthy plants; minimize movement through affected rows.',
        fr: 'Repérez les plants suspects et évitez de les manipuler avant les plants sains.',
      },
      {
        rw: 'Niba ibimenyetso bikiri bike, kura igihingwa gikekwa hamwe n’imizi, ugishyire mu mufuka cyangwa ahandi hateganyijwe imyanda yanduye kure y’umurima; ntukagishyire mu ifumbire mvaruganda.',
        en: 'When incidence is low, carefully rogue suspected plants with roots and contain them for safe disposal away from the field; do not leave infected residues in the plot or compost them.',
        fr: 'Si l’infection est limitée, arrachez soigneusement les plants suspects et éliminez-les loin de la parcelle.',
      },
      {
        rw: 'Fata amafoto y’igihingwa cyose, ikibabi cyegereye n’umurima wose; menyesha Agronome w’Umurenge cyangwa RAB kugira ngo yemeze indwara.',
        en: 'Photograph the whole plant, close-up leaves and field pattern; ask the Sector Agronomist or RAB to confirm the diagnosis.',
        fr: 'Photographiez la plante, les feuilles et la parcelle puis demandez une confirmation à un agronome.',
      },
    ],
    treatmentPlan: [
      {
        rw: 'Nta muti wica RYMV ngo ukize umuceri wamaze kwandura. Ntukoreshe fungicide cyangwa umuti wica virusi utabwiwe n’umuhanga; imiti yica udukoko na yo ntikiza igihingwa cyamaze kwandura.',
        en: 'There is no chemical cure for rice already infected with RYMV. Fungicides do not treat this virus, and insecticides cannot cure an infected plant.',
        fr: 'Il n’existe pas de traitement chimique curatif du riz déjà infecté par le RYMV. Les fongicides et insecticides ne guérissent pas la plante.',
      },
      {
        rw: 'Mu gihembwe gikurikira, koresha imbuto z’umuceri zemewe kandi zifite ubudahangarwa cyangwa ukwihanganira RYMV, ariko ubanze wemeze ubwoko buboneka kandi bwemejwe mu Rwanda na RAB cyangwa Agronome.',
        en: 'For the next season, use certified rice seed and a variety with documented RYMV resistance or tolerance; confirm locally available and officially recommended varieties with RAB before purchase.',
        fr: 'Pour la prochaine campagne, utilisez des semences certifiées et une variété résistante ou tolérante confirmée auprès du RAB.',
      },
      {
        rw: 'Kurwanya udukoko dutwara virusi bikorwa gusa nyuma yo kumenya udukoko turi mu murima no kugisha inama Agronome ku muti wemewe ku muceri mu Rwanda; ntukavange imiti cyangwa ngo ukoreshe igipimo kitanditse ku kirango.',
        en: 'Manage insect vectors only after identifying them and consulting an agronomist about a product registered for rice in Rwanda; follow the label and never improvise a dose.',
        fr: 'Ne gérez les insectes vecteurs qu’après identification et conseil agronomique sur un produit homologué pour le riz au Rwanda.',
      },
    ],
    yieldProtectionAdvice: [
      {
        rw: 'Kurandura umuceri wibereyeho nyuma y’isarura n’ibisigazwa byanduye; kurandura ibyatsi bishobora kubika virusi n’udukoko tuyitwara.',
        en: 'Remove volunteer rice, infected stubble and relevant weed hosts after harvest to reduce sources of virus and vectors.',
        fr: 'Éliminez les repousses de riz, chaumes infectés et mauvaises herbes hôtes après récolte.',
      },
      {
        rw: 'Huza igihe cyo gutera n’abandi bahinzi bo hafi, sukura ibikoresho hagati y’imirima, kandi wirinde gukomeretsa ibihingwa igihe cyo kubagara no kwimura ingemwe.',
        en: 'Synchronize planting with nearby farmers, clean tools between fields and minimize plant injuries during weeding and transplanting.',
        fr: 'Synchronisez les semis, nettoyez les outils entre parcelles et évitez les blessures lors du désherbage et du repiquage.',
      },
    ],
    smartNkunganireInput: 'Certified RYMV-resistant/tolerant rice seed (confirm availability and recommendation with RAB); no curative pesticide',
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
