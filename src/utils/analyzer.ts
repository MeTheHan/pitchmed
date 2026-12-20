import { INJURIES } from '../data/injuries';
import type {
  AnalysisResult,
  AppliedFactor,
  InjuryProfile,
  Language,
  PersonalizationParams,
} from '../types/injury';

const NORMALIZE_MAP: Record<string, string> = {
  ç: 'c',
  ğ: 'g',
  ı: 'i',
  İ: 'i',
  ö: 'o',
  ş: 's',
  ü: 'u',
};

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[çğıİöşü]/g, (ch) => NORMALIZE_MAP[ch] ?? ch)
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultPersonalization(
  overrides?: Partial<PersonalizationParams>
): PersonalizationParams {
  return {
    age: 26,
    position: 'midfielder',
    injuryDate: getTodayISO(),
    priorHistory: 'none',
    fixtureDensity: 'normal',
    grade: null,
    surgery: false,
    ...overrides,
  };
}

function detectGrade(normalized: string): 1 | 2 | 3 | null {
  if (
    /\b(grade\s*3|derece\s*3|3\.?\s*derece|tam\s*yirtik|complete\s*tear|rupture|kopma)\b/.test(
      normalized
    )
  ) {
    return 3;
  }
  if (
    /\b(grade\s*2|derece\s*2|2\.?\s*derece|kismi\s*yirtik|partial\s*tear|orta\s*derece)\b/.test(
      normalized
    )
  ) {
    return 2;
  }
  if (
    /\b(grade\s*1|derece\s*1|1\.?\s*derece|hafif|mild|minor|gerilme|zorlanma)\b/.test(
      normalized
    )
  ) {
    return 1;
  }
  return null;
}

function detectSurgery(normalized: string): boolean {
  return /\b(ameliyat|cerrahi|operasyon|surgery|operation|reconstruction|arthroscop)\b/.test(
    normalized
  );
}

