# Implementation Plan: Rhythm Master MVP

**Branch**: `main` (spec lives at `specs/001-rhythm-master-mvp/`) | **Date**: 2026-08-17 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-rhythm-master-mvp/spec.md`

## Summary

Rhythm Master is a single-page, client-side rhythm and melody practice tool. A musician builds
Patterns from Measures that each carry their own Time Signature, subdivides each Beat via a fixed
menu of Recipes (including two mixed-feel splits), assigns per-Slot accents and — in Melodic mode —
explicit scale degrees and octaves, then drills the result against a metronome with count-in and
per-group swing. Patterns live in a searchable, taggable, rateable local library seeded with 112
converted Patterns.

The technical approach is a **vanilla ES-module app built with Vite**, organised around a pure
`core/` layer that owns every musical calculation and a thin `ui/` layer that renders as a function
of Pattern state plus transport position. Audio is scheduled with a lookahead scheduler against
`AudioContext.currentTime`. Persistence is `localStorage` under version-stamped, separated keys.
Tests are Vitest for the core and Playwright for grid, transport, and responsive behaviour, with
every test named for the AC it proves.

## Technical Context

**Language/Version**: JavaScript (ES2022 modules), no TypeScript

**Primary Dependencies**: Vite (dev server + build). No UI framework, no state library, no CSS
framework. *(Revised 2026-08-17: the sampled piano and `soundfont-player` were removed with
research.md D-003; both Sound Modes are Web Audio synthesis. Revised 2026-10-18: `soundfont-player`
returns for one voice only — the Composer's sampled guitar, US-19.7, fetched on first use of the
Guitar view under Constitution 3.7.0. Revised 2026-10-24: melodic playback chooses Piano, Synth or
Guitar (US-2.13); the piano is the Salamander Grand, bundled as 29 MP3s in `public/audio/piano/`
and played through Web Audio with no new dependency, under Constitution 3.9.0.)*

**Storage**: Browser `localStorage`, split across separate version-stamped keys — `rm.patterns.v1`,
`rm.localMeta.v1`, `rm.settings.v1` — so FR-006's Local Metadata separation is structural rather
than conventional.

**Testing**: Vitest for `core/` (pure functions, exhaustive) and `storage/`; Playwright driving
Chromium for grid interaction, transport, audio/visual sync, and responsive ACs. Every test name is
prefixed with the AC ID it proves, and a coverage reporter maps AC ID → covered/not covered.

**Target Platform**: Evergreen browsers with Web Audio support — Chrome, Safari (including iOS
Safari), Firefox, Edge. No build-time backend.

**Project Type**: Single-page client-side web application, served as static files.

**Performance Goals**: No audible drift between click, Pattern, and cursor over a 30-minute
continuous run (SC-002); scheduled-event timing within 10 ms of predicted and visual highlight
within 20 ms of its audio event (AC-4.1.1, AC-4.1.2); grid re-render cheap enough that a 144-Slot
Pattern updates its playback cursor without dropping frames.

**Constraints**: No backend, no accounts, no remote sync, no analytics (Principle V). No secrets in
client code. Sampled-piano loading must never block browsing or editing. The app must be fully
usable on a 390 px viewport.

**Scale/Scope**: 34 User Stories, 206 Acceptance Criteria across 14 epics. 112 seeded Patterns at
ship, with a personal library expected to grow into the hundreds.

## Constitution Check

*GATE: evaluated against constitution v3.2.0. Re-checked after Phase 1 design, and again
on 2026-08-17 when Principle IV was rewritten (T147).*

| Principle | How this plan satisfies it | Status |
|---|---|---|
| **I. Rhythmic & Metric Correctness** (NON-NEGOTIABLE) | All meter/Recipe/accent/swing/pitch arithmetic lives in `src/core/`, exported as pure functions with no DOM or audio imports. Nothing outside `core/` may compute a beat count, a slot duration, or an accent default; an import-boundary lint rule enforces it. Exhaustive Vitest coverage over every supported meter, every Recipe, the accent tables at Beat and Slot level, swing at 0 and 100, and pitch across the full octave range in all 12 Keys. | PASS |
| **II. Grid Consistency & Accent Legibility** | One grid component instance, rendered from `(pattern, transportPosition)`. Every control dispatches a Pattern mutation and re-renders through the same path. Accent palette validated against deuteranopia/protanopia/tritanopia simulation as an automated check; fill height is used as a second channel for scannability — a design choice recorded in research.md, not a constitutional requirement. | PASS |
| **III. Audio Timing & Playback Behavior** | Lookahead scheduler polls on a timer but computes every event time as `origin + elapsedBeats × secondsPerBeat` from the transport's absolute audio-clock origin — never accumulated. The visual cursor is driven from the same scheduled queue. Audio only starts from a transport control; the AudioContext is created inside that gesture handler. Soundfont loads asynchronously; Percussive playback never waits on it. | PASS |
| **IV. Traceability & Testing Standards** | Every test is named for the criterion it proves, in the criterion's own words. `npm run check:trace` enforces the whole chain — AC → Case → plan item (the Traceability Matrix below) → implementation task + test task → a verbatim-named test — and requires a DOM-capable test for any UI-level criterion. `npm run coverage:ac` remains as the cheaper "is any AC unnamed" check. Commits cite the US/AC IDs they touch. | **PARTIAL** — see below |
| **V. Simplicity & Scope Discipline** | No framework, no state library, no CSS framework. Two runtime dependencies: `soundfont-player` (constitutional standing exception) and the piano soundfont asset. Vite is a devDependency producing static output. `localStorage` only; every key version-stamped with a migration path. | PASS |
| **Visual & Audio Clarity** | Accent palette CVD-verified (above). 390 px legibility met by one-Measure-per-row vertical paging with a 24 px minimum Slot width (AC-15.1.10). Melodic pitch resolution unit-tested per Key and octave. Metronome click uses a timbre outside the Pattern voices' range. | PASS |
| **Client-Side Architecture Constraints** | Pattern is one serializable object; rendering is a pure function of it. Local Metadata is a physically separate storage key with no code path that merges it into a Pattern's export shape — enforced by a serialization test. Provenance is determined by which store a Pattern was loaded from rather than by a field on the Pattern, so an edit cannot forge it (data-model §5). | PASS |

**Principle IV is PARTIAL as of 2026-08-17.** `npm run check:trace` reports 333 standing
findings, held in `traceability-baseline.json` so the gate can block new drift while they
are worked off. They are not a plan deviation to be waived — they are logged as T147–T153
in `tasks.md` and burn down from there. The two that matter most:

- ~~**US-11.1's possible-duplicates view and US-11.2's Family panel were never built.**~~
  Built by T148 on 2026-08-17. `core/similarity.js` had computed both correctly all along,
  but `main.js` exposed `currentDuplicates` and `currentFamily` only as test seams on
  `window.__rm` — no view, no panel, no CSS — while thirteen tests of fingerprint
  arithmetic carried those Stories' AC IDs, so the old gate read 100%. AC-11.1.4 called
  the view "the sole safety net" for duplicates that emerge through ongoing edits, and
  there was none.
- **83 criteria are proved by a test that asserts something else**, in contiguous runs
  consistent with ACs being inserted and the spec renumbered while test names stayed put —
  `counting.test.js` across AC-5.6.6–AC-5.6.11, `seed.test.js` across AC-16.1.3–AC-16.1.11,
  `library.test.js`, `storage.test.js`, `similarity.test.js`. The old gate's orphan check
  was a warning, so an ID that slid onto a *different real* AC was invisible.

**Principle V, re-checked 2026-08-18 against constitution v3.5.0 (US-17.1, P-039).** The
store build is a Capacitor shell around the unchanged `dist/` (research.md D-009); the one
native SDK is the store billing plugin (D-010). Entitlement is a pure function in
`core/entitlement.js`; the store adapters live in `src/billing/`; the web build takes the
always-entitled adapter and never statically imports the plugin (AC-17.1.9/2). No backend,
no account, no secret. PASS.

No other Constitution Check violations. Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-rhythm-master-mvp/
├── plan.md              # This file
├── spec.md              # 34 User Stories, 206 ACs
├── research.md          # Phase 0 — decisions and rejected alternatives
├── data-model.md        # Phase 1 — Pattern shape, storage schema, invariants
├── quickstart.md        # Phase 1 — how to run, test, and validate
├── contracts/           # Phase 1 — core API, storage, seed-file, MIDI contracts
└── checklists/
    └── requirements.md  # Spec quality validation record
```

