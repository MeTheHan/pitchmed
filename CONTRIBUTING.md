# Contributing to PitchMed

Thank you for your interest in improving **PitchMed**! Contributions of all kinds are welcome—whether you want to add new football injuries, refine sports-medicine recovery ranges, improve TR/EN translations, or enhance the SVG anatomy map.

## Getting Started

1. Fork the repository on GitHub.
2. Clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/pitchmed.git
   cd pitchmed
   npm install
   ```
3. Start the local dev server:
   ```bash
   npm run dev
   ```

## Where to Contribute

- **Injury Encyclopedia (`src/data/injuries.ts`)**: Add new football injuries with accurate bilingual (`tr` & `en`) summaries, pitch mechanisms, watchouts, 4-stage recovery phases, and parser keywords.
- **Reference Player Cases (`src/data/players.ts`)**: Add or update reference football injury profiles.
- **Return-to-Play Engine (`src/utils/analyzer.ts`)**: Improve bilingual query parsing or refine sports-science multiplier transparency.
- **Interactive Anatomy (`src/components/BodyMap.tsx`)**: Enhance anatomical SVG fidelity or add new clickable zones.
- **Localization (`src/data/i18n.ts`)**: Keep Turkish and English strings consistent and natural.

## Pull Request Checklist

- [ ] Run `npm run build` and verify zero TypeScript or Vite bundling errors.
- [ ] Run `npm run lint` to ensure clean code style.
- [ ] Verify both **TR** and **EN** modes in the UI.
- [ ] Keep all features 100% client-side and zero-cost (no paid API keys required).
- [ ] Include a brief description of your changes and screenshots for UI updates.
