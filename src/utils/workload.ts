import type {
  ClubCompletedMatch,
  RecentMatchLog,
  UpcomingFixture,
} from '../services/espnApi';
import type { LocalizedText } from '../types/injury';

export interface WorkloadAssessment {
  mode: 'active' | 'absent';
  score: number; // 0-100 (acute load if active; deconditioning/absence severity if absent)
  level: 'low' | 'moderate' | 'high';
  label: LocalizedText;
  totalMinutes: number;
  matchesCount: number;
  startsCount: number;
  avgDaysBetweenMatches: number | null;
  totalFoulsSuffered: number;
  daysSinceLastMatch: number | null;
  missedMatchesCount: number;
  insight: LocalizedText;
}

export interface FixtureAvailability {
  fixture: UpcomingFixture;
  status: 'out' | 'doubtful' | 'likely_fit';
  returnChancePercent: number;
}

export function computeWorkloadRisk(
  recentMatches: RecentMatchLog[],
  age: number | null,
  daysSinceLastMatch: number | null = null,
  missedClubMatches: ClubCompletedMatch[] = []
): WorkloadAssessment | null {
  if (recentMatches.length === 0) return null;

  const sample = recentMatches.slice(0, 5);
  const totalMinutes = sample.reduce((acc, m) => acc + m.estimatedMinutes, 0);
  const startsCount = sample.filter((m) =>
    m.appearance.toLowerCase().includes('started')
  ).length;
  const totalFoulsSuffered = sample.reduce((acc, m) => acc + m.foulsSuffered, 0);

  // If the player missed >= 2 consecutive club matches or hasn't played in >= 18 days,
  // switch to Match Absence & Return Conditioning mode instead of misleading "Acute Fatigue"!
  const missedCount = missedClubMatches.length;
  if (missedCount >= 2 || (daysSinceLastMatch !== null && daysSinceLastMatch >= 18)) {
    const days = daysSinceLastMatch ?? 0;
    const absenceScore = Math.min(95, Math.max(25, missedCount * 11 + Math.round(days * 0.5)));
    const level: WorkloadAssessment['level'] =
      missedCount >= 5 || days >= 35
        ? 'high'
        : missedCount >= 2 || days >= 18
        ? 'moderate'
        : 'low';

    return {
      mode: 'absent',
      score: absenceScore,
      level,
      label:
        level === 'high'
          ? {
              tr: `Uzun Süreli Maç Eksikliği (${missedCount} Maç Kaçırdı)`,
              en: `Extended Match Absence (${missedCount} Matches Missed)`,
            }
          : {
              tr: `Son Maçlarda Eksik (${missedCount} Maç Kaçırdı)`,
              en: `Recent Match Absence (${missedCount} Matches Missed)`,
            },
      totalMinutes,
      matchesCount: sample.length,
      startsCount,
      avgDaysBetweenMatches: null,
      totalFoulsSuffered,
      daysSinceLastMatch: days,
      missedMatchesCount: missedCount,
      insight: {
        tr: `Son resmi maçının üzerinden ${days} gün geçti ve kulübünün son ${missedCount} maçında oynamadı. Dönüşte ani 90 dk yüklemesi yerine kademeli maç ritmi (20→45→90 dk) önerilir.`,
        en: `${days} days since last official appearance (${missedCount} club matches missed). Graduated match-fitness reintroduction (20→45→90 min) is key to avoid setback.`,
      },
    };
  }

  // Active player acute workload calculation (prefer matches within last 40 days)
  const now = Date.now();
  const activeWindowMs = 40 * 24 * 60 * 60 * 1000;
  const activeSample = sample.filter((m) => {
    const ts = Date.parse(m.date);
    return Number.isNaN(ts) || now - ts <= activeWindowMs;
  });
  const used = activeSample.length > 0 ? activeSample : sample;
  const usedMinutes = used.reduce((acc, m) => acc + m.estimatedMinutes, 0);
  const usedStarts = used.filter((m) =>
    m.appearance.toLowerCase().includes('started')
  ).length;
  const usedFouls = used.reduce((acc, m) => acc + m.foulsSuffered, 0);

  const timestamps = used
    .map((m) => Date.parse(m.date))
    .filter((ts) => !Number.isNaN(ts))
    .sort((a, b) => b - a);

  let avgDaysBetweenMatches: number | null = null;
  if (timestamps.length >= 2) {
    let totalGapDays = 0;
    for (let i = 0; i < timestamps.length - 1; i++) {
      totalGapDays += (timestamps[i] - timestamps[i + 1]) / (24 * 60 * 60 * 1000);
    }
    avgDaysBetweenMatches =
      Math.round((totalGapDays / (timestamps.length - 1)) * 10) / 10;
  }

  let score = Math.min(48, Math.round((usedMinutes / 430) * 48));

  if (avgDaysBetweenMatches !== null) {
    if (avgDaysBetweenMatches <= 4.2) score += 24;
    else if (avgDaysBetweenMatches <= 5.8) score += 16;
    else if (avgDaysBetweenMatches <= 7.5) score += 9;
    else score += 4;
  } else {
    score += 10;
  }

  score += Math.min(16, Math.round(usedFouls * 1.8));

  if (age !== null) {
    if (age >= 33) score += 12;
    else if (age >= 30) score += 7;
    else if (age <= 21) score += 2;
    else score += 4;
  }

  score = Math.min(96, Math.max(12, score));

  const level: WorkloadAssessment['level'] =
    score >= 70 ? 'high' : score >= 45 ? 'moderate' : 'low';

  const label: LocalizedText =
    level === 'high'
      ? { tr: 'Yüksek Yorgunluk Riski', en: 'High Fatigue Load' }
      : level === 'moderate'
      ? { tr: 'Orta Maç Yükü', en: 'Moderate Match Load' }
      : { tr: 'Düşük / Dengeli Yük', en: 'Low / Balanced Load' };

  const insight: LocalizedText =
    level === 'high'
      ? {
          tr: `Son ${used.length} aktif maçta ~${usedMinutes} dk yük ve ${usedFouls} faule maruz kalma ile yumuşak doku zorlanma riski artmış görünüyor.`,
          en: `~${usedMinutes} min across the last ${used.length} recent matches with ${usedFouls} fouls suffered elevates soft-tissue fatigue risk.`,
        }
      : level === 'moderate'
      ? {
          tr: `Son ${used.length} aktif maçta ~${usedMinutes} dk süre aldı; normal rotasyonla kas yükü yönetilebilir seviyede.`,
          en: `~${usedMinutes} min across the last ${used.length} matches—manageable workload with standard recovery.`,
        }
      : {
          tr: `Son ${used.length} maçta dengeli süre (~${usedMinutes} dk) ve sağlıklı dinlenme aralığı görülüyor.`,
          en: `Balanced minutes (~${usedMinutes} min across ${used.length} games) with healthy recovery spacing.`,
        };

  return {
    mode: 'active',
    score,
    level,
    label,
    totalMinutes: usedMinutes,
    matchesCount: used.length,
    startsCount: usedStarts,
    avgDaysBetweenMatches,
    totalFoulsSuffered: usedFouls,
    daysSinceLastMatch,
    missedMatchesCount: 0,
    insight,
  };
}

