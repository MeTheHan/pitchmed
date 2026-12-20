<div align="center">

<img src="./assets/header.svg" alt="PitchMed — Football Injury & Return-to-Play Intelligence" width="100%" />

<br />

<a href="https://methehan.github.io/pitchmed/">
  <img src="https://img.shields.io/badge/LAUNCH_LIVE_APP-PitchMed-10b981?style=for-the-badge&logo=vercel&logoColor=04130d" alt="Launch Live App" height="36" />
</a>

<br /><br />

[![GitHub Stars](https://img.shields.io/github/stars/MeTheHan/pitchmed?style=flat-square&logo=github&color=10b981)](https://github.com/MeTheHan/pitchmed/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/MeTheHan/pitchmed?style=flat-square&logo=github&color=38bdf8)](https://github.com/MeTheHan/pitchmed/network/members)
[![License: MIT](https://img.shields.io/github/license/MeTheHan/pitchmed?style=flat-square&color=f59e0b)](./LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=070b11)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Zero Cost](https://img.shields.io/badge/Cost-100%25%20Free-10b981?style=flat-square)](https://methehan.github.io/pitchmed/)

<p>
  <a href="#-see-it-in-action">Demo</a> •
  <a href="#-why-pitchmed">Why PitchMed?</a> •
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-acknowledgments">Credits</a>
</p>

</div>

---

<div align="center">
  <a href="https://methehan.github.io/pitchmed/">
    <img src="./assets/hero-banner.svg" alt="PitchMed Dashboard Showcase" width="100%" />
  </a>
</div>

## 🎬 See It In Action

<div align="center">
  <img src="./assets/demo.gif" alt="PitchMed Interactive Workflow Demo" width="100%" />
</div>

> **From headline to clarity in 2 seconds:** Type a player injury or club statement in Turkish or English → PitchMed identifies the injury, grade, and surgery factor, lights up the anatomical body map, and recalculates the return-to-play timeline live by age, position, injury date, and prior history.

---

## 🎯 Why PitchMed?

When a star footballer goes down, fans immediately ask two questions: **"What does this medical term actually mean?"** and **"When will they be back on the pitch?"** Existing football trackers only show a dry one-line label, while medical sites aren't built for football timelines.

| Capability | PitchMed | Transfermarkt / FotMob | Generic Medical Sites |
| :--- | :---: | :---: | :---: |
| **Plain-Language Football Injury Summary** | ✅ TR & EN | ❌ Label only | ⚠️ Dense jargon |
| **Interactive SVG Anatomical Body Map** | ✅ 8 clickable zones | ❌ None | ⚠️ Static images |
| **Personalized RTP Calculator (Age, Position, History)** | ✅ Real-time sliders | ❌ Static estimate | ❌ None |
| **4-Stage Football Recovery Roadmap** | ✅ Rest → Physio → Pitch → Squad | ❌ None | ❌ Generic rehab |
| **Elapsed vs. Remaining Progress & Matches Missed** | ✅ Fixture-aware | ⚠️ Basic dates | ❌ None |
| **100% Client-Side & Zero-Cost Hosting** | ✅ GitHub Pages / Static | ❌ Proprietary | ❌ Ad-heavy |

---

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🩺 Bilingual Smart Injury Parser (TR / EN)</h3>
      <p>
        Paste a club update or type queries like <code>"Osimhen grade 2 hamstring"</code>, <code>"Icardi ön çapraz bağ yırtığı"</code>, or <code>"Rodri ACL tear"</code>. PitchMed extracts the player name, injury profile, severity grade (Grade 1–3), and surgical factor with zero external API calls.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>🧬 Interactive SVG Anatomy & Encyclopedia</h3>
      <p>
        Explore <strong>8 anatomical regions</strong> (Head, Shoulder, Groin, Quadriceps, Hamstring, Knee, Calf/Achilles, Ankle/Foot) and <strong>12 detailed football injury profiles</strong> with pitch mechanisms, watchouts, and pulsing radar hotspots.
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🎚️ Personalized Return-to-Play Calculator</h3>
      <p>
        Fine-tune forecasts using <strong>Player Age (17–40)</strong>, <strong>Position biomechanical load</strong> (Goalkeeper, Center-Back, Midfielder, Winger/Fullback, Striker), <strong>Prior Same-Area History</strong>, <strong>Injury Date</strong>, and <strong>Fixture Density</strong>—with transparent modifier chips and live elapsed/remaining progress.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>📋 Reference Cases & One-Click Share Card</h3>
      <p>
        Browse searchable reference profiles from the Süper Lig, Premier League, and La Liga. Clicking any player auto-loads their age, position, and injury date into the calculator, and the <strong>Copy Shareable Card</strong> button formats a ready-to-post summary for X or WhatsApp.
      </p>
    </td>
  </tr>
</table>

---

## 🏗️ Architecture

PitchMed runs **100% client-side** in the browser—no backend server, no database, and no paid API keys required.

```mermaid
flowchart TD
    A["User Input / Player Card / Body Map Click"] --> B["Bilingual Query Parser (src/utils/analyzer.ts)"]
    B --> C["Injury Encyclopedia (src/data/injuries.ts)"]
    D["Personalized Controls (Age, Position, Date, History, Fixture)"] --> E["RTP Calculation Engine (buildAnalysisFromInjury)"]
    C --> E
    E --> F["AnalysisResultCard (Metrics, Modifiers & 4-Stage Roadmap)"]
    E --> G["Interactive SVG BodyMap (src/components/BodyMap.tsx)"]
    F --> H["Clipboard Shareable Summary Card"]
```

---

## 🔍 Deep Dive

<details>
<summary><strong>⚙️ Sports-Science Multipliers Reference (Exact Engine Logic)</strong></summary>

<br />

All modifiers in `src/utils/analyzer.ts` are transparent and displayed as live badges in the UI:

| Factor | Condition | Timeline Modifier | Re-injury Risk Delta |
| :--- | :--- | :---: | :---: |
| **Age** | `≤ 22` years | `-8%` | `-5%` |
| **Age** | `23 – 29` years | `0%` (Baseline) | `0%` |
| **Age** | `30 – 33` years | `+10%` | `+7%` |
| **Age** | `≥ 34` years | `+18%` | `+14%` |
| **Position** | Goalkeeper (Shoulder / Head) | `+15%` | — |
| **Position** | Goalkeeper (Hamstring / Calf) | `-8%` | — |
| **Position** | Winger / Fullback (Hamstring / Calf / Groin / Knee) | `+10%` | `+6%` |
| **Position** | Striker (Hamstring / Quad / Groin) | `+8%` | — |
| **Position** | Center-Back (Head / Ankle) | `+6%` | — |
| **Prior History** | 1 prior same-area injury | `+12%` | `+10%` |
| **Prior History** | Recurring (`2+` prior injuries) | `+22%` | `+18%` |
| **Surgery** | Optional surgery applied (e.g., Meniscus, Shoulder) | `+35%` | — |
| **Fixture Density** | Normal (`1.05–1.25` matches/wk) vs. Congested (`1.55–1.85` matches/wk) | Matches Missed | — |

</details>

<details>
<summary><strong>📚 Supported Injury Profiles & Bilingual Coverage</strong></summary>

<br />

PitchMed ships with 12 structured football injury profiles in both **Turkish** and **English** (`src/data/injuries.ts`):
1. **ACL Tear** (`Ön Çapraz Bağ Yırtığı`) — Knee
2. **Hamstring Strain / Tear** (`Arka Adale Yırtığı / Zorlanması`, Grade 1–3) — Hamstring
3. **Meniscus Tear** (`Menisküs Yırtığı`) — Knee
4. **MCL Sprain** (`Diz İç Yan Bağ Zorlanması`, Grade 1–3) — Knee
5. **Achilles Tendon Rupture** (`Aşil Tendonu Kopması`) — Calf / Achilles
6. **Groin / Adductor Strain (Pubalgia)** (`Kasık / Adduktor Zorlanması`, Grade 1–3) — Groin
7. **Ankle Ligament Sprain** (`Ayak Bileği Burkulması`, Grade 1–3) — Ankle / Foot
8. **Metatarsal Fracture** (`Ayak Tarak Kemiği Kırığı`) — Ankle / Foot
9. **Calf Strain** (`Baldır / Soleus Zorlanması`, Grade 1–3) — Calf / Achilles
10. **Quadriceps Strain / Tear** (`Ön Uyluk / Kuadriseps Zorlanması`, Grade 1–3) — Quadriceps
11. **Shoulder Dislocation / AC Joint** (`Omuz Çıkığı`) — Shoulder
12. **Concussion** (`Beyin Sarsıntısı`) — Head

</details>

<details>
<summary><strong>❓ FAQ & Medical Disclaimer</strong></summary>

<br />

- **Does PitchMed cost anything to host or run?**
  No. It builds into a static bundle (`dist/`) deployed automatically for free via GitHub Pages (`.github/workflows/deploy.yml`).
- **Are the recovery timelines official medical advice?**
  No. All timelines and personalized multipliers are general sports-medicine estimates for informational and fan-education purposes only and never replace official club medical reports or a physician's diagnosis.

</details>

---

## 🚀 Quick Start

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/MeTheHan/pitchmed.git
cd pitchmed

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

### Build & Lint

```bash
# Type-check and build production bundle
npm run build

# Preview production build locally
npm run preview

# Run linter
npm run lint
```

### Self-Hosting on GitHub Pages

1. Fork this repository.
2. In `vite.config.ts`, update `base: '/<your-repo-name>/'` if you renamed the repository.
3. Enable **Settings → Pages → Source: GitHub Actions**.
4. Push to `main` — the included [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) automatically builds and deploys your site.

---

## 🤝 Acknowledgments

> **Idea Credit:** Special thanks to **Ahmet Emre Tek** for inspiring the idea behind PitchMed—helping football fans decode injury news visually and clearly without getting lost in medical jargon.

---

## 📈 Star History

<div align="center">
  <a href="https://star-history.com/#MeTheHan/pitchmed&Date">
    <img src="https://api.star-history.com/svg?repos=MeTheHan/pitchmed&type=Date&theme=dark" alt="Star History Chart" width="100%" />
  </a>
</div>

---

<div align="center">
  <p>If PitchMed helped you decode a football injury report, consider giving the repo a ⭐!</p>
  <p>Released under the <a href="./LICENSE">MIT License</a>.</p>
</div>