### Source Code (repository root)

```text
index.html                  # Single page; Vite entry

src/
├── main.js                 # Composition root: wires storage → state → ui → audio
├── core/                   # PURE. No DOM, no Web Audio, no localStorage imports.
│   ├── meter.js            # Time Signatures, beat counts, Beat note values
│   ├── recipes.js          # Recipe catalogue, Slot counts, Subdivision Groups
│   ├── accents.js          # Metric accent defaults at Beat and Slot level
│   ├── swing.js            # Per-group swing offsets
│   ├── pitch.js            # Scale degree + octave + Key → frequency / MIDI note
│   ├── harmony.js          # Chord qualities, progression catalogue, chord-tone resolution (US-2.6)
│   ├── notation.js         # Pattern → score: values, rests, beams, tuplets, staff positions, key signatures (US-12.2)
│   ├── timeline.js         # Pattern → flat ordered list of scheduled events
│   ├── pattern.js          # Pattern construction and mutation
│   ├── similarity.js       # Duplicate and Pattern Family detection
│   ├── counting.js         # Takadimi / 1-e-&-a / Numbered syllable labels
│   ├── composer.js         # The Composer's draft: record target, pitch from MIDI, baking, completeness (US-19.4–US-19.9)
│   ├── fretboard.js        # Fretboard geometry: standard tuning, visible-range layout, marker frets (US-19.2)
│   ├── piano.js            # Keyboard geometry: key ranges by count, two-row split (US-19.3)
│   └── voice.js            # Which melodic voice sounds, and the piano recording per note (US-2.13)
├── audio/
│   ├── context.js          # AudioContext lifecycle, gesture unlock, suspend handling
│   ├── scheduler.js        # Lookahead transport driving core/timeline events
│   ├── voices.js           # Percussive synthesis + accent dynamics
│   ├── melodic.js          # Synthesised melodic voice (D-003)
│   ├── guitar.js           # Sampled steel-string guitar, lazy, with the melodic voice as fallback (US-19.7)
│   └── pianoSamples.js     # Bundled Salamander Grand piano, lazy, with the synth as fallback (US-2.13)
├── ui/
│   ├── grid.js             # The one grid view
│   ├── composer.js         # The Composer mode: record bar, composing grid, controls (US-19.1, US-19.4–US-19.6)
│   ├── fretboard.js        # The fretboard SVG, ported from fret-navigator (US-19.2)
│   ├── piano.js            # The keyboard SVG (US-19.3)
│   ├── score.js            # The sheet music view: SVG engraving of core/notation's score, and printing (US-12.2)
│   ├── controls.js         # Meter, Recipe, pitch, tempo, swing, counting controls
│   ├── library.js          # Browse, search, Tag filter, rating, navigation
│   ├── dialogs.js          # Naming, confirmation, duplicate prompts
│   └── responsive.js       # Breakpoints, per-Measure row paging, playback autoscroll
├── storage/
│   ├── patterns.js         # rm.patterns.v1
│   ├── localMeta.js        # rm.localMeta.v1  (never exported — FR-006)
│   ├── settings.js         # rm.settings.v1
│   └── migrate.js          # schemaVersion migrations
├── export/
│   ├── midi.js             # MIDI file builder
│   └── submit.js           # Prefilled GitHub issue URL builder
└── styles/
    ├── tokens.css          # Colour tokens, incl. the CVD-verified accent palette
    └── *.css

data/
└── seed-patterns.json      # 112 shipped Patterns (US-16.2 — data, not code)

tests/
├── unit/                   # Vitest over core/ and storage/
├── e2e/                    # Playwright over ui/, audio/, responsive
└── ac-coverage.js          # Maps spec AC IDs to test names; fails on gaps

tools/
└── convert-legacy-patterns.js

.github/workflows/
├── verify.yml              # The gates, reusable: lint/unit/spec gates + 6 Playwright shards (T460, T518)
├── pull-request.yml        # Runs verify on every PR; its `gates` job is required on main
└── deploy.yml              # build → publish to GitHub Pages; verify runs alongside and reports (T531)
```

