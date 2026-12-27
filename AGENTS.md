# Expense app: rules for every agent

Two agents build this project: Gemini (in Antigravity) and Claude (in Claude Code).

## Before you start
1. Read `docs/PLAN.md` and find the current phase.
2. Read `docs/HANDOFF.md` to see what the other agent did.
3. Work only on your phase.

## Stack
Expo (React Native), TypeScript strict, Expo Router, AsyncStorage, Reanimated.
Use `npx expo install` for packages so versions match the SDK. Check the versioned docs (https://docs.expo.dev/versions/v58.0.0/) before using an API.
Checks: `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor`, `npm test`.
Publish the web version: `./scripts/deploy-web.sh`.

## Design
- Source of truth: Figma file `wAAMPOUyFkV1KGGU7SZnY5`. Local copy: `docs/design/`.
- Colors, spacing, radius and type come from the theme. No hardcoded values in screens or components.
- Interface icons (`src/components/icon.tsx`): Hugeicons free set, stroke 1.5, for the ones the user chose (chevron down, calendar, search, settings); Figma icons for the rest. Import each Hugeicon by its own path. Only category icons are emoji (`src/components/category-icon.tsx`). User's decision.
- Categories have no colors. In the Inicio bars all corners are rounded, the emoji and the amount under it sit at the foot of the bar, no category name, and no container around the bar. Bar height compares categories with each other. User's decision.
- Glass is only for the main controls: `IconButton`, `Pill` (list, date, frequency) and the expense/income switches; the green primary buttons keep their glow. Cards, chips, keypad and fields are flat. Bars are dark grey. User's decision.
- Amounts show their decimals smaller than the whole part (`src/components/amount.tsx`). User's decision.
- Screen edges use `screenMargin` from the theme (24 at the sides, 20 above, 32 below or 24 under a fixed footer). Horizontal lists scroll to the edge. User's decision.
- Green is only for the main action and income. Selection uses `colors.bgSelected`.
- Dark mode only. UI text is in Spanish. Default currency is BOB.

## Motion
- Curves and the `transition()` helper are in `src/motion.ts`. UI animations stay under 300ms and use ease-out. Respect reduced motion.
- Do not animate things used all day, such as the keypad or tabs.

## Code
- Money is stored as integer cents, never as a float.
- Reuse existing components before creating new ones.
- No API keys or secrets inside the app or in git.

## Skills
- Both agents: `impeccable` (design), `emil-design-eng` and `animate-expo` (motion), `expo-*` (framework).
- `design-taste-frontend` is for a possible landing page. Do not use it for the app.

## Finishing a phase
1. Type check, lint and tests pass.
2. Commit.
3. Add an entry to `docs/HANDOFF.md`: what was done, what was skipped, known problems, next step.
