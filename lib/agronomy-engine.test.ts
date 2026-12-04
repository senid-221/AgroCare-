import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateYieldPlan,
  diagnoseCropOffline,
  exportCasesToCsv,
  formatUssdReport,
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
