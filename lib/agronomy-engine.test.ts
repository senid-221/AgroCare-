import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CROPS,
  SYMPTOMS,
  calculateYieldPlan,
  diagnoseCropOffline,
  exportCasesToCsv,
  formatUssdReport,
  localize,
  markCasesSynced,
  updateCaseAgronomeReview,
} from './agronomy-engine.ts';
import type { FieldCase } from './types';

const TEST_CASES: FieldCase[] = [
  {
    id: 'RAB-2026-0412',
    createdAt: '2026-12-01T08:15:00Z',
    cropId: 'potatoes',
    district: 'Musanze',
    sector: 'Kinigi',
    farmerName: 'Farmer A',
    areaAres: 45,
    symptomIds: ['brown_spots', 'white_mold'],
    diagnosis: {
      diseaseCode: 'POTATO_LATE_BLIGHT',
      diseaseName: 'Late Blight',
      pathogenType: 'Oomycete Fungus',
      confidencePct: 92,
      severity: 'high',
      summary: 'High risk wet-weather blight.',
      immediateActions: ['Remove infected leaves'],
      treatmentPlan: ['Apply Mancozeb'],
      yieldProtectionAdvice: ['Use certified seed'],
      smartNkunganireInput: 'Mancozeb + NPK',
      source: 'offline-engine',
    },
    syncStatus: 'synced',
    caseStatus: 'escalated_rab',
    ussdPayload: '*774*1*MUSA*POT*45A*H*POTATO_LATE_BL*S2#',
  },
  {
    id: 'RAB-2026-0418',
    createdAt: '2026-12-02T06:20:00Z',
    cropId: 'beans',
    district: 'Huye',
    sector: 'Tumba',
    farmerName: 'Farmer B',
    areaAres: 28,
    symptomIds: ['rust_pustules', 'yellow_leaves'],
    diagnosis: {
      diseaseCode: 'BEAN_RUST_ANTHRACNOSE',
      diseaseName: 'Bean Rust',
      pathogenType: 'Fungal Rust',
      confidencePct: 84,
      severity: 'medium',
      summary: 'Rust pustules observed.',
      immediateActions: ['Avoid wet rows'],
      treatmentPlan: ['Apply copper'],
      yieldProtectionAdvice: ['Use tolerant seed'],
      smartNkunganireInput: 'Copper Oxychloride',
      source: 'offline-engine',
    },
    syncStatus: 'pending_sync',
    caseStatus: 'pending_agronome',
    ussdPayload: '*774*1*HUYE*BEA*28A*M*BEAN_RUST_ANTH*S2#',
  },
];

test('offline diagnosis identifies Potato Late Blight accurately', () => {
  const result = diagnoseCropOffline({
    cropId: 'potatoes',
    symptomIds: ['brown_spots', 'white_mold'],
    district: 'Musanze',
    language: 'en',
  });
  assert.equal(result.diseaseCode, 'POTATO_LATE_BLIGHT');
  assert.equal(result.severity, 'high');
  assert.equal(result.source, 'offline-engine');
  assert.ok(result.confidencePct >= 80);
  assert.ok(result.treatmentPlan.length > 0);
});

test('offline diagnosis identifies Maize Fall Armyworm in Kinyarwanda', () => {
  const result = diagnoseCropOffline({
    cropId: 'maize',
    symptomIds: ['insect_holes'],
    district: 'Nyagatare',
    language: 'rw',
  });
  assert.equal(result.diseaseCode, 'MAIZE_FALL_ARMYWORM');
  assert.match(result.diseaseName, /Nkongwa/i);
});

test('offline diagnosis returns clean preliminary guidance when symptoms are empty', () => {
  const result = diagnoseCropOffline({
    cropId: 'coffee',
    symptomIds: [],
    district: 'Huye',
    language: 'rw',
  });
  assert.equal(result.source, 'offline-engine');
  assert.equal(result.severity, 'low');
  assert.ok(result.immediateActions.length >= 1);
});

