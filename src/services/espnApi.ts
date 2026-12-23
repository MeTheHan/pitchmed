import { INJURIES } from '../data/injuries';
import type { InjuryProfile, PositionKey } from '../types/injury';
import { parseInjuryQuery } from '../utils/analyzer';

export interface PlayerSearchHit {
  id: string;
  displayName: string;
  shortName: string;
  leagueName: string;
  leagueSlug: string;
}

export interface PlayerNewsItem {
  headline: string;
  published: string;
  url: string;
  isInjuryRelated: boolean;
}

export interface LivePlayerProfile {
  id: string;
  displayName: string;
  jersey: string | null;
  age: number | null;
  positionLabel: string;
  positionKey: PositionKey;
  teamName: string;
  teamLogo: string | null;
  teamColor: string | null;
  leagueName: string;
  countryName: string | null;
  countryFlag: string | null;
  active: boolean;
  fitnessStatus: 'fit' | 'doubtful' | 'injured';
  statusReason: {
    tr: string;
    en: string;
  };
  detectedInjury: InjuryProfile | null;
  detectedGrade: 1 | 2 | 3 | null;
  detectedSurgery: boolean;
  injuryHeadline: string | null;
  injuryDateISO: string | null;
  nextMatch: {
    name: string;
    date: string;
    league: string;
  } | null;
  recentNews: PlayerNewsItem[];
  sourceUrl: string;
}

const INJURY_NEWS_REGEX =
  /\b(injur\w*|ruled out|sidelined|hamstring|acl|cruciate|meniscus|mcl|achilles|groin|pubalgia|ankle|sprain|fracture|metatarsal|calf|soleus|quadriceps|shoulder|dislocat\w*|concussion|surgery|operation|out for \d+|weeks out|months out|setback|tear|torn|strain|knock|doubtful|fitness doubt|rehab\w*)\b/i;

const SEVERE_OUT_REGEX =
  /\b(ruled out|sidelined|surgery|operation|torn|tear|rupture|fracture|out for|months out|weeks out|acl|achilles|meniscus)\b/i;

const RECOVERY_CLEARED_REGEX =
  /\b(returns? to training|back in training|fit to play|cleared to play|recovered|makes? return|back from injury)\b/i;

function mapEspnPosition(posName: string): PositionKey {
  const p = posName.toLowerCase();
  if (p.includes('goal')) return 'goalkeeper';
  if (p.includes('wing') || p.includes('fullback') || p.includes('left back') || p.includes('right back')) {
    return 'winger';
  }
  if (p.includes('defend') || p.includes('back')) return 'defender';
  if (p.includes('forward') || p.includes('strik') || p.includes('attacker')) return 'striker';
  return 'midfielder';
}

function foldTurkishChars(text: string): string {
  return text
    .replace(/ç/g, 'c')
    .replace(/Ç/g, 'C')
    .replace(/ğ/g, 'g')
    .replace(/Ğ/g, 'G')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'I')
    .replace(/ö/g, 'o')
    .replace(/Ö/g, 'O')
    .replace(/ş/g, 's')
    .replace(/Ş/g, 'S')
    .replace(/ü/g, 'u')
    .replace(/Ü/g, 'U');
}

async function queryEspnSearch(term: string): Promise<PlayerSearchHit[]> {
  const url = `https://site.web.api.espn.com/apis/common/v3/search?query=${encodeURIComponent(
    term
  )}&limit=8&type=player`;

  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();

  const items = Array.isArray(data?.items) ? data.items : [];
  return items
    .filter((item: Record<string, unknown>) => item?.sport === 'soccer' && item?.id)
    .slice(0, 6)
    .map((item: Record<string, unknown>) => {
      const rels = Array.isArray(item.leagueRelationships)
        ? (item.leagueRelationships as Array<{ displayName?: string }>)
        : [];
      return {
        id: String(item.id),
        displayName: String(item.displayName ?? item.shortName ?? 'Unknown'),
        shortName: String(item.shortName ?? item.displayName ?? ''),
        leagueName: rels[0]?.displayName ?? String(item.league ?? 'Football'),
        leagueSlug: String(item.league ?? ''),
      };
    });
}

export async function searchLivePlayers(query: string): Promise<PlayerSearchHit[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const hits = await queryEspnSearch(q);
  if (hits.length > 0) return hits;

  const folded = foldTurkishChars(q);
  if (folded !== q) {
    return queryEspnSearch(folded);
  }
  return [];
}