export function evaluateFixtureAvailability(
  fixtures: UpcomingFixture[],
  injuryDateISO: string,
  minWeeks: number,
  maxWeeks: number
): FixtureAvailability[] {
  const parts = injuryDateISO.split('-').map(Number);
  const baseMs =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2]).getTime()
      : Date.now();

  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const startReturnMs = baseMs + minWeeks * msPerWeek;
  const endReturnMs = baseMs + maxWeeks * msPerWeek;
  const windowSpan = Math.max(1, endReturnMs - startReturnMs);

  return fixtures.slice(0, 6).map((fixture) => {
    const matchMs = Date.parse(fixture.date);
    if (Number.isNaN(matchMs)) {
      return { fixture, status: 'doubtful', returnChancePercent: 50 };
    }

    if (matchMs < startReturnMs) {
      const weeksShort = (startReturnMs - matchMs) / msPerWeek;
      const chance = weeksShort < 0.7 ? 15 : 5;
      return { fixture, status: 'out', returnChancePercent: chance };
    }

    if (matchMs <= endReturnMs) {
      const ratio = (matchMs - startReturnMs) / windowSpan;
      const chance = Math.round(30 + ratio * 50);
      return { fixture, status: 'doubtful', returnChancePercent: chance };
    }

    return { fixture, status: 'likely_fit', returnChancePercent: 95 };
  });
}
