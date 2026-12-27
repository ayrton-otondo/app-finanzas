# Handoff log

Newest entry first.

## Wider screen margins (Claude)
- `screenMargin` in the theme: 24 at the sides (was 16) and 20 above (was 8), on every screen, the bottom buttons and the toast.
- Below: 32 under the floating buttons (was 16), 24 under Guardar (was 12) and under sheets (was 16), all on top of the safe area.

## Rounded bars and smaller decimals (Claude)
- `CategoryBar`: all corners rounded; emoji and amount stay at the foot while the bar grows behind them.
- `Amount` draws smaller decimals in the balance, the switch, the bars, the lists and the form. Sentences in Configuración keep normal decimals.

## Emoji and amount inside the bars (Claude)
- `CategoryBar`: no name text, emoji inside the bar and the amount under it. The name is still in the accessibility label.
- Bars go from 60 to 144 px so both always fit. The 60 px base means heights show the order and the gap, not exact proportions.

## Import from MonAI (Claude)
- "Importar CSV" also reads MonAI exports, several files at once. Each file becomes a list named after it. The sign gives the kind, dates move from UTC to the file's time zone, and category emoji are kept. BOL and BOB are both treated as bolivianos.
- Importing the same file again adds nothing. After an import, Inicio opens the list with the most new entries.
- Inicio draws 45 days and then "Ver más"; categories used only in other lists stay out of the bars; the period sheet reaches the oldest entry.
- MonAI recurrences are imported as plain entries, so they are not created again each month.
- The user's real files are private. Never commit them: this repository is public.

## Installable web app (Claude)
- The user has an iPhone and installs the web version from Safari (Compartir > Agregar a inicio). A native build (Apple Developer account, TestFlight) is for later, when the app scales.
- `scripts/build-web.sh` builds the web version and runs `scripts/pwa.mjs`, which adds the head tags and writes the service worker from `scripts/sw-template.js`. Manifest and icons are in `public/`. The dev server has no service worker.
- Updates: each open asks the network for the newest page (3 seconds at most, then the saved one). Data stays in the phone, separate from Safari.
- New app icon (three bars) in place of the Expo one; `assets/expo.icon` was removed.
- Fixed: CSV export and import did not work on the web (`src/utils/csv-io.web.ts`).
- Checked in Chrome: installable, opens offline, updates, CSV both ways, main flow. Not checked: a real iPhone.

## UX review, stages 1 to 3, and flat surfaces (Claude)
- Feedback: toast after saving or deleting (`src/components/toast.tsx`), undo for deletes, and Inicio moves its filters to show a new entry. Leaving the form with changes asks first, also with the back button (`usePreventRemove`).
- Form: amount first, no preselected category, most used categories first, "Etiqueta" chip, keypad and Guardar fixed at the bottom.
- Inicio: the switch shows only dots and amounts (the user removed its titles; both sides of a switch use `GlassThumb`), period arrows, comparison with the previous period (same number of days when the period is unfinished), lower bars with names sorted by amount.
- Style: glass only on the round buttons, the pills and the expense/income switches, lighter muted grey, neutral selection.
- Checked: browser flow test, and that the keypad fits at 375x667 and 320x568. Not checked: a real phone, a screen reader.
- Known: on short phones the date, frequency and list pills need a small scroll. The category and list forms in Configuración do not ask before discarding.
- Fixed: on the web, screens were downloaded on first tap, which left a black screen on a slow connection. `asyncRoutes` is now off in `app.json`.
- Next: feedback from the user.

## Neutral category bars (Claude)
- Done: categories have no color (field, picker and theme list removed). Bars are neutral, without a container, and their height is relative to the highest category. The + button is 48 px like the others.
- From 80% of a budget, only the number turns amber. The bar height no longer shows budget progress; that is in Configuración > Presupuestos.
- Not checked: a real phone.
- Next: waiting for the user on the UX review stages and on moving the remaining icons to Hugeicons.

## Outfit type (Claude)
- Done: Outfit for the total, the amount, the keypad and the titles. Long numbers shrink instead of being cut (`fitNumber`).
- Next: the UX review stages agreed with the user (feedback and undo first, then the entry form, then Inicio).

## Micro animations (Claude)
- Added: sheets slide and fade, category bars grow from the bottom, chips and stat pills cross-fade, the sign toggle slides, the total fades when it changes, day groups fade in, the amount shakes when saving without one, haptics on save (not on web).
- Checked in the browser: bar growth, sheet in and out, pill fade. Not checked: feel and haptics on a real phone.
- Small difference from Figma: a selected chip now has the glass layer fading out, so it looks the same at rest.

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
