import type { Language } from './types';

export interface Dictionary {
  brand: string;
  nav: {
    wizard: string;
    cases: string;
    yield: string;
  };
  primaryCta: string;
  roles: {
    farmer: string;
    agronome: string;
    umworozi: string;
  };
  connectivity: {
    online: string;
    lowDataOn: string;
    lowDataOff: string;
    syncNow: string;
    pendingCount: string;
    allSynced: string;
    installApp: string;
  };
  wizard: {
    kicker: string;
    title: string;
    subtitle: string;
    step1Label: string;
    step2Label: string;
    step3Label: string;
    step4Label: string;
    cropQuestion: string;
    districtLabel: string;
    sectorLabel: string;
    sectorPlaceholder: string;
    sectorLoading: string;
    areaLabel: string;
    farmerLabel: string;
    nextBtn: string;
    backBtn: string;
    analyzeBtn: string;
    step2Title: string;
    step2Hint: string;
    uploadPhoto: string;
    compressedNotice: string;
    symptomsTitle: string;
    selectedCount: string;
    analyzingTitle: string;
    analyzingSub: string;
    diagnosisSourceAi: string;
    diagnosisSourceOffline: string;
    confidence: string;
    severityLabel: string;
    severity: {
      low: string;
      medium: string;
      high: string;
    };
    verification: {
      title: string;
      corroborated: string;
      partial: string;
      conflicting: string;
      insufficient: string;
      hint: string;
      gapsTitle: string;
    };
    differentials: {
      title: string;
      subtitle: string;
      supports: string;
      against: string;
      nextCheck: string;
    };
    immediateTitle: string;
    treatmentTitle: string;
    yieldTitle: string;
    snsInputLabel: string;
    step4Title: string;
    step4Sub: string;
    phoneLabel: string;
    ussdPreviewLabel: string;
    submitOnlineBtn: string;
    saveOfflineBtn: string;
    submittedSuccess: string;
    viewInCasesBtn: string;
    startAnotherBtn: string;
    aiErrorNotice: string;
    useOfflineFallbackBtn: string;
  };
  cases: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterPendingSync: string;
    filterNeedsAgronome: string;
    filterVerified: string;
    filterEscalated: string;
    exportCsv: string;
    exportJson: string;
    colCropDistrict: string;
    colDisease: string;
    colSeverity: string;
    colStatus: string;
    colSync: string;
    syncedLabel: string;
    pendingSyncLabel: string;
    statusLabels: {
      pending_agronome: string;
      verified: string;
      escalated_rab: string;
    };
    selectCasePrompt: string;
    agronomePanelTitle: string;
    agronomeNameLabel: string;
    agronomeNotesLabel: string;
    verifyBtn: string;
    escalateRabBtn: string;
    ussdCopyLabel: string;
    copiedLabel: string;
    emptyState: string;
    resetFilters: string;
  };
  yield: {
    title: string;
    subtitle: string;
    cropLabel: string;
    areaLabel: string;
    soilLabel: string;
    seasonLabel: string;
    inputTierLabel: string;
    districtLabel: string;
    soilTypes: {
      volcanic: string;
      clay_loam: string;
      sandy_loam: string;
      marshland: string;
    };
    inputTiers: {
      organic: string;
      standard: string;
      intensive: string;
    };
    expectedHarvest: string;
    yieldRate: string;
    estimatedValue: string;
    blightRisk: string;
    inputsTitle: string;
    seedLabel: string;
    fertilizerLabel: string;
    ureaLabel: string;
    compostLabel: string;
    limeLabel: string;
    guidanceTitle: string;
    askAiTipsBtn: string;
    aiTipsLoading: string;
    aiTipsTitle: string;
  };
  login: {
    republicLabel: string;
    ministryLabel: string;
    title: string;
    subtitle: string;
    signinTab: string;
    signupTab: string;
    signupTitle: string;
    signupSubtitle: string;
    rolePrompt: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    districtLabel: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    passwordLabel: string;
    showPassword: string;
    hidePassword: string;
    forgotPassword: string;
    forgotHelp: string;
    signInBtn: string;
    createAccountBtn: string;
    noAccountPrompt: string;
    validationError: string;
    invalidCredentialsError: string;
    signupValidationError: string;
    switchAccountBtn: string;
    signedInAs: string;
    overlaySigninTitle: string;
    overlaySigninDesc: string;
    overlaySigninAction: string;
    overlaySignupTitle: string;
    overlaySignupDesc: string;
    overlaySignupAction: string;
    successSigninTitle: string;
    successSignupTitle: string;
    successPreparingDesc: string;
    enterAppNow: string;
  };
  footer: {
    poweredBy: string;
  };
}