export async function fetchLivePlayerProfile(
  athleteId: string
): Promise<LivePlayerProfile | null> {
  const [athleteRes, overviewRes] = await Promise.all([
    fetch(
      `https://site.web.api.espn.com/apis/common/v3/sports/soccer/athletes/${encodeURIComponent(
        athleteId
      )}`
    ),
    fetch(
      `https://site.web.api.espn.com/apis/common/v3/sports/soccer/athletes/${encodeURIComponent(
        athleteId
      )}/overview`
    ).catch(() => null),
  ]);

  if (!athleteRes.ok) return null;
  const athleteJson = await athleteRes.json();
  const ath = athleteJson?.athlete;
  if (!ath) return null;

  const overviewJson = overviewRes && overviewRes.ok ? await overviewRes.json() : null;

  const rawNews: Array<Record<string, unknown>> = Array.isArray(overviewJson?.news)
    ? overviewJson.news
    : [];

  const now = Date.now();
  const thirtyFiveDaysMs = 35 * 24 * 60 * 60 * 1000;

  let fitnessStatus: 'fit' | 'doubtful' | 'injured' = 'fit';
  let detectedInjury: InjuryProfile | null = null;
  let detectedGrade: 1 | 2 | 3 | null = null;
  let detectedSurgery = false;
  let injuryHeadline: string | null = null;
  let injuryDateISO: string | null = null;

  const recentNews: PlayerNewsItem[] = rawNews.slice(0, 6).map((n) => {
    const headline = String(n.headline ?? '');
    const desc = String(n.description ?? '');
    const published = String(n.published ?? n.lastModified ?? '');
    const links = n.links as { web?: { href?: string } } | undefined;
    const url = links?.web?.href ?? `https://www.espn.com/soccer/player/_/id/${athleteId}`;
    const combined = `${headline} ${desc}`;
    const isInjuryRelated = INJURY_NEWS_REGEX.test(combined);

    return {
      headline,
      published,
      url,
      isInjuryRelated,
    };
  });

  // Scan recent news (within 35 days) to determine live fitness / injury status
  for (const item of rawNews.slice(0, 10)) {
    const headline = String(item.headline ?? '');
    const desc = String(item.description ?? '');
    const combined = `${headline} ${desc}`;
    const dateStr = String(item.published ?? item.lastModified ?? '');
    const pubTime = dateStr ? Date.parse(dateStr) : 0;
    const isRecent = !pubTime || now - pubTime <= thirtyFiveDaysMs;

    if (!isRecent) continue;

    // If the newest headline explicitly says they returned/recovered, stop flagging older injury news
    if (RECOVERY_CLEARED_REGEX.test(combined)) {
      break;
    }

    if (INJURY_NEWS_REGEX.test(combined)) {
      const parsed = parseInjuryQuery(combined);
      injuryHeadline = headline;
      if (pubTime) {
        const d = new Date(pubTime);
        injuryDateISO = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
          2,
          '0'
        )}-${String(d.getDate()).padStart(2, '0')}`;
      }

      if (parsed) {
        detectedInjury = parsed.injury;
        detectedGrade = parsed.grade;
        detectedSurgery = parsed.surgery;
      } else {
        // Fallback to general hamstring/knee only if explicitly mentioned, otherwise leave null
        detectedInjury =
          INJURIES.find((inj) =>
            inj.keywords.some((kw) => combined.toLowerCase().includes(kw))
          ) ?? null;
      }

      fitnessStatus = SEVERE_OUT_REGEX.test(combined) ? 'injured' : 'doubtful';
      break;
    }
  }

  // Next match extraction
  let nextMatch: LivePlayerProfile['nextMatch'] = null;
  const ng = overviewJson?.nextGame;
  const nextEvent = ng?.league?.events?.[0];
  if (nextEvent?.name && nextEvent?.date) {
    nextMatch = {
      name: String(nextEvent.name),
      date: String(nextEvent.date),
      league: String(ng?.league?.shortName ?? ng?.league?.name ?? ''),
    };
  }

  const posLabel = String(ath.position?.displayName ?? ath.position?.name ?? 'Player');
  const team = ath.team ?? {};
  const teamLogo =
    Array.isArray(team.logos) && team.logos[0]?.href ? String(team.logos[0].href) : null;
  const countryFlag = ath.flag?.href ? String(ath.flag.href) : null;

  const statusReason =
    fitnessStatus === 'injured'
      ? {
          tr: 'Son spor haberlerinde aktif sakatlık / maç kaçırma bildirimi tespit edildi.',
          en: 'Active injury or ruled-out report detected in recent football news.',
        }
      : fitnessStatus === 'doubtful'
      ? {
          tr: 'Son haberlerde sakatlık şüphesi veya hafif darbe bildirimi bulundu.',
          en: 'Recent news mentions a knock or fitness doubt—monitor matchday squad.',
        }
      : {
          tr: 'Son 35 günde aktif bir sakatlık bildirimi yok; oyuncu kadroya uygun görünüyor.',
          en: 'No active injury reports in the past 35 days; player appears fit & available.',
        };

  return {
    id: String(ath.id),
    displayName: String(ath.displayName ?? ath.fullName ?? 'Unknown'),
    jersey: ath.jersey ? String(ath.jersey) : null,
    age: typeof ath.age === 'number' ? ath.age : null,
    positionLabel: posLabel,
    positionKey: mapEspnPosition(posLabel),
    teamName: String(team.displayName ?? team.name ?? 'Club'),
    teamLogo,
    teamColor: team.color ? `#${String(team.color).replace(/^#/, '')}` : null,
    leagueName: String(
      ng?.league?.shortName ?? team.defaultLeague?.name ?? 'Football'
    ),
    countryName: ath.citizenship ? String(ath.citizenship) : null,
    countryFlag,
    active: ath.active !== false,
    fitnessStatus,
    statusReason,
    detectedInjury,
    detectedGrade,
    detectedSurgery,
    injuryHeadline,
    injuryDateISO,
    nextMatch,
    recentNews,
    sourceUrl: `https://www.espn.com/soccer/player/_/id/${athleteId}`,
  };
}
