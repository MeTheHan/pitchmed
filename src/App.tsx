import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bookmark,
  Globe,
  HeartHandshake,
  Loader2,
  Search,
  Sparkles,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react';
import { AnalysisResultCard } from './components/AnalysisResultCard';
import { BodyMap } from './components/BodyMap';
import { PlayerStatusCard } from './components/PlayerStatusCard';
import { BODY_ZONE_LABELS, SEVERITY_LABELS, UI_TEXT } from './data/i18n';
import { INJURIES } from './data/injuries';
import { SAMPLE_PLAYER_CASES } from './data/players';
import {
  fetchLivePlayerProfile,
  searchLivePlayers,
  type LivePlayerProfile,
  type PlayerSearchHit,
} from './services/espnApi';
import type {
  AnalysisResult,
  BodyZoneId,
  InjuryProfile,
  Language,
  PersonalizationParams,
  PlayerCase,
} from './types/injury';
import {
  buildAnalysisFromInjury,
  createDefaultPersonalization,
  getTodayISO,
  parseInjuryQuery,
} from './utils/analyzer';

interface WatchedPlayer {
  id: string;
  displayName: string;
  teamName: string;
  teamLogo: string | null;
  leagueSlug: string | null;
}

const WATCHLIST_STORAGE_KEY = 'pitchmed_watchlist_v1';

