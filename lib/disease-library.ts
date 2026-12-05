export type DiseaseRecord = {
  id: string;
  category: 'crop' | 'livestock';
  name: string;
  scientificName?: string;
  hosts: string;
  signs: string;
  management: string;
  medicines: string;
  prevention: string;
  urgency: 'routine' | 'urgent' | 'report';
  source: { label: string; url: string }[];
  updated: string;
};

export const DISEASE_LIBRARY: DiseaseRecord[] = [
  {
    id: 'cassava-brown-streak', category: 'crop', name: 'Indwara y’imizi ya manioc (CBSD)',
    scientificName: 'Cassava Brown Streak Disease', hosts: 'Imyumbati (cassava)',
    signs: 'Amababi agira ibibara by’umuhondo; imizi igira ibisebe by’ikigina cyangwa umukara imbere, igashobora kubora.',
    management: 'Nta muti wica virusi ukiza igihingwa cyamaze kwandura. Kurandura no kurimbura ibihingwa byagaragaje ibimenyetso hakurikijwe amabwiriza y’abashinzwe ubuhinzi; ntukoreshe uduti twavuye ku gihingwa gikekwa ko cyanduye. Hitamo ubwoko bwihanganira indwara bwemejwe n’inzego z’ubuhinzi.',
    medicines: 'Nta muti wica virusi wemejwe wo gukiza CBSD. Imiti yica udukoko ntikiza igihingwa cyamaze kwandura; ikoreshwa gusa iyo inzobere yemeje ko kurwanya udukoko twanduza bifite ishingiro.',
    prevention: 'Tera uduti twemewe kandi tuzwi inkomoko; genzura umurima n’uduti mbere yo gutera; kurandura ibihingwa byanduye no kwirinda kwimura uduti twanduye.',
    urgency: 'urgent', source: [
      { label: 'Ubushakashatsi ku CBSD mu Rwanda (Frontiers, 2021)', url: 'https://doi.org/10.3389/fsufs.2021.699655' },
      { label: 'FAO – Restoring cassava farming in Rwanda', url: 'https://rwanda.un.org/en/22965-restoring-cassava-farming-rwanda' }
    ], updated: '2026-12-05'
  },
  {
    id: 'cassava-mosaic', category: 'crop', name: 'Indwara ya virusi ya mosaïque y’imyumbati',
    scientificName: 'Cassava Mosaic Disease (CMD)', hosts: 'Imyumbati (cassava)',
    signs: 'Amababi agira ibara ry’umuhondo n’icyatsi rivanze, akagorama; igihingwa kigwingira kandi umusaruro ukagabanuka.',
    management: 'Nta muti ukiza virusi mu gihingwa. Kuraho ibihingwa byanduye bikabije hakurikijwe inama z’umukozi w’ubuhinzi; koresha ubwoko bwihanganira indwara n’uduti twiza. Suzuma niba ibimenyetso bidatewe n’ibura ry’intungamubiri cyangwa indi ndwara.',
    medicines: 'Nta muti wica virusi wo gukiza CMD. Kurwanya isazi zera (whiteflies) bishobora kugirwa inama gusa mu rwego rw’imicungire ihuriweho y’udukoko, hakurikijwe ibicuruzwa byemewe mu Rwanda n’umukozi w’ubuhinzi.',
    prevention: 'Koresha uduti twemewe, ubwoko bwihanganira indwara, kurandura ibihingwa byanduye no kugenzura isazi zera mu buryo butangiza ibidukikije.',
    urgency: 'urgent', source: [
      { label: 'RAB – Crop Protection Program', url: 'https://www.rab.gov.rw/1-1/news/crop-protection-program' },
      { label: 'FAO – Restoring cassava farming in Rwanda', url: 'https://rwanda.un.org/en/22965-restoring-cassava-farming-rwanda' }
    ], updated: '2026-12-05'
  },
  {
    id: 'banana-xanthomonas-wilt', category: 'crop', name: 'Uburwayi bwa bagiteri bw’ibitoki',
    scientificName: 'Banana Xanthomonas Wilt (BXW)', hosts: 'Ibitoki',
    signs: 'Indabo z’igitoki ziruma, amababi agahinduka umuhondo akuma, imbuto zigakura nabi cyangwa zikabora; iyo ukase igice cyanduye hashobora kugaragara amazi afashe.',
    management: 'Nta muti wica bagiteri ukiza igitoki cyamaze kwandura. Kurandura no kurimbura igihingwa cyanduye hakurikijwe amabwiriza ya RAB/umukozi w’ubuhinzi; sukura kandi wanduze ibikoresho byo gukata hagati y’ibihingwa. Kuraho igice cy’indabo z’ingabo hakoreshejwe agati kabugenewe.',
    medicines: 'Nta muti usanzwe wo kuyivura mu murima. Ntukoreshe antibiyotike ku bihingwa; bishobora guteza ibibazo by’umutekano n’iyangirika ry’ibidukikije.',
    prevention: 'Koresha ibikoresho bisukuye, ibikoresho byo gutera bitarimo ubwandu, irinde kwimura ibice by’igihingwa cyanduye kandi uhite umenyesha agronome igihe uyiketse.',
    urgency: 'report', source: [
      { label: 'RAB – Crop Protection Program', url: 'https://www.rab.gov.rw/1-1/news/crop-protection-program' },
      { label: 'CABI – Rwanda rapid responses to crop diseases', url: 'https://www.cabi.org/wp-content/uploads/CABI-Study-Brief-11.pdf' }
    ], updated: '2026-12-05'
  },
  {
    id: 'banana-bunchy-top', category: 'crop', name: 'Indwara y’igitoki ituma amababi yegerana hejuru',
    scientificName: 'Banana Bunchy Top Disease (BBTD)', hosts: 'Ibitoki',
    signs: 'Amababi mashya aba mato, agahagarara kandi akegerana hejuru nk’umutwe; igihingwa kigwingira kandi ntigitange umusaruro mwiza.',
    management: 'Nta muti ukiza igitoki cyanduye. Kurandura igihingwa n’uduti twacyo bikurikije amabwiriza y’inzobere; ntukagabanye gusa amababi ngo usige igice cyanduye mu murima.',
    medicines: 'Nta muti wica virusi. Kurwanya aphids bishobora kuba igice cy’ingamba zo kugabanya ikwirakwira, ariko bigomba kugirwa inama n’umukozi w’ubuhinzi no gukoresha gusa imiti yemewe.',
    prevention: 'Tera uduti twemewe kandi dusukuye; genzura ibitoki bishya mbere yo kubitera; raporo yihuse ku murima ukekwa.',
    urgency: 'report', source: [
      { label: 'Ubushakashatsi bwa BBTD mu Rwanda (2025)', url: 'https://doi.org/10.1094/PHYTO-04-25-0135-R' },
      { label: 'RAB – Crop Protection Program', url: 'https://www.rab.gov.rw/1-1/news/crop-protection-program' }
    ], updated: '2026-12-05'
  },
  {
    id: 'maize-lethal-necrosis', category: 'crop', name: 'Indwara yica ibigori (MLN)',
    scientificName: 'Maize Lethal Necrosis', hosts: 'Ibigori',
    signs: 'Amababi agira imirongo y’umuhondo, akuma cyangwa agapfa; igihingwa kigwingira, amahundo n’impeke ntibikure neza.',
    management: 'Nta muti ukiza igihingwa cyamaze kwandura. Kurandura ibihingwa byagaragaje ubwandu bukomeye hakurikijwe amabwiriza y’inzobere; kurwanya ibyatsi byakira virusi no gucunga udukoko tuyikwirakwiza mu buryo buhuye n’ubuhinzi.',
    medicines: 'Nta muti wica virusi. Imiti yica udukoko ntikiza MLN; ikoreshwa gusa iyo umukozi w’ubuhinzi yemeje ko udukoko runaka tugomba kurwanywa kandi ko umuti wemewe ku bigori.',
    prevention: 'Koresha imbuto zizewe kandi zemewe, ubwoko bwihanganira MLN, isuku y’umurima, guhinduranya ibihingwa no kugenzura umurima buri gihe.',
    urgency: 'report', source: [
      { label: 'RAB Annual Report 2018–2019', url: 'https://www.rab.gov.rw/fileadmin/user_upload/RAB/Publications/Reports/RAB_Annual_2018-2019_FY.pdf' },
      { label: 'RAB – Crop Protection Program', url: 'https://www.rab.gov.rw/1-1/news/crop-protection-program' }
    ], updated: '2026-12-05'
  },
  {
    id: 'potato-late-blight', category: 'crop', name: 'Indwara y’ububore bw’ibirayi n’inyanya',
    scientificName: 'Late Blight (Phytophthora infestans)', hosts: 'Ibirayi n’inyanya',
    signs: 'Ibibara byijimye bisa n’ibyashiririye ku mababi no ku mashami; mu gihe cy’ubushuhe n’ubukonje hashobora kugaragara ifu y’umweru munsi y’ibabi; imbuto cyangwa ibirayi bikabora.',
    management: 'Kuraho ibice byanduye n’ibisigazwa by’ibihingwa, kunoza umwuka hagati y’ibihingwa, kwirinda kuhira hejuru y’amababi nimugoroba no gukoresha ubwoko bwihanganira indwara. Emeza ko atari bacterial wilt cyangwa indi ndwara mbere yo gutera umuti.',
    medicines: 'Fungicide ishobora gukoreshwa mu gihe indwara yemejwe kandi ibyago biri hejuru; hitamo gusa umuti wanditse ko wemewe ku gihingwa n’indwara mu Rwanda. Kurikiza label, PPE, igihe cyo gutegereza mbere yo gusarura na rotation y’imiti. Nta dose itangwa hano.',
    prevention: 'Genzura umurima kenshi, gabanya ubuhehere ku mababi, koresha imbuto z’ibirayi zitanduye, kura ibisigazwa byanduye kandi uhinduranye ibihingwa.',
    urgency: 'urgent', source: [
      { label: 'RAB – Crop Protection Program', url: 'https://www.rab.gov.rw/1-1/news/crop-protection-program' },
      { label: 'Rwanda Pest Management Plan (ECAATP)', url: 'https://lwh-rssp.minagri.gov.rw/fileadmin/user_upload/Safe_Guards_Reports/Completed_Projects/Environment/ECAATP/Final_Pest_Management_Plan_for_ECAATP.pdf' }
    ], updated: '2026-12-05'
  },
  {
    id: 'east-coast-fever', category: 'livestock', name: 'Indwara ya East Coast Fever (ECF)',
    scientificName: 'Theileriosis – Theileria parva', hosts: 'Inka',
    signs: 'Umuriro mwinshi, kubyimba kw’udusabo tw’amaraso (lymph nodes), gucika intege, kutarya, guhumeka nabi cyangwa gukorora. Indwara yanduzwa n’amatiku.',
    management: 'Hamagara veterineri vuba kugira ngo akore isuzuma kandi yemeze ko ari ECF aho kuba babesiosis cyangwa anaplasmosis. Mu gihe bikekwa, shyira inyamaswa ahantu hatandukanye kandi wandike igihe ibimenyetso byatangiriye.',
    medicines: 'Buparvaquone ni umwe mu miti yihariye ikoreshwa na veterineri mu kuvura theileriosis/ECF; veterineri ni we ugena niba ikenewe, dose, uburyo bwo kuyitanga n’igihe cyo gutegereza ku mata/inyama. Imiti yunganira ishobora gukenerwa bitewe n’uburemere.',
    prevention: 'Genzura amatiku ukoresheje gahunda yemejwe na veterineri, isuzume amatungo mashya mbere yo kuyavanga n’andi, kandi ukurikize inama z’inkingo aho gahunda yemewe iboneka.',
    urgency: 'urgent', source: [
      { label: 'MSD Veterinary Manual – Theileriosis in Animals', url: 'https://www.msdvetmanual.com/circulatory-system/blood-parasites/theileriosis-in-animals' },
      { label: 'MINAGRI – Livestock Development Strategy 2024–2029', url: 'https://www.minagri.gov.rw/fileadmin/user_upload/Minagri/Publications/Policies_and_strategies/Livestock_Development_Strategy_Final.pdf' }
    ], updated: '2026-12-05'
  },
  {
    id: 'anaplasmosis', category: 'livestock', name: 'Anaplasmosis',
    scientificName: 'Anaplasma spp.', hosts: 'Inka, ihene n’intama',
    signs: 'Umuriro, kubura amaraso, gucika intege, guhumeka vuba, rimwe na rimwe umuhondo mu maso cyangwa ku mubiri no kugabanuka kw’amata. Yanduzwa n’amatiku cyangwa ibikoresho byanduye amaraso.',
    management: 'Isuzuma rya veterineri n’ibizamini by’amaraso birakenewe kuko ibimenyetso bishobora gusa na babesiosis cyangwa ECF. Sukura kandi wanduze ibikoresho byo guteramo cyangwa gukata hagati y’amatungo.',
    medicines: 'Tetracyclines (urugero oxytetracycline) cyangwa imidocarb bishobora gukoreshwa bitewe n’ubwoko bwa Anaplasma n’amabwiriza y’igihugu; veterineri ni we uhitamo. Dose, inzira yo gutanga n’igihe cyo gutegereza ku mata/inyama bigomba kugenwa na veterineri.',
    prevention: 'Genzura amatiku, wirinde gusubiramo inshinge cyangwa ibikoresho bidafite isuku, genzura amaraso n’amatungo mashya kandi ugabanye ibitera ibikomere.',
    urgency: 'urgent', source: [
      { label: 'MSD Veterinary Manual – Anaplasmosis in Ruminants', url: 'https://www.msdvetmanual.com/circulatory-system/blood-parasites/anaplasmosis-in-ruminants' },
      { label: 'FAO – Rwanda Animal Disease Surveillance Evaluation (2024)', url: 'https://doi.org/10.4060/ce0401en' }
    ], updated: '2026-12-05'
  },
  {
    id: 'mastitis', category: 'livestock', name: 'Mastitis (uburwayi bw’amabere y’inka)',
    scientificName: 'Inflammation of the mammary gland', hosts: 'Inka z’amata; n’andi matungo yonsa',
    signs: 'Amabere arabyimba, akamera ubushyuhe cyangwa akababara; amata agira utubumbe, amazi cyangwa ibara ridasanzwe. Iyo bikomeye inyamaswa ishobora kugira umuriro no kubura ubushake bwo kurya.',
    management: 'Tandukanya amata adasanzwe n’ayagenewe kugurishwa cyangwa kunyobwa. Veterineri ashobora gufata sample y’amata mbere yo kuvura kugira ngo amenye mikorobe n’umuti uyikora. Isuku y’intoki n’ibikoresho byo gukama ni ingenzi.',
    medicines: 'Antibiyotike zo mu mabere (intramammary) cyangwa izitangwa mu mubiri zishobora gukoreshwa gusa iyo veterineri yemeje ko zikenewe; rimwe na rimwe hakenerwa imiti igabanya ububabare n’ububyimbirwe. Kurikiza withdrawal period y’amata n’inyama iri kuri label y’umuti.',
    prevention: 'Isuku y’aho inka ziryama, gukama amabere neza, kugenzura amabere n’amata buri gihe, no gukoresha uburyo bwiza bwo gukama.',
    urgency: 'urgent', source: [
      { label: 'MINAGRI – Livestock Development Strategy 2024–2029', url: 'https://www.minagri.gov.rw/fileadmin/user_upload/Minagri/Publications/Policies_and_strategies/Livestock_Development_Strategy_Final.pdf' },
      { label: 'FAO – Animal Health', url: 'https://www.fao.org/animal-health/en' }
    ], updated: '2026-12-05'
  },
  {
    id: 'ppr', category: 'livestock', name: 'Peste des Petits Ruminants (PPR)',
    scientificName: 'PPR virus', hosts: 'Ihene n’intama',
    signs: 'Umuriro, amatembabuzi mu maso no mu mazuru, ibisebe mu kanwa, guhumeka nabi, impiswi no gucika intege.',
    management: 'Iyi ni indwara ikomeye kandi iri ku rutonde rw’indwara zigomba kumenyeshwa inzego zibishinzwe. Tandukanya amatungo arwaye, hagarika kwimura cyangwa kugurisha amatungo n’ibiyakomokaho, kandi uhamagare veterineri/ubuyobozi bw’ubuzima bw’amatungo ako kanya.',
    medicines: 'Nta muti wica virusi ukiza PPR. Veterineri ashobora gutanga ubufasha bwo kugabanya ibimenyetso no kuvura indwara ziterwa n’izindi mikorobe, ariko ibyo ntibikuraho virusi. Inkingo ni ingenzi mu gukumira.',
    prevention: 'Gukingiza hakurikijwe gahunda yemejwe, kugenzura amatungo mashya, isuku y’ikiraro no kwirinda kuvanga amatungo aturuka ahantu hatandukanye atarasuzumwa.',
    urgency: 'report', source: [
      { label: 'WOAH – Peste des petits ruminants', url: 'https://www.woah.org/en/disease/peste-des-petits-ruminants/' },
      { label: 'MINAGRI – Livestock Development Strategy 2024–2029', url: 'https://www.minagri.gov.rw/fileadmin/user_upload/Minagri/Publications/Policies_and_strategies/Livestock_Development_Strategy_Final.pdf' }
    ], updated: '2026-12-05'
  },
  {
    id: 'newcastle', category: 'livestock', name: 'Newcastle disease',
    scientificName: 'Avian orthoavulavirus 1', hosts: 'Inkoko n’izindi nyoni zororerwa',
    signs: 'Gukorora, kuniha, guhumeka nabi, impiswi y’icyatsi, kugorama ijosi cyangwa kugenda nabi; mu bwandu bukomeye hapfa nyinshi.',
    management: 'Tandukanya inyoni zirwaye, gabanya urujya n’uruza mu kiraro, sukura kandi wanduze ibikoresho. Menyesha veterineri vuba cyane cyane iyo inyoni nyinshi zirwaye cyangwa zipfa mu gihe gito; hakenewe gupima kugira ngo hatandukanywa n’ibicurane by’ibiguruka.',
    medicines: 'Nta muti wihariye wica virusi ya Newcastle. Antibiyotike ntizica virusi; veterineri ashobora kuzikoresha gusa ku ndwara ya kabiri ya bagiteri yemejwe. Inkingo zikoreshwa mu gukumira, si ukuvura inyoni yamaze kwandura.',
    prevention: 'Gukingiza hakurikijwe gahunda ya veterineri, biosecurity, kugenzura abinjira mu kiraro no kudashyira hamwe inyoni nshya n’izisanzwe utazisuzumye.',
    urgency: 'report', source: [
      { label: 'WOAH – Newcastle disease', url: 'https://www.woah.org/en/disease/newcastle-disease/' },
      { label: 'FAO – Animal Health', url: 'https://www.fao.org/animal-health/en' }
    ], updated: '2026-12-05'
  },
  {
    id: 'african-swine-fever', category: 'livestock', name: 'African Swine Fever (ASF)',
    scientificName: 'African swine fever virus', hosts: 'Ingurube',
    signs: 'Umuriro mwinshi, gucika intege, kutarya, uruhu guhinduka umutuku cyangwa ubururu, kuva amaraso, gukuramo inda no gupfa bitunguranye.',
    management: 'Indwara ikomeye kandi yandura cyane. Ntukingure umurambo; ntugurishe cyangwa ngo wimure ingurube, inyama cyangwa ibikoresho bivuye aho indwara ikekwa. Shyira ahantu hamwe amatungo arwaye kandi uhite umenyesha veterineri n’inzego zibishinzwe.',
    medicines: 'Nta muti wemewe wo gukiza ASF. Antibiyotike ntizica virusi. Gucunga indwara bikorwa n’inzego zibishinzwe binyuze mu igenzura, biosecurity no kugenzura urujya n’uruza.',
    prevention: 'Biosecurity ikomeye, kwirinda kugaburira ingurube ibisigazwa by’ibiryo bitagenzuwe, kugenzura amatungo mashya, gusukura no kwanduza ibikoresho n’imodoka.',
    urgency: 'report', source: [
      { label: 'WOAH – African swine fever', url: 'https://www.woah.org/en/disease/african-swine-fever/' },
      { label: 'FAO – Rwanda Animal Disease Surveillance Evaluation (2024)', url: 'https://doi.org/10.4060/ce0401en' }
    ], updated: '2026-12-05'
  }
];
