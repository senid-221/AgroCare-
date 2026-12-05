-- Seed a small, verifiable library of completed Rwanda crop and animal health studies.
-- These are published third-party studies, not AgroCare experiments or AgroCare findings.

INSERT INTO research_projects
  (slug, title, research_area, focus, objective, status, lead_organization)
VALUES
  ('crop-disease-evidence-library',
   'Ubushakashatsi bwamaze gukorwa ku ndwara z’ibihingwa',
   'crop',
   'Indwara za cassava, ibitoki n’ibindi bihingwa',
   'Kubika no gusuzuma ubushakashatsi bwizewe bwamaze gukorwa ku ndwara z’ibihingwa mu Rwanda, hagamijwe gufasha abahinzi n’abashakashatsi kubona ibimenyetso n’amasoko ya siyansi.',
   'active', 'AgroCare – Research Library'),
  ('livestock-disease-evidence-library',
   'Ubushakashatsi bwamaze gukorwa ku ndwara z’inyamaswa',
   'livestock',
   'Brucellosis n’uburyo bwo gukurikirana indwara z’amatungo',
   'Kubika no gusuzuma ubushakashatsi bwizewe bwamaze gukorwa ku ndwara z’amatungo mu Rwanda, harimo indwara zishobora kwandura abantu, n’uburyo bwo kunoza igenzura ry’indwara.',
   'active', 'AgroCare – Research Library')
ON CONFLICT (slug) DO NOTHING;

-- Crop studies
INSERT INTO research_outputs
  (project_id, title, study_location, lead_researcher, abstract, methodology,
   findings, conclusion, limitations, recommendations, completed_on,
   evidence_url, report_url, publication_url, status)
SELECT p.id,
  'Farmer and Field Survey in Cassava-Growing Districts of Rwanda Reveals Key Factors Associated With Cassava Brown Streak Disease Incidence and Cassava Productivity',
  'Uturere 13 two mu Rwanda',
  'Chantal Nyirakanani et al. (2021)',
  'Ubushakashatsi bwasuzumye uko imbuto za manioc/cassava zikoreshwa, ubumenyi bw’abahinzi ku ndwara n’impamvu zijyanye no gukwirakwira kwa Cassava Brown Streak Disease (CBSD) n’umusaruro wa cassava mu Rwanda.',
  'Ubushakashatsi bwambukiranya igihe (cross-sectional) bwakozwe kuva muri Gicurasi kugeza Nzeri 2019. Abashakashatsi basuye abahinzi 130 n’imirima ya cassava mu turere 13; basuzuma ubwandu n’ubukana bwa CBSD, kandi bakoresha RT-PCR mu gusesengura virusi.',
  'CBSD yabonetse mu turere twose twari mu bushakashatsi. Ijanisha ry’imirima yagaragayemo indwara ryageze kuri 62% i Nyanza na 60% i Bugesera. RT-PCR yagaragaje ubwandu bwa 35.3%; ubwoko bwa Ugandan cassava brown streak virus bwiganje. Isoko ry’uduti two gutera, kuba hafi y’imipaka, imyaka ya cassava n’ubumenyi ku ndwara byari bifitanye isano n’ubwandu.',
  'Ubushakashatsi bwerekanye ko CBSD yari ikibazo mu turere twose twasuzumwe kandi ko inkomoko y’uduti two gutera n’imikorere y’abahinzi bifite uruhare mu gukwirakwira kwayo. Ibi bisaba gukoresha imbuto/uduti byizewe no kongera ubumenyi ku ndwara.',
  'Ibyavuye mu bushakashatsi bireba uturere 13 n’abahinzi 130 basuzumwe mu 2019; ntibihita bisobanura uko indwara ihagaze muri buri murima cyangwa mu Rwanda hose uyu munsi.',
  'Gukoresha uduti twemewe kandi tuzwi inkomoko, kongera amahugurwa ku kumenya CBSD no kunoza igenzura ry’uduti two gutera.',
  DATE '2021-12-02',
  'https://doi.org/10.3389/fsufs.2021.699655',
  'https://doi.org/10.3389/fsufs.2021.699655',
  'https://doi.org/10.3389/fsufs.2021.699655',
  'published'