**Structure Decision**: Single project, no frontend/backend split, because there is no backend and
never will be (Principle V). The layering that matters here is not by feature but by purity: `core/`
is pure and exhaustively tested; `audio/`, `ui/`, and `storage/` are the impure edges. This is the
structural expression of Principle I — the import boundary is what stops musical arithmetic from
being re-derived inside a view, which is the failure mode the predecessor application had.

## Traceability Matrix

*Added 2026-08-17. Enforced by `npm run check:trace`.*

The chain the project promises is `AC → plan item → implementation task + test task → a
test named for the criterion it proves`. Before this section existed the middle link was
missing: an AC traced to a test name and nothing else, so an AC could be specified,
skipped, and still report as covered — which is exactly what happened to US-2.2's pitch
strip (T145) and to US-11.1/US-11.2's duplicate and Family views.

Every plan item below is one phase of `tasks.md`. **An item that carries ACs MUST have at
least one implementation task and at least one test task.** An item carrying no AC is
infrastructure: it asserts no behaviour, so it needs no test task.

`—` in the AC column means infrastructure. Task ranges are inclusive.

| Plan item | Covers | Acceptance Criteria | Implementation tasks | Test tasks |
|---|---|---|---|---|
| **P-001** | Setup (shared infrastructure) | — | T001–T011 | — |
| **P-002** | Foundational: the pure core and persistence | — | T012–T018, T026–T030 | T019–T025, T031 |
| **P-003** | US-16.1 — Ship with a seeded Pattern library | AC-16.1.1–AC-16.1.11 | T032 | T033 |
| **P-004** | US-16.2 — Add Patterns by editing a data file | AC-16.2.1–AC-16.2.4 | T034 | T035 |
| **P-005** | US-1.1 — Measure sequence & per-Measure Time Signature | AC-1.1.1–AC-1.1.12 | T036–T037, T274, T560 | T038, T275, T561 |
| **P-006** | US-1.2 — Time signature support without implied grouping | AC-1.2.1–AC-1.2.4 | T039, T400 | T040, T401 |
| **P-007** | US-1.3 — Mixed subdivision within a Beat, via Recipes | AC-1.3.1–AC-1.3.12 | T041–T043, T182, T224, T226, T272 | T044, T183, T225, T227, T273 |
| **P-008** | US-1.4 — Display and change a Measure's Time Signature in the grid | AC-1.4.1–AC-1.4.8 | T045, T400 | T046, T401 |
| **P-009** | US-3.1 — Per-Slot dynamics with musically-normal defaults | AC-3.1.1–AC-3.1.18 | T047–T048, T050, T166, T169 | T049, T166, T169 |
| **P-010** | US-4.1 — Play a Pattern on loop | AC-4.1.1–AC-4.1.16 | T051–T055, T165, T220, T228, T230, T308, T318, T321, T338, T342, T392, T396, T452 | T056, T165, T221, T229, T231, T309, T319, T322, T339, T343, T393, T397, T453 |
| **P-011** | US-4.2 — Adjust tempo | AC-4.2.1–AC-4.2.7 | T057–T058, T204, T234, T244, T272, T279, T400, T540 | T059, T205, T235, T245, T273, T280, T401, T541 |
| **P-012** | US-4.3 — Metronome click and count-in | AC-4.3.1–AC-4.3.7 | T060–T061, T540 | T062, T541 |
| **P-013** | US-4.4 — Swing | AC-4.4.1–AC-4.4.17 | T063, T204, T206, T210, T222, T236, T244, T272, T279, T336 | T064, T205, T207, T211, T223, T237, T245, T273, T280, T337 |
| **P-014** | US-2.1 — Choose Sound Mode | AC-2.1.1–AC-2.1.8 | T065, T272, T450 | T066, T273, T451 |
| **P-015** | US-2.3 — Transpose to a Key | AC-2.3.1–AC-2.3.3 | T067 | T068 |
| **P-016** | US-2.2 — Assign Pitch to a Slot | AC-2.2.1–AC-2.2.19 | T069, T160, T162, T163, T164, T165, T212, T214, T232, T272, T295 | T070, T161, T162, T163, T164, T165, T213, T215, T233, T273, T296 |
| **P-017** | US-2.4 — Melodic playback | AC-2.4.1–AC-2.4.5 | T071–T072, T423 | T073, T424 |
| **P-018** | US-5.6 — Counting system toggle | AC-5.6.1–AC-5.6.13 | T074–T075, T162, T363 | T076, T163, T364 |
| **P-019** | US-7.1 — Build a Pattern from scratch | AC-7.1.1–AC-7.1.2 | T077 | T078 |
| **P-020** | US-7.2 — Continuous auto-save for a Pattern you own | AC-7.2.1–AC-7.2.3 | T079 | T080 |
| **P-021** | US-7.3 — Editing a shipped Pattern requires naming a new Pattern first | AC-7.3.1–AC-7.3.5 | T081 | T082 |
| **P-022** | US-7.4 — Make a named copy of a Pattern you own | AC-7.4.1–AC-7.4.6 | T083 | T084 |
| **P-023** | US-7.5 — Delete a Pattern | AC-7.5.1–AC-7.5.4 | T085 | T086 |
| **P-024** | US-5.1 — Browse the library | AC-5.1.1–AC-5.1.8 | T087, T316, T495 | T088, T317, T496 |
| **P-025** | US-5.2 — Search by text | AC-5.2.1–AC-5.2.4 | T089, T312, T452 | T090, T313, T453 |
| **P-026** | US-5.3 — Organise by Tag, including automatic Tags | AC-5.3.1–AC-5.3.11 | T091–T092, T452 | T093, T453 |
| **P-027** | US-5.5 — Navigate sequentially | AC-5.5.1–AC-5.5.3 | T094, T246, T272, T452 | T095, T247, T273, T453 |
| **P-028** | US-6.1 — Rate a Pattern | AC-6.1.1–AC-6.1.8 | T096, T200, T413 | T097, T201, T414 |
| **P-029** | US-8.1 — Append a second Pattern | AC-8.1.1–AC-8.1.6 | T098 | T099 |
| **P-030** | US-10.1 — Duplicate a Pattern to build a variation | AC-10.1.1–AC-10.1.6 | T100 | T101 |
| **P-031** | US-11.1 — Detect true duplicates | AC-11.1.1–AC-11.1.6 | T102–T103, T148 | T104, T155 |
| **P-032** | US-11.2 — Detect and surface Pattern Families | AC-11.2.1–AC-11.2.5 | T105, T148 | T106, T155 |
| **P-033** | US-11.3 — Detect when a library update duplicates your own Pattern | AC-11.3.1–AC-11.3.5 | T107 | T108 |
| **P-034** | US-12.1 — Export a single Pattern as MIDI | AC-12.1.1–AC-12.1.4 | T109 | T110 |
| **P-035** | US-13.1 — Submit a Pattern for review | AC-13.1.1–AC-13.1.5 | T111–T112, T169, T173 | T113, T170, T174 |
| **P-036** | US-15.1 — Desktop, tablet, and mobile adaptation | AC-15.1.1–AC-15.1.20 | T114–T116, T160, T167, T208, T218, T236, T238, T246, T272, T282, T284, T286, T288, T290, T293, T297, T334, T410, T475, T497 | T117, T161, T168, T209, T219, T237, T239, T247, T273, T283, T285, T287, T289, T291, T294, T298, T335, T411, T476, T498 |
| **P-037** | Polish & cross-cutting concerns | — | T119, T123–T124 | T118, T120–T122 |
| **P-038** | US-15.2 — Structural boundaries in the grid are visible | AC-15.2.1–AC-15.2.8 | T160, T169, T184, T186, T290 | T161, T169, T185, T187, T291 |
| **P-039** | US-17.1 — Buy the app on the App Store and Google Play | AC-17.1.1–AC-17.1.9 | T190, T191, T192, T193 | T194, T195 |
| **P-040** | US-2.5 — Choose a scale | AC-2.5.1–AC-2.5.5 | T216 | T217 |
| **P-041** | US-2.6 — Build a melody from a chord progression | AC-2.6.1–AC-2.6.11 | T249, T250, T253, T255, T257, T268, T303, T332, T342, T346, T360, T388, T390, T428, T434, T439, T462, T464, T469 | T251, T252, T254, T256, T258, T269, T304, T333, T343, T347, T361, T389, T391, T429, T435, T440, T463, T465, T470 |
| **P-042** | US-12.2 — View and print a Pattern as sheet music | AC-12.2.1–AC-12.2.11 | T259, T260, T400, T510 | T261, T262, T401, T511 |
| **P-043** | US-2.7 — Cycle through the fill patterns while practising | AC-2.7.1–AC-2.7.3 | T263, T272, T282, T323, T332, T334, T346, T348, T388, T390, T394, T439, T462 | T264, T273, T283, T324, T333, T335, T347, T349, T389, T391, T395, T440, T463 |
| **P-044** | US-10.2 — Condense a Pattern to its simplest subdivision | AC-10.2.1–AC-10.2.6 | T266, T402 | T267, T403 |
| **P-045** | US-2.8 — Keep the fills worth composing with | AC-2.8.1–AC-2.8.2 | T282 | T283 |
| **P-046** | US-18.1 — Compose a Chain from kept fills | AC-18.1.1–AC-18.1.6 | T284, T493, T506 | T285, T494, T507 |
| **P-047** | US-2.9 — Place the melody in a register | AC-2.9.1–AC-2.9.5 | T295, T305 | T296, T306 |
| **P-048** | US-2.10 — Cycle through chord progressions while practising | AC-2.10.1–AC-2.10.3 | T310, T323, T334, T348, T394 | T311, T324, T335, T349, T395 |
| **P-049** | US-14.1 — Choose a goal | AC-14.1.1–AC-14.1.5 | T326, T328, T330, T352, T410 | T327, T329, T331, T353, T411 |
| **P-050** | US-7.6 — Back up and restore the whole library | AC-7.6.1–AC-7.6.3 | T354, T493 | T355, T494 |
| **P-051** | US-2.11 — Voice each chord | AC-2.11.1–AC-2.11.4 | T365, T464, T469 | T366, T465, T470 |
| **P-052** | US-12.3 — Read the score with note names and colours | AC-12.3.1–AC-12.3.4 | T367 | T368 |
| **P-053** | US-19.1 — Compose on an instrument | AC-19.1.1–AC-19.1.4 | T369, T416 | T370, T417 |
| **P-054** | US-19.2 — The guitar view | AC-19.2.1–AC-19.2.4 | T371 | T372 |
| **P-055** | US-19.3 — The piano view | AC-19.3.1–AC-19.3.4 | T373, T475 | T374, T476 |
| **P-056** | US-19.4 — Record notes onto the rhythm | AC-19.4.1–AC-19.4.4 | T375 | T376 |
| **P-057** | US-19.5 — Edit a composition | AC-19.5.1–AC-19.5.7 | T377, T418, T432, T512, T523, T568 | T378, T419, T433, T513, T524, T569 |
| **P-058** | US-19.6 — Play the composition while composing | AC-19.6.1–AC-19.6.4 | T379, T497, T540, T566 | T380, T498, T541, T567 |
| **P-059** | US-19.7 — Hear a guitar | AC-19.7.1–AC-19.7.2 | T381, T423 | T382, T424 |
| **P-060** | US-19.8 — Load a rhythm into the Composer | AC-19.8.1–AC-19.8.4 | T383, T398 | T384, T399 |
| **P-061** | US-19.9 — Save a composition | AC-19.9.1–AC-19.9.3 | T385 | T386 |
| **P-062** | Governance for the Composer: Constitution 3.7.0, research D-003/D-016, data-model §6 | — | T387 | — |
| **P-063** | US-2.12 — Choose what a cycle steps through | AC-2.12.1–AC-2.12.3 | T394, T428, T434, T475 | T395, T429, T435, T476 |
| **P-064** | US-2.13 — Choose the melodic voice | AC-2.13.1–AC-2.13.5 | T422, T423 | T424 |
| **P-065** | US-19.10 — Play a MIDI instrument into the Composer | AC-19.10.1–AC-19.10.5 | T426 | T427 |
| **P-066** | US-10.3 — Add a variation to a loop *(withdrawn 2026-10-31)* | — | T436, T444, T446 | T437, T445, T447 |
| **P-067** | US-2.14 — Roll the dice across the Melody group | AC-2.14.1–AC-2.14.3 | T442 | T443 |
| **P-068** | US-2.15 — A fill for each chord of the progression | AC-2.15.1–AC-2.15.3 | T454 | T455 |
| **P-069** | US-2.16 — Chords with a member left out, and a wider chord catalogue | AC-2.16.1–AC-2.16.4 | T456, T460, T464 | T457, T461, T465 |
| **P-070** | US-2.17 — Start a chord progression from scratch | AC-2.17.1–AC-2.17.2 | T458 | T459 |
| **P-071** | US-10.4 — Vary a loop | AC-10.4.1–AC-10.4.8 | T466 | T467 |
| **P-072** | US-19.11 — Layer Patterns under the composition | AC-19.11.1–AC-19.11.9 | T471, T473, T477, T479, T481, T483, T485, T493, T564, T570 | T472, T474, T478, T480, T482, T484, T486, T494, T565, T571 |
| **P-074** | US-19.12 — An instrument and a volume for each part | AC-19.12.1–AC-19.12.5 | T487, T488, T493 | T489, T494 |
| **P-075** | US-19.13 — A drum part, played on the keyboard | AC-19.13.1–AC-19.13.4 | T490, T493 | T491, T494 |
| **P-076** | US-19.14 — Shift a part by an octave | AC-19.14.1–AC-19.14.4 | T499 | T500 |
| **P-077** | US-19.15 — Choose what a Key change does to the notes | AC-19.15.1–AC-19.15.3 | T501 | T502 |
| **P-078** | US-2.18 — Hear a Percussive Pattern on a drum kit | AC-2.18.1–AC-2.18.2 | T504 | T505 |
| **P-079** | US-5.7 — Filter the library by type | AC-5.7.1–AC-5.7.2 | T516 | T517 |
| **P-080** | US-20.1 — Lay Sections and Patterns out as an Arrangement | AC-20.1.1–AC-20.1.5 | T519, T521 | T520, T522 |
| **P-081** | US-20.2 — Hear an Arrangement while it is built | AC-20.2.1–AC-20.2.3 | T521 | T522 |
| **P-082** | US-12.5 — Choose how long exported notes last | AC-12.5.1–AC-12.5.2 | T527 | T528 |
| **P-083** | US-20.3 — Export an Arrangement as one multi-track MIDI file | AC-20.3.1 | T527 | T528 |
| **P-084** | US-21.1 — The app notices a newer build and moves to it | AC-21.1.1–AC-21.1.5 | T533 | T534 |
| **P-085** | US-19.11 — The Section in hand, named at the top of the Composer | AC-19.11.10 | T562 | T563 |

**Post-MVP work** extends the plan item it belongs to rather than adding one. A change
that revises AC-15.1.13 is more of P-036; its tasks are logged in the Post-MVP section of
`tasks.md` and cite the plan item they extend. A change that introduces a User Story the
plan has never had adds a new `P-0xx` row here, in the same change that specifies it.

## Complexity Tracking

No Constitution Check violations. Table intentionally empty.
