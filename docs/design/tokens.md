# Design tokens

Source: Figma, page "01 · Foundations". Dark mode only.
https://www.figma.com/design/wAAMPOUyFkV1KGGU7SZnY5/?node-id=1-143

## Color

8-digit values are `#RRGGBBAA`.

| Token | Value |
|---|---|
| bg/app | #0a0c0e |
| bg/surface | #14171a |
| bg/surface-raised | #22262a |
| glass/fill | #ffffff14 |
| glass/fill-strong | #ffffff29 |
| glass/stroke | #ffffff3d |
| border/default | #ffffff1f |
| text/primary | #ffffff |
| text/secondary | #b3b9bf |
| text/muted | #6a7178 |
| text/on-primary | #022c1c |
| brand/primary | #32d583 |
| brand/primary-pressed | #12b76a |
| brand/primary-subtle | #32d58329 |
| brand/glow | #32d58366 |
| feedback/expense | #f97066 |
| feedback/income | #32d583 |
| feedback/warning | #fdb022 |
| category/1 | #32d583 |
| category/2 | #53b1fd |
| category/3 | #fdb022 |
| category/4 | #f670c7 |
| category/5 | #9b8afb |
| category/6 | #2ed3b7 |
| overlay/scrim | #000000a3 |

## Spacing and radius

- padding: none 0, 2xs 4, xs 8, sm 12, md 16, lg 20, xl 24, 2xl 32
- gap: 2xs 4, xs 8, sm 12, md 16, lg 24, xl 32
- radius: none 0, xs 8, sm 12, md 16, lg 24, xl 32, full 999

## Type

User's decision: numbers and titles use Outfit (300, with 500 for the first word of a title). Small text stays in Nunito. `src/theme.ts` has the current values and replaces the two Display and two Title rows below, which are the original Figma values.

| Style | Weight | Size / line height | Letter spacing |
|---|---|---|---|
| Display/Total | 800 | 48 / 56 | -1 |
| Display/Amount | 800 | 40 / 48 | -1 |
| Title/Large | 700 | 28 / 36 | 0 |
| Title/Medium | 700 | 22 / 28 | 0 |
| Headline | 700 | 17 / 24 | 0 |
| Body/Semibold | 600 | 15 / 22 | 0 |
| Caption/Semibold | 600 | 13 / 18 | 0 |
| Caption/Regular | 400 | 13 / 18 | 0 |
| Label/Small | 600 | 11 / 14 | 2 |

This table holds the styles found on the three screens and foundations. If a component uses another one, read it from Figma and add it here.

## Effects

| Effect | Values |
|---|---|
| Glass/Regular | background blur 24; inner shadow #ffffff73 (0,1) r1; inner shadow #ffffff1f (0,-1) r6; drop shadow #00000047 (0,8) r24 spread -4 |
| Glass/Strong | background blur 40; inner shadow #ffffff99 (0,1) r1; inner shadow #ffffff1f (0,-1) r6; drop shadow #00000047 (0,8) r24 spread -4 |
| Glow/Primary | drop shadow #32d58373 (0,8) r28 spread -2; inner shadow #ffffff8c (0,1) r1 |