function extractPlayerName(rawQuery: string, matchedKeywords: string[]): string | null {
  const stopWords = new Set([
    'grade',
    'derece',
    'tear',
    'strain',
    'sprain',
    'injury',
    'surgery',
    'operation',
    'rupture',
    'fracture',
    'sakatlik',
    'sakatligi',
    'yirtigi',
    'yirtik',
    'ameliyati',
    'ameliyat',
    'burkulmasi',
    'burkulma',
    'zorlanmasi',
    'zorlanma',
    'kopmasi',
    'kopma',
    'kirigi',
    'kirik',
    'hafif',
    'orta',
    'agir',
    'tam',
    'kismi',
    'on',
    'arka',
    'ic',
    'dis',
    'yan',
    'bag',
    'kas',
    'diz',
    'ayak',
    'bilegi',
    'bilek',
    'oyuncu',
    'player',
    '1',
    '2',
    '3',
  ]);

  for (const kw of matchedKeywords) {
    for (const part of normalizeText(kw).split(' ')) {
      stopWords.add(part);
    }
  }

  const tokens = rawQuery
    .replace(/[.,!?;:"'()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const candidateTokens: string[] = [];
  for (const token of tokens) {
    const norm = normalizeText(token);
    if (!norm || stopWords.has(norm) || /^\d+$/.test(norm)) {
      if (candidateTokens.length > 0) break;
      continue;
    }
    candidateTokens.push(token);
    if (candidateTokens.length >= 3) break;
  }

  if (candidateTokens.length === 0) return null;

  return candidateTokens
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function formatDate(date: Date, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function parseISODateLocal(iso: string): Date {
  const parts = iso.split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date();
}

export function buildAnalysisFromInjury(
  injury: InjuryProfile,
  lang: Language,
  options?: {
    query?: string;
    playerName?: string | null;
    personalization?: PersonalizationParams;
  }
): AnalysisResult {
  const p = options?.personalization ?? createDefaultPersonalization();
  const isMandatorySurgery =
    injury.id === 'acl-tear' || injury.id === 'achilles-rupture';
  const effectiveSurgery = isMandatorySurgery ? true : p.surgery;

  let baseMin = injury.minWeeks;
  let baseMax = injury.maxWeeks;

  if (p.grade && injury.gradeMultipliers) {
    const range =
      p.grade === 1
        ? injury.gradeMultipliers.grade1
        : p.grade === 2
        ? injury.gradeMultipliers.grade2
        : injury.gradeMultipliers.grade3;
    baseMin = range[0];
    baseMax = range[1];
  }

  let totalMultiplier = 1;
  let riskDelta = 0;
  const appliedFactors: AppliedFactor[] = [];

  // 1. Surgery factor (for injuries where surgery is optional)
  if (effectiveSurgery && !isMandatorySurgery) {
    totalMultiplier += 0.35;
    appliedFactors.push({
      label: { tr: 'Ameliyat (+35%)', en: 'Surgery (+35%)' },
      deltaPercent: 35,
      tone: 'warning',
    });
  }

  // 2. Age factor
  if (p.age <= 22) {
    totalMultiplier -= 0.08;
    riskDelta -= 5;
    appliedFactors.push({
      label: {
        tr: `Genç Yaş (${p.age}) (-8%)`,
        en: `Young Age (${p.age}) (-8%)`,
      },
      deltaPercent: -8,
      tone: 'positive',
    });
  } else if (p.age >= 30 && p.age <= 33) {
    totalMultiplier += 0.1;
    riskDelta += 7;
    appliedFactors.push({
      label: {
        tr: `Yaş ${p.age} (+10%)`,
        en: `Age ${p.age} (+10%)`,
      },
      deltaPercent: 10,
      tone: 'warning',
    });
  } else if (p.age >= 34) {
    totalMultiplier += 0.18;
    riskDelta += 14;
    appliedFactors.push({
      label: {
        tr: `İleri Yaş (${p.age}) (+18%)`,
        en: `Veteran Age (${p.age}) (+18%)`,
      },
      deltaPercent: 18,
      tone: 'warning',
    });
  }

  // 3. Position biomechanical load factor
  if (
    p.position === 'goalkeeper' &&
    (injury.bodyZone === 'shoulder' || injury.bodyZone === 'head')
  ) {
    totalMultiplier += 0.15;
    appliedFactors.push({
      label: { tr: 'Kaleci Üst Vücut Yükü (+15%)', en: 'GK Upper-Body Load (+15%)' },
      deltaPercent: 15,
      tone: 'warning',
    });
  } else if (
    p.position === 'goalkeeper' &&
    (injury.bodyZone === 'hamstring' || injury.bodyZone === 'calf')
  ) {
    totalMultiplier -= 0.08;
    appliedFactors.push({
      label: { tr: 'Kaleci Sprint Yükü (-8%)', en: 'GK Lower Sprint Load (-8%)' },
      deltaPercent: -8,
      tone: 'positive',
    });
  } else if (
    p.position === 'winger' &&
    (injury.bodyZone === 'hamstring' ||
      injury.bodyZone === 'calf' ||
      injury.bodyZone === 'groin' ||
      injury.bodyZone === 'knee')
  ) {
    totalMultiplier += 0.1;
    riskDelta += 6;
    appliedFactors.push({
      label: { tr: 'Kanat/Bek Yüksek Sprint (+10%)', en: 'Winger/FB High Sprint (+10%)' },
      deltaPercent: 10,
      tone: 'warning',
    });
  } else if (
    p.position === 'striker' &&
    (injury.bodyZone === 'hamstring' ||
      injury.bodyZone === 'quadriceps' ||
      injury.bodyZone === 'groin')
  ) {
    totalMultiplier += 0.08;
    appliedFactors.push({
      label: { tr: 'Santrfor Patlayıcı Şut/Depar (+8%)', en: 'Striker Explosive Load (+8%)' },
      deltaPercent: 8,
      tone: 'warning',
    });
  } else if (
    p.position === 'defender' &&
    (injury.bodyZone === 'head' || injury.bodyZone === 'ankle')
  ) {
    totalMultiplier += 0.06;
    appliedFactors.push({
      label: { tr: 'Stoper Temas Yükü (+6%)', en: 'CB Aerial/Contact Load (+6%)' },
      deltaPercent: 6,
      tone: 'warning',
    });
  }

  // 4. Prior same-area injury history
  if (p.priorHistory === 'once') {
    totalMultiplier += 0.12;
    riskDelta += 10;
    appliedFactors.push({
      label: { tr: '1 Eski Sakatlık (+12%)', en: '1 Prior Injury (+12%)' },
      deltaPercent: 12,
      tone: 'warning',
    });
  } else if (p.priorHistory === 'recurring') {
    totalMultiplier += 0.22;
    riskDelta += 18;
    appliedFactors.push({
      label: { tr: 'Tekrarlayan Geçmiş (+22%)', en: 'Recurring History (+22%)' },
      deltaPercent: 22,
      tone: 'warning',
    });
  }

  const clampedMult = Math.max(0.75, totalMultiplier);
  const minWeeks = Math.max(1, Math.round(baseMin * clampedMult));
  const maxWeeks = Math.max(minWeeks + 1, Math.round(baseMax * clampedMult));

  const adjustedRecurrenceRisk = Math.min(
    95,
    Math.max(10, injury.recurrenceRisk + riskDelta)
  );

  // Date & elapsed/remaining calculation
  const baseDate = parseISODateLocal(p.injuryDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const baseMid = new Date(baseDate);
  baseMid.setHours(0, 0, 0, 0);

  const msPerDay = 24 * 60 * 60 * 1000;
  const elapsedDays = Math.max(
    0,
    Math.floor((today.getTime() - baseMid.getTime()) / msPerDay)
  );
  const elapsedWeeks = elapsedDays / 7;

  const remMin = Math.max(0, Math.round((minWeeks - elapsedWeeks) * 10) / 10);
  const remMax = Math.max(0, Math.round((maxWeeks - elapsedWeeks) * 10) / 10);

  const avgTotalDays = ((minWeeks + maxWeeks) / 2) * 7;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((elapsedDays / Math.max(1, avgTotalDays)) * 100))
  );

  const startDate = new Date(baseDate.getTime() + minWeeks * 7 * msPerDay);
  const endDate = new Date(baseDate.getTime() + maxWeeks * 7 * msPerDay);

  // Fixture density multiplier for matches missed
  const matchesPerWeekMin = p.fixtureDensity === 'congested' ? 1.55 : 1.05;
  const matchesPerWeekMax = p.fixtureDensity === 'congested' ? 1.85 : 1.25;

  const effectiveWeeksForMatchesMin = remMin > 0 ? remMin : minWeeks;
  const effectiveWeeksForMatchesMax = remMax > 0 ? remMax : maxWeeks;

  const minMatches = Math.max(
    1,
    Math.round(effectiveWeeksForMatchesMin * matchesPerWeekMin)
  );
  const maxMatches = Math.max(
    minMatches + 1,
    Math.round(effectiveWeeksForMatchesMax * matchesPerWeekMax)
  );

  return {
    query: options?.query ?? injury.name[lang],
    detectedPlayer: options?.playerName ?? null,
    injury,
    detectedGrade: p.grade,
    surgeryDetected: effectiveSurgery,
    minWeeks,
    maxWeeks,
    adjustedRecurrenceRisk,
    estimatedMatchesMissed: [minMatches, maxMatches],
    returnDateRange: {
      start: formatDate(startDate, lang),
      end: formatDate(endDate, lang),
    },
    elapsedDays,
    remainingWeeks: [Math.ceil(remMin), Math.ceil(remMax)],
    progressPercent,
    appliedFactors,
    confidence: 'high',
  };
}

export function parseInjuryQuery(rawQuery: string): {
  injury: InjuryProfile;
  playerName: string | null;
  grade: 1 | 2 | 3 | null;
  surgery: boolean;
  query: string;
} | null {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;

  const normalized = normalizeText(trimmed);

  let bestInjury: InjuryProfile | null = null;
  let bestScore = 0;
  let bestMatchedKeywords: string[] = [];

  for (const injury of INJURIES) {
    let score = 0;
    const matched: string[] = [];

    for (const kw of injury.keywords) {
      const normKw = normalizeText(kw);
      if (normalized.includes(normKw)) {
        score += normKw.includes(' ') ? 5 : 3;
        matched.push(kw);
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestInjury = injury;
      bestMatchedKeywords = matched;
    }
  }

  if (!bestInjury || bestScore === 0) {
    return null;
  }

  return {
    injury: bestInjury,
    playerName: extractPlayerName(trimmed, bestMatchedKeywords),
    grade: detectGrade(normalized),
    surgery: detectSurgery(normalized),
    query: trimmed,
  };
}