FROM research_projects p
WHERE p.slug = 'crop-disease-evidence-library'
  AND NOT EXISTS (SELECT 1 FROM research_outputs o WHERE o.project_id = p.id AND o.publication_url = 'https://doi.org/10.3389/fsufs.2021.699655');

INSERT INTO research_outputs
  (project_id, title, study_location, lead_researcher, abstract, methodology,
   findings, conclusion, limitations, recommendations, completed_on,
   evidence_url, report_url, publication_url, status)
SELECT p.id,
  'Banana Bunchy Top Disease in Rwanda: Identifying Disease Presence and Potential Areas at Risk',
  'Rwanda: Nyamasheke, Rubavu, Kigali, Rulindo, Kamonyi n’uturere two mu majyepfo n’iburasirazuba twagaragajwe nk’ahashobora kwibasirwa',
  'Svetlana V. Gaidashova et al. (2025)',
  'Ubushakashatsi bwakozwe kugira ngo hemezwe kandi hakorwe ikarita y’aho Banana Bunchy Top Disease (BBTD) iboneka n’ahashobora kwibasirwa mu Rwanda.',
  'Abashakashatsi bakoze ingendo zo gusuzuma indwara mu 2022 na 2023, bahuza ibisubizo n’ubushakashatsi bwo mu bihugu bituranye. Bubatse icyitegererezo cy’ingaruka gishingiye ku bidukikije, imikoreshereze y’ubutaka n’imibereho y’abaturage, banaganira n’abahinzi. Inyandiko ntiyagaragaje umunsi nyawo ubushakashatsi bwo mu murima bwarangiriyeho; itariki iri muri iyi sisitemu ni ikimenyetso cy’umwaka wa nyuma w’ikorwa (2023), si itariki y’umunsi yemejwe.',
  'Ubushakashatsi bwemeje ko BBTD yageze i Nyamasheke na Rubavu, mu turere twose twa Kigali no mu turere duhana imbibi twa Rulindo na Kamonyi. Ikarita y’ingaruka yagaragaje ko uturere two mu majyepfo y’iburasirazuba na two dushobora kwibasirwa. Kigali yagaragajwe nk’ahantu hashya h’ingenzi mu gukwirakwira kw’indwara.',
  'BBTD yari imaze kugaragara mu bice byinshi kurusha uko byari bizwi mbere. Kumenya kare indwara, gukurikirana aho ikwirakwira no gukumira iyinjizwa ry’uduti twanduye ni ingenzi.',
  'Ikarita y’ingaruka ni icyitegererezo gishingiye ku makuru y’ahakorewe isuzuma n’ibipimo byatoranyijwe; si igenzura rya buri murima kandi uko indwara ihagaze bishobora guhinduka.',
  'Kunoza igenzura ry’indwara, gukumira no gukuraho ibihingwa byanduye hakurikijwe amabwiriza y’inzobere, no guhugura abahinzi ku bimenyetso no ku buryo bwo kuyikumira.',
  DATE '2023-12-31',
  'https://doi.org/10.1094/PHYTO-04-25-0135-R',
  'https://doi.org/10.1094/PHYTO-04-25-0135-R',
  'https://doi.org/10.1094/PHYTO-04-25-0135-R',
  'published'
FROM research_projects p
WHERE p.slug = 'crop-disease-evidence-library'
  AND NOT EXISTS (SELECT 1 FROM research_outputs o WHERE o.project_id = p.id AND o.publication_url = 'https://doi.org/10.1094/PHYTO-04-25-0135-R');

-- Livestock studies
INSERT INTO research_outputs
  (project_id, title, study_location, lead_researcher, abstract, methodology,
   findings, conclusion, limitations, recommendations, completed_on,
   evidence_url, report_url, publication_url, status)
