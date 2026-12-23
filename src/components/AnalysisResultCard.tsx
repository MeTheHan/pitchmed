import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Stethoscope,
  TrendingUp,
} from 'lucide-react';
import { downloadPitchMedPngCard } from '../utils/cardExporter';
import {
  BODY_ZONE_LABELS,
  FIXTURE_LABELS,
  HISTORY_LABELS,
  POSITION_LABELS,
  SEVERITY_LABELS,
  UI_TEXT,
} from '../data/i18n';
import type {
  AnalysisResult,
  FixtureDensity,
  Language,
  PersonalizationParams,
  PositionKey,
  PriorHistoryLevel,
} from '../types/injury';
import { BodyMap } from './BodyMap';

interface AnalysisResultCardProps {
  result: AnalysisResult;
  lang: Language;
  personalization: PersonalizationParams;
  onChangePersonalization: (next: PersonalizationParams) => void;
  onResetPersonalization: () => void;
  onSelectZone: (zone: AnalysisResult['injury']['bodyZone']) => void;
}

const POSITION_KEYS: PositionKey[] = [
  'goalkeeper',
  'defender',
  'midfielder',
  'winger',
  'striker',
];

const HISTORY_KEYS: PriorHistoryLevel[] = ['none', 'once', 'recurring'];
const FIXTURE_KEYS: FixtureDensity[] = ['normal', 'congested'];

