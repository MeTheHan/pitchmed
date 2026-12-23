import { BODY_ZONE_LABELS, SEVERITY_LABELS } from '../data/i18n';
import type { LivePlayerProfile } from '../services/espnApi';
import type { AnalysisResult, Language } from '../types/injury';
import type { WorkloadAssessment } from './workload';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = text.split(/\s+/);
  let line = '';
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount++;
      if (lineCount >= maxLines - 1) {
        let rest = [line, ...words.slice(i + 1)].join(' ');
        while (ctx.measureText(`${rest}…`).width > maxWidth && rest.length > 4) {
          rest = rest.slice(0, -1);
        }
        ctx.fillText(`${rest}…`, x, y + lineCount * lineHeight);
        return;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
}

export function downloadPitchMedPngCard(options: {
  lang: Language;
  player: LivePlayerProfile | null;
  analysis: AnalysisResult | null;
  workload: WorkloadAssessment | null;
}) {
  const { lang, player, analysis, workload } = options;
  const isTr = lang === 'tr';

  const W = 1200;
  const H = 675;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#060a10');
  bgGrad.addColorStop(0.55, '#0e1624');
  bgGrad.addColorStop(1, '#08121b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle top-right emerald aura
  const aura = ctx.createRadialGradient(980, 90, 20, 980, 90, 420);
  aura.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
  aura.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // Outer card border
  roundRect(ctx, 28, 28, W - 56, H - 56, 26);
  ctx.fillStyle = 'rgba(14, 20, 31, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brand Header
  roundRect(ctx, 64, 62, 42, 42, 11);
  ctx.fillStyle = '#10b981';
  ctx.fill();
  ctx.fillStyle = '#04130d';
  ctx.font = '800 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('+', 77, 91);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 28px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('Pitch', 118, 93);
  ctx.fillStyle = '#10b981';
  ctx.fillText('Med', 188, 93);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 16px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = 'right';
  ctx.fillText('LIVE FOOTBALL INJURY INTELLIGENCE', W - 64, 89);
  ctx.textAlign = 'left';

  // Divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, 124);
  ctx.lineTo(W - 64, 124);
  ctx.stroke();

  // Main Subject Title
  const titleName =
    player?.displayName ??
    analysis?.detectedPlayer ??
    analysis?.injury.name[lang] ??
    'PitchMed Report';

  const subtitle = player
    ? `${player.teamName} • ${player.leagueName} • ${player.positionLabel}${
        player.age ? ` • ${player.age} ${isTr ? 'yaş' : 'yrs'}` : ''
      }`
    : analysis
    ? `${BODY_ZONE_LABELS[analysis.injury.bodyZone][lang]} • ${analysis.injury.medicalTerm}`
    : '';

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 46px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(titleName, 64, 192);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(subtitle, 64, 228);

  // Status Pill (top right of subject)
  const statusInfo = analysis
    ? {
        text: SEVERITY_LABELS[analysis.injury.severity][lang].toUpperCase(),
        bg:
          analysis.injury.severity === 'critical'
            ? 'rgba(239, 68, 68, 0.22)'
            : analysis.injury.severity === 'high'
            ? 'rgba(249, 115, 22, 0.22)'
            : 'rgba(245, 158, 11, 0.22)',
        fg:
          analysis.injury.severity === 'critical'
            ? '#f87171'
            : analysis.injury.severity === 'high'
            ? '#fb923c'
            : '#fbbf24',
      }
    : player?.fitnessStatus === 'injured'
    ? {
        text: isTr ? 'SAKAT — KADRO DIŞI' : 'INJURED — OUT',
        bg: 'rgba(239, 68, 68, 0.22)',
        fg: '#f87171',
      }
    : player?.fitnessStatus === 'doubtful'
    ? {
        text: isTr ? 'ŞÜPHELİ — TAKİPTE' : 'DOUBTFUL',
        bg: 'rgba(245, 158, 11, 0.22)',
        fg: '#fbbf24',
      }
    : {
        text: isTr ? 'SAĞLAM — OYNAMAYA HAZIR' : 'FIT — AVAILABLE',
        bg: 'rgba(16, 185, 129, 0.2)',
        fg: '#34d399',
      };

  ctx.font = '800 16px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  const badgeW = ctx.measureText(statusInfo.text).width + 44;
  roundRect(ctx, W - 64 - badgeW, 156, badgeW, 42, 21);
  ctx.fillStyle = statusInfo.bg;
  ctx.fill();
  ctx.strokeStyle = statusInfo.fg;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = statusInfo.fg;
  ctx.fillText(statusInfo.text, W - 64 - badgeW + 22, 183);

  // Metric Boxes (3 columns)
  const boxY = 266;
  const boxH = 136;
  const boxW = 342;
  const gap = 23;

  const boxes = analysis
    ? [
        {
          label: isTr ? 'TAHMİNİ DÖNÜŞ SÜRESİ' : 'EST. RETURN TIMELINE',
          value: `${analysis.minWeeks}–${analysis.maxWeeks} ${
            isTr ? 'Hafta' : 'Weeks'
          }`,
          sub: `${analysis.returnDateRange.start} – ${analysis.returnDateRange.end}`,
          accent: '#10b981',
        },
        {
          label: isTr ? 'KAÇIRILABİLECEK MAÇ' : 'EST. MATCHES MISSED',
          value: `~${analysis.estimatedMatchesMissed[0]}–${analysis.estimatedMatchesMissed[1]}`,
          sub: isTr ? 'ortalama maç sayısı' : 'estimated matches',
          accent: '#38bdf8',
        },
        {
          label: isTr ? 'NÜKS (TEKRAR) RİSKİ' : 'RE-INJURY RISK',
          value: `${analysis.adjustedRecurrenceRisk}%`,
          sub: BODY_ZONE_LABELS[analysis.injury.bodyZone][lang],
          accent: '#f59e0b',
        },
      ]
    : [
        {
          label: isTr ? 'SAĞLIK DURUMU' : 'FITNESS STATUS',
          value:
            player?.fitnessStatus === 'fit'
              ? isTr
                ? 'Hazır'
                : 'Fit'
              : player?.fitnessStatus === 'doubtful'
              ? isTr
                ? 'Şüpheli'
                : 'Doubtful'
              : isTr
              ? 'Sakat'
              : 'Injured',
          sub: player?.teamName ?? '',
          accent: '#10b981',
        },
        {
          label: isTr ? 'YORGUNLUK / YÜK SKORU' : 'WORKLOAD FATIGUE SCORE',
          value: workload ? `${workload.score} / 100` : '—',
          sub: workload
            ? `${workload.label[lang]} (~${workload.totalMinutes} dk)`
            : isTr
            ? 'Son maç verisi'
            : 'Recent match load',
          accent: '#38bdf8',
        },
        {
          label: isTr ? 'SIRADAKİ MAÇ' : 'NEXT MATCH',
          value: player?.nextMatch
            ? player.nextMatch.league || 'Match'
            : '—',
          sub: player?.nextMatch?.name ?? (isTr ? 'Fikstür yok' : 'No fixture'),
          accent: '#f59e0b',
        },
      ];

  boxes.forEach((b, idx) => {
    const x = 64 + idx * (boxW + gap);
    roundRect(ctx, x, boxY, boxW, boxH, 16);
    ctx.fillStyle = '#141d2b';
    ctx.fill();
    ctx.strokeStyle =
      idx === 0 ? 'rgba(16, 185, 129, 0.45)' : 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(b.label, x + 22, boxY + 34);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 34px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillText(b.value, x + 22, boxY + 84);

    ctx.fillStyle = b.accent;
    ctx.font = '600 15px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    wrapText(ctx, b.sub, x + 22, boxY + 114, boxW - 44, 18, 1);
  });

  // Bottom Detail Strip (Injury Summary + 4-stage bar OR Workload Insight)
  const stripY = 428;
  roundRect(ctx, 64, stripY, W - 128, 148, 16);
  ctx.fillStyle = '#101826';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (analysis) {
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 15px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillText(analysis.injury.name[lang], 88, stripY + 34);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 17px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    wrapText(ctx, analysis.injury.summary[lang], 88, stripY + 64, W - 176, 24, 2);

    // 4-stage Recovery Roadmap Bar
    const barW = W - 176;
    const barY = stripY + 114;
    const colors = ['#ef4444', '#f59e0b', '#38bdf8', '#10b981'];
    let curX = 88;
    analysis.injury.phases.forEach((ph, i) => {
      const segW = Math.max(40, (barW * ph.percentOfTotal) / 100 - 6);
      roundRect(ctx, curX, barY, segW, 12, 6);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      curX += segW + 6;
    });
  } else {
    const infoTitle = isTr ? 'CANLI DURUM ÖZETİ' : 'LIVE STATUS SUMMARY';
    const infoBody =
      player?.injuryHeadline ??
      workload?.insight[lang] ??
      player?.statusReason[lang] ??
      '';
    ctx.fillStyle = '#34d399';
    ctx.font = '700 14px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(infoTitle, 88, stripY + 38);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    wrapText(ctx, infoBody, 88, stripY + 78, W - 176, 28, 2);
  }

  // Footer Watermark + Idea Credit
  ctx.fillStyle = '#64748b';
  ctx.font = '600 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('methehan.github.io/pitchmed', 64, H - 52);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 14px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(
    isTr
      ? 'Fikir: Ahmet Emre Tek • %100 Ücretsiz Spor Sakatlık Platformu'
      : 'Idea: Ahmet Emre Tek • 100% Free Football Injury Intelligence',
    W - 64,
    H - 52
  );

  // Trigger Download
  const slug = titleName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const link = document.createElement('a');
  link.download = `pitchmed-${slug || 'report'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
