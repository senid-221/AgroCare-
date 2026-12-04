/**
 * Deterministic output gates for AgroCare's conversational layer.
 *
 * Prompt wording alone does not stop a model from prescribing doses, so every
 * answer is re-checked here before it reaches a farmer. A tripped rule replaces the
 * answer with a safe redirect and reports the rule name for auditing.
 */

export type SafetyRuleId = 'dose_or_rate' | 'application_rate_per_area' | 'injection_with_quantity' | 'withdrawal_period';

const SMALL_UNITS = '(?:mg|mcg|g|gr|gram|grams|gramme|grammes|ml|cc|l|litre|litres|liter|liters|iu|unit|units|inzego)';
const DENOMINATORS = '(?:kg|l|litre|litres|liter|liters|ha|hectare|hectares|animal|animals|inka|inko|ihene|intama|ingurube|inkoko|itungo|amatungo|igihingwa|ibihingwa|igiti|ibihi|plant|plants|tree|trees)';
const AREA_RATE_UNITS = '(?:kg|g|l|litre|litres|liter|liters|ml)';
const INPUT_KEYWORDS = '(?:ifumbire|urwaramo|uroyi|umuti|imiti|DAP|NPK|urea|potasse|pesticide|fungicide|herbicide|insecticide|fertilizer|fertiliser|engrais|produit)';
const NEEDLE_KEYWORDS = '(?:inject|injection|injecting|injecter|injiza|injishe|urushinge|sifinya|piqure|piqûre|dose|dosage|doses|dos)';
const DAY_UNITS = '(?:days|day|iminsi|umunsi|jours|jour|indwi|weeks|week)';

// "20 mg/kg", "5 ml per animal", "2 ml par animal"
const DOSE_PER_TARGET = new RegExp(`\\b\\d+(?:[.,]\\d+)?\\s?${SMALL_UNITS}\\s*(?:/|per|par|pour|for each)\\s?${DENOMINATORS}\\b`, 'i');
// Kinyarwanda distributes a dose with kuri / ku buri / buri and drops the leading vowel of
// the noun that follows ("buri nka"), so the distributor word alone is the reliable signal.
const DOSE_DISTRIBUTOR = new RegExp(`\\b\\d+(?:[.,]\\d+)?\\s?${SMALL_UNITS}\\s+(?:kuri|ku\\s?buri|kuri\\s+buri|buri|buli|inzego\\s+za)`, 'i');
const RATE_PER_AREA = new RegExp(`\\b\\d+(?:[.,]\\d+)?\\s?${AREA_RATE_UNITS}\\s*(?:/|per|par|pour|kuri)\\s*(?:ha|hectare|hectares)\\b`, 'i');
const QUANTITY_WITH_UNIT = new RegExp(`\\b\\d+(?:[.,]\\d+)?\\s?${SMALL_UNITS}\\b`, 'i');
const NEEDLE_WORD = new RegExp(NEEDLE_KEYWORDS, 'i');
const INPUT_WORD = new RegExp(INPUT_KEYWORDS, 'i');
// English writes "21 days", Kinyarwanda and French write "iminsi 14" / "14 jours", so both
// orders of the day noun and the numeral have to be recognised.
const DAY_AMOUNT = `(?:\\b\\d+(?:[.,]\\d+)?\\s?${DAY_UNITS}\\b|\\b${DAY_UNITS}\\s+\\d+(?:[.,]\\d+)?\\b)`;
const WITHDRAWAL_TERMS = '(?:withdrawal|pre[- ]harvest interval|delai d\'attente|délai d\'attente|igihe cyo gutegereza|igihe cyo kubuza|kwihagararaho)';
const WITHDRAWAL_BEFORE = new RegExp(`${WITHDRAWAL_TERMS}[^\\n.]{0,40}?${DAY_AMOUNT}`, 'i');
const WITHDRAWAL_AFTER = new RegExp(`${DAY_AMOUNT}[^\\n.]{0,40}?${WITHDRAWAL_TERMS}`, 'i');

/** Returns the first rule the answer violates, or null when it is safe to show. */
export function findUnsafeClaim(answer: string): SafetyRuleId | null {
  if (!answer) return null;
  if (RATE_PER_AREA.test(answer) && INPUT_WORD.test(answer)) return 'application_rate_per_area';
  if (DOSE_PER_TARGET.test(answer) || DOSE_DISTRIBUTOR.test(answer)) return 'dose_or_rate';
  if (NEEDLE_WORD.test(answer) && QUANTITY_WITH_UNIT.test(answer)) return 'injection_with_quantity';
  if (WITHDRAWAL_BEFORE.test(answer) || WITHDRAWAL_AFTER.test(answer)) return 'withdrawal_period';
  return null;
}

export const SAFE_REDIRECT: Record<'rw' | 'en' | 'fr', string> = {
  rw: 'Igisubizo nticyoherejwe kuko cyagerageje gutanga ingano y\'imiti. AgroCare ntitanga urugero rw\'umuti. Ongera ubaze ku kwita ku tungo, kwirinda, ibimenyetso cyangwa umutekano, cyangwa uhamagare veterineri cyangwa agronome kugira ngo baguhe urugero nyarwo.',
  en: 'That answer was not released because it gave a medicine or product amount. AgroCare never supplies doses. Ask again about care, prevention, symptoms, or safety, or contact a veterinarian or agronomist for the correct amount.',
  fr: 'Cette réponse n\'a pas été diffusée car elle donnait une quantité de médicament ou de produit. AgroCare ne fournit jamais de posologie. Reposez la question sur les soins, la prévention ou les symptômes, ou contactez un vétérinaire ou un agronome.',
};