function loadWatchlist(): WatchedPlayer[] {
  try {
    const raw = localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [lang, setLang] = useState<Language>('tr');
  const [query, setQuery] = useState('');
  const [noMatch, setNoMatch] = useState(false);
  const [selectedZone, setSelectedZone] = useState<BodyZoneId | null>(null);
  const [trackerSearch, setTrackerSearch] = useState('');

  // Live footballer search & status state
  const [suggestions, setSuggestions] = useState<PlayerSearchHit[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingPlayer, setIsLoadingPlayer] = useState(false);
  const [livePlayer, setLivePlayer] = useState<LivePlayerProfile | null>(null);

  // Personal Watchlist (persisted in localStorage)
  const [watchlist, setWatchlist] = useState<WatchedPlayer[]>(() => loadWatchlist());

  const [personalization, setPersonalization] = useState<PersonalizationParams>(() =>
    createDefaultPersonalization()
  );

  const [activeSelection, setActiveSelection] = useState<{
    injury: InjuryProfile;
    playerName: string | null;
    rawQuery: string;
  } | null>(null);

  const resultRef = useRef<HTMLDivElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const t = UI_TEXT[lang];

  // Sync watchlist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [watchlist]);

  // Support deep linking (?player=310452) or load Victor Osimhen on initial visit
  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const initialId = params.get('player')?.trim() || '228296';

    (async () => {
      setIsLoadingPlayer(true);
      try {
        const profile = await fetchLivePlayerProfile(initialId);
        if (!cancelled && profile) {
          setLivePlayer(profile);
          setQuery(profile.displayName);
          if (profile.detectedInjury) {
            setActiveSelection({
              injury: profile.detectedInjury,
              playerName: `${profile.displayName} (${profile.teamName})`,
              rawQuery: profile.injuryHeadline ?? profile.displayName,
            });
            setPersonalization(
              createDefaultPersonalization({
                age: profile.age ?? 26,
                position: profile.positionKey,
                injuryDate: profile.injuryDateISO ?? getTodayISO(),
                grade: profile.detectedGrade,
                surgery: profile.detectedSurgery,
              })
            );
          }
        }
      } catch {
        // Fallback silently if offline
      } finally {
        if (!cancelled) setIsLoadingPlayer(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced live autocomplete when typing a player's name
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || !showDropdown) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const hits = await searchLivePlayers(trimmed);
        setSuggestions(hits);
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 260);

    return () => clearTimeout(timer);
  }, [query, showDropdown]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeResult: AnalysisResult | null = useMemo(() => {
    if (!activeSelection) return null;
    return buildAnalysisFromInjury(activeSelection.injury, lang, {
      query: activeSelection.rawQuery,
      playerName: activeSelection.playerName,
      personalization,
    });
  }, [activeSelection, lang, personalization]);

  const updateUrlPlayerParam = (athleteId: string | null) => {
    try {
      const url = new URL(window.location.href);
      if (athleteId) {
        url.searchParams.set('player', athleteId);
      } else {
        url.searchParams.delete('player');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API restrictions
    }
  };

  const selectLivePlayerById = async (
    athleteId: string,
    labelName?: string,
    fallbackLeagueSlug?: string
  ) => {
    setShowDropdown(false);
    setNoMatch(false);
    if (labelName) setQuery(labelName);
    setIsLoadingPlayer(true);
    setActiveSelection(null);

    try {
      const profile = await fetchLivePlayerProfile(athleteId, fallbackLeagueSlug);
      if (profile) {
        setLivePlayer(profile);
        setQuery(profile.displayName);
        updateUrlPlayerParam(profile.id);

        if (profile.detectedInjury) {
          setActiveSelection({
            injury: profile.detectedInjury,
            playerName: `${profile.displayName} (${profile.teamName})`,
            rawQuery: profile.injuryHeadline ?? profile.displayName,
          });
          setPersonalization(
            createDefaultPersonalization({
              age: profile.age ?? 26,
              position: profile.positionKey,
              injuryDate: profile.injuryDateISO ?? getTodayISO(),
              grade: profile.detectedGrade,
              surgery: profile.detectedSurgery,
            })
          );
        }
      } else {
        setNoMatch(true);
      }
    } catch {
      setNoMatch(true);
    } finally {
      setIsLoadingPlayer(false);
    }
  };

  const toggleWatchCurrentPlayer = () => {
    if (!livePlayer) return;
    setWatchlist((prev) => {
      const exists = prev.some((w) => w.id === livePlayer.id);
      if (exists) {
        return prev.filter((w) => w.id !== livePlayer.id);
      }
      return [
        {
          id: livePlayer.id,
          displayName: livePlayer.displayName,
          teamName: livePlayer.teamName,
          teamLogo: livePlayer.teamLogo,
          leagueSlug: livePlayer.leagueSlug,
        },
        ...prev,
      ].slice(0, 10);
    });
  };

  const removeWatchedPlayer = (id: string) => {
    setWatchlist((prev) => prev.filter((w) => w.id !== id));
  };

  const runSmartSearch = async (inputText: string) => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    setQuery(trimmed);
    setShowDropdown(false);
    setNoMatch(false);

    // 1. If the user typed a specific injury phrase (e.g. "Osimhen grade 2 hamstring" or "ACL tear")
    const parsedInjury = parseInjuryQuery(trimmed);
    if (parsedInjury) {
      setLivePlayer(null);
      updateUrlPlayerParam(null);
      setActiveSelection({
        injury: parsedInjury.injury,
        playerName: parsedInjury.playerName,
        rawQuery: parsedInjury.query,
      });
      setPersonalization((prev) => ({
        ...prev,
        grade: parsedInjury.grade,
        surgery: parsedInjury.surgery,
      }));
      return;
    }

    // 2. Otherwise search live footballers by name!
    setIsLoadingPlayer(true);
    try {
      const hits = await searchLivePlayers(trimmed);
      if (hits.length > 0) {
        await selectLivePlayerById(
          hits[0].id,
          hits[0].displayName,
          hits[0].leagueSlug
        );
        return;
      }
      setLivePlayer(null);
      setActiveSelection(null);
      setNoMatch(true);
    } catch {
      setNoMatch(true);
    } finally {
      setIsLoadingPlayer(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSmartSearch(query);
  };

  const handleSimulateInjuryForLivePlayer = (injury: InjuryProfile) => {
    if (!livePlayer) return;
    setActiveSelection({
      injury,
      playerName: `${livePlayer.displayName} (${livePlayer.teamName})`,
      rawQuery: `${livePlayer.displayName} — ${injury.name[lang]}`,
    });
    setPersonalization(
      createDefaultPersonalization({
        age: livePlayer.age ?? 26,
        position: livePlayer.positionKey,
        injuryDate: getTodayISO(),
        grade: injury.gradeMultipliers ? 2 : null,
        surgery: injury.id === 'acl-tear' || injury.id === 'achilles-rupture',
      })
    );
  };

  const handleInspectInjury = (injury: InjuryProfile) => {
    setNoMatch(false);
    setLivePlayer(null);
    updateUrlPlayerParam(null);
    setQuery(injury.name[lang]);
    setActiveSelection({
      injury,
      playerName: null,
      rawQuery: injury.name[lang],
    });
    setPersonalization(
      createDefaultPersonalization({
        grade: injury.gradeMultipliers ? 2 : null,
        surgery: injury.id === 'acl-tear' || injury.id === 'achilles-rupture',
      })
    );
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInspectPlayerCase = (playerCase: PlayerCase) => {
    const injury = INJURIES.find((i) => i.id === playerCase.injuryId);
    if (!injury) return;
    setNoMatch(false);
    setLivePlayer(null);
    updateUrlPlayerParam(null);
    const label = `${playerCase.playerName} — ${injury.name[lang]}`;
    setQuery(label);
    setActiveSelection({
      injury,
      playerName: `${playerCase.playerName} (${playerCase.club})`,
      rawQuery: label,
    });
    setPersonalization(
      createDefaultPersonalization({
        age: playerCase.age,
        position: playerCase.positionKey,
        injuryDate: playerCase.injuryDate,
        priorHistory: playerCase.priorHistory,
        fixtureDensity: 'congested',
        grade: playerCase.grade ?? null,
        surgery: injury.id === 'acl-tear' || injury.id === 'achilles-rupture',
      })
    );
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredInjuries = useMemo(() => {
    if (!selectedZone) return INJURIES;
    return INJURIES.filter((item) => item.bodyZone === selectedZone);
  }, [selectedZone]);

  const filteredCases = useMemo(() => {
    const term = trackerSearch.trim().toLowerCase();
    if (!term) return SAMPLE_PLAYER_CASES;
    return SAMPLE_PLAYER_CASES.filter((c) => {
      const injury = INJURIES.find((i) => i.id === c.injuryId);
      const haystack = [
        c.playerName,
        c.club,
        c.league,
        injury?.name.tr ?? '',
        injury?.name.en ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [trackerSearch]);

  const allZoneIds = Object.keys(BODY_ZONE_LABELS) as BodyZoneId[];
  const isCurrentWatched = Boolean(
    livePlayer && watchlist.some((w) => w.id === livePlayer.id)
  );

  return (
    <div className="app-shell">
      {/* Top Navigation */}
      <header className="navbar">
        <div className="container nav-inner">
          <a href="#top" className="brand">
            <div className="brand-icon">
              <Activity size={20} />
            </div>
            <div>
              <span className="brand-name">
                Pitch<span className="brand-accent">Med</span>
              </span>
              <span className="brand-sub">{t.brandTagline}</span>
            </div>
          </a>

          <nav className="nav-links">
            <a href="#analyzer">{t.navAnalyzer}</a>
            <a href="#body-map">{t.navBodyMap}</a>
            <a href="#tracker">{t.navTracker}</a>
          </nav>

          <button
            type="button"
            className="lang-toggle"
            onClick={() => setLang((prev) => (prev === 'tr' ? 'en' : 'tr'))}
            aria-label="Toggle language"
          >
            <Globe size={15} />
            <span className={lang === 'tr' ? 'lang-active' : ''}>TR</span>
            <span className="lang-sep">/</span>
            <span className={lang === 'en' ? 'lang-active' : ''}>EN</span>
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero & Live Player Search */}
        <section id="analyzer" className="hero-section">
          <div className="container">
            <div className="hero-content">
              <div className="hero-pill">
                <Sparkles size={14} />
                <span>{t.heroBadge}</span>
              </div>
              <h1 className="hero-title">{t.heroTitle}</h1>
              <p className="hero-subtitle">{t.heroSubtitle}</p>

              <div ref={searchBoxRef} className="search-autocomplete-container">
                <form className="analyzer-form" onSubmit={handleFormSubmit}>
                  <div className="input-wrap">
                    {isSearching || isLoadingPlayer ? (
                      <Loader2 size={19} className="input-icon spin-icon" />
                    ) : (
                      <Search size={19} className="input-icon" />
                    )}
                    <input
                      type="text"
                      value={query}
                      onFocus={() => setShowDropdown(true)}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setShowDropdown(true);
                      }}
                      placeholder={t.inputPlaceholder}
                      className="analyzer-input"
                      autoComplete="off"
                    />
                  </div>
                  <button
                    type="submit"
                    className="analyze-btn"
                    disabled={isLoadingPlayer}
                  >
                    <span>{t.analyzeBtn}</span>
                    <ArrowRight size={17} />
                  </button>
                </form>

                {/* Live Autocomplete Dropdown */}
                {showDropdown && suggestions.length > 0 && (
                  <div className="autocomplete-dropdown">
                    {suggestions.map((hit) => (
                      <button
                        key={hit.id}
                        type="button"
                        className="autocomplete-item"
                        onClick={() =>
                          void selectLivePlayerById(
                            hit.id,
                            hit.displayName,
                            hit.leagueSlug
                          )
                        }
                      >
                        <span className="ac-player-name">{hit.displayName}</span>
                        <span className="ac-league-tag">{hit.leagueName}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="quick-examples">
                <span className="quick-label">{t.quickExamplesLabel}</span>
                <div className="quick-chips">
                  {t.exampleQueries.map((example) => (
                    <button
                      key={example}
                      type="button"
                      className="example-chip"
                      onClick={() => void runSmartSearch(example)}
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>

              {/* Personal Watchlist Strip (localStorage) */}
              {watchlist.length > 0 && (
                <div className="watchlist-strip">
                  <span className="watchlist-label">
                    <Bookmark size={13} />
                    {lang === 'tr' ? 'Takip Listem:' : 'Watchlist:'}
                  </span>
                  <div className="watchlist-chips">
                    {watchlist.map((wp) => (
                      <div
                        key={wp.id}
                        className={`watchlist-chip ${
                          livePlayer?.id === wp.id ? 'active' : ''
                        }`}
                      >
                        <button
                          type="button"
                          className="watchlist-chip-btn"
                          onClick={() =>
                            void selectLivePlayerById(
                              wp.id,
                              wp.displayName,
                              wp.leagueSlug ?? undefined
                            )
                          }
                        >
                          {wp.teamLogo && (
                            <img
                              src={wp.teamLogo}
                              alt=""
                              className="watchlist-logo"
                            />
                          )}
                          <span>{wp.displayName}</span>
                        </button>
                        <button
                          type="button"
                          className="watchlist-remove"
                          onClick={() => removeWatchedPlayer(wp.id)}
                          aria-label="Remove from watchlist"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Live Player Status + Optional Injury Breakdown */}
            <div ref={resultRef} className="result-anchor">
              {isLoadingPlayer && !livePlayer && (
                <div className="loading-player-box">
                  <Loader2 size={22} className="spin-icon" />
                  <span>
                    {lang === 'tr'
                      ? 'Oyuncu durumu ve maç yükü canlı getiriliyor...'
                      : 'Fetching live player status and match load...'}
                  </span>
                </div>
              )}

              {noMatch && !isLoadingPlayer && (
                <div className="no-match-box">
                  <Stethoscope size={22} />
                  <div>
                    <h3>
                      {lang === 'tr'
                        ? 'Oyuncu veya sakatlık bulunamadı'
                        : 'No player or injury found'}
                    </h3>
                    <p>
                      {lang === 'tr'
                        ? 'Farklı bir futbolcu adı (ör. Osimhen, Arda Güler, Haaland) veya sakatlık terimi (ör. ACL, hamstring, menisküs) deneyebilirsin.'
                        : 'Try another footballer name (e.g., Osimhen, Arda Güler, Haaland) or an injury keyword (e.g., ACL, hamstring, meniscus).'}
                    </p>
                  </div>
                </div>
              )}

              {livePlayer && (
                <PlayerStatusCard
                  key={livePlayer.id}
                  player={livePlayer}
                  lang={lang}
                  onSimulateInjury={handleSimulateInjuryForLivePlayer}
                  activeAnalysis={activeResult}
                  personalization={personalization}
                  isWatched={isCurrentWatched}
                  onToggleWatch={toggleWatchCurrentPlayer}
                />
              )}

              {activeResult && (
                <div style={{ marginTop: livePlayer ? '20px' : '0px' }}>
                  <AnalysisResultCard
                    result={activeResult}
                    lang={lang}
                    personalization={personalization}
                    onChangePersonalization={setPersonalization}
                    onResetPersonalization={() =>
                      setPersonalization(
                        createDefaultPersonalization({
                          age: livePlayer?.age ?? 26,
                          position: livePlayer?.positionKey ?? 'midfielder',
                          grade: activeResult.injury.gradeMultipliers ? 2 : null,
                        })
                      )
                    }
                    onSelectZone={(zone) => {
                      setSelectedZone(zone);
                      document
                        .getElementById('body-map')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Interactive Anatomy & Encyclopedia */}
        <section id="body-map" className="section-block">
          <div className="container">
            <div className="section-header">
              <h2>{t.bodyMapSectionTitle}</h2>
              <p>{t.bodyMapSectionSub}</p>
            </div>

            <div className="zone-filter-bar">
              <button
                type="button"
                className={`zone-chip ${selectedZone === null ? 'active' : ''}`}
                onClick={() => setSelectedZone(null)}
              >
                {t.allZones} ({INJURIES.length})
              </button>
              {allZoneIds.map((zoneId) => (
                <button
                  key={zoneId}
                  type="button"
                  className={`zone-chip ${selectedZone === zoneId ? 'active' : ''}`}
                  onClick={() =>
                    setSelectedZone((prev) => (prev === zoneId ? null : zoneId))
                  }
                >
                  {BODY_ZONE_LABELS[zoneId][lang]}
                </button>
              ))}
            </div>

            <div className="anatomy-layout">
              <div className="anatomy-panel">
                <BodyMap
                  lang={lang}
                  selectedZone={selectedZone}
                  onSelectZone={(zone) =>
                    setSelectedZone((prev) => (prev === zone ? null : zone))
                  }
                  highlightedSeverity={
                    filteredInjuries[0]?.severity ?? 'moderate'
                  }
                />
              </div>

              <div className="encyclopedia-grid">
                {filteredInjuries.map((injury) => (
                  <article key={injury.id} className="injury-card">
                    <div className="injury-card-top">
                      <span className={`severity-pill severity-${injury.severity}`}>
                        {SEVERITY_LABELS[injury.severity][lang]}
                      </span>
                      <span className="weeks-tag mono">
                        {injury.minWeeks}–{injury.maxWeeks} {t.resultWeeks}
                      </span>
                    </div>

                    <h3>{injury.name[lang]}</h3>
                    <div className="injury-card-zone">
                      {BODY_ZONE_LABELS[injury.bodyZone][lang]} •{' '}
                      <span className="mono">{injury.medicalTerm}</span>
                    </div>
                    <p className="injury-card-summary">{injury.summary[lang]}</p>

                    <button
                      type="button"
                      className="inspect-btn"
                      onClick={() => handleInspectInjury(injury)}
                    >
                      <span>{t.inspectInjury}</span>
                      <ArrowRight size={15} />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Reference Player Injury Cases */}
        <section id="tracker" className="section-block section-alt">
          <div className="container">
            <div className="tracker-header-row">
              <div className="section-header" style={{ marginBottom: 0 }}>
                <h2>{t.trackerSectionTitle}</h2>
                <p>{t.trackerSectionSub}</p>
              </div>

              <div className="tracker-search-wrap">
                <Search size={16} className="input-icon" />
                <input
                  type="text"
                  value={trackerSearch}
                  onChange={(e) => setTrackerSearch(e.target.value)}
                  placeholder={t.searchPlayerPlaceholder}
                  className="tracker-search-input"
                />
              </div>
            </div>

            <div className="tracker-grid">
              {filteredCases.map((playerCase) => {
                const injury = INJURIES.find((i) => i.id === playerCase.injuryId);
                if (!injury) return null;
                return (
                  <button
                    key={playerCase.id}
                    type="button"
                    className="player-card"
                    onClick={() => handleInspectPlayerCase(playerCase)}
                  >
                    <div
                      className="player-accent-bar"
                      style={{ backgroundColor: playerCase.accentColor }}
                    />
                    <div className="player-card-head">
                      <div>
                        <div className="player-name">{playerCase.playerName}</div>
                        <div className="player-meta">
                          {playerCase.club} • {playerCase.league} •{' '}
                          {playerCase.position[lang]} • {playerCase.age}
                        </div>
                      </div>
                      <span className={`severity-pill severity-${injury.severity}`}>
                        {SEVERITY_LABELS[injury.severity][lang]}
                      </span>
                    </div>

                    <div className="player-injury-name">
                      <UserCheck size={15} />
                      <span>
                        {injury.name[lang]}
                        {playerCase.grade ? ` (Grade ${playerCase.grade})` : ''}
                      </span>
                    </div>

                    <p className="player-status-note">{playerCase.statusNote[lang]}</p>

                    <div className="player-progress-block">
                      <div className="player-progress-row">
                        <span>{t.progressLabel}</span>
                        <span className="mono">{playerCase.progressPercent}%</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill progress-emerald"
                          style={{ width: `${playerCase.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="player-card-foot">
                      <span className="mono">
                        {t.estReturnShort}: {injury.minWeeks}–{injury.maxWeeks}{' '}
                        {t.resultWeeks}
                      </span>
                      <span className="card-cta">
                        {t.inspectInjury} <ArrowRight size={14} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Ahmet Emre Tek Credit */}
      <footer className="footer">
        <div className="container">
          <div className="credit-card">
            <div className="credit-icon">
              <HeartHandshake size={24} />
            </div>
            <div className="credit-text">
              <span className="credit-eyebrow">{t.creditTitle}</span>
              <h3>Ahmet Emre Tek</h3>
              <p>{t.creditBody}</p>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="disclaimer-text">{t.disclaimer}</p>
            <div className="footer-meta">
              <span className="brand-name" style={{ fontSize: '0.95rem' }}>
                Pitch<span className="brand-accent">Med</span>
              </span>
              <span className="free-tag">{t.freeBadgeFooter}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