SELECT p.id,
  'Seroprevalence of brucellosis and molecular characterization of Brucella spp. from slaughtered cattle in Rwanda',
  'Amatungo y’inka yabagiwe mu Rwanda',
  'Jean Bosco Ntivuguruzwa, Kolo F. Babaman, E. I. Mwikarago na Henriette van Heerden (2022)',
  'Ubushakashatsi bwasuzumye ubwandu bwa Brucella mu nka zabagiwe mu Rwanda, bunagerageza kumenya ubwoko bwa Brucella bushobora kuboneka mu nyama n’ingingo z’amatungo.',
  'Hakozwe ubushakashatsi bwambukiranya igihe ku nka 300. Amaraso yasuzumwe hakoreshejwe Rose Bengal Test (RBT) na indirect ELISA; ingingo zasuzumwe hakoreshejwe culture na PCR.',
  'RBT yagaragaje 20.7% by’ibisubizo byari positive, i-ELISA igaragaza 2.9%, naho gukoresha ibizamini byombi bikurikiranye bigaragaza 2.9%. PCR yagaragaje DNA ya Brucella muri 5.6% by’amatungo. Habonetse B. abortus na B. melitensis, harimo n’aho byombi byagaragaye.',
  'Ubushakashatsi bwemeje ko Brucella ishobora kuboneka mu nka zibagwa mu Rwanda kandi ko ibisubizo by’ibizamini bya serology bitandukanye bitewe n’uburyo bwakoreshejwe. Ibi bishimangira akamaro ko kwemeza ibisubizo hakoreshejwe ibizamini biboneye.',
  'Ubushakashatsi bwibanze ku nka 300 zabagiwe; imibare ntigomba gufatwa nk’igipimo gihagarariye inka zose zo mu Rwanda.',
  'Gukomeza ubushakashatsi, kunoza igenzura n’isuzuma rya laboratwari no gukorana n’inzego z’ubuzima bw’amatungo n’ubuzima rusange mu kurwanya Brucellosis.',
  DATE '2022-11-22',
  'https://doi.org/10.1371/journal.pone.0261595',
  'https://doi.org/10.1371/journal.pone.0261595',
  'https://doi.org/10.1371/journal.pone.0261595',
  'published'
FROM research_projects p
WHERE p.slug = 'livestock-disease-evidence-library'
  AND NOT EXISTS (SELECT 1 FROM research_outputs o WHERE o.project_id = p.id AND o.publication_url = 'https://doi.org/10.1371/journal.pone.0261595');

INSERT INTO research_outputs
  (project_id, title, study_location, lead_researcher, abstract, methodology,
   findings, conclusion, limitations, recommendations, completed_on,
   evidence_url, report_url, publication_url, status)
SELECT p.id,
  'Seroprevalence and Risk Factors Associated With Brucellosis in Goats in Nyagatare District, Rwanda',
  'Imirenge 6 yo mu Karere ka Nyagatare',
  'Jean Paul Habimana et al. (2025)',
  'Ubushakashatsi bwapimye ubwandu bwa Brucellosis mu ihene no kumenya ibintu byongera ibyago byo kuyikwirakwiza mu mashyo yo mu Karere ka Nyagatare.',
  'Hakozwe cross-sectional study ku mashyo 102 n’ihene 612. Amaraso yasuzumwe hakoreshejwe indirect ELISA na Rose Bengal Test; hakusanywa n’amakuru ku miterere y’amashyo n’amateka y’indwara.',
  'Ubushakashatsi bwagaragaje seroprevalence yahinduwe hakurikijwe imiterere y’ibipimo ya 6.08% ku rwego rw’ihene na 16.6% ku rwego rw’ishyo. Kuvanga inka n’ihene mu ishyamba rimwe no kuba mu ishyyo harigeze kubaho gukuramo inda byari bifitanye isano n’ibyago byinshi.',
  'Brucellosis yagaragaye mu mashyo y’ihene yasuzumwe i Nyagatare. Ibyavuye mu bushakashatsi bishyigikira uburyo bwa One Health bwo gukumira indwara mu matungo no mu bantu.',
  'Ubushakashatsi bwakorewe mu Karere ka Nyagatare gusa; ntibuhagarariye byanze bikunze ihene zo mu Rwanda hose. Ibisubizo bishingiye ku bipimo bya serology n’amakuru yatanzwe ku mashyo.',
  'Kongera ubukangurambaga ku Brucellosis, kunoza isuzuma ry’amatungo no gukora ubundi bushakashatsi ku moko ya Brucella mu matungo magufi.',
  DATE '2025-08-24',
  'https://doi.org/10.1155/vmi/3400402',
  'https://doi.org/10.1155/vmi/3400402',
  'https://doi.org/10.1155/vmi/3400402',
  'published'
