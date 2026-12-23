import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Flame,
  Link2,
  Newspaper,
  ShieldAlert,
  Sparkles,
  User,
} from 'lucide-react';
import { INJURIES } from '../data/injuries';
import type { LivePlayerProfile } from '../services/espnApi';
import type {
  AnalysisResult,
  InjuryProfile,
  Language,
  PersonalizationParams,
} from '../types/injury';
import { downloadPitchMedPngCard } from '../utils/cardExporter';
import {
  computeWorkloadRisk,
  evaluateFixtureAvailability,
} from '../utils/workload';

interface PlayerStatusCardProps {
  player: LivePlayerProfile;
  lang: Language;
  onSimulateInjury: (injury: InjuryProfile) => void;
  activeAnalysis: AnalysisResult | null;
  personalization: PersonalizationParams;
  isWatched: boolean;
  onToggleWatch: () => void;
}

const QUICK_SIM_IDS = [
  'hamstring-strain',
  'acl-tear',
  'meniscus-tear',
  'ankle-sprain',
  'groin-pubalgia',
];

function formatShortDate(iso: string, lang: Language): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return '';
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(parsed));
}

export const PlayerStatusCard: React.FC<PlayerStatusCardProps> = ({
  player,
  lang,
  onSimulateInjury,
  activeAnalysis,
  personalization,
  isWatched,
  onToggleWatch,
}) => {
  const [linkCopied, setLinkCopied] = useState(false);
  const isTr = lang === 'tr';

  const workload = useMemo(
    () =>
      computeWorkloadRisk(
        player.recentMatches,
        player.age,
        player.daysSinceLastMatch,
        player.missedClubMatches
      ),
    [
      player.recentMatches,
      player.age,
      player.daysSinceLastMatch,
      player.missedClubMatches,
    ]
  );

  const fixtureAvailability = useMemo(() => {
    if (!activeAnalysis || player.upcomingFixtures.length === 0) return null;
    return evaluateFixtureAvailability(
      player.upcomingFixtures,
      personalization.injuryDate,
      activeAnalysis.minWeeks,
      activeAnalysis.maxWeeks
    );
  }, [
    activeAnalysis,
    player.upcomingFixtures,
    personalization.injuryDate,
  ]);

  const handleCopyDeepLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('player', player.id);
    navigator.clipboard.writeText(url.toString()).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    });
  };

  const handleDownloadPng = () => {
    downloadPitchMedPngCard({
      lang,
      player,
      analysis: activeAnalysis,
      workload,
    });
  };

  const statusMeta =
    player.fitnessStatus === 'injured'
      ? {
          label: isTr ? 'SAKAT — KADRO DIŞI' : 'INJURED — OUT',
          cls: 'status-banner-injured',
          icon: <ShieldAlert size={20} />,
        }
      : player.fitnessStatus === 'doubtful'
      ? {
          label: isTr ? 'ŞÜPHELİ — TAKİPTE' : 'DOUBTFUL — MONITOR',
          cls: 'status-banner-doubtful',
          icon: <AlertCircle size={20} />,
        }
      : {
          label: isTr ? 'SAĞLAM — OYNAMAYA HAZIR' : 'FIT — AVAILABLE TO PLAY',
          cls: 'status-banner-fit',
          icon: <CheckCircle2 size={20} />,
        };

  const quickSimInjuries = QUICK_SIM_IDS.map((id) =>
    INJURIES.find((i) => i.id === id)
  ).filter((i): i is InjuryProfile => Boolean(i));

  return (
    <div className="player-live-card animate-fade-in">
      {/* Top Identity & Engineering Actions Row */}
      <div className="plc-header">
        <div className="plc-identity">
          <div className="plc-club-badge">
            {player.teamLogo ? (
              <img
                src={player.teamLogo}
                alt={player.teamName}
                className="plc-club-logo"
              />
            ) : (
              <User size={26} />
            )}
          </div>

          <div>
            <div className="plc-name-row">
              <h2>{player.displayName}</h2>
              {player.jersey && (
                <span className="plc-jersey mono">#{player.jersey}</span>
              )}
              {player.countryFlag && (
                <img
                  src={player.countryFlag}
                  alt={player.countryName ?? ''}
                  className="plc-flag"
                  title={player.countryName ?? ''}
                />
              )}
            </div>
            <div className="plc-meta-line">
              <strong>{player.teamName}</strong>
              <span>•</span>
              <span>{player.leagueName}</span>
              <span>•</span>
              <span>{player.positionLabel}</span>
              {player.age && (
                <>
                  <span>•</span>
                  <span>
                    {player.age} {isTr ? 'yaş' : 'yrs'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="plc-actions-row">
          <button
            type="button"
            className={`plc-action-btn ${isWatched ? 'watched' : ''}`}
            onClick={onToggleWatch}
          >
            {isWatched ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
            <span>
              {isWatched
                ? isTr
                  ? 'Takipte'
                  : 'Watching'
                : isTr
                ? 'Takibe Al'
                : 'Watch'}
            </span>
          </button>

          <button
            type="button"
            className="plc-action-btn"
            onClick={handleCopyDeepLink}
          >
            {linkCopied ? <Check size={15} /> : <Link2 size={15} />}
            <span>
              {linkCopied
                ? isTr
                  ? 'Kopyalandı'
                  : 'Copied'
                : isTr
                ? 'Linki Kopyala'
                : 'Share Link'}
            </span>
          </button>

          <button
            type="button"
            className="plc-action-btn plc-action-primary"
            onClick={handleDownloadPng}
          >
            <Download size={15} />
            <span>{isTr ? 'PNG Kart İndir' : 'Export PNG'}</span>
          </button>

          <a
            href={player.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="plc-action-btn"
            title="ESPN"
          >
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Prominent Football Fitness Status Banner */}
      <div className={`plc-status-banner ${statusMeta.cls}`}>
        <div className="plc-status-left">
          {statusMeta.icon}
          <div>
            <div className="plc-status-title">{statusMeta.label}</div>
            <p className="plc-status-desc">{player.statusReason[lang]}</p>
            {player.injuryHeadline && (
              <div className="plc-trigger-headline">
                <span>{isTr ? 'Tespit edilen haber:' : 'Detected report:'}</span>{' '}
                “{player.injuryHeadline}”
              </div>
            )}
          </div>
        </div>
      </div>

      {/* V2 Engineering Telemetry: Workload / Match Absence Panel */}
      {workload && (
        <div className="workload-panel">
          <div className="workload-top">
            <div className="workload-title-group">
              <div className={`workload-icon wl-${workload.level}`}>
                <Flame size={17} />
              </div>
              <div>
                <div className="workload-eyebrow">
                  {workload.mode === 'absent'
                    ? isTr
                      ? 'MAÇ EKSİKLİĞİ & DÖNÜŞ KONDİSYONU (CANLI KULÜP ÇAPRAZ KONTROLÜ)'
                      : 'MATCH ABSENCE & RETURN CONDITIONING (LIVE CLUB CROSS-CHECK)'
                    : isTr
                    ? 'YORGUNLUK & SAKATLIK RİSK ENDEKSİ (CANLI MAÇ YÜKÜ)'
                    : 'WORKLOAD & FATIGUE RISK INDEX (LIVE MATCH LOAD)'}
                </div>
                <div className="workload-headline">
                  <span className={`wl-text-${workload.level}`}>
                    {workload.label[lang]}
                  </span>
                  <span className="workload-score-pill mono">
                    {workload.mode === 'absent'
                      ? `${workload.daysSinceLastMatch ?? 0} ${isTr ? 'gün' : 'days'}`
                      : `${workload.score} / 100`}
                  </span>
                </div>
              </div>
            </div>

            {workload.mode === 'absent' ? (
              <div className="workload-kpis mono">
                <div className="wl-kpi">
                  <span>{isTr ? 'Kaçırılan' : 'Missed'}</span>
                  <strong>
                    {workload.missedMatchesCount} {isTr ? 'maç' : 'gms'}
                  </strong>
                </div>
                <div className="wl-kpi">
                  <span>{isTr ? 'Son Maçtan' : 'Days Out'}</span>
                  <strong>
                    {workload.daysSinceLastMatch ?? 0}
                    {isTr ? 'g' : 'd'}
                  </strong>
                </div>
                {player.recentMatches[0] && (
                  <div className="wl-kpi">
                    <span>{isTr ? 'Son Oynadığı' : 'Last Played'}</span>
                    <strong>
                      {formatShortDate(player.recentMatches[0].date, lang)}
                    </strong>
                  </div>
                )}
              </div>
            ) : (
              <div className="workload-kpis mono">
                <div className="wl-kpi">
                  <span>{isTr ? 'Son Maçlar' : 'Recent'}</span>
                  <strong>~{workload.totalMinutes} dk</strong>
                </div>
                <div className="wl-kpi">
                  <span>{isTr ? 'İlk 11' : 'Starts'}</span>
                  <strong>
                    {workload.startsCount}/{workload.matchesCount}
                  </strong>
                </div>
                <div className="wl-kpi">
                  <span>{isTr ? 'Maruz Faul' : 'Fouled'}</span>
                  <strong>{workload.totalFoulsSuffered}</strong>
                </div>
                {workload.avgDaysBetweenMatches !== null && (
                  <div className="wl-kpi">
                    <span>{isTr ? 'Maç Arası' : 'Rest Avg'}</span>
                    <strong>
                      {workload.avgDaysBetweenMatches}
                      {isTr ? 'g' : 'd'}
                    </strong>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="progress-track" style={{ height: '8px' }}>
            <div
              className={`progress-fill ${
                workload.level === 'high'
                  ? 'risk-high'
                  : workload.level === 'moderate'
                  ? 'risk-med'
                  : 'risk-low'
              }`}
              style={{ width: `${workload.score}%` }}
            />
          </div>

          <p className="workload-insight">{workload.insight[lang]}</p>

          {/* Show missed club matches when absent; otherwise show last 5 played match loads */}
          {workload.mode === 'absent' && player.missedClubMatches.length > 0 ? (
            <div className="missed-matches-section">
              <div className="missed-section-label">
                {isTr
                  ? `${player.teamName} adına kaçırdığı son maçlar:`
                  : `Recent ${player.teamName} matches missed:`}
              </div>
              <div className="recent-matches-strip">
                {player.missedClubMatches.slice(0, 5).map((cm) => (
                  <div key={cm.id} className="match-log-pill match-missed-pill">
                    <div className="ml-top">
                      {cm.opponentLogo && (
                        <img
                          src={cm.opponentLogo}
                          alt={cm.opponentName}
                          className="ml-logo"
                        />
                      )}
                      <span className="ml-opp" title={cm.opponentName}>
                        {cm.opponentName}
                      </span>
                    </div>
                    <div className="ml-foot mono">
                      <span className="missed-tag">
                        {isTr ? 'OYNAMADI' : 'MISSED'}
                      </span>
                      <span>{formatShortDate(cm.date, lang)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="recent-matches-strip">
              {player.recentMatches.slice(0, 5).map((m) => (
                <div key={m.id} className="match-log-pill">
                  <div className="ml-top">
                    {m.opponentLogo && (
                      <img
                        src={m.opponentLogo}
                        alt={m.opponentName}
                        className="ml-logo"
                      />
                    )}
                    <span className="ml-opp" title={m.opponentName}>
                      {m.atVs} {m.opponentAbbr}
                    </span>
                    <span
                      className={`ml-res mono res-${(m.result || 'd').toLowerCase()}`}
                    >
                      {m.score || m.result}
                    </span>
                  </div>
                  <div className="ml-bar-wrap">
                    <div
                      className="ml-bar-fill"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((m.estimatedMinutes / 90) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="ml-foot mono">
                    <span>~{m.estimatedMinutes}&apos;</span>
                    <span>
                      {m.goals > 0 ? `⚽${m.goals} ` : ''}
                      {m.assists > 0 ? `🅰️${m.assists} ` : ''}
                      {formatShortDate(m.date, lang)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* V2 Engineering Telemetry: Real Upcoming Fixtures & Match Availability */}
      <div className="plc-info-grid">
        <div className="plc-subbox">
          <div className="plc-subbox-title">
            <Calendar size={15} />
            <span>
              {fixtureAvailability
                ? isTr
                  ? 'Hangi Maçları Kaçıracak? (Gerçek Fikstür)'
                  : 'Fixture Impact Forecast (Real Schedule)'
                : isTr
                ? 'Yaklaşan Gerçek Fikstür'
                : 'Upcoming Club Fixtures'}
            </span>
          </div>

          {fixtureAvailability && fixtureAvailability.length > 0 ? (
            <div className="fixture-timeline-list">
              {fixtureAvailability.map(({ fixture, status, returnChancePercent }) => (
                <div key={fixture.id} className={`fixture-row fx-${status}`}>
                  <div className="fx-left">
                    {fixture.opponentLogo && (
                      <img
                        src={fixture.opponentLogo}
                        alt={fixture.opponentName}
                        className="fx-logo"
                      />
                    )}
                    <div>
                      <div className="fx-opp">
                        {fixture.isHome ? 'vs' : '@'} {fixture.opponentName}
                      </div>
                      <div className="fx-meta mono">
                        {formatShortDate(fixture.date, lang)} •{' '}
                        {fixture.competition}
                      </div>
                    </div>
                  </div>
                  <span className={`fx-badge mono fx-badge-${status}`}>
                    {status === 'out'
                      ? isTr
                        ? 'KAÇIRACAK'
                        : 'OUT'
                      : status === 'doubtful'
                      ? isTr
                        ? `%${returnChancePercent} YETİŞME`
                        : `${returnChancePercent}% CHANCE`
                      : isTr
                      ? 'HAZIR'
                      : 'FIT'}
                  </span>
                </div>
              ))}
            </div>
          ) : player.upcomingFixtures.length > 0 ? (
            <div className="fixture-timeline-list">
              {player.upcomingFixtures.slice(0, 5).map((fixture) => (
                <div key={fixture.id} className="fixture-row">
                  <div className="fx-left">
                    {fixture.opponentLogo && (
                      <img
                        src={fixture.opponentLogo}
                        alt={fixture.opponentName}
                        className="fx-logo"
                      />
                    )}
                    <div>
                      <div className="fx-opp">
                        {fixture.isHome ? 'vs' : '@'} {fixture.opponentName}
                      </div>
                      <div className="fx-meta mono">
                        {formatShortDate(fixture.date, lang)} •{' '}
                        {fixture.competition}
                      </div>
                    </div>
                  </div>
                  <span className="fx-badge mono fx-badge-neutral">
                    {fixture.isHome ? (isTr ? 'EV' : 'H') : isTr ? 'DEP' : 'A'}
                  </span>
                </div>
              ))}
              <div className="fx-source-footnote">
                {isTr
                  ? 'Kaynak: Canlı Lig + UEFA fikstürü (yerel kupa maçları ESPN akışında yer almaz).'
                  : 'Source: Live League + UEFA schedule (domestic cups may not appear in free feed).'}
              </div>
            </div>
          ) : player.nextMatch ? (
            <div className="plc-next-match">
              <div className="plc-match-name">{player.nextMatch.name}</div>
              <div className="plc-match-meta mono">
                {player.nextMatch.league} •{' '}
                {formatShortDate(player.nextMatch.date, lang)}
              </div>
            </div>
          ) : (
            <p className="plc-empty-note">
              {isTr
                ? 'Yakın tarihli fikstür bilgisi bulunamadı.'
                : 'No upcoming match date listed.'}
            </p>
          )}
        </div>

        <div className="plc-subbox">
          <div className="plc-subbox-title">
            <Newspaper size={15} />
            <span>{isTr ? 'Oyuncu Hakkında Son Haberler' : 'Latest Player News'}</span>
          </div>
          {player.recentNews.length > 0 ? (
            <ul className="plc-news-list">
              {player.recentNews.slice(0, 4).map((item, idx) => (
                <li key={idx}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="plc-news-link"
                  >
                    {item.isInjuryRelated && (
                      <span className="plc-news-inj-tag">
                        {isTr ? 'Sakatlık' : 'Injury'}
                      </span>
                    )}
                    <span className="plc-news-text">{item.headline}</span>
                    {item.published && (
                      <span className="plc-news-date mono">
                        {formatShortDate(item.published, lang)}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="plc-empty-note">
              {isTr ? 'Güncel haber bulunamadı.' : 'No recent headlines found.'}
            </p>
          )}
        </div>
      </div>

      {/* On-Demand Injury Scenario Bar */}
      <div className="plc-sim-bar">
        <div className="plc-sim-label">
          <Sparkles size={14} />
          <span>
            {activeAnalysis
              ? isTr
                ? 'Başka bir sakatlık senaryosu test et (fikstür tahmini anında güncellenir):'
                : 'Test another injury scenario (updates fixture availability live):'
              : isTr
              ? `${player.displayName} sakatlanırsa hangi maçları kaçırır? Simüle et:`
              : `Which matches would ${player.displayName} miss? Simulate:`}
          </span>
        </div>
        <div className="plc-sim-chips">
          {quickSimInjuries.map((inj) => (
            <button
              key={inj.id}
              type="button"
              className={`plc-sim-chip ${
                activeAnalysis?.injury.id === inj.id ? 'active' : ''
              }`}
              onClick={() => onSimulateInjury(inj)}
            >
              {inj.name[lang].split('(')[0].trim()}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
