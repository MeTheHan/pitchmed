import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Globe,
  HeartHandshake,
  Search,
  Sparkles,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { AnalysisResultCard } from './components/AnalysisResultCard';
import { BodyMap } from './components/BodyMap';
import { BODY_ZONE_LABELS, SEVERITY_LABELS, UI_TEXT } from './data/i18n';
import { INJURIES } from './data/injuries';
import { SAMPLE_PLAYER_CASES } from './data/players';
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
  parseInjuryQuery,
} from './utils/analyzer';

export function App() {
  const [lang, setLang] = useState<Language>('tr');
  const [query, setQuery] = useState('Osimhen grade 2 hamstring');
  const [noMatch, setNoMatch] = useState(false);
  const [selectedZone, setSelectedZone] = useState<BodyZoneId | null>(null);
  const [trackerSearch, setTrackerSearch] = useState('');

  const [personalization, setPersonalization] = useState<PersonalizationParams>(() =>
    createDefaultPersonalization({
      age: 27,
      position: 'striker',
      grade: 2,
      priorHistory: 'once',
    })
  );

  const [activeSelection, setActiveSelection] = useState<{
    injury: InjuryProfile;
    playerName: string | null;
    rawQuery: string;
  } | null>(() => {
    const initial = parseInjuryQuery('Osimhen grade 2 hamstring');
    if (!initial) return null;
    return {
      injury: initial.injury,
      playerName: initial.playerName,
      rawQuery: initial.query,
    };
  });

  const resultRef = useRef<HTMLDivElement | null>(null);
  const t = UI_TEXT[lang];

  const activeResult: AnalysisResult | null = useMemo(() => {
    if (!activeSelection) return null;
    return buildAnalysisFromInjury(activeSelection.injury, lang, {
      query: activeSelection.rawQuery,
      playerName: activeSelection.playerName,
      personalization,
    });
  }, [activeSelection, lang, personalization]);

  const runAnalysis = (inputText: string) => {
    setQuery(inputText);
    const parsed = parseInjuryQuery(inputText);
    if (parsed) {
      setNoMatch(false);
      setActiveSelection({
        injury: parsed.injury,
        playerName: parsed.playerName,
        rawQuery: parsed.query,
      });
      setPersonalization((prev) => ({
        ...prev,
        grade: parsed.grade,
        surgery: parsed.surgery,
      }));
    } else {
      setNoMatch(true);
      setActiveSelection(null);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(query);
  };

  const handleInspectInjury = (injury: InjuryProfile) => {
    setNoMatch(false);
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
        {/* Hero & Smart Injury Analyzer */}
        <section id="analyzer" className="hero-section">
          <div className="container">
            <div className="hero-content">
              <div className="hero-pill">
                <Sparkles size={14} />
                <span>{t.heroBadge}</span>
              </div>
              <h1 className="hero-title">{t.heroTitle}</h1>
              <p className="hero-subtitle">{t.heroSubtitle}</p>

              <form className="analyzer-form" onSubmit={handleFormSubmit}>
                <div className="input-wrap">
                  <Search size={19} className="input-icon" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.inputPlaceholder}
                    className="analyzer-input"
                  />
                </div>
                <button type="submit" className="analyze-btn">
                  <span>{t.analyzeBtn}</span>
                  <ArrowRight size={17} />
                </button>
              </form>

              <div className="quick-examples">
                <span className="quick-label">{t.quickExamplesLabel}</span>
                <div className="quick-chips">
                  {t.exampleQueries.map((example) => (
                    <button
                      key={example}
                      type="button"
                      className="example-chip"
                      onClick={() => runAnalysis(example)}
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Analysis Output */}
            <div ref={resultRef} className="result-anchor">
              {noMatch && (
                <div className="no-match-box">
                  <Stethoscope size={22} />
                  <div>
                    <h3>{t.noMatchTitle}</h3>
                    <p>{t.noMatchDesc}</p>
                  </div>
                </div>
              )}

              {activeResult && (
                <AnalysisResultCard
                  result={activeResult}
                  lang={lang}
                  personalization={personalization}
                  onChangePersonalization={setPersonalization}
                  onResetPersonalization={() =>
                    setPersonalization(
                      createDefaultPersonalization({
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