export const DICTIONARIES: Record<Language, Dictionary> = {
  rw: {
    brand: 'AgroCare',
    nav: {
      wizard: 'Isuzuma',
      cases: 'Imirima',
      yield: 'Umusaruro',
    },
    primaryCta: 'Isuzuma Rishya',
    roles: {
      farmer: 'Umuhinzi',
      agronome: 'Agronome',
      umworozi: 'Umworozi',
    },
    connectivity: {
      online: 'Interineti irahari',
      lowDataOn: 'Interineti Nke: Yaka',
      lowDataOff: 'Interineti Nke',
      syncNow: 'Ohereza Byose',
      pendingCount: 'bitegereje koherezwa',
      allSynced: 'Byose byoherejwe',
      installApp: 'Shyira muri Terefone',
    },
    wizard: {
      kicker: 'RAB · Abahinzi · Agronomes',
      title: 'Isuzuma ry’Igihingwa',
      subtitle:
        'Shyiraho ifoto isobanutse y’igihingwa. AI izakimenya ubwayo, isuzume ibimenyetso kandi iguhe inama zifatika. Isuzuma risaba interineti.',
      step1Label: '1. Aho umurima uherereye',
      step2Label: '2. Ifoto n’ibimenyetso',
      step3Label: '3. Isuzuma',
      step4Label: '4. Ohereza',
      cropQuestion: 'Amakuru y’umurima',
      districtLabel: 'Akarere',
      sectorLabel: 'Umurenge',
      sectorPlaceholder: 'Hitamo umurenge',
      sectorLoading: 'Turabushakisha…',
      areaLabel: 'Ubuso (Ari)',
      farmerLabel: 'Izina ry’Umuhinzi cyangwa Koperative',
      nextBtn: 'Komeza',
      backBtn: 'Subira Inyuma',
      analyzeBtn: 'Komeza usuzume',
      step2Title: 'Shyiraho ifoto y’igihingwa',
      step2Hint:
        'Ifoto irakenewe kugira ngo AI imenye igihingwa kandi isuzume ikibazo. Guhitamo ibimenyetso ni ubushake; ushobora kubireka AI ikabisesengura iri ku ifoto.',
      uploadPhoto: 'Ongeraho ifoto y’igihingwa',
      compressedNotice: 'Ifoto yagabanyijwe ingano ku buryo budatwara interineti nyinshi.',
      symptomsTitle: 'Niba ubishaka, hitamo ibimenyetso ubona:',
      selectedCount: 'byahiswemo',
      analyzingTitle: 'AI iri kumenya igihingwa no kugisuzuma...',
      analyzingSub: 'Turasesengura ifoto n’amakuru y’ubuhinzi kugira ngo dutange igisubizo cyizewe.',
      diagnosisSourceAi: 'Isuzuma rya OpenAI Vision na AI y’ubuhinzi',
      diagnosisSourceOffline: 'Isuzuma rya RAB muri Terefone',
      confidence: 'Ikizere',
      severityLabel: 'Uburemere',
      severity: {
        low: 'Boroheje',
        medium: 'Buriringaniye',
        high: 'Bukabije',
      },
      verification: {
        title: 'Kwemeza ibisubizo',
        corroborated: 'Birahuye',
        partial: 'Birahuye ku gice',
        conflicting: 'Ntibihuye',
        insufficient: 'Amakuru ntahagije',
        hint: 'Ibi gereranya ibisubizo by\'ifoto n\'isesengura ry\'ubwenge bw\'ikoranabuhanga. Ntabwo ari gihamya y\'indwara.',
        gapsTitle: 'Ibindi bikenewe mu murima',
      },
      differentials: {
        title: 'Uko isuzuma ryateye intambwe',
        subtitle: 'Ibisobanuro byose byari bishoboka, uko byagenwe n’ibibihakanira.',
        supports: 'Ibibishyigikira',
        against: 'Ibibitera gushidikanya',
        nextCheck: 'Igisubizo gikurikira',
      },
      immediateTitle: 'Ibyo ukora ako kanya',
      treatmentTitle: 'Umuti n’inama za Agronome / RAB',
      yieldTitle: 'Kurengera no kongera umusaruro',
      snsInputLabel: 'Inyongeramusaruro kuri Smart Nkunganire',
      step4Title: 'Ohereza raporo kwa Agronome na RAB',
      step4Sub:
        'Raporo irabikwa muri terefone yawe kandi yoherezwe kuri Agronome w’umurenge na RAB igihe interineti ibonetse.',
      phoneLabel: 'Telefoni y’umuhinzi (bitari itegeko)',
      ussdPreviewLabel: 'Ubutumwa bugufi bwa 2G / USSD (*774#)',
      submitOnlineBtn: 'Ohereza Raporo',
      saveOfflineBtn: 'Bika muri Terefone',
      submittedSuccess: 'Raporo yabitswe kandi yageze mu rutonde rw’ibikorwa.',
      viewInCasesBtn: 'Reba mu Mirima',
      startAnotherBtn: 'Tangira Isuzuma Rishya',
      aiErrorNotice: 'Ntabwo byashobotse guhura na seriveri ya AI ubu.',
      useOfflineFallbackBtn: 'Koresha Isuzuma rya RAB muri Terefone',
    },
    cases: {
      title: 'Imirima n’Isuzuma',
      subtitle:
        'Kurikirana ibyavuye mu isuzuma ry’abahinzi, wemeze imiti, cyangwa wohereze ibibazo bikomeye kuri RAB.',
      searchPlaceholder: 'Shakisha igihingwa, akarere, cyangwa umuhinzi...',
      filterAll: 'Byose',
      filterPendingSync: 'Bitegereje Sync',
      filterNeedsAgronome: 'Bitegereje Agronome',
      filterVerified: 'Byemejwe',
      filterEscalated: 'Byoherejwe RAB',
      exportCsv: 'Kuramo CSV (RAB)',
      exportJson: 'Kuramo JSON',
      colCropDistrict: 'Igihingwa · Akarere',
      colDisease: 'Indwara yagaragaye',
      colSeverity: 'Uburemere',
      colStatus: 'Imiterere',
      colSync: 'Sync',
      syncedLabel: 'Byoherejwe',
      pendingSyncLabel: 'Bitegereje',
      statusLabels: {
        pending_agronome: 'Bitegereje Agronome',
        verified: 'Byemejwe na Agronome',
        escalated_rab: 'Byoherejwe kuri RAB',
      },
      selectCasePrompt: 'Kanda ku kibazo kugira ngo usome ibisobanuro cyangwa wandike inama za Agronome.',
      agronomePanelTitle: 'Igenzura rya Agronome na RAB',
      agronomeNameLabel: 'Izina rya Agronome / Umukozi wa RAB',
      agronomeNotesLabel: 'Inama n’imyanzuro yatanzwe mu murima',
      verifyBtn: 'Emeza Raporo',
      escalateRabBtn: 'Ohereza kuri RAB',
      ussdCopyLabel: 'Koporora USSD',
      copiedLabel: 'Byakoporowe',
      emptyState: 'Nta raporo ihura n’ibyo washakishije.',
      resetFilters: 'Subiza uko byari bimeze',
    },
    yield: {
      title: 'Kongera Umusaruro',
      subtitle:
        'Bara umusaruro witeze, inyongeramusaruro zikenewe kuri Smart Nkunganire, n’inyungu ukurikije ibiciro bya E-Soko.',
      cropLabel: 'Igihingwa',
      areaLabel: 'Ubuso bw’umurima (Ari / Ares)',
      soilLabel: 'Ubwoko bw’ubutaka',
      seasonLabel: 'Igihembwe cy’ihinga',
      inputTierLabel: 'Urwego rw’inyongeramusaruro',
      districtLabel: 'Akarere',
      soilTypes: {
        volcanic: 'Ubutaka bw’ibirunga (Volcanic)',
        clay_loam: 'Ibumba rivanze (Clay Loam)',
        sandy_loam: 'Umusenyi uvanze (Sandy Loam)',
        marshland: 'Igishanga (Marshland)',
      },
      inputTiers: {
        organic: 'Imborera gusa (Organic)',
        standard: 'RAB Standard (Imborera + NPK/DAP)',
        intensive: 'Ubuhinzi bugezweho (Intensive RAB)',
      },
      expectedHarvest: 'Umusaruro witeze',
      yieldRate: 'Umusaruro kuri Hegitari',
      estimatedValue: 'Agaciro kuri E-Soko',
      blightRisk: 'Ibyago by’indwara (Meteo)',
      inputsTitle: 'Ibikenewe kuri Smart Nkunganire',
      seedLabel: 'Imbuto zirobanuye',
      fertilizerLabel: 'NPK / DAP',
      ureaLabel: 'Urea 46%',
      compostLabel: 'Ifumbire y’imborera',
      limeLabel: 'Ishwagara (Lime)',
      guidanceTitle: 'Inama z’ubuhinzi zihariye',
      askAiTipsBtn: 'Saba AI Inama z’Igihembwe',
      aiTipsLoading: 'Turimo gutegura inama za AI...',
      aiTipsTitle: 'Inama za Gemini AI ku gihembwe',
    },
    login: {
      republicLabel: 'Repubulika y’u Rwanda',
      ministryLabel: 'MINAGRI · RAB Ubuhinzi',
      title: 'Kwinjira',
      subtitle: 'Injira mu rubuga rwo kugenzura indwara z’ibihingwa n’umusaruro',
      signinTab: 'Kwinjira',
      signupTab: 'Kwiyandikisha',
      signupTitle: 'Fungura Konti',
      signupSubtitle: 'Iyandikishe nk’Umuhinzi, Agronome cyangwa umukozi wa RAB',
      rolePrompt: 'Hitamo urwego rwawe',
      fullNameLabel: 'Izina ryuzuye',
      fullNamePlaceholder: 'Jean Bosco Habimana',
      districtLabel: 'Akarere',
      identifierLabel: 'Imeyili, telefoni cyangwa izina',
      identifierPlaceholder: 'umuhinzi@umusaruro.rw',
      passwordLabel: 'Ijambo ry’ibanga',
      showPassword: 'Erekana ijambo ry’ibanga',
      hidePassword: 'Hisha ijambo ry’ibanga',
      forgotPassword: 'Wibagiwe ijambo ry’ibanga?',
      forgotHelp: 'Niba udafite konti cyangwa wibagiwe ijambo ry’ibanga, fungura konti nshya muri Kwiyandikisha cyangwa ukomeze nta interineti.',
      signInBtn: 'Injira',
      createAccountBtn: 'Iyandikishe',
      noAccountPrompt: 'Nta konti ufite?',
      validationError: 'Nyamuneka andika imeyili cyangwa telefoni n’ijambo ry’ibanga.',
      invalidCredentialsError: 'Imeyili/telefoni cyangwa ijambo ry’ibanga ntibihura na konti yanditswe. Banza ufungure konti muri Kwiyandikisha.',
      signupValidationError: 'Nyamuneka uzuza izina ryuzuye, telefoni/imeyili, n’ijambo ry’ibanga (inyuguti 4+).',
      switchAccountBtn: 'Sohoka',
      signedInAs: 'Winjiye nka',
      overlaySigninTitle: 'Murakaza neza muri AgroCare',
      overlaySigninDesc: 'Niba udafite konti, fungura konti nshya mu masegonda make kugira ngo ukorane na RAB n’aba-Agronome.',
      overlaySigninAction: 'Fungura Konti',
      overlaySignupTitle: 'Usanzwe ufite konti?',
      overlaySignupDesc: 'Subira ku rubuga rwo kwinjira kugira ngo ukomeze gukurikirana imirima n’umusaruro wawe.',
      overlaySignupAction: 'Injira mu Konti',
      successSigninTitle: 'Winjiye neza!',
      successSignupTitle: 'Konti yawe yafunguwe neza!',
      successPreparingDesc: 'Turi kugutegurira urubuga rwa AgroCare...',
      enterAppNow: 'Komeza mu rubuga',
    },
    footer: {
      poweredBy: 'AgroCare Powered by IRAGUHA Vincent',
    },
  },
  en: {
    brand: 'AgroCare',
    nav: {
      wizard: 'Diagnose',
      cases: 'Field Cases',
      yield: 'Yield Plan',
    },
    primaryCta: 'New Diagnosis',
    roles: {
      farmer: 'Farmer',
      agronome: 'Agronomist',
      umworozi: 'Livestock',
    },
    connectivity: {
      online: 'Online',
      lowDataOn: 'Low-Data: On',
      lowDataOff: 'Low-Data Mode',
      syncNow: 'Sync Queue',
      pendingCount: 'pending sync',
      allSynced: 'All synced',
      installApp: 'Install App',
    },
    wizard: {
      kicker: 'RAB · Farmers · Agronomists',
      title: 'Crop Health Check',
      subtitle:
        'Select a crop, add a clear leaf photo and symptoms, then get AI-powered treatment and yield guidance. An internet connection is required.',
      step1Label: '1. Crop',
      step2Label: '2. Symptoms',
      step3Label: '3. Diagnosis',
      step4Label: '4. Submit',
      cropQuestion: 'Select a crop',
      districtLabel: 'District',
      sectorLabel: 'Sector',
      sectorPlaceholder: 'Select a sector',
      sectorLoading: 'Loading…',
      areaLabel: 'Plot Size (Ares)',
      farmerLabel: 'Farmer or Cooperative Name',
      nextBtn: 'Next Step',
      backBtn: 'Back',
      analyzeBtn: 'Next: Run Diagnosis',
      step2Title: 'Symptoms & photo',
      step2Hint:
        'Tap symptoms you observe in the field, or upload a photo. In Low-Data Mode, images are automatically compressed client-side before sending.',
      uploadPhoto: 'Upload Leaf Photo',
      compressedNotice: 'Photo compressed for low-bandwidth transfer.',
      symptomsTitle: 'Select visible symptoms:',
      selectedCount: 'selected',
      analyzingTitle: 'Analyzing crop condition...',
      analyzingSub: 'Combining the crop photo, field symptoms and specialist AI analysis.',
      diagnosisSourceAi: 'OpenAI Vision + Agronomy AI (Online)',
      diagnosisSourceOffline: 'Offline RAB Diagnostic Engine',
      confidence: 'Confidence',
      severityLabel: 'Severity',
      severity: {
        low: 'Low',
        medium: 'Moderate',
        high: 'High',
      },
      verification: {
        title: 'Evidence agreement',
        corroborated: 'Sources agree',
        partial: 'Partly agree',
        conflicting: 'Sources conflict',
        insufficient: 'Not enough evidence',
        hint: 'This compares the photo-analysis results with the AI differential. It is not a confirmed diagnosis.',
        gapsTitle: 'Field evidence still needed',
      },
      differentials: {
        title: 'How the assessment was reached',
        subtitle: 'Every explanation that fit, ranked with the evidence for and against each.',
        supports: 'Supporting findings',
        against: 'Findings against',
        nextCheck: 'Next check',
      },
      immediateTitle: 'Immediate field actions',
      treatmentTitle: 'Recommended treatment & Agronomist steps',
      yieldTitle: 'Yield protection & recovery',
      snsInputLabel: 'Smart Nkunganire input match',
      step4Title: 'Send report to Sector Agronomist & RAB',
      step4Sub:
        'Your inspection is stored locally on your device and synced to the Sector Agronomist and RAB surveillance feed as soon as connectivity is available.',
      phoneLabel: 'Farmer Phone (optional)',
      ussdPreviewLabel: 'Compact 2G USSD / SMS Fallback (*774#)',
      submitOnlineBtn: 'Submit & Sync Report',
      saveOfflineBtn: 'Save to Offline Queue',
      submittedSuccess: 'Report saved and added to the collaborative field log.',
      viewInCasesBtn: 'Open Field Cases',
      startAnotherBtn: 'Start Another Check',
      aiErrorNotice: 'Unable to reach AI service right now.',
      useOfflineFallbackBtn: 'Run Offline RAB Engine Instead',
    },
    cases: {
      title: 'Field Cases',
      subtitle:
        'Review farmer submissions, verify prescriptions as a Sector Agronomist, or escalate outbreaks to RAB.',
      searchPlaceholder: 'Search crop, district, or farmer...',
      filterAll: 'All Cases',
      filterPendingSync: 'Pending Sync',
      filterNeedsAgronome: 'Needs Agronomist',
      filterVerified: 'Verified',
      filterEscalated: 'Escalated to RAB',
      exportCsv: 'Export CSV (RAB)',
      exportJson: 'Export JSON',
      colCropDistrict: 'Crop · District',
      colDisease: 'Diagnosis',
      colSeverity: 'Severity',
      colStatus: 'Review Status',
      colSync: 'Sync',
      syncedLabel: 'Synced',
      pendingSyncLabel: 'Queued',
      statusLabels: {
        pending_agronome: 'Pending Agronomist',
        verified: 'Verified',
        escalated_rab: 'Escalated to RAB',
      },
      selectCasePrompt: 'Select any case to inspect full details or add Agronomist verification notes.',
      agronomePanelTitle: 'Agronomist & RAB Verification',
      agronomeNameLabel: 'Agronomist / RAB Officer Name',
      agronomeNotesLabel: 'Field prescription & follow-up notes',
      verifyBtn: 'Verify Case',
      escalateRabBtn: 'Escalate to RAB',
      ussdCopyLabel: 'Copy USSD',
      copiedLabel: 'Copied',
      emptyState: 'No field cases match your current filter.',
      resetFilters: 'Reset Filters',
    },
    yield: {
      title: 'Yield Plan',
      subtitle:
        'Calculate expected harvest, certified seed and fertilizer requirements, and E-Soko market value for your plot.',
      cropLabel: 'Crop',
      areaLabel: 'Plot Area (Ares)',
      soilLabel: 'Soil Profile',
      seasonLabel: 'Agricultural Season',
      inputTierLabel: 'Input Strategy',
      districtLabel: 'District',
      soilTypes: {
        volcanic: 'Volcanic Highland Soil',
        clay_loam: 'Clay Loam',
        sandy_loam: 'Sandy Loam',
        marshland: 'Irrigated Marshland',
      },
      inputTiers: {
        organic: 'Organic Compost Only',
        standard: 'RAB Standard (Compost + NPK/DAP)',
        intensive: 'High-Yield Intensive (RAB)',
      },
      expectedHarvest: 'Expected Harvest',
      yieldRate: 'Yield Rate',
      estimatedValue: 'Est. E-Soko Revenue',
      blightRisk: 'Meteo Blight Risk',
      inputsTitle: 'Recommended Input Quantities',
      seedLabel: 'Certified Seed',
      fertilizerLabel: 'NPK / DAP',
      ureaLabel: 'Urea 46%',
      compostLabel: 'Organic Compost',
      limeLabel: 'Agricultural Lime',
      guidanceTitle: 'Tailored Agronomy Guidance',
      askAiTipsBtn: 'Get Gemini AI Season Advice',
      aiTipsLoading: 'Generating localized advice...',
      aiTipsTitle: 'Gemini AI Localized Season Advisory',
    },
    login: {
      republicLabel: 'Republic of Rwanda',
      ministryLabel: 'MINAGRI · RAB Agriculture',
      title: 'Login',
      subtitle: 'Sign in to your crop surveillance & yield workspace',
      signinTab: 'Sign In',
      signupTab: 'Sign Up',
      signupTitle: 'Create Account',
      signupSubtitle: 'Register as a Farmer, Agronomist, or RAB Officer',
      rolePrompt: 'Select your role',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'Jean Bosco Habimana',
      districtLabel: 'District',
      identifierLabel: 'Email address, phone, or username',
      identifierPlaceholder: 'farmer@umusaruro.rw',
      passwordLabel: 'Password',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      forgotPassword: 'Forgot Password?',
      forgotHelp: 'Create a new account in the Sign Up tab or continue directly in Offline Mode below.',
      signInBtn: 'Sign In',
      createAccountBtn: 'Create Account',
      noAccountPrompt: 'Need instant field access?',
      validationError: 'Please enter your email or username and password.',
      invalidCredentialsError: 'No matching account found or incorrect password. Please register in Sign Up first.',
      signupValidationError: 'Please fill in your full name, phone/email, and a password (4+ characters).',
      switchAccountBtn: 'Sign Out',
      signedInAs: 'Signed in as',
      overlaySigninTitle: 'Welcome to AgroCare',
      overlaySigninDesc: 'New to the platform? Create an account in seconds to diagnose crops and sync directly with RAB agronomists.',
      overlaySigninAction: 'Create Account',
      overlaySignupTitle: 'Already have an account?',
      overlaySignupDesc: 'Slide back to Sign In to resume managing your field diagnoses and seasonal yield plans.',
      overlaySignupAction: 'Sign In',
      successSigninTitle: 'Login Successful!',
      successSignupTitle: 'Account Created!',
      successPreparingDesc: 'Preparing your AgroCare field workspace...',
      enterAppNow: 'Enter Workspace',
    },
    footer: {
      poweredBy: 'AgroCare Powered by IRAGUHA Vincent',
    },
  },
  fr: {
    brand: 'AgroCare',
    nav: {
      wizard: 'Diagnostic',
      cases: 'Parcelles',
      yield: 'Rendement',
    },
    primaryCta: 'Nouveau Diagnostic',
    roles: {
      farmer: 'Agriculteur',
      agronome: 'Agronome',
      umworozi: 'Éleveur',
    },
    connectivity: {
      online: 'En ligne',
      lowDataOn: 'Bas Débit : Actif',
      lowDataOff: 'Mode Bas Débit',
      syncNow: 'Synchroniser',
      pendingCount: 'en attente',
      allSynced: 'Tout est synchronisé',
      installApp: 'Installer l’App',
    },
    wizard: {
      kicker: 'RAB · Agriculteurs · Agronomes',
      title: 'Diagnostic Culture',
      subtitle:
        'Sélectionnez la culture, indiquez les symptômes ou ajoutez une photo pour recevoir les conseils — même hors-ligne.',
      step1Label: '1. Culture',
      step2Label: '2. Symptômes',
      step3Label: '3. Diagnostic',
      step4Label: '4. Envoyer',
      cropQuestion: 'Choisir une culture',
      districtLabel: 'District',
      sectorLabel: 'Secteur',
      sectorPlaceholder: 'Choisir un secteur',
      sectorLoading: 'Chargement…',
      areaLabel: 'Superficie (Ares)',
      farmerLabel: 'Nom de l’agriculteur ou coopérative',
      nextBtn: 'Suivant',
      backBtn: 'Retour',
      analyzeBtn: 'Suivant : Analyser',
      step2Title: 'Symptômes & photo',
      step2Hint:
        'Touchez les symptômes visibles au champ ou importez une photo. En mode Bas Débit, l’image est compressée localement.',
      uploadPhoto: 'Importer une Photo',
      compressedNotice: 'Image compressée pour faible bande passante.',
      symptomsTitle: 'Symptômes observés :',
      selectedCount: 'sélectionnés',
      analyzingTitle: 'Analyse en cours...',
      analyzingSub: 'Croisement des symptômes avec la base RAB et Gemini AI.',
      diagnosisSourceAi: 'Gemini Vision + IA Agronomique (En ligne)',
      diagnosisSourceOffline: 'Moteur Local Hors-Ligne RAB',
      confidence: 'Confiance',
      severityLabel: 'Gravité',
      severity: {
        low: 'Faible',
        medium: 'Modérée',
        high: 'Élevée',
      },
      verification: {
        title: 'Accord des preuves',
        corroborated: 'Sources concordantes',
        partial: 'Accord partiel',
        conflicting: 'Sources contradictoires',
        insufficient: 'Preuves insuffisantes',
        hint: 'Ce volet compare les résultats de l\'analyse photo avec le diagnostic différentiel de l\'IA. Ce n\'est pas un diagnostic confirmé.',
        gapsTitle: 'Preuves de terrain encore nécessaires',
      },
      differentials: {
        title: 'Comment le diagnostic a été établi',
        subtitle: 'Toutes les explications possibles, classées avec les arguments pour et contre.',
        supports: 'Arguments pour',
        against: 'Arguments contre',
        nextCheck: 'Vérification suivante',
      },
      immediateTitle: 'Actions immédiates au champ',
      treatmentTitle: 'Traitement et suivi Agronome / RAB',
      yieldTitle: 'Protection du rendement',
      snsInputLabel: 'Intrants Smart Nkunganire',
      step4Title: 'Transmettre à l’Agronome et au RAB',
      step4Sub:
        'Le rapport est enregistré localement et synchronisé dès que le réseau est disponible.',
      phoneLabel: 'Téléphone (optionnel)',
      ussdPreviewLabel: 'Code compact 2G USSD / SMS (*774#)',
      submitOnlineBtn: 'Envoyer et Synchroniser',
      saveOfflineBtn: 'Enregistrer Hors-Ligne',
      submittedSuccess: 'Rapport enregistré dans le journal de suivi.',
      viewInCasesBtn: 'Voir les Parcelles',
      startAnotherBtn: 'Nouveau Contrôle',
      aiErrorNotice: 'Service IA indisponible pour le moment.',
      useOfflineFallbackBtn: 'Utiliser le Moteur Hors-Ligne RAB',
    },
    cases: {
      title: 'Parcelles & Cas',
      subtitle:
        'Consultez les rapports des agriculteurs, validez les traitements ou escaladez les foyers vers le RAB.',
      searchPlaceholder: 'Rechercher culture, district ou agriculteur...',
      filterAll: 'Tous',
      filterPendingSync: 'En attente Sync',
      filterNeedsAgronome: 'À valider',
      filterVerified: 'Validés',
      filterEscalated: 'Escaladés RAB',
      exportCsv: 'Exporter CSV (RAB)',
      exportJson: 'Exporter JSON',
      colCropDistrict: 'Culture · District',
      colDisease: 'Maladie détectée',
      colSeverity: 'Gravité',
      colStatus: 'Statut',
      colSync: 'Sync',
      syncedLabel: 'Synchronisé',
      pendingSyncLabel: 'En file',
      statusLabels: {
        pending_agronome: 'Attente Agronome',
        verified: 'Validé',
        escalated_rab: 'Escaladé RAB',
      },
      selectCasePrompt: 'Sélectionnez un cas pour voir les détails ou ajouter une note agronomique.',
      agronomePanelTitle: 'Validation Agronome & RAB',
      agronomeNameLabel: 'Nom de l’Agronome / Officier RAB',
      agronomeNotesLabel: 'Prescription et suivi de terrain',
      verifyBtn: 'Valider le Cas',
      escalateRabBtn: 'Escalader au RAB',
      ussdCopyLabel: 'Copier USSD',
      copiedLabel: 'Copié',
      emptyState: 'Aucun cas ne correspond aux filtres.',
      resetFilters: 'Réinitialiser',
    },
    yield: {
      title: 'Plan Rendement',
      subtitle:
        'Estimez la récolte attendue, les besoins Smart Nkunganire et la valeur marchande E-Soko.',
      cropLabel: 'Culture',
      areaLabel: 'Superficie (Ares)',
      soilLabel: 'Type de sol',
      seasonLabel: 'Saison agricole',
      inputTierLabel: 'Niveau d’intrants',
      districtLabel: 'District',
      soilTypes: {
        volcanic: 'Sol volcanique',
        clay_loam: 'Limon argileux',
        sandy_loam: 'Limon sableux',
        marshland: 'Marais irrigué',
      },
      inputTiers: {
        organic: 'Compost organique seul',
        standard: 'Standard RAB (Compost + NPK/DAP)',
        intensive: 'Intensif Haut Rendement (RAB)',
      },
      expectedHarvest: 'Récolte attendue',
      yieldRate: 'Rendement',
      estimatedValue: 'Revenu estimé E-Soko',
      blightRisk: 'Risque Météo Mildiou',
      inputsTitle: 'Intrants Recommandés (SNS)',
      seedLabel: 'Semences certifiées',
      fertilizerLabel: 'NPK / DAP',
      ureaLabel: 'Urée 46%',
      compostLabel: 'Compost organique',
      limeLabel: 'Chaux agricole',
      guidanceTitle: 'Conseils agronomiques adaptés',
      askAiTipsBtn: 'Conseils Saisonniers Gemini AI',
      aiTipsLoading: 'Préparation des conseils...',
      aiTipsTitle: 'Recommandations Saisonnières Gemini AI',
    },
    login: {
      republicLabel: 'République du Rwanda',
      ministryLabel: 'MINAGRI · RAB Agriculture',
      title: 'Connexion',
      subtitle: 'Accédez à votre espace de surveillance agricole et rendement',
      signinTab: 'Connexion',
      signupTab: 'Inscription',
      signupTitle: 'Créer un compte',
      signupSubtitle: 'Inscrivez-vous en tant qu’Agriculteur, Agronome ou agent RAB',
      rolePrompt: 'Choisissez votre profil',
      fullNameLabel: 'Nom complet',
      fullNamePlaceholder: 'Jean Bosco Habimana',
      districtLabel: 'District',
      identifierLabel: 'Adresse e-mail, téléphone ou identifiant',
      identifierPlaceholder: 'agriculteur@umusaruro.rw',
      passwordLabel: 'Mot de passe',
      showPassword: 'Afficher le mot de passe',
      hidePassword: 'Masquer le mot de passe',
      forgotPassword: 'Mot de passe oublié ?',
      forgotHelp: 'Créez un nouveau compte dans l’onglet Inscription ou continuez hors ligne ci-dessous.',
      signInBtn: 'Se connecter',
      createAccountBtn: 'Créer un compte',
      noAccountPrompt: 'Accès rapide sur le terrain ?',
      validationError: 'Veuillez saisir votre identifiant et votre mot de passe.',
      invalidCredentialsError: 'Aucun compte correspondant ou mot de passe incorrect. Veuillez créer un compte dans Inscription.',
      signupValidationError: 'Veuillez saisir votre nom complet, identifiant et un mot de passe (4+ caractères).',
      switchAccountBtn: 'Déconnexion',
      signedInAs: 'Connecté en tant que',
      overlaySigninTitle: 'Bienvenue sur AgroCare',
      overlaySigninDesc: 'Nouveau sur la plateforme ? Créez un compte en quelques secondes pour diagnostiquer vos cultures et collaborer avec RAB.',
      overlaySigninAction: 'Créer un compte',
      overlaySignupTitle: 'Vous avez déjà un compte ?',
      overlaySignupDesc: 'Revenez à la connexion pour retrouver vos parcelles et plans de rendement saisonniers.',
      overlaySignupAction: 'Se connecter',
      successSigninTitle: 'Connexion réussie !',
      successSignupTitle: 'Compte créé avec succès !',
      successPreparingDesc: 'Préparation de votre espace AgroCare...',
      enterAppNow: 'Accéder à l’espace',
    },
    footer: {
      poweredBy: 'AgroCare Powered by IRAGUHA Vincent',
    },
  },
};