FROM research_projects p
WHERE p.slug = 'livestock-disease-evidence-library'
  AND NOT EXISTS (SELECT 1 FROM research_outputs o WHERE o.project_id = p.id AND o.publication_url = 'https://doi.org/10.1155/vmi/3400402');

INSERT INTO research_outputs
  (project_id, title, study_location, lead_researcher, abstract, methodology,
   findings, conclusion, limitations, recommendations, completed_on,
   evidence_url, report_url, publication_url, status)
SELECT p.id,
  'Feasibility of integrating human and animal disease surveillance and reporting in Rwanda: Insights from a mobile reporting pilot and veterinarians’ perspectives – a multi-method study',
  'Rwanda',
  'D. Hakizimana, J. M. Schurer, E. Irimaso, P. Rabinowitz, J. Ndagijimana na J. H. Amuguni (2025)',
  'Ubushakashatsi bwagerageje uburyo bwo gukusanya amakuru y’indwara z’amatungo n’abantu hakoreshejwe telefoni, bugamije kunoza igenzura ry’indwara n’itumanaho hagati y’abaveterineri.',
  'Abaveterineri 14 bahawe telefoni n’amahugurwa yo kohereza raporo kuri sisitemu ihuzwa na server. Hakozwe ibiganiro byimbitse 11 kugira ngo hasuzumwe uko uburyo bwakoreshejwe n’imbogamizi zabonetse.',
  'Hatanzwe raporo 1,181 zanditse ibibazo 1,232 by’indwara mu nka. Indwara zaketswe cyane zari East Coast Fever (36.8%) na anaplasmosis (17.4%); ibizamini byo kwemeza indwara byakozwe kuri 3.6% gusa by’ibibazo byanditswe. Ubushakashatsi bwagaragaje ko uburyo bwa telefoni bushoboka kandi bufasha mu kubika amakuru no guhanahana amakuru.',
  'Uburyo bwo gutanga raporo hakoreshejwe telefoni bushobora gufasha kunoza igenzura ry’indwara z’amatungo mu Rwanda, ariko amakuru y’indwara zaketswe ntakwiriye gufatwa nk’ayemejwe na laboratwari.',
  'Iyi yari pilot study ifite abaveterineri 14; indwara nyinshi zari izakekwaga gusa kuko ibizamini byo kuzemeza byari bike. Ubushakashatsi ntibupima prevalence y’indwara mu nka zose zo mu Rwanda.',
  'Kongera ubushobozi bwo gupima indwara, amahugurwa n’ubufasha bwa tekiniki, kunoza internet n’ibikoresho, no kwagura uburyo bwo gutanga raporo nyuma yo gusuzuma ubushobozi n’ikiguzi.',
  DATE '2025-08-21',
  'https://doi.org/10.1371/journal.pdig.0000990',
  'https://doi.org/10.1371/journal.pdig.0000990',
  'https://doi.org/10.1371/journal.pdig.0000990',
  'published'
FROM research_projects p
WHERE p.slug = 'livestock-disease-evidence-library'
  AND NOT EXISTS (SELECT 1 FROM research_outputs o WHERE o.project_id = p.id AND o.publication_url = 'https://doi.org/10.1371/journal.pdig.0000990');
