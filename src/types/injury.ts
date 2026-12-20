export type Language = 'tr' | 'en';

export type LocalizedText = {
  tr: string;
  en: string;
};

export type BodyZoneId =
  | 'head'
  | 'shoulder'
  | 'groin'
  | 'quadriceps'
  | 'hamstring'
  | 'knee'
  | 'calf'
  | 'ankle';

export type Severity = 'low' | 'moderate' | 'high' | 'critical';

export type PositionKey =
  | 'goalkeeper'
  | 'defender'
  | 'midfielder'
  | 'winger'
  | 'striker';

export type PriorHistoryLevel = 'none' | 'once' | 'recurring';

export type FixtureDensity = 'normal' | 'congested';

export interface PersonalizationParams {
  age: number;
  position: PositionKey;
  injuryDate: string; // YYYY-MM-DD
  priorHistory: PriorHistoryLevel;
  fixtureDensity: FixtureDensity;
  grade: 1 | 2 | 3 | null;
  surgery: boolean;
}

export interface AppliedFactor {
  label: LocalizedText;
  deltaPercent: number;
  tone: 'positive' | 'neutral' | 'warning';
}

export interface RecoveryPhase {
  name: LocalizedText;
  durationLabel: LocalizedText;
  percentOfTotal: number;
  description: LocalizedText;
}

export interface InjuryProfile {
  id: string;
  name: LocalizedText;
  medicalTerm: string;
  bodyZone: BodyZoneId;
  severity: Severity;
  minWeeks: number;
  maxWeeks: number;
  recurrenceRisk: number; // 1 to 100
  summary: LocalizedText;
  howItHappens: LocalizedText;
  watchouts: LocalizedText;
  phases: RecoveryPhase[];
  keywords: string[];
  gradeMultipliers?: {
    grade1: [number, number];
    grade2: [number, number];
    grade3: [number, number];
  };
}

export interface PlayerCase {
  id: string;
  playerName: string;
  club: string;
  league: string;
  age: number;
  positionKey: PositionKey;
  position: LocalizedText;
  injuryId: string;
  grade?: 1 | 2 | 3;
  priorHistory: PriorHistoryLevel;
  injuryDate: string; // ISO date YYYY-MM-DD
  progressPercent: number; // 0-100
  statusNote: LocalizedText;
  accentColor: string;
}

export interface AnalysisResult {
  query: string;
  detectedPlayer: string | null;
  injury: InjuryProfile;
  detectedGrade: 1 | 2 | 3 | null;
  surgeryDetected: boolean;
  minWeeks: number;
  maxWeeks: number;
  adjustedRecurrenceRisk: number;
  estimatedMatchesMissed: [number, number];
  returnDateRange: {
    start: string;
    end: string;
  };
  elapsedDays: number;
  remainingWeeks: [number, number];
  progressPercent: number;
  appliedFactors: AppliedFactor[];
  confidence: 'high' | 'medium';
}
