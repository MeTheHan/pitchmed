import type { RecentMatchLog, UpcomingFixture } from '../services/espnApi';
import type { LocalizedText } from '../types/injury';

export interface WorkloadAssessment {
  score: number; // 0-100
  level: 'low' | 'moderate' | 'high';
  label: LocalizedText;
  totalMinutes: number;
  matchesCount: number;
  startsCount: number;
  avgDaysBetweenMatches: number | null;
  totalFoulsSuffered: number;
  insight: LocalizedText;
}

export interface FixtureAvailability {
  fixture: UpcomingFixture;
  status: 'out' | 'doubtful' | 'likely_fit';
  returnChancePercent: number;
}

export function computeWorkloadRisk(
  recentMatches: RecentMatchLog[],
  age: number | null
): WorkloadAssessment | null {
  if (recentMatches.length === 0) return null;

  const sample = recentMatches.slice(0, 5);
  const totalMinutes = sample.reduce((acc, m) => acc + m.estimatedMinutes, 0);
  const startsCount = sample.filter((m) =>
    m.appearance.toLowerCase().includes('started')
  ).length;
  const totalFoulsSuffered = sample.reduce((acc, m) => acc + m.foulsSuffered, 0);

  // Compute average rest days between consecutive played matches
  const timestamps = sample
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

  // Score calculation (0-100)
  // 1. Volume component (up to 48 pts for ~430+ min in 5 games)
  let score = Math.min(48, Math.round((totalMinutes / 430) * 48));

  // 2. Match congestion component (up to 24 pts when playing every <= 4.5 days)
  if (avgDaysBetweenMatches !== null) {
    if (avgDaysBetweenMatches <= 4.2) score += 24;
    else if (avgDaysBetweenMatches <= 5.8) score += 16;
    else if (avgDaysBetweenMatches <= 7.5) score += 9;
    else score += 4;
  } else {
    score += 10;
  }

  // 3. Contact load component (fouls suffered across last 5 games, up to 16 pts)
  score += Math.min(16, Math.round(totalFoulsSuffered * 1.8));

  // 4. Age recovery buffer (up to 12 pts)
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
          tr: `Son ${sample.length} maçta ~${totalMinutes} dk yük ve ${totalFoulsSuffered} faule maruz kalma ile yumuşak doku zorlanma riski artmış görünüyor.`,
          en: `~${totalMinutes} min across the last ${sample.length} matches with ${totalFoulsSuffered} fouls suffered elevates soft-tissue fatigue risk.`,
        }
      : level === 'moderate'
      ? {
          tr: `Son ${sample.length} maçta ~${totalMinutes} dk süre aldı; normal rotasyonla kas yükü yönetilebilir seviyede.`,
          en: `~${totalMinutes} min across the last ${sample.length} matches—manageable workload with standard recovery.`,
        }
      : {
          tr: `Son ${sample.length} maçta dengeli süre (~${totalMinutes} dk) ve iyi dinlenme aralığı görülüyor.`,
          en: `Balanced minutes (~${totalMinutes} min across ${sample.length} games) with healthy recovery spacing.`,
        };

  return {
    score,
    level,
    label,
    totalMinutes,
    matchesCount: sample.length,
    startsCount,
    avgDaysBetweenMatches,
    totalFoulsSuffered,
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
      const chance = Math.round(30 + ratio * 50); // 30% -> 80%
      return { fixture, status: 'doubtful', returnChancePercent: chance };
    }

    return { fixture, status: 'likely_fit', returnChancePercent: 95 };
  });
}
