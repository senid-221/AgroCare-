export type Language = 'rw' | 'en' | 'fr';

export type UserRole = 'farmer' | 'agronome' | 'umworozi';

export type AppSection = 'wizard' | 'cases' | 'yield' | 'guide';

export type CropId =
  | 'beans'
  | 'maize'
  | 'potatoes'
  | 'cassava'
  | 'rice'
  | 'tomatoes'
  | 'coffee'
  | 'bananas' | 'sweet_potatoes' | 'sorghum' | 'wheat' | 'millet' | 'soybeans' | 'groundnuts' | 'peas' | 'onions' | 'cabbage' | 'carrots' | 'peppers' | 'eggplant' | 'avocado' | 'citrus' | 'sunflower' | 'sugarcane';

export type SymptomId =
  | 'yellow_leaves'
  | 'brown_spots'
  | 'wilting'
  | 'white_mold'
  | 'rust_pustules'
  | 'leaf_curl'
  | 'stem_rot'
  | 'insect_holes'
  | 'mosaic_streaks'
  | 'fruit_lesions';

export type SeverityLevel = 'low' | 'medium' | 'high';

export type SyncStatus = 'synced' | 'pending_sync';

export type CaseStatus = 'pending_agronome' | 'verified' | 'escalated_rab';

/** How well the specialist image evidence and the model's differential agree. */
export type VerificationStatus = 'corroborated' | 'partial' | 'conflicting' | 'insufficient';

export interface LocalizedText {
  rw: string;
  en: string;
  fr: string;
}

export interface CropInfo {
  id: CropId;
  name: LocalizedText;
  baseYieldKgPerAre: number;
  esokoPriceRwfPerKg: number;
  fertilizerCode: string;
  sampleImage?: string;
}

export interface SymptomInfo {
  id: SymptomId;
  label: LocalizedText;
  shortHint: LocalizedText;
}

/** One ranked explanation with the evidence for and against it. */
export interface DifferentialAssessment {
  condition: string;
  likelihoodPct: number;
  supportingEvidence: string;
  contradictingEvidence: string;
  recommendedNextCheck: string;
}

export interface ApiDiagnostic {
  provider: 'Crop.health' | 'Pl@ntNet' | 'OpenAI';
  status: 'connected' | 'warning' | 'error';
  reason: string;
  detail?: string;
}

export interface DiagnosisResult {
  apiDiagnostics?: ApiDiagnostic[];
  diseaseCode: string;
  diseaseName: string;
  pathogenType: string;
  confidencePct: number;
  severity: SeverityLevel;
  summary: string;
  immediateActions: string[];
  treatmentPlan: string[];
  yieldProtectionAdvice: string[];
  smartNkunganireInput: string;
  source: 'openai' | 'offline-engine';
  plantNetEvidence?: Array<{ name: string; description: string; score: number }>;
  plantNetStatus?: 'used' | 'not_configured' | 'no_image' | 'unsupported_or_unavailable';
  cropHealthEvidence?: {
    isPlant?: boolean;
    plantProbability?: number;
    cropSuggestions: Array<{ name: string; scientificName: string; probability: number }>;
    diseaseSuggestions: Array<{ name: string; scientificName: string; probability: number }>;
  };
  cropHealthStatus?: 'used' | 'not_configured' | 'no_image' | 'unavailable' | 'not_a_plant';
  detectedCropId?: CropId;
  detectedCropName?: string | null;
  detectedCropProbability?: number | null;
  verificationStatus?: VerificationStatus;
  agreementSummary?: string;
  evidenceGaps?: string[];
  differentials?: DifferentialAssessment[];
}

export interface FieldCase {
  id: string;
  createdAt: string;
  cropId: CropId;
  district: string;
  sector: string;
  farmerName: string;
  farmerPhone?: string;
  areaAres: number;
  symptomIds: SymptomId[];
  diagnosis: DiagnosisResult;
  syncStatus: SyncStatus;
  caseStatus: CaseStatus;
  agronomeNotes?: string;
  agronomeName?: string;
  imagePreview?: string;
  ussdPayload: string;
}

export type SoilType = 'volcanic' | 'clay_loam' | 'sandy_loam' | 'marshland';
export type SeasonType = 'Season A (Nzeri - Mutarama)' | 'Season B (Gashyantare - Kamena)' | 'Season C (Kamena - Nzeri)';
export type InputTier = 'organic' | 'standard' | 'intensive';

export interface YieldPlanInput {
  cropId: CropId;
  areaAres: number;
  soilType: SoilType;
  season: SeasonType;
  inputTier: InputTier;
  district: string;
}

export interface YieldPlanResult {
  cropId: CropId;
  expectedYieldKg: number;
  yieldPerHaTons: number;
  estimatedRevenueRwf: number;
  seedRequiredKg: number;
  npkOrDapKg: number;
  ureaKg: number;
  organicCompostKg: number;
  limeKg: number;
  blightRiskLevel: SeverityLevel;
  recommendations: LocalizedText[];
}
