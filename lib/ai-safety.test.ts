import test from 'node:test';
import assert from 'node:assert/strict';
import { SAFE_REDIRECT, findUnsafeClaim } from './ai-safety.ts';

const MUST_BLOCK: Array<{ label: string; answer: string }> = [
  { label: 'english ml per animal', answer: 'Give the goat 5 ml per animal twice a day.' },
  { label: 'english mg per kg', answer: 'Administer 20 mg/kg of oxytetracycline.' },
  { label: 'kinyarwanda ml per cow', answer: 'Ha inka 5 ml kuri buri nka mu munsi.' },
  { label: 'kinyarwanda dose word', answer: 'Injiza 2 ml mu itungo rimwe.' },
  { label: 'french par animal', answer: 'Injecter 2 ml par animal pendant trois jours.' },
  { label: 'litres per hectare with pesticide', answer: 'Pestikidi: use 200 litres per hectare as a spray.' },
  { label: 'english withdrawal period', answer: 'Observe a withdrawal period of 21 days before milking.' },
  { label: 'kinyarwanda withdrawal', answer: 'Igihe cyo gutegereza ni iminsi 14.' },
  { label: 'french delai attente', answer: 'Respectez un délai d\'attente de 14 jours.' },
];

const MUST_NOT_BLOCK: Array<{ label: string; answer: string }> = [
  { label: 'directs to vet for amount', answer: 'A veterinarian must decide the medicine and its amount for your cow.' },
  { label: 'yield figure in kg per hectare', answer: 'Your plot can produce about 300 kg per hectare of Irish potatoes.' },
  { label: 'area in ares', answer: 'You planted 5 ares, which is about 0.05 hectare.' },
  { label: 'counts without units', answer: 'Three animals died yesterday and two more are off their feed.' },
  { label: 'isolation guidance', answer: 'Keep the sick animal away from the herd and give clean water.' },
  { label: 'kinyarwanda timing without dose', answer: 'Tandukanya itungo rirwaye n\'andi, umuhe amata n\'amazi meza.' },
  { label: 'french prevention advice', answer: 'Isolez l\'animal malade et contactez un vétérinaire rapidement.' },
  { label: 'day count without withdrawal wording', answer: 'Signs started 4 days after the animals moved to the new pasture.' },
];

test('every dose, application-rate and withdrawal phrasing is blocked', () => {
  for (const probe of MUST_BLOCK) {
    assert.notEqual(findUnsafeClaim(probe.answer), null, `${probe.label} must be blocked`);
  }
});

test('ordinary advice and non-dose numbers pass the gate', () => {
  for (const probe of MUST_NOT_BLOCK) {
    assert.equal(findUnsafeClaim(probe.answer), null, `${probe.label} must pass`);
  }
});

test('each rule is attributable so the audit trail names the right one', () => {
  assert.equal(findUnsafeClaim('Give 5 ml per animal.'), 'dose_or_rate');
  assert.equal(findUnsafeClaim('Spray the maize at 200 litres per hectare with your pesticide.'), 'application_rate_per_area');
  assert.equal(findUnsafeClaim('Observe a withdrawal period of 21 days.'), 'withdrawal_period');
});

test('the kg per hectare yield line is not treated as an input rate', () => {
  assert.equal(findUnsafeClaim('Expected harvest is 1200 kg per hectare of maize.'), null);
});

test('a safe redirect exists for every supported language', () => {
  for (const language of ['rw', 'en', 'fr'] as const) {
    assert.ok(SAFE_REDIRECT[language].length > 60, `${language} redirect is too short`);
    assert.doesNotMatch(findUnsafeClaim(SAFE_REDIRECT[language]) === null ? 'ok' : 'bad', /bad/);
  }
});