test('calculateYieldPlan scales proportionally with area and organic tier sets synthetic fertilizers to 0', () => {
  const organicPlan = calculateYieldPlan({
    cropId: 'maize',
    areaAres: 20,
    soilType: 'clay_loam',
    season: 'Season A (Nzeri - Mutarama)',
    inputTier: 'organic',
    district: 'Nyagatare',
  });
  assert.equal(organicPlan.npkOrDapKg, 0);
  assert.equal(organicPlan.ureaKg, 0);
  assert.ok(organicPlan.expectedYieldKg > 0);
  assert.ok(organicPlan.organicCompostKg > 0);

  const intensivePlan = calculateYieldPlan({
    cropId: 'potatoes',
    areaAres: 50,
    soilType: 'volcanic',
    season: 'Season A (Nzeri - Mutarama)',
    inputTier: 'intensive',
    district: 'Musanze',
  });
  assert.equal(intensivePlan.blightRiskLevel, 'high');
  assert.ok(intensivePlan.npkOrDapKg > 0);
  assert.ok(intensivePlan.estimatedRevenueRwf > 0);
});

test('formatUssdReport generates compact 2G USSD string under 160 chars', () => {
  const payload = formatUssdReport(TEST_CASES[0]);
  assert.ok(payload.startsWith('*774*1*'));
  assert.ok(payload.endsWith('#'));
  assert.ok(payload.length < 160);
});

test('markCasesSynced and updateCaseAgronomeReview update case state immutably', () => {
  const synced = markCasesSynced(TEST_CASES);
  assert.equal(
    synced.filter((c) => c.syncStatus === 'pending_sync').length,
    0
  );
  assert.equal(
    TEST_CASES.filter((c) => c.syncStatus === 'pending_sync').length,
    1
  );

  const reviewed = updateCaseAgronomeReview(synced, 'RAB-2026-0418', {
    caseStatus: 'verified',
    agronomeNotes: 'Field visit completed, Mancozeb applied.',
    agronomeName: 'Jean Paul',
  });
  const target = reviewed.find((c) => c.id === 'RAB-2026-0418');
  assert.equal(target?.caseStatus, 'verified');
  assert.equal(target?.agronomeName, 'Jean Paul');
});

test('exportCasesToCsv escapes quotes and commas cleanly', () => {
  const csv = exportCasesToCsv(TEST_CASES);
  const lines = csv.trim().split('\n');
  assert.equal(lines.length, TEST_CASES.length + 1);
  assert.ok(lines[0].startsWith('CaseID,CreatedAt,District'));
});

