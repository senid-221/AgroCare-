import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAnimalAssessmentPrompt, buildCropAssessmentPrompt } from './ai-prompts.ts';

const cropHealthEvidence = {
  isPlant: true,
  plantProbability: 0.97,
  cropSuggestions: [{ name: 'Irish potato', scientificName: 'Solanum tuberosum', probability: 0.91 }],
  diseaseSuggestions: [{ name: 'Late blight', scientificName: 'Phytophthora infestans', probability: 0.84 }],
};
const plantNetEvidence = [{ name: 'Phytophthora infestans', description: 'Late blight lesion', score: 0.77 }];

test('crop prompt carries both specialist API results verbatim', () => {
  const prompt = buildCropAssessmentPrompt({
    langName: 'Kinyarwanda',
    farmerCropName: 'Irish Potatoes',
    farmerCropId: 'potatoes',
    analysisCropName: 'Irish Potatoes',
    analysisCropId: 'potatoes',
    district: 'Musanze',
    symptomIds: ['brown_spots', 'white_mold'],
    cropHealthEvidence,
    plantNetEvidence,
  });
  assert.ok(prompt.includes(JSON.stringify(cropHealthEvidence)), 'Kindwise evidence must reach the model');
  assert.ok(prompt.includes(JSON.stringify(plantNetEvidence)), 'Pl@ntNet evidence must reach the model');
  assert.ok(prompt.includes('0.84'), 'disease probability must be present');
  assert.ok(prompt.includes('brown_spots, white_mold'), 'reported symptoms must be present');
});

test('crop prompt still asks for a clinician differential and forbids invented rates', () => {
  const prompt = buildCropAssessmentPrompt({
    langName: 'English', farmerCropName: 'Maize', farmerCropId: 'maize',
    analysisCropName: 'Maize', analysisCropId: 'maize', district: 'Huye',
    symptomIds: [], cropHealthEvidence: {}, plantNetEvidence: [],
  });
  assert.match(prompt, /WORK THROUGH THE CASE LIKE A CLINICIAN/);
  assert.match(prompt, /differentials\[\]/);
  assert.match(prompt, /Never fabricate approved products, doses/);
  assert.match(prompt, /bind the dose to the product label/);
  assert.ok(prompt.includes('No Pl@ntNet result available'), 'absent evidence is stated, not invented');
});

test('animal prompt carries detector labels and the outbreak block verbatim', () => {
  const hint = 'Cattle (93% image detector score); Goat (41% image detector score)';
  const outbreak = 'Live outbreak reports fetched at 2026-12-04T08:00 (window 45 days):\n- Lumpy skin disease in cattle | Rwanda | reported 2026-11-20';
  const prompt = buildAnimalAssessmentPrompt({
    langName: 'Kinyarwanda', species: 'Inka', age: '2 years', district: 'Nyagatare',
    duration: '3 days', animalDetectionHint: hint, outbreakPromptBlock: outbreak,
    symptoms: ['fever', 'nodules'],
  });
  assert.ok(prompt.includes(hint), 'Animal Detect labels must reach the model');
  assert.ok(prompt.includes(outbreak), 'outbreak block must reach the model');
  assert.ok(prompt.includes('fever; nodules'));
  assert.match(prompt, /WORK THROUGH THE CASE LIKE A VETERINARIAN/);
  assert.match(prompt, /Do not prescribe medicines/);
});

test('animal prompt states when no live outbreak signal exists', () => {
  const prompt = buildAnimalAssessmentPrompt({
    langName: 'English', species: 'Cattle', age: 'adult', district: 'Musanze', duration: '1 day',
    animalDetectionHint: 'No animal detector labels available.',
    outbreakPromptBlock: 'Live outbreak lookup: stale (feed older than window)',
    symptoms: [],
  });
  assert.ok(prompt.includes('Live outbreak lookup: stale'));
  assert.match(prompt, /say no current outbreak signal was available/);
});
