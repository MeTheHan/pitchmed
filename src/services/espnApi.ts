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

export interface RecentMatchLog {
  id: string;
  date: string;
  opponentName: string;
  opponentAbbr: string;
  opponentLogo: string | null;
  atVs: string;
  score: string;
  result: string; // W | D | L
  league: string;
  appearance: string;
  estimatedMinutes: number;
  goals: number;
  assists: number;
  foulsSuffered: number;
}

export interface ClubCompletedMatch {
  id: string;
  date: string;
  name: string;
  opponentName: string;
  opponentLogo: string | null;
  competition: string;
}

export interface UpcomingFixture {
  id: string;
  date: string;
  name: string;
  shortName: string;
  opponentName: string;
  opponentLogo: string | null;
  isHome: boolean;
  competition: string;
}

export interface LivePlayerProfile {
  id: string;
  displayName: string;
  jersey: string | null;
  age: number | null;
  positionLabel: string;
  positionKey: PositionKey;
  teamId: string | null;
  teamName: string;
  teamLogo: string | null;
  teamColor: string | null;
  leagueName: string;
  leagueSlug: string | null;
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
  daysSinceLastMatch: number | null;
  missedClubMatches: ClubCompletedMatch[];
  lastClubMatchDate: string | null;
  nextMatch: {
    name: string;
    date: string;
    league: string;
  } | null;
  recentMatches: RecentMatchLog[];
  upcomingFixtures: UpcomingFixture[];
  recentNews: PlayerNewsItem[];
  sourceUrl: string;
}

const INJURY_NEWS_REGEX =
  /\b(injur\w*|ruled out|sidelined|hamstring|acl|cruciate|meniscus|mcl|achilles|groin|pubalgia|ankle|sprain|fracture|metatarsal|calf|soleus|quadriceps|shoulder|dislocat\w*|concussion|surgery|operation|out for \d+|weeks out|months out|setback|tear|torn|strain|knock|doubtful|fitness doubt|rehab\w*|absentee)\b/i;

const SEVERE_OUT_REGEX =
  /\b(ruled out|sidelined|surgery|operation|torn|tear|rupture|fracture|out for|months out|weeks out|acl|achilles|meniscus|injured|absentee)\b/i;

const RECOVERY_CLEARED_REGEX =
  /\b(returns? to training|back in training|fit to play|cleared to play|recovered|makes? return|back from injury)\b/i;