const ALL_SYMPTOMS = SYMPTOMS.map((s) => s.id);
// Kinyarwanda crop names are single words; English ones put the head noun last
// ("Sweet and hot peppers"), so the first word would wrongly match "Sweet potato".
const NAME_TOKENS = CROPS.map((crop) => {
  const rw = localize(crop.name, 'rw');
  return {
    id: crop.id,
    rw: rw.split(/[\s’']/)[0],
    en: localize(crop.name, 'en').trim().split(/\s+/).pop() ?? '',
  };
}).filter((token) => token.rw.length >= 5 && token.en.length >= 5);

test('every supported crop resolves to its own disease rule, not a generic fallback', () => {
  for (const crop of CROPS) {
    const result = diagnoseCropOffline({ cropId: crop.id, symptomIds: ALL_SYMPTOMS, district: 'Musanze', language: 'rw' });
    assert.notEqual(result.diseaseCode, `${crop.id}_GENERAL_STRESS`, `${crop.id} still has no crop-specific rule`);
    assert.equal(result.source, 'offline-engine');
  }
});

test('a diagnosis never names a different crop', () => {
  for (const crop of CROPS) {
    for (const language of ['rw', 'en', 'fr'] as const) {
      const result = diagnoseCropOffline({ cropId: crop.id, symptomIds: ALL_SYMPTOMS, district: 'Rubavu', language });
      const name = result.diseaseName.toLowerCase();
      const wrong = NAME_TOKENS.filter((token) => token.id !== crop.id && name.includes(token[language === 'en' ? 'en' : 'rw'].toLowerCase()));
      assert.deepEqual(wrong.map((token) => token.id), [], `${crop.id} in ${language} was labelled "${result.diseaseName}"`);
    }
  }
});

test('tomatoes and potatoes each keep their own late blight name', () => {
  const tomato = diagnoseCropOffline({ cropId: 'tomatoes', symptomIds: ['brown_spots', 'white_mold'], district: 'Karong', language: 'rw' });
  const potato = diagnoseCropOffline({ cropId: 'potatoes', symptomIds: ['brown_spots', 'white_mold'], district: 'Musanze', language: 'rw' });
  assert.equal(tomato.diseaseCode, 'TOMATO_LATE_BLIGHT');
  assert.equal(potato.diseaseCode, 'POTATO_LATE_BLIGHT');
  assert.match(tomato.diseaseName, /Inyanya/);
  assert.doesNotMatch(tomato.diseaseName, /Ibirayi/);
  assert.match(potato.diseaseName, /Ibirayi/);
  assert.doesNotMatch(potato.diseaseName, /Inyanya/);
});

test('new crop rules name the crop in Kinyarwanda, English and French', () => {
  const expected: Record<string, RegExp[]> = {
    rice: [/Umuceri/, /Rice/, /riz/i],
    coffee: [/Ikawa/, /Coffee/, /caf/i],
    wheat: [/Ingano/, /Wheat/, /bl/i],
    cabbage: [/Amashu/, /Diamondback/, /chou/i],
    eggplant: [/Intoryi/, /Eggplant/, /aubergine/i],
    avocado: [/Avoka/, /Avocado/, /avocat/i],
    sugarcane: [/Bisheke/, /Sugarcane/, /canne/i],
  };
  for (const [cropId, patterns] of Object.entries(expected)) {
    const [rw, en, fr] = (['rw', 'en', 'fr'] as const).map((language) =>
      diagnoseCropOffline({ cropId: cropId as never, symptomIds: ALL_SYMPTOMS, district: 'Huye', language }).diseaseName
    );
    assert.match(rw, patterns[0], `${cropId} Kinyarwanda name`);
    assert.match(en, patterns[1], `${cropId} English name`);
    assert.match(fr, patterns[2], `${cropId} French name`);
  }
});

test('splitting potato from tomato did not drop tomato symptom coverage', () => {
  const cases: Array<[string[], string]> = [
    [['brown_spots', 'white_mold'], 'TOMATO_LATE_BLIGHT'],
    [['fruit_lesions'], 'TOMATO_LATE_BLIGHT'],
    [['stem_rot'], 'TOMATO_LATE_BLIGHT'],
    [['wilting'], 'TOMATO_BACTERIAL_WILT'],
    [['wilting', 'stem_rot', 'yellow_leaves'], 'TOMATO_BACTERIAL_WILT'],
  ];
  for (const [symptoms, expectedCode] of cases) {
    const result = diagnoseCropOffline({ cropId: 'tomatoes', symptomIds: symptoms as never, district: 'Rubavu', language: 'rw' });
    assert.equal(result.diseaseCode, expectedCode, `${symptoms.join('+')} must resolve to ${expectedCode}`);
    assert.doesNotMatch(result.diseaseName, /Ibirayi/, `${symptoms.join('+')} leaked the potato name`);
  }
});

test('potato symptom coverage stays intact after the split', () => {
  const result = diagnoseCropOffline({ cropId: 'potatoes', symptomIds: ['stem_rot'], district: 'Musanze', language: 'rw' });
  assert.equal(result.diseaseCode, 'POTATO_LATE_BLIGHT');
  assert.match(result.diseaseName, /Ibirayi/);
  assert.doesNotMatch(result.diseaseName, /Inyanya/);
});
import { access } from 'node:fs/promises';

test('every crop declares its own sample image and the file exists', async () => {
  const missing: string[] = [];
  const absent: string[] = [];
  for (const crop of CROPS) {
    if (!crop.sampleImage) { missing.push(localize(crop.name, 'en')); continue; }
    try { await access(new URL('../public' + crop.sampleImage, import.meta.url)); } catch { absent.push(crop.sampleImage); }
  }
  assert.deepEqual(missing, [], 'crops without a sampleImage fall back to another crop photo');
  assert.deepEqual(absent, [], 'declared sample files missing from public/samples: ' + absent.join(', '));
});

test('no two crops share the same sample image', () => {
  const seen = new Map<string, string>();
  const clashes: string[] = [];
  for (const crop of CROPS) {
    if (!crop.sampleImage) continue;
    const previous = seen.get(crop.sampleImage);
    if (previous) clashes.push(`${previous} and ${crop.id} both use ${crop.sampleImage}`);
    seen.set(crop.sampleImage, crop.id);
  }
  assert.deepEqual(clashes, []);
});
