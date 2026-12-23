import React from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Newspaper,
  ShieldAlert,
  Sparkles,
  User,
} from 'lucide-react';
import { INJURIES } from '../data/injuries';
import type { LivePlayerProfile } from '../services/espnApi';
import type { InjuryProfile, Language } from '../types/injury';

interface PlayerStatusCardProps {
  player: LivePlayerProfile;
  lang: Language;
  onSimulateInjury: (injury: InjuryProfile) => void;
  hasActiveAnalysis: boolean;
}

const QUICK_SIM_IDS = [
  'hamstring-strain',
  'acl-tear',
  'meniscus-tear',
  'ankle-sprain',
  'groin-pubalgia',
];

function formatMatchDate(iso: string, lang: Language): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return iso;
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(parsed));
}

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
  hasActiveAnalysis,
}) => {
  const isTr = lang === 'tr';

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
      {/* Top Identity Row */}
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

        <a
          href={player.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="plc-source-link"
        >
          <span>ESPN {isTr ? 'Profili' : 'Profile'}</span>
          <ExternalLink size={14} />
        </a>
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

      {/* Football Context: Next Match + Latest Headlines */}
      <div className="plc-info-grid">
        <div className="plc-subbox">
          <div className="plc-subbox-title">
            <Calendar size={15} />
            <span>{isTr ? 'Sıradaki Maç' : 'Next Scheduled Match'}</span>
          </div>
          {player.nextMatch ? (
            <div className="plc-next-match">
              <div className="plc-match-name">{player.nextMatch.name}</div>
              <div className="plc-match-meta mono">
                {player.nextMatch.league} •{' '}
                {formatMatchDate(player.nextMatch.date, lang)}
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
              {player.recentNews.slice(0, 3).map((item, idx) => (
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

      {/* On-Demand Injury Scenario Bar (keeps medical breakdown optional for healthy players!) */}
      <div className="plc-sim-bar">
        <div className="plc-sim-label">
          <Sparkles size={14} />
          <span>
            {hasActiveAnalysis
              ? isTr
                ? 'Başka bir sakatlık senaryosu test et:'
                : 'Test another injury scenario:'
              : isTr
              ? `${player.displayName} için olası sakatlık dönüş süresini hesapla:`
              : `Simulate a return-to-play forecast for ${player.displayName}:`}
          </span>
        </div>
        <div className="plc-sim-chips">
          {quickSimInjuries.map((inj) => (
            <button
              key={inj.id}
              type="button"
              className="plc-sim-chip"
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