export const AnalysisResultCard: React.FC<AnalysisResultCardProps> = ({
  result,
  lang,
  personalization,
  onChangePersonalization,
  onResetPersonalization,
  onSelectZone,
}) => {
  const [copied, setCopied] = useState(false);
  const t = UI_TEXT[lang];
  const { injury } = result;
  const isMandatorySurgery =
    injury.id === 'acl-tear' || injury.id === 'achilles-rupture';

  const updateField = <K extends keyof PersonalizationParams>(
    key: K,
    value: PersonalizationParams[K]
  ) => {
    onChangePersonalization({ ...personalization, [key]: value });
  };

  const handleCopyCard = () => {
    const header = result.detectedPlayer
      ? `⚽ ${result.detectedPlayer} — ${injury.name[lang]}`
      : `🩺 ${injury.name[lang]}`;

    const factorsText =
      result.appliedFactors.length > 0
        ? `⚙️ ${result.appliedFactors.map((f) => f.label[lang]).join(' · ')}`
        : null;

    const shareText = [
      header,
      `📍 ${BODY_ZONE_LABELS[injury.bodyZone][lang]} | ${SEVERITY_LABELS[injury.severity][lang]} | ${POSITION_LABELS[personalization.position][lang]} (${personalization.age})`,
      `⏱️ ${t.resultEstimatedReturn}: ${result.minWeeks}–${result.maxWeeks} ${t.resultWeeks} (${result.returnDateRange.start} – ${result.returnDateRange.end})`,
      `🏟️ ${t.resultMatchesMissed}: ~${result.estimatedMatchesMissed[0]}–${result.estimatedMatchesMissed[1]} ${t.resultMatchesUnit}`,
      factorsText,
      `📝 ${injury.summary[lang]}`,
      `— PitchMed`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(shareText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  return (
    <div className="analysis-card animate-fade-in">
      {/* Top Header Strip */}
      <div className="analysis-header">
        <div className="analysis-title-group">
          <div className="badge-row">
            <span className={`severity-pill severity-${injury.severity}`}>
              {SEVERITY_LABELS[injury.severity][lang]}
            </span>
            <span className="zone-pill">
              {BODY_ZONE_LABELS[injury.bodyZone][lang]}
            </span>
            {result.detectedGrade && (
              <span className="grade-pill">
                {t.resultGradeBadge} {result.detectedGrade}
              </span>
            )}
            {result.surgeryDetected && (
              <span className="surgery-pill">
                <Stethoscope size={13} />
                {t.resultSurgeryBadge}
              </span>
            )}
          </div>

          <h2 className="analysis-heading">
            {result.detectedPlayer ? (
              <>
                <span className="player-highlight">{result.detectedPlayer}</span>
                <span className="heading-sep">•</span>
                {injury.name[lang]}
              </>
            ) : (
              injury.name[lang]
            )}
          </h2>
          <p className="medical-term-code">{injury.medicalTerm}</p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className="copy-card-btn"
            onClick={() =>
              downloadPitchMedPngCard({
                lang,
                player: null,
                analysis: result,
                workload: null,
              })
            }
            type="button"
          >
            <Download size={16} />
            <span>{lang === 'tr' ? 'PNG İndir' : 'Export PNG'}</span>
          </button>

          <button className="copy-card-btn" onClick={handleCopyCard} type="button">
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? t.copiedBtn : t.copyCardBtn}</span>
          </button>
        </div>
      </div>

      {/* Key Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-box metric-primary">
          <div className="metric-label">
            <Clock size={15} />
            <span>{t.resultEstimatedReturn}</span>
          </div>
          <div className="metric-value mono">
            {result.minWeeks}–{result.maxWeeks}{' '}
            <span className="metric-unit">{t.resultWeeks}</span>
          </div>
          {result.elapsedDays > 0 && (
            <div className="metric-sub-info mono">
              {t.calcElapsedPrefix}: {result.elapsedDays} {t.calcDaysUnit} •{' '}
              {result.remainingWeeks[1] === 0
                ? t.calcReadyNow
                : `${t.calcRemainingPrefix}: ${result.remainingWeeks[0]}–${result.remainingWeeks[1]} ${t.resultWeeks}`}
            </div>
          )}
        </div>

        <div className="metric-box">
          <div className="metric-label">
            <Calendar size={15} />
            <span>{t.resultTargetWindow}</span>
          </div>
          <div className="metric-value metric-date mono">
            {result.returnDateRange.start} – {result.returnDateRange.end}
          </div>
          {result.elapsedDays > 0 && (
            <div className="elapsed-bar-wrap">
              <div className="progress-track">
                <div
                  className="progress-fill progress-emerald"
                  style={{ width: `${result.progressPercent}%` }}
                />
              </div>
              <span className="elapsed-pct mono">{result.progressPercent}%</span>
            </div>
          )}
        </div>

        <div className="metric-box">
          <div className="metric-label">
            <Activity size={15} />
            <span>{t.resultMatchesMissed}</span>
          </div>
          <div className="metric-value mono">
            ~{result.estimatedMatchesMissed[0]}–{result.estimatedMatchesMissed[1]}{' '}
            <span className="metric-unit">{t.resultMatchesUnit}</span>
          </div>
          <div className="metric-sub-info">
            {FIXTURE_LABELS[personalization.fixtureDensity][lang]}
          </div>
        </div>
      </div>

      {/* Personalized Return-to-Play Calculator Panel */}
      <div className="calc-panel">
        <div className="calc-header">
          <div className="calc-title-row">
            <div className="calc-icon-badge">
              <SlidersHorizontal size={16} />
            </div>
            <div>
              <h3>{t.calcTitle}</h3>
              <p>{t.calcSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            className="calc-reset-btn"
            onClick={onResetPersonalization}
          >
            <RotateCcw size={13} />
            <span>{t.calcReset}</span>
          </button>
        </div>

        <div className="calc-grid">
          {/* Age Slider */}
          <div className="calc-field">
            <div className="calc-field-label">
              <span>{t.calcAgeLabel}</span>
              <span className="calc-age-value mono">{personalization.age}</span>
            </div>
            <input
              type="range"
              min={17}
              max={40}
              value={personalization.age}
              onChange={(e) => updateField('age', Number(e.target.value))}
              className="calc-slider"
            />
            <div className="calc-slider-scale mono">
              <span>17</span>
              <span>26</span>
              <span>33</span>
              <span>40</span>
            </div>
          </div>

          {/* Injury Date */}
          <div className="calc-field">
            <label className="calc-field-label" htmlFor="injury-date-input">
              <span>{t.calcDateLabel}</span>
            </label>
            <input
              id="injury-date-input"
              type="date"
              value={personalization.injuryDate}
              onChange={(e) => updateField('injuryDate', e.target.value)}
              className="calc-date-input mono"
            />
          </div>

          {/* Position Pills */}
          <div className="calc-field calc-field-wide">
            <div className="calc-field-label">
              <span>{t.calcPositionLabel}</span>
            </div>
            <div className="calc-pill-group">
              {POSITION_KEYS.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  className={`calc-pill ${
                    personalization.position === pos ? 'active' : ''
                  }`}
                  onClick={() => updateField('position', pos)}
                >
                  {POSITION_LABELS[pos][lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Prior History */}
          <div className="calc-field">
            <div className="calc-field-label">
              <span>{t.calcHistoryLabel}</span>
            </div>
            <div className="calc-pill-group">
              {HISTORY_KEYS.map((hist) => (
                <button
                  key={hist}
                  type="button"
                  className={`calc-pill ${
                    personalization.priorHistory === hist ? 'active' : ''
                  }`}
                  onClick={() => updateField('priorHistory', hist)}
                >
                  {HISTORY_LABELS[hist][lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Fixture Density */}
          <div className="calc-field">
            <div className="calc-field-label">
              <span>{t.calcFixtureLabel}</span>
            </div>
            <div className="calc-pill-group">
              {FIXTURE_KEYS.map((fx) => (
                <button
                  key={fx}
                  type="button"
                  className={`calc-pill ${
                    personalization.fixtureDensity === fx ? 'active' : ''
                  }`}
                  onClick={() => updateField('fixtureDensity', fx)}
                >
                  {FIXTURE_LABELS[fx][lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Conditional Grade Selector */}
          {injury.gradeMultipliers && (
            <div className="calc-field">
              <div className="calc-field-label">
                <span>{t.calcGradeLabel}</span>
              </div>
              <div className="calc-pill-group">
                {([1, 2, 3] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`calc-pill ${
                      personalization.grade === g ? 'active' : ''
                    }`}
                    onClick={() =>
                      updateField(
                        'grade',
                        personalization.grade === g ? null : g
                      )
                    }
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Surgery Toggle (when optional) */}
          {!isMandatorySurgery && (
            <div className="calc-field">
              <div className="calc-field-label">
                <span>{t.calcSurgeryLabel}</span>
              </div>
              <div className="calc-pill-group">
                <button
                  type="button"
                  className={`calc-pill ${!personalization.surgery ? 'active' : ''}`}
                  onClick={() => updateField('surgery', false)}
                >
                  {t.calcSurgeryNo}
                </button>
                <button
                  type="button"
                  className={`calc-pill ${personalization.surgery ? 'active' : ''}`}
                  onClick={() => updateField('surgery', true)}
                >
                  {t.calcSurgeryYes}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Transparent Active Modifiers Row */}
        <div className="factors-bar">
          <span className="factors-label">{t.calcFactorsLabel}</span>
          {result.appliedFactors.length === 0 ? (
            <span className="factor-chip factor-neutral">{t.calcBaselineOnly}</span>
          ) : (
            <div className="factors-chips">
              {result.appliedFactors.map((factor, idx) => (
                <span key={idx} className={`factor-chip factor-${factor.tone}`}>
                  {factor.label[lang]}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Visual + Explanation Grid */}
      <div className="analysis-body-grid">
        {/* Left: Mini Interactive Anatomy Spotlight */}
        <div className="anatomy-spotlight">
          <BodyMap
            lang={lang}
            selectedZone={injury.bodyZone}
            onSelectZone={onSelectZone}
            highlightedSeverity={injury.severity}
            compact
          />
          <div className="recurrence-box">
            <div className="recurrence-header">
              <span className="recurrence-title">
                <TrendingUp size={14} />
                {t.resultRecurrenceRisk}
              </span>
              <span className="recurrence-pct mono">
                {result.adjustedRecurrenceRisk}%
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill risk-${
                  result.adjustedRecurrenceRisk >= 65
                    ? 'high'
                    : result.adjustedRecurrenceRisk >= 45
                    ? 'med'
                    : 'low'
                }`}
                style={{ width: `${result.adjustedRecurrenceRisk}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Plain-Language Breakdown + Recovery Roadmap */}
        <div className="analysis-details">
          <div className="detail-block">
            <h3>
              <Stethoscope size={16} />
              {t.resultWhatHappened}
            </h3>
            <p>{injury.summary[lang]}</p>
          </div>

          <div className="detail-two-col">
            <div className="detail-subcard">
              <h4>
                <Activity size={15} />
                {t.resultPitchMechanism}
              </h4>
              <p>{injury.howItHappens[lang]}</p>
            </div>
            <div className="detail-subcard detail-warn">
              <h4>
                <ShieldAlert size={15} />
                {t.resultWatchouts}
              </h4>
              <p>{injury.watchouts[lang]}</p>
            </div>
          </div>

          {/* 4-Stage Recovery Roadmap */}
          <div className="roadmap-section">
            <h3>
              <AlertTriangle size={16} />
              {t.resultRoadmap}
            </h3>
            <div className="roadmap-bar">
              {injury.phases.map((phase, idx) => (
                <div
                  key={idx}
                  className={`roadmap-segment seg-${idx + 1}`}
                  style={{ width: `${phase.percentOfTotal}%` }}
                  title={phase.name[lang]}
                />
              ))}
            </div>
            <div className="roadmap-grid">
              {injury.phases.map((phase, idx) => (
                <div key={idx} className="roadmap-step">
                  <div className="step-top">
                    <span className={`step-dot dot-${idx + 1}`}>{idx + 1}</span>
                    <span className="step-duration mono">{phase.durationLabel[lang]}</span>
                  </div>
                  <div className="step-name">{phase.name[lang]}</div>
                  <p className="step-desc">{phase.description[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
