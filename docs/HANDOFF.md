# Handoff log

Newest entry first.

## Full app, first version (Claude)
- Done: Inicio, Registrar/editar/borrar, all Configuración screens, recurring entries, budgets, CSV export and import. The gallery screen was removed.
- Storage: one JSON document in AsyncStorage, not SQLite. SQLite on web needs headers that GitHub Pages cannot send.
- Checked: type check, lint, tests, expo-doctor, iOS and Android bundles, browser run of the main flows on the web build.
- Not checked: nothing has run on a real phone. CSV export and import were not run in the browser or on a phone.
- Not done: AI suggestion (needs a server), currency conversion (needs a rate source), list sharing (needs accounts).
- Screens without a Figma design (edit, delete, sheets, settings sub-screens, search, empty states) reuse the existing components.
- Next: fixes from the user's testing.

## Phase 1: foundation and components (Claude)
- Done: Expo SDK 58 app, theme (`src/theme.ts`), Nunito, 27 icons, 10 components in `src/components/`, gallery screen (`src/screens/gallery.tsx`).
- Checked: type check, lint, expo-doctor (20/20), iOS and Android bundles, web screenshot of the gallery.
- Not checked: nothing has run on a real phone or simulator.
- Differences from Figma: the ambient glow is a radial gradient, not the blurred SVG; stat dots are plain views; Android has no blur, only the translucent fill.
- To check in Phase 3: on the Inicio mockup the category bar fills and icons look different from the component page. Compare with node `6:58`.
- Note: this machine has Node 25 (not LTS).
- Next: Phase 2, data and logic.

## Planning (Claude)
- Done: plan, shared rules, design copy in `docs/design/`, skills installed. No app code yet.
- Next: Gemini starts Phase 1.
