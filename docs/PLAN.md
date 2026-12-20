# Construction plan: expense app

A text-only expense tracker (MVP), dark mode, Spanish UI, liquid glass style, green primary color.
Design: https://www.figma.com/design/wAAMPOUyFkV1KGGU7SZnY5/

## What is designed

| Area | Status in Figma |
|---|---|
| Inicio, Registrar gasto, Configuración | Designed |
| Editar y borrar | Not designed |
| Configuración sub-screens, pickers, search, calendar, empty and error states | Not designed |

## Phases

| # | Phase | Builder | Reviewer |
|---|---|---|---|
| 1 | Foundation and components (done) | Claude | |
| 2 | Data and logic | Claude | |
| 3 | Inicio | Claude | |
| 4 | Registrar gasto | Claude | |
| 5 | Editar y borrar | To decide | The other |
| 6 | Configuración | To decide | The other |
| 7 | AI suggestion, recurring, currency conversion | To decide | The other |
| 8 | Polish and release | To decide | The other |

Claude builds the base and the main screens. Gemini (Helium High) takes small tasks, each written with the files to touch and how to know it is done, and Claude reviews them. One agent works at a time.

### Phase 1: foundation and components (done)
1. `git init`. Create the Expo app with TypeScript and Expo Router in this folder. The folder is not empty: create the app in a temporary subfolder and move it up without overwriting `AGENTS.md`, `CLAUDE.md`, `docs/`, `.claude/`, `.agents/` or `skills-lock.json`. Use a Node LTS version (this machine has Node 25, which is not LTS).
2. Theme from `docs/design/tokens.md`. Load Nunito.
3. Export the 27 icons from Figma (node `2:3`) as SVG.
4. Build these components (page "02 · Componentes", node `1:144`):

| Component | Node | Variants |
|---|---|---|
| GlassSurface | (effects) | regular, strong |
| IconButton | 3:7 | |
| Pill | 3:12 | |
| Button | 3:21 | primary, glass |
| Chip | 3:40 | selected or not |
| StatPill | 3:53 | expense or income, active or not |
| TransactionRow | 3:59 | |
| SettingsRow | 3:71 | |
| KeypadKey | 3:86, 3:88 | digit, backspace |
| CategoryBar | 3:94 | |

5. A temporary gallery screen showing every component and variant.

**Done when:** the app opens on a real phone, the gallery matches `docs/design/components.png`, type check and lint pass, and the commit and handoff entry exist. No database and no real screens in this phase.

Glass effect: check what the current Expo SDK offers. Native liquid glass is only on recent iOS, so Android and older iOS need a blur or solid fallback.

### Phase 2: data and logic
- SQLite tables: lists, categories, tags, transactions, transaction_tags, recurrences, budgets, settings.
- Totals, grouping by day, period filtering, money formatting. With unit tests.
- Seed data matching the mockups.

### Phase 3: Inicio (node `6:2`)
List selector, period and settings buttons, total, expense/income filter, category bars (tap to filter), list grouped by day, search, add button.

### Phase 4: Registrar gasto (node `6:178`)
Date, frequency and list pills; description; sign toggle; own numeric keypad; category and tag chips; save. Category and amount are entered by hand until Phase 7.

### Phase 5: Editar y borrar
Design first. Same sheet as Registrar, delete with confirmation, extra question if recurring.

### Phase 6: Configuración (node `6:343`)
Categories, budgets (alert at 80%), tags, recurring, default period, lists, currency, CSV export and import.

### Phase 7: services
- AI proposes category and amount from the description. Needs a small server so the API key is not inside the app. The app must still work without it.
- Recurring transactions.
- Automatic conversion to BOB (needs an exchange rate source).

### Phase 8: polish and release
Animations and haptics, accessibility check, stress test with long text and large numbers, app icon, builds.

## Open decisions

| Question | Suggestion | Needed by |
|---|---|---|
| What does the height of a category bar mean? The mockup fills all four the same, including those at 0. | Share of the period's expenses; share of budget if one exists | Phase 3 |
| "Total" in the mockup equals income minus expenses (4,581.07 - 20 = 4,561.07). Is that intended? | Yes, show the balance | Phase 2 |
| Sharing lists needs accounts and a server. | Leave out of the MVP | Phase 6 |
| Which AI service? | Decide later | Phase 7 |