function mapEspnPosition(posName: string): PositionKey {
  const p = posName.toLowerCase();
  if (p.includes('goal')) return 'goalkeeper';
  if (
    p.includes('wing') ||
    p.includes('fullback') ||
    p.includes('left back') ||
    p.includes('right back')
  ) {
    return 'winger';
  }
  if (p.includes('defend') || p.includes('back')) return 'defender';
  if (p.includes('forward') || p.includes('strik') || p.includes('attacker')) {
    return 'striker';
  }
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

function estimateMinutesFromApp(app: string): number {
  const lower = app.toLowerCase();
  const minMatch = app.match(/(\d+)/);
  const minute = minMatch ? Number(minMatch[1]) : null;

  if (lower.includes('unused') || lower.includes('did not play')) return 0;
  if (lower.includes('subbed out') && minute !== null) {
    return Math.min(90, Math.max(5, minute));
  }
  if ((lower.includes('subbed in') || lower.includes('sub')) && minute !== null) {
    return Math.min(85, Math.max(5, 90 - minute));
  }
  if (lower.includes('sub')) return 25;
  if (lower.includes('started')) return 86;
  return 45;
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

async function fetchClubCompletedMatches(
  teamId: string
): Promise<ClubCompletedMatch[]> {
  try {
    const url = `https://site.web.api.espn.com/apis/site/v2/sports/soccer/all/teams/${encodeURIComponent(
      teamId
    )}/schedule`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = await res.json();
    const events: Array<Record<string, unknown>> = Array.isArray(json?.events)
      ? json.events
      : [];

    const nowMs = Date.now();
    const matches: ClubCompletedMatch[] = [];

    for (const ev of events) {
      const dateStr = String(ev.date ?? '');
      const ts = Date.parse(dateStr);
      if (!dateStr || Number.isNaN(ts) || ts > nowMs) continue;

      const comps = Array.isArray(ev.competitions)
        ? (ev.competitions as Array<Record<string, unknown>>)
        : [];
      const comp = comps[0];
      const competitors = Array.isArray(comp?.competitors)
        ? (comp.competitors as Array<Record<string, unknown>>)
        : [];

      const oppSide = competitors.find(
        (c) => String((c.team as Record<string, unknown>)?.id ?? '') !== teamId
      );
      const oppTeam = (oppSide?.team as Record<string, unknown>) ?? {};
      const oppLogos = Array.isArray(oppTeam.logos)
        ? (oppTeam.logos as Array<{ href?: string }>)
        : [];

      matches.push({
        id: String(ev.id ?? dateStr),
        date: dateStr,
        name: String(ev.name ?? ''),
        opponentName: String(
          oppTeam.displayName ?? oppTeam.shortDisplayName ?? ev.name ?? 'Opponent'
        ),
        opponentLogo: oppLogos[0]?.href ? String(oppLogos[0].href) : null,
        competition: String(
          (ev.league as { shortName?: string } | undefined)?.shortName ?? 'Match'
        ),
      });
    }

    return matches.sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 12);
  } catch {
    return [];
  }
}

async function fetchUpcomingTeamFixtures(
  teamId: string,
  fallbackLeagueSlug?: string | null
): Promise<UpcomingFixture[]> {
  // Prefer `all` so UEFA Champions League / Europa League + Domestic League appear together
  const slugsToTry = ['all', ...(fallbackLeagueSlug ? [fallbackLeagueSlug] : [])];

  for (const slug of slugsToTry) {
    try {
      const url = `https://site.web.api.espn.com/apis/site/v2/sports/soccer/${encodeURIComponent(
        slug
      )}/teams/${encodeURIComponent(teamId)}/schedule?fixture=true`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const json = await res.json();
      const events: Array<Record<string, unknown>> = Array.isArray(json?.events)
        ? json.events
        : [];

      const nowMs = Date.now() - 12 * 60 * 60 * 1000;
      const fixtures: UpcomingFixture[] = [];

      for (const ev of events) {
        const dateStr = String(ev.date ?? '');
        const ts = Date.parse(dateStr);
        if (!dateStr || Number.isNaN(ts) || ts < nowMs) continue;

        const comps = Array.isArray(ev.competitions)
          ? (ev.competitions as Array<Record<string, unknown>>)
          : [];
        const comp = comps[0];
        const competitors = Array.isArray(comp?.competitors)
          ? (comp.competitors as Array<Record<string, unknown>>)
          : [];

        const mySide = competitors.find(
          (c) => String((c.team as Record<string, unknown>)?.id ?? '') === teamId
        );
        const oppSide = competitors.find(
          (c) => String((c.team as Record<string, unknown>)?.id ?? '') !== teamId
        );
        const oppTeam = (oppSide?.team as Record<string, unknown>) ?? {};
        const oppLogos = Array.isArray(oppTeam.logos)
          ? (oppTeam.logos as Array<{ href?: string }>)
          : [];

        fixtures.push({
          id: String(ev.id ?? dateStr),
          date: dateStr,
          name: String(ev.name ?? ''),
          shortName: String(ev.shortName ?? ev.name ?? ''),
          opponentName: String(
            oppTeam.displayName ?? oppTeam.shortDisplayName ?? ev.name ?? 'Opponent'
          ),
          opponentLogo: oppLogos[0]?.href ? String(oppLogos[0].href) : null,
          isHome: String(mySide?.homeAway ?? '') === 'home',
          competition: String(
            (ev.league as { shortName?: string } | undefined)?.shortName ??
              (ev.league as { name?: string } | undefined)?.name ??
              slug.toUpperCase()
          ),
        });

        if (fixtures.length >= 8) break;
      }

      if (fixtures.length > 0) return fixtures;
    } catch {
      continue;
    }
  }

  return [];
}

function parseRecentMatches(
  overviewJson: Record<string, unknown> | null
): RecentMatchLog[] {
  const gl = overviewJson?.gameLog as Record<string, unknown> | undefined;
  if (!gl) return [];

  const eventsMap = (gl.events as Record<string, Record<string, unknown>>) ?? {};
  const statsBlocks = Array.isArray(gl.statistics)
    ? (gl.statistics as Array<Record<string, unknown>>)
    : [];
  const block = statsBlocks[0];
  if (!block) return [];

  const names = Array.isArray(block.names) ? (block.names as string[]) : [];
  const statEvents = Array.isArray(block.events)
    ? (block.events as Array<{ eventId?: string; stats?: string[] }>)
    : [];

  const appIdx = names.indexOf('appearances');
  const goalsIdx = names.indexOf('totalGoals');
  const assistsIdx = names.indexOf('goalAssists');
  const faIdx = names.indexOf('foulsSuffered');

  const logs: RecentMatchLog[] = [];
  for (const se of statEvents.slice(0, 6)) {
    const eid = String(se.eventId ?? '');
    const meta = eventsMap[eid];
    if (!meta) continue;

    const stats = Array.isArray(se.stats) ? se.stats : [];
    const appText = String(stats[appIdx >= 0 ? appIdx : 0] ?? 'Started');
    const opp = (meta.opponent as Record<string, unknown>) ?? {};

    logs.push({
      id: eid,
      date: String(meta.gameDate ?? ''),
      opponentName: String(opp.displayName ?? 'Opponent'),
      opponentAbbr: String(opp.abbreviation ?? 'OPP'),
      opponentLogo: opp.logo ? String(opp.logo) : null,
      atVs: String(meta.atVs ?? 'vs'),
      score: String(meta.score ?? ''),
      result: String(meta.gameResult ?? ''),
      league: String(meta.leagueShortName ?? meta.leagueName ?? ''),
      appearance: appText,
      estimatedMinutes: estimateMinutesFromApp(appText),
      goals: Number(stats[goalsIdx] ?? 0) || 0,
      assists: Number(stats[assistsIdx] ?? 0) || 0,
      foulsSuffered: Number(stats[faIdx] ?? 0) || 0,
    });
  }

  return logs.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export async function fetchLivePlayerProfile(
  athleteId: string,
  fallbackLeagueSlug?: string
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

  const overviewJson =
    overviewRes && overviewRes.ok ? await overviewRes.json() : null;

  const posLabel = String(
    ath.position?.displayName ?? ath.position?.name ?? 'Player'
  );
  const team = ath.team ?? {};
  const teamId = team.id ? String(team.id) : null;
  const teamLogo =
    Array.isArray(team.logos) && team.logos[0]?.href
      ? String(team.logos[0].href)
      : null;
  const countryFlag = ath.flag?.href ? String(ath.flag.href) : null;
  const ng = overviewJson?.nextGame;
  const leagueSlug =
    ng?.league?.slug ||
    team.defaultLeague?.slug ||
    fallbackLeagueSlug ||
    null;

  const recentMatches = parseRecentMatches(overviewJson);

  // Fetch club completed schedule & all-competitions upcoming schedule in parallel
  const [clubCompleted, upcomingFixtures] = teamId
    ? await Promise.all([
        fetchClubCompletedMatches(teamId),
        fetchUpcomingTeamFixtures(teamId, leagueSlug),
      ])
    : [[], []];

  // Cross-reference: How many recent club matches has this player missed?
  const now = Date.now();
  const msPerDay = 24 * 60 * 60 * 1000;
  const lastPlayedMs =
    recentMatches.length > 0 ? Date.parse(recentMatches[0].date) : NaN;
  const daysSinceLastMatch = !Number.isNaN(lastPlayedMs)
    ? Math.max(0, Math.floor((now - lastPlayedMs) / msPerDay))
    : null;

  const playedEventIds = new Set(recentMatches.map((m) => m.id));
  const missedClubMatches: ClubCompletedMatch[] = [];
  if (!Number.isNaN(lastPlayedMs)) {
    for (const cm of clubCompleted) {
      const cmTs = Date.parse(cm.date);
      if (playedEventIds.has(cm.id) || cmTs <= lastPlayedMs + 12 * 60 * 60 * 1000) {
        break;
      }
      missedClubMatches.push(cm);
    }
  }

  const lastClubMatchDate = clubCompleted[0]?.date ?? null;

  const rawNews: Array<Record<string, unknown>> = Array.isArray(overviewJson?.news)
    ? overviewJson.news
    : [];

  const recentNews: PlayerNewsItem[] = rawNews.slice(0, 6).map((n) => {
    const headline = String(n.headline ?? '');
    const desc = String(n.description ?? '');
    const published = String(n.published ?? n.lastModified ?? '');
    const links = n.links as { web?: { href?: string } } | undefined;
    const url =
      links?.web?.href ?? `https://www.espn.com/soccer/player/_/id/${athleteId}`;
    const combined = `${headline} ${desc}`;
    const isInjuryRelated = INJURY_NEWS_REGEX.test(combined);

    return {
      headline,
      published,
      url,
      isInjuryRelated,
    };
  });

  // Determine fitness status using BOTH live match absence cross-check AND news signals!
  let fitnessStatus: 'fit' | 'doubtful' | 'injured' = 'fit';
  let detectedInjury: InjuryProfile | null = null;
  let detectedGrade: 1 | 2 | 3 | null = null;
  let detectedSurgery = false;
  let injuryHeadline: string | null = null;
  let injuryDateISO: string | null = null;

  // If the player missed >= 2 consecutive club matches, look back up to 120 days for the injury report;
  // otherwise look at the last 21 days (and only news newer than their last played match!).
  const isActivelyMissingMatches = missedClubMatches.length >= 2;
  const newsLookbackMs = (isActivelyMissingMatches ? 120 : 21) * msPerDay;

  for (const item of rawNews.slice(0, 12)) {
    const headline = String(item.headline ?? '');
    const desc = String(item.description ?? '');
    const combined = `${headline} ${desc}`;
    const dateStr = String(item.published ?? item.lastModified ?? '');
    const pubTime = dateStr ? Date.parse(dateStr) : 0;

    if (pubTime && now - pubTime > newsLookbackMs) continue;

    // If the player played a match AFTER this news article, ignore old injury news!
    if (!isActivelyMissingMatches && pubTime && !Number.isNaN(lastPlayedMs) && pubTime < lastPlayedMs) {
      continue;
    }

    if (RECOVERY_CLEARED_REGEX.test(combined) && !isActivelyMissingMatches) {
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
        detectedInjury =
          INJURIES.find((inj) =>
            inj.keywords.some((kw) => combined.toLowerCase().includes(kw))
          ) ?? null;
      }

      fitnessStatus =
        SEVERE_OUT_REGEX.test(combined) || isActivelyMissingMatches
          ? 'injured'
          : 'doubtful';
      break;
    }
  }

  // Even without an English ESPN injury headline, missing 2+ consecutive club matches flags Doubtful / Absent!
  if (fitnessStatus === 'fit' && missedClubMatches.length >= 2) {
    fitnessStatus = 'doubtful';
  }

  let nextMatch: LivePlayerProfile['nextMatch'] = null;
  if (upcomingFixtures[0]) {
    nextMatch = {
      name: upcomingFixtures[0].name,
      date: upcomingFixtures[0].date,
      league: upcomingFixtures[0].competition,
    };
  } else {
    const nextEvent = ng?.league?.events?.[0];
    if (nextEvent?.name && nextEvent?.date) {
      nextMatch = {
        name: String(nextEvent.name),
        date: String(nextEvent.date),
        league: String(ng?.league?.shortName ?? ng?.league?.name ?? ''),
      };
    }
  }

  const missedCount = missedClubMatches.length;
  const statusReason =
    fitnessStatus === 'injured'
      ? missedCount >= 2
        ? {
            tr: `Kulübünün son ${missedCount} maçında (${daysSinceLastMatch ?? '?'} gündür) forma giymedi ve sakatlık bildirimi tespit edildi.`,
            en: `Missed the club's last ${missedCount} consecutive matches (${daysSinceLastMatch ?? '?'} days out) following an injury report.`,
          }
        : {
            tr: 'Son spor haberlerinde aktif sakatlık / maç kaçırma bildirimi tespit edildi.',
            en: 'Active injury or ruled-out report detected in recent football news.',
          }
      : fitnessStatus === 'doubtful'
      ? missedCount >= 2
        ? {
            tr: `Kulübünün son ${missedCount} resmi maçında (${daysSinceLastMatch ?? '?'} gündür) kadroda yer almadı — sakatlık, dinlendirme veya teknik tercih olabilir.`,
            en: `Absent from the club's last ${missedCount} consecutive matches (${daysSinceLastMatch ?? '?'} days) — check club squad status before matchday.`,
          }
        : {
            tr: 'Son haberlerde sakatlık şüphesi veya hafif darbe bildirimi bulundu.',
            en: 'Recent news mentions a knock or fitness doubt—monitor matchday squad.',
          }
      : {
          tr: 'Kulübünün son maçlarında aktif olarak forma giydi; güncel bir sakatlık bildirimi yok.',
          en: 'Featured in recent club matches with no active injury reports; fit & available.',
        };

  return {
    id: String(ath.id),
    displayName: String(ath.displayName ?? ath.fullName ?? 'Unknown'),
    jersey: ath.jersey ? String(ath.jersey) : null,
    age: typeof ath.age === 'number' ? ath.age : null,
    positionLabel: posLabel,
    positionKey: mapEspnPosition(posLabel),
    teamId,
    teamName: String(team.displayName ?? team.name ?? 'Club'),
    teamLogo,
    teamColor: team.color ? `#${String(team.color).replace(/^#/, '')}` : null,
    leagueName: String(
      ng?.league?.shortName ?? team.defaultLeague?.name ?? 'Football'
    ),
    leagueSlug: leagueSlug ? String(leagueSlug) : null,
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
    daysSinceLastMatch,
    missedClubMatches,
    lastClubMatchDate,
    nextMatch,
    recentMatches,
    upcomingFixtures,
    recentNews,
    sourceUrl: `https://www.espn.com/soccer/player/_/id/${athleteId}`,
  };
}
