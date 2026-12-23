# Feature Specification: Rhythm Master MVP

**Feature Branch**: `main` *(no branch-creation hook is installed; this spec lives in `specs/001-rhythm-master-mvp/`)*

**Created**: 2026-08-16

**Status**: Draft

**Input**: User description: "A browser-based rhythm and melody practice and composition tool. Musicians build rhythmic patterns with mixed meter and mixed subdivision, assign per-slot accents and pitches, practise them with metronome, count-in and swing, and organise them in a searchable library. Full scope, all epics, as an MVP."

---

## Conventions

**Traceability.** Every requirement carries a stable ID. User Stories map to `US-<epic>.<story>`
identifiers shown under each story heading; Acceptance Criteria carry `AC-<epic>.<story>.<n>`.
Per Constitution Principle IV, every commit, pull request, code comment, and test name MUST
reference the IDs it implements, and every AC MUST have at least one automated test referencing
its ID. These IDs are the connective tissue between this spec, the implementation, and the test
suite — do not renumber them without updating every reference in the same change.

**Example data in scenarios.** Acceptance Scenarios are written as concrete worked examples rather
than abstract rules, so each is directly testable. Quoted Pattern names — "Samba Break",
"Bossa Groove", "My Custom Fill", "Groove A" — are **illustrative fixture data**, invented so a
scenario has something specific to point at. None are required content: no Pattern with any of
these names must exist in the shipped library, and any equivalent fixture satisfying the same
Given clause is acceptable. Where a scenario carries a short title (e.g. "Beat Accent table"),
that title names the behaviour under test — not the example inside it.

---

## Personas

Every User Story below is written from one of these points of view. They are lenses on the same
person as often as they are different people — one musician may compose in the morning and drill
in the evening — but separating them keeps each story honest about whose problem it solves.

| Persona | Who they are | Stories written from this view |
|---|---|---|
| **The Composer** | A musician building original rhythmic and melodic Patterns — transcribing pieces they already hear, inventing new ones, varying and combining existing material. Comfortable with time signatures, subdivisions, and scale degrees, and wants precise control without friction. | US-1.1–1.4, US-2.1–2.3, US-2.11, US-2.14, US-3.1, US-4.4, US-7.1–7.6, US-8.1, US-10.1, US-11.1–11.3, US-12.1, US-19.1–19.10 |
| **The New User** | A musician opening the app for the first time, who does not yet know its vocabulary or which of its controls belong together. Wants to say what they came to do and be shown only that, with a rhythm at their level handed to them. | US-14.1 |
| **The Practicing Musician** | A musician, often a student, using the tool to drill and internalise rhythms and melodies on their own instrument, at their own tempo, with practice aids — metronome, count-in, counting syllables. May or may not compose anything themselves. | US-2.4, US-2.12, US-2.13, US-4.1–4.3, US-5.1–5.6, US-6.1, US-12.3, US-15.1, US-15.2, US-16.1, US-17.1, US-21.1 |
| **The Contributor** | A Composer who wants their own Patterns to become part of the shared library that ships to everyone else. | US-13.1 |
| **The Maintainer** | Whoever adds Patterns to the shipped library — today the developer, reviewing what Contributors submit. Cares that adding a Pattern is a data edit, not a code change. | US-16.2 |

One persona from earlier drafts is deliberately absent: any persona for Pattern layering, which
was cut (US-9.x does not exist). *(Revised 2026-09-20: **The New User**, dropped with the deferred
tutorial epic, returns for US-14.1 — the goals screen is what that epic became, and it is written
from this view.)*

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Measure sequence & per-Measure Time Signature

*Traceability: `US-1.1` — A Pattern is a sequence of Measures, each with its own Time Signature*

**As** the Composer, **I want** different Measures within one Pattern to use different time signatures, **so that** I can transcribe pieces that genuinely shift meter (e.g. a bar of 4/4 followed by a bar of 2/4) instead of being forced into one meter for the whole piece.

**Independent Test**: Create a Pattern, add and remove Measures, change a Measure's Time Signature, and confirm inheritance, the 32-Measure cap, and reset behaviour — all verifiable without audio or any other epic.

**Acceptance Scenarios**:

- **AC-1.1.1** — New Pattern defaults
  - **Given** no existing Pattern
  - **When** the Composer creates a new Pattern
  - **Then** it is created with exactly one Measure, Time Signature 4/4, the default Beat/Recipe structure (US-1.3), and all Slots off

- **AC-1.1.2** — Appending inherits the preceding Measure's Time Signature
  - **Given** a Pattern of 2 Measures whose last Measure is 3/4
  - **When** the Composer taps + After with no Measure chosen, so that the last is selected (AC-1.1.10)
  - **Then** a third Measure is appended at the end, set to 3/4, with default Recipe Beats and all Slots off
  - *(Revised 2026-11-21 at the maintainer's request, T560. The And clause read "no control exists to insert a Measure anywhere other than the end". The maintainer: "I want to be able to choose if I am going to add or remove before measure X". Inserting anywhere is AC-1.1.11; appending is now + After with the last Measure selected, which is the selection when none is chosen, so what this criterion asserts is unchanged.)*

- **AC-1.1.3** — 32-Measure cap disables +Measure
  - **Given** a Pattern with exactly 32 Measures
  - **When** the Composer looks at the +Measure control
  - **Then** it is disabled — a Pattern cannot exceed 32 Measures
  - *(2026-11-21, T560: +Measure is now two controls, + Before and + After (AC-1.1.11); the cap disables both.)*
  - *(Revised 2026-10-23. The cap was 8. The maintainer asked for 32 — a whole tune's form, a
    32-bar AABA or a twelve-bar blues written out with its turnaround, in one Pattern rather than
    a chain or a chord strip carrying it across passes. This reverses D-011's "Kept at 8". 32 is
    even, so Duplicate stays useful up to 16 Measures. The worst-case density AC-15.1.10 pins
    rises from 192 Slots to 768; per-Measure rows (D-006) are why that is a longer page rather
    than smaller Slots.)*
  - *(Revised 2026-08-17. The cap was 6. Transcribing a graded reading book found lines of 7 Measures
    — 2/4 exercises whose phrases run seven bars — which 6 could only represent by splitting one
    exercise into two Patterns. 8 covers the longest line found with a Measure to spare, and being
    even keeps Duplicate useful at 4 Measures. This raised the worst-case density AC-15.1.10 pins
    from 144 Slots to 192.)*

- **AC-1.1.4** — Single-Measure Time Signature change applies immediately
  - **Given** a Pattern with exactly one Measure
  - **When** the Composer changes that Measure's Time Signature
  - **Then** the change applies immediately with no prompt, the Measure's Time Signature updates, and its Beats reset to the new Time Signature's default Recipe with all Slots cleared to off

- **AC-1.1.5** — First-Measure change prompts apply-to-all vs. this-one
  - **Given** a Pattern with more than one Measure
  - **When** the Composer changes the **first** Measure's Time Signature
  - **Then** the system prompts *"Apply [new time signature] to all measures in this pattern?"* with three choices:
    - **Apply to all** → every Measure's Time Signature is set to the new value, and every Measure's Beats reset to the new default Recipe, all Slots cleared
    - **This measure only** → only the edited Measure's Time Signature changes and resets (AC-1.1.6); every other Measure is untouched
    - **Cancel** → no change is made anywhere
  - **And**, when the Composer changes any Measure *other* than the first, the change applies
    to that Measure alone with no prompt, exactly as AC-1.1.4 describes for a single-Measure
    Pattern
  - **Cases**:
    - **AC-1.1.5/1** — The first Measure's Time Signature change offers Apply to all, This measure only, and Cancel
    - **AC-1.1.5/2** — A Measure other than the first changes alone, with no prompt
  - *(Revised 2026-08-17. This previously read "Multi-Measure change" and prompted on any
    Measure. Only the first Measure meaningfully stands for the whole Pattern — a meter
    change there reads as "this Pattern is in 6/8", whereas a change to Measure 3 reads as a
    local event, and prompting on every one of up to eight Measures nags without informing.
    The implementation has always gated the prompt on the first Measure; this AC was
    describing something that was never built.)*

- **AC-1.1.6** — Time Signature change resets that Measure's content
  - **Given** a Measure whose Time Signature has just changed (via AC-1.1.4 or AC-1.1.5)
  - **When** the change is applied
  - **Then** that Measure's Beats reset to the new Time Signature's default Recipe with all Slots cleared, and any prior Slot content on that Measure is discarded rather than remapped

- **AC-1.1.7** — Time Signature reset is undoable
  - **Given** a Time-Signature-triggered reset has just occurred (AC-1.1.6)
  - **When** the Composer invokes Undo
  - **Then** the entire reset (Time Signature change and Slot-clearing) is reverted as a single action

- **AC-1.1.8** — Last remaining Measure can't be removed
  - **Given** a Pattern with exactly one Measure
  - **When** the Composer looks at the Remove control
  - **Then** it is disabled
  - **And** deleting the whole Pattern remains available as a separate, explicit action elsewhere in the UI
  - **Cases**:
    - **AC-1.1.8/1** — The Remove control is disabled on a one-Measure Pattern
    - **AC-1.1.8/2** — Deleting the whole Pattern remains a separate, explicit action elsewhere in the UI
  - *(Cases added 2026-09-13 with T274, which finally builds the control. The criterion was specified in the MVP, its mutator written and unit-tested, and no control ever called it — the finding `check:unwired` was built for (CLAUDE.md §2c). −Measure sits in the Rhythm group beside + Measure (AC-15.1.8).)*

- **AC-1.1.9** — Remove takes the selected Measure
  - **Given** a Pattern with more than one Measure
  - **When** the Composer taps Remove
  - **Then** the selected Measure is removed — the last when none is chosen (AC-1.1.10) — and every remaining Measure keeps its own Time Signature and content unchanged, in its order
  - *(Revised 2026-11-21 at the maintainer's request, T560. This read "Measure removal is always from the end … never from the middle", the control being −Measure. The maintainer: "Right now there is a plus and minus measure option only that allows me to just add and remove from the end … I want to be able to choose if I am going to add or remove before measure X." Read as removing Measure X itself. With no Measure chosen the last is selected, so an untouched Measures row removes from the end as before. The removed Measure's chord overrides go with it (AC-10.4.7/2). The control was renamed Remove in AC-1.1.8/1.)*

- **AC-1.1.10** — Every Measure is numbered, and one is selected
  - **Given** a Pattern on screen
  - **When** the musician looks at its Measures
  - **Then** each carries its number, small and muted beside its Time Signature, wherever the Pattern's grid is shown; where the Measures can be edited, tapping a number selects that Measure and a picker in the Measures row says which is selected and selects as well
  - **Cases**:
    - **AC-1.1.10/1** — Every Measure shows its number, counting from 1, in Practice's grid, on a practice goal's read-only grid and in the Composer's grid, and the numbers follow every Measure edit
    - **AC-1.1.10/2** — Tapping a Measure's number selects it: the Measure and its number are marked, the Measures row's picker shows it, and choosing in the picker selects the same way
    - **AC-1.1.10/3** — With no Measure chosen, or the chosen one gone, the last Measure is selected; opening another Pattern clears the choice
    - **AC-1.1.10/4** — A practice goal's read-only grid shows the numbers and offers no selection
  - *(Added 2026-11-21 at the maintainer's request, T560: "I want to see a measure number for each measure. It should be small but visible." And: "I also want to be able to select a measure". Ruled with the maintainer the same day: the numbers are on the grids only — the Sheet and Score views are unchanged; the number is how a Measure is selected; the last is selected when none is chosen, so the Measures row does what it did before until a Measure is chosen.)*

- **AC-1.1.11** — A Measure is added before or after the selected one
  - **Given** a Pattern on screen with a Measure selected
  - **When** the Composer taps + Before or + After
  - **Then** a blank Measure, in the selected Measure's Time Signature with default Recipe Beats and all Slots off, is inserted immediately before or after it, every other Measure keeping its Time Signature and content in its order, and the new Measure becomes the selected one
  - **Cases**:
    - **AC-1.1.11/1** — + Before inserts a blank Measure in the selected Measure's Time Signature immediately in front of it, and selects the new Measure
    - **AC-1.1.11/2** — + After inserts a blank Measure in the selected Measure's Time Signature immediately after it, and selects the new Measure
    - **AC-1.1.11/3** — Every other Measure keeps its Time Signature, Beats, Slots and chord overrides, in its order
  - *(Added 2026-11-21 at the maintainer's request, T560, quoted at AC-1.1.9. The cap disables both controls (AC-1.1.3). Decision taken without asking: the new Measure is selected, so pressing + After again builds forward in order, as + Measure did.)*

- **AC-1.1.12** — A Measure is moved before or after another
  - **Given** a Pattern of more than one Measure with a Measure selected
  - **When** the Composer taps Move… and chooses Before or After a Measure
  - **Then** the selected Measure is moved there carrying everything that is its own, and every other Measure keeps its content in its order
  - **Cases**:
    - **AC-1.1.12/1** — Move… opens a dialog naming the selected Measure that offers Before or After and the number of any other Measure, with Move and Cancel; Cancel changes nothing, and Move is disabled while the choice would leave the order as it is
    - **AC-1.1.12/2** — The moved Measure carries its Time Signature, Beats, Slots, Accents, Pitches and chord overrides to its new place, every other Measure keeps its own in its order, and the moved Measure stays selected
    - **AC-1.1.12/3** — Move… is disabled on a one-Measure Pattern
    - **AC-1.1.12/4** — An insert, a removal and a move are each one Undo step, and on a shipped Pattern each asks for a name first, as every edit to one does
  - *(Added 2026-11-21 at the maintainer's request, T560: "I also want to be able to select a measure and move it before or after measure X." Ruled with the maintainer the same day: the progression is not moved — its chords stay with the positions they fall on, so a moved Measure can land under a different chord — while a Measure's own chord overrides travel with it (AC-10.4.7/2).)*

*(How a Measure's Time Signature is displayed and changed in the grid is specified in US-1.4.)*

---

### User Story 2 - Time signature support without implied grouping

*Traceability: `US-1.2` — Time signature support*

**As** the Composer, **I want** to transcribe in a range of common time signatures, including asymmetric ones, without the tool imposing a beat grouping I didn't specify, **so that** I can accurately represent meters like 7/8 exactly as they're actually felt, rather than the tool guessing at a 2+2+3-style grouping on my behalf.

**Independent Test**: Set a Measure to each of the ten supported Time Signatures and assert its Beat count and note-value — pure data assertions, no UI or audio needed.

**Acceptance Scenarios**:

- **AC-1.2.1** — Beat count and note-value are independent per Measure
  - **Given** a Measure set to 5/4 and a Measure set to 6/8
  - **When** each Measure's structure is generated
  - **Then** the 5/4 Measure has 5 Beats of one quarter note each, and the 6/8 Measure has 6 Beats of one eighth note each
  - **And** neither Measure's Beat count nor note-value depends on any other Measure in the Pattern

- **AC-1.2.2** — Beat count/note-value table for all 14 Time Signatures
  - **Given** a Measure is set to time signature `<signature>`
  - **When** its Beats are generated
  - **Then** the Measure has exactly `<beat count>` Beats, each one `<note value>` long

  | `<signature>` | `<beat count>` | `<note value>` |
  |---|---|---|
  | 1/4 | 1 | quarter note |
  | 2/4 | 2 | quarter note |
  | 3/4 | 3 | quarter note |
  | 4/4 | 4 | quarter note |
  | 5/4 | 5 | quarter note |
  | 6/4 | 6 | quarter note |
  | 7/4 | 7 | quarter note |
  | 2/8 | 2 | eighth note |
  | 3/8 | 3 | eighth note |
  | 5/8 | 5 | eighth note |
  | 6/8 | 6 | eighth note |
  | 7/8 | 7 | eighth note |
  | 9/8 | 9 | eighth note |
  | 12/8 | 12 | eighth note |

  - *(Revised 2026-10-18 at the maintainer's request: "I want to be able to break down common time signatures into compound time signatures … break down 4/4 into 3/8 and 5/8." 2/8, 3/8 and 5/8 added — the eighth-note groupings of two and three, and the 3+5 split of a 4/4 bar. 4/8 was left out as 2/4 in practice. The title said "10" while the table held eleven; it now counts fourteen.)*

- **AC-1.2.3** — 7/8 is 7 ungrouped Beats
  - **Given** a Measure is set to 7/8
  - **When** its Beats are generated
  - **Then** the Measure has 7 Beats of one eighth note each
  - **And** the Measure is not grouped into 3 Beats of 2+2+3, nor any other sub-grouping

- **AC-1.2.4** — 6/8 is 6 ungrouped Beats
  - **Given** a Measure is set to 6/8
  - **When** its Beats are generated
  - **Then** the Measure has 6 Beats of one eighth note each
  - **And** the Measure is not grouped into 2 dotted-quarter Beats

---

### User Story 3 - Mixed subdivision within a Beat, via Recipes

*Traceability: `US-1.3` — Mixed subdivision within a Beat, via Recipes*

**As** the Composer, **I want** to give one part of a Beat a different subdivision feel than another part, **so that** I can capture patterns that actually mix feels within a single beat (e.g. straight 8ths for the first half, triplet feel for the second half), which the tool previously couldn't represent at all.

**Independent Test**: Apply each Recipe to a Beat and assert its Slot count and Subdivision Group structure, including both mixed-feel split Recipes.

**Acceptance Scenarios**:

- **AC-1.3.1** — Default Recipe for a quarter-note Beat
  - **Given** a Beat in a 4/4 Measure is created or reset
  - **When** its default Recipe is assigned
  - **Then** it receives the Straight 16ths Recipe: 4 Slots, one Subdivision Group, all straight

- **AC-1.3.2** — Default Recipe for an eighth-note Beat
  - **Given** a Beat in a 6/8 Measure is created or reset
  - **When** its default Recipe is assigned
  - **Then** it receives the Straight 16ths Recipe: 2 Slots, one Subdivision Group, all straight

- **AC-1.3.3** — New Recipe Slots start off
  - **Given** a Beat has just received a default Recipe (AC-1.3.1 or AC-1.3.2)
  - **When** its Slots are initialized
  - **Then** every one of its Slots starts off, Accent Level 0

- **AC-1.3.4** — Recipes applicable to a quarter-note Beat
  - **Given** a Beat in a 4/4 Measure
  - **When** the Composer arms a Recipe and taps that Beat (AC-1.3.11)
  - **Then** exactly these five Recipes apply to it, and any other Recipe is inert on it:

  | Recipe | Slots | Subdivision Groups |
  |---|---|---|
  | Straight 16ths | 4 | one group: 4 straight 16th-note Slots |
  | Straight 8ths | 2 | one group: 2 straight 8th-note Slots |
  | Triplet 8ths | 3 | one group: 3 triplet-8th-note Slots |
  | Straight → Triplet split | 5 | Slots 1–2: straight 16ths (the beat's first 8th note); Slots 3–5: triplet 16ths (the beat's second 8th note) |
  | Triplet → Straight split | 5 | Slots 1–3: triplet 16ths (the beat's first 8th note); Slots 4–5: straight 16ths (the beat's second 8th note) |

- **AC-1.3.5** — Recipes applicable to an eighth-note Beat
  - **Given** a Beat in a 6/8, 7/8, 9/8, or 12/8 Measure
  - **When** the Composer arms a Recipe and taps that Beat (AC-1.3.11)
  - **Then** exactly these two Recipes apply to it, and no triplet or mixed-feel Recipe does — arming one and tapping this Beat changes nothing:

  | Recipe | Slots | Subdivision Groups |
  |---|---|---|
  | Undivided | 1 | one group: 1 Slot, the whole eighth note |
  | Straight 16ths | 2 | one group: 2 straight 16th-note Slots |

  - *(AC-1.3.4 and AC-1.3.5 revised 2026-08-17. Both described a per-Beat Recipe *menu* —
    "when the Composer opens its Recipe picker, exactly these N are offered". No per-Beat
    picker was ever built: the only Recipe control was one dropdown hardwired to Measure 1,
    Beat 1, so no Beat but that one could be given a Recipe at all. Rather than build a menu
    on every Beat — which the grid cannot afford, since AC-15.1.14/1 requires every Beat in a
    Measure to be the same width and AC-15.1.10 forbids sideways scroll at 192 Slots (768 since the 2026-10-23 cap) — Recipes
    are now armed on a strip and painted onto Beats, the idiom the pitch strip already uses.
    A Pattern may mix 4/4 and 6/8 Measures, so one strip necessarily shows Recipes that some
    visible Beats cannot take; these ACs now say which Recipes *apply* to a Beat and that the
    rest are inert on it, which is the same musical guarantee — no triplet feel on an eighth-note
    Beat — stated for the interaction that exists.)*

- **AC-1.3.6** — Recipe change resets only that Beat
  - **Given** Beat 1 has the Triplet 8ths Recipe with Slot 2 accented, and Beat 2 (in the same Measure) has the Straight 8ths Recipe with both Slots accented
  - **When** the Composer changes Beat 1's Recipe to Straight 16ths
  - **Then** Beat 1's Slots reset to 4 off Slots
  - **And** Beat 2's Slots, and every Slot in every other Measure, are unchanged

- **AC-1.3.7** — Recipe change on a Beat that has notes requires confirmation
  - **Given** a Beat on the Straight 16ths Recipe (4 Slots) with Slots 1, 2, and 4 active
  - **When** the Composer selects the Straight 8ths Recipe (2 Slots) for it
  - **Then** the system requires confirmation — *"Changing subdivision will clear 3 note(s) on this beat — continue?"* — before applying
  - **And** on confirming, the Beat becomes 2 Slots, both off; on cancelling, the Beat keeps the Straight 16ths Recipe and all 3 notes

- **AC-1.3.8** — Confirmation is required in both directions, since any Recipe change clears the Beat
  - **Given** a Beat on the Straight 8ths Recipe (2 Slots) with both Slots active
  - **When** the Composer selects the Straight 16ths Recipe (4 Slots) for it
  - **Then** the system still requires confirmation — *"Changing subdivision will clear 2 note(s) on this beat — continue?"* — even though 4 Slots is more than 2, because AC-1.3.6 clears the Beat regardless of direction

- **AC-1.3.9** — Accent works identically on a triplet-feel Slot
  - **Given** a Slot in the triplet-feel first group of a Beat on the Triplet → Straight split Recipe
  - **When** the Composer taps it
  - **Then** Accent Level 0–3 is available on it exactly as on any straight-feel Slot, with its specific default computed per Epic 3

- **AC-1.3.10** — Recipe change on an empty Beat applies with no confirmation
  - **Given** a Beat on the Straight 8ths Recipe with both Slots off
  - **When** the Composer selects the Triplet 8ths Recipe for it
  - **Then** the change applies immediately with no prompt, since no notes are lost

- **AC-1.3.11** — A Recipe is armed on a strip, then painted onto any Beat
  - **Given** a Pattern of more than one Measure
  - **When** the Composer arms a Recipe on the Recipe strip and taps anywhere within a Beat
  - **Then** that Beat takes the armed Recipe — any Beat of any Measure, not only the first —
    subject to the applicability rules of AC-1.3.4 and AC-1.3.5 and the clear-confirmation of
    AC-1.3.7 and AC-1.3.8
  - **Cases**:
    - **AC-1.3.11/1** — With no Recipe armed, tapping within a Beat cycles Slot accents exactly as before
    - **AC-1.3.11/2** — With a Recipe armed, tapping any Beat of any Measure applies it to that Beat alone
    - **AC-1.3.11/3** — A Recipe inapplicable to the tapped Beat's note value leaves that Beat unchanged
    - **AC-1.3.11/4** — The armed Recipe stays armed across taps, and tapping the armed chip disarms it
    - **AC-1.3.11/5** — Arming a pitch on the pitch strip disarms the armed Recipe
  - *(Added 2026-08-17. The Recipe control was one dropdown hardwired to Measure 1, Beat 1, so
    US-1.3's whole subject — mixed subdivision across a Pattern — was unreachable for every other
    Beat. Arming and painting is chosen over a control on each Beat because the grid has no
    horizontal room to spare: AC-15.1.14/1 requires every Beat in a Measure to be the same width,
    and AC-15.1.10 forbids sideways scroll at the densest supported Pattern. It costs the grid
    nothing, works identically on every Beat, and reuses the pitch strip's idiom (US-2.2). A
    Recipe is not shown as a label on each Beat because the Slots already say it: four cells is
    Straight 16ths, three is Triplet 8ths, and a mixed Recipe draws its two groups apart.)*
  - *(Case /5 added 2026-09-05. Reported by the maintainer: in a Melodic Pattern, changing the
    octave and arming a degree, then tapping a Slot's note band, changed the Beat's subdivision
    instead of stamping the pitch — a Recipe armed earlier was still intercepting every grid tap,
    and nothing on the pitch strip ended that state. The two strips are brushes for the same grid,
    so operating one is choosing a tool: arming a degree or stepping the octave disarms the Recipe,
    and the grid goes back to stamping. Arming a Recipe does not touch the armed pitch, because the
    armed pitch has no disarmed state to go to — the asymmetry is in the state, not the rule.)*

- **AC-1.3.12** — The grid always states its active brush
  - **Given** the brush line directly under the grid
  - **When** the Composer works the grid in any Sound Mode
  - **Then** it names the brush a grid tap will use right now — never only how to enter a mode —
    and follows a brush switch the moment a strip is tapped
  - **Cases**:
    - **AC-1.3.12/1** — With a Recipe armed, the indicator names the Subdivision brush and the armed Recipe
    - **AC-1.3.12/2** — In Melodic mode with no Recipe armed, the indicator names the Note brush and the armed pitch
    - **AC-1.3.12/3** — In Percussive mode with no Recipe armed, the indicator states the accent default
    - **AC-1.3.12/4** — The indicator follows a brush switch in either direction, the moment a strip is tapped
  - *(Added 2026-09-05, alongside AC-1.3.11/5. The maintainer, having been trapped by an armed
    Recipe they could not see: the armed chip's fill and the Recipe strip's hint marked subdivision
    mode, but nothing ever said the grid was in note mode, so the two states did not read as two
    modes of one grid. The strips are exclusive brushes now — tapping one switches the tool — and a
    tool you switch by tapping needs a label that always says which is in hand. One line, in the
    hint's existing place, restating itself on every switch.)*
  - *(Revised 2026-09-13 with T272: the line moved from under the Subdivision strip to
    directly under the grid it describes. The two strips it reports on now sit in different
    groups — the Subdivision chips in Rhythm, the note chips in Melody — and on a phone only
    one group is on screen at a time (AC-15.1.7), so a line inside either would be out of view
    exactly when the other brush was armed.)*

---

### User Story 4 - Display and change a Measure's Time Signature in the grid

*Traceability: `US-1.4` — Display and change a Measure's Time Signature in the grid*

**As** the Composer, **I want** each Measure to show its own Time Signature directly in the grid and let me change it by tapping it, **so that** I can see at a glance where the meter shifts in a Pattern and edit it in place, without hunting for a separate control.

**Independent Test**: Render a multi-meter Pattern and confirm each Measure shows its own label with correct prominent/dimmed treatment, and that tapping a label changes only that Measure.

**Acceptance Scenarios**:

- **AC-1.4.1** — Time Signature label is itself the picker control
  - **Given** a Pattern containing 3 Measures
  - **When** the Composer views the Pattern editor
  - **Then** each of the 3 Measures displays its own Time Signature label showing that Measure's current Time Signature
  - **And** that label is itself the control — tapping it opens that Measure's Time Signature picker

- **AC-1.4.2** — Picker offers exactly the 14 supported values
  - **Given** the Composer taps a Measure's Time Signature label
  - **When** the picker opens
  - **Then** exactly these fourteen values are offered: 1/4, 2/4, 3/4, 4/4, 5/4, 6/4, 7/4, 2/8, 3/8, 5/8, 6/8, 7/8, 9/8, 12/8
  - **And** 1/4 is offered specifically so a single-beat drill cell can be a valid Pattern in its own
    right, looping every beat, rather than being padded or repeated to fill a longer Measure
  - **And** no free-text entry is possible
  - *(Revised 2026-08-17. The title said 10 while the body listed eleven and `TIME_SIGNATURES`
    held eleven — 1/4 was added without the title following. The count matters beyond tidiness:
    T5 matches a test name against the AC **title**, so a test named verbatim would have
    claimed ten while proving eleven.)*
  - *(Revised 2026-10-18 with AC-1.2.2: 2/8, 3/8 and 5/8 added at the maintainer's request, for splitting a bar into groupings of two, three and five eighths.)*

- **AC-1.4.3** — Each Measure's label reflects only its own Time Signature
  - **Given** a Pattern whose Measure 1 is 4/4 and Measure 2 is 3/4
  - **When** the Composer views the Pattern editor
  - **Then** Measure 1's label shows 4/4 and Measure 2's label shows 3/4, each reflecting only its own Measure

- **AC-1.4.4** — Prominent vs. dimmed label rendering
  - **Given** a Pattern whose Measures are 4/4, 4/4, 3/4, 3/4
  - **When** the Composer views the Pattern grid
  - **Then** all four Measures display their Time Signature label
  - **And** Measures 1 and 3 render theirs prominently, because each differs from the Measure before it (Measure 1 being the Pattern's opening Time Signature)
  - **And** Measures 2 and 4 render theirs dimmed, because each matches the Measure before it

- **AC-1.4.5** — Uniform-meter Pattern renders only Measure 1 prominently
  - **Given** a Pattern whose Measures are all 4/4
  - **When** the Composer views the Pattern grid
  - **Then** Measure 1 renders "4/4" prominently, and every other Measure renders "4/4" dimmed

- **AC-1.4.6** — Changing a dimmed label recalculates neighboring prominence
  - **Given** a Pattern whose Measures are 4/4, 4/4, 3/4 and the Composer taps Measure 2's dimmed "4/4" label
  - **When** the picker opens and the Composer selects 6/8
  - **Then** Measure 2's label becomes "6/8" rendered prominently
  - **And** Measure 3's "3/4" label remains prominent, as it still differs from Measure 2

- **AC-1.4.7** — Changing a prominent label recalculates neighboring prominence
  - **Given** a Pattern whose Measures are 4/4, 3/4, 3/4 and the Composer taps Measure 2's prominent "3/4" label
  - **When** the picker opens and the Composer selects 4/4
  - **Then** Measure 2's label becomes "4/4" rendered dimmed, as it now matches Measure 1
  - **And** Measure 3's "3/4" label becomes prominent, as it now differs from Measure 2

- **AC-1.4.8** — Read-only contexts show labels without a picker
  - **Given** a Pattern is displayed in a read-only context (library list preview or playback view)
  - **When** the Practicing Musician views it
  - **Then** every Measure displays its Time Signature label with the same prominent/dimmed treatment as AC-1.4.4
  - **And** tapping a label does not open a picker

---

### User Story 5 - Choose Sound Mode

*Traceability: `US-2.1` — Choose Sound Mode*

**As** the Composer, **I want** to set a Pattern to Percussive or Melodic, **so that** I control whether it plays fixed accent-driven tones for pure rhythm practice, or specific pitched notes for melodic practice, without needing two separate tools.

**Independent Test**: Toggle a Pattern between Percussive and Melodic and assert Key initialisation, Pitch-data preservation, and that Accent Levels are untouched.

**Acceptance Scenarios**:

- **AC-2.1.1** — Sound Mode changes take effect immediately
  - **Given** a loaded Pattern
  - **When** the Composer changes its Sound Mode
  - **Then** the change takes effect immediately, in either direction, with no confirmation required

- **AC-2.1.2** — New Pattern defaults to Percussive
  - **Given** no existing Pattern
  - **When** a new Pattern is created
  - **Then** its Sound Mode defaults to Percussive

- **AC-2.1.3** — Switching to Melodic requires a Key, defaulting to C
  - **Given** a Pattern with no Key previously set
  - **When** the Composer switches its Sound Mode from Percussive to Melodic
  - **Then** a Key is required to be active, and defaults to C if none was set

- **AC-2.1.4** — Pitch data survives a Sound Mode round-trip
  - **Given** a Melodic Pattern with per-Slot Pitch data, a Key, a scale, a Register and a progression
  - **When** the Composer switches its Sound Mode to Percussive and then back to Melodic
  - **Then** the melody reappears exactly as it was — none of it was deleted, only unused while the Pattern was Percussive
  - **Cases**:
    - **AC-2.1.4/1** — Every Slot's Pitch reappears exactly as it was
    - **AC-2.1.4/2** — The Key, scale, Register and progression reappear exactly as they were
    - **AC-2.1.4/3** — A Slot turned on while the Pattern was Percussive takes the tonic when it turns Melodic again, and a Slot turned off while Percussive keeps no Pitch
  - *(Revised 2026-10-31 at the maintainer's decision (T450). The criterion was right and the code was wrong: switching to Percussive deleted every Pitch, the Key, scale, Register and progression, and skipped the undo history, so an accidental toggle lost a melody for good — "I just hit the toggle by accident and then I lost a melody." The Given now names everything the melody depends on, since returning the degrees without their Key would bring the melody back transposed; Cases /1–/3 decompose it. The assumption note is dropped: the maintainer confirmed it. AC-2.5.4/3, AC-2.6.8/3 and data-model §7 rules 6, 7, 13, 14 and 19, which said the switch removes this data, are revised with it.)*

- **AC-2.1.5** — Sound Mode changes never alter Accent Levels
  - **Given** a Pattern with existing Accent Level data on its Slots
  - **When** the Composer switches Sound Mode in either direction
  - **Then** no Accent Level anywhere on the Pattern changes

- **AC-2.1.7** — Switching Sound Mode is one undoable edit
  - **Given** a Melodic Pattern
  - **When** the Composer switches it to Percussive and then presses Undo
  - **Then** the Pattern is Melodic again exactly as it was before the switch, as Undo restores any other edit (US-7.2)
  - *(Added 2026-10-31 with AC-2.1.4's revision (T450): the switch was the one edit that skipped the undo history.)*

- **AC-2.1.8** — A Percussive Pattern's exports carry none of its dormant melody
  - **Given** a Percussive Pattern still holding the Pitches, Key, scale, Register and progression of its Melodic past (AC-2.1.4)
  - **When** it is submitted (US-13.1) or exported as MIDI (US-12.1), or the whole library is backed up (US-7.6)
  - **Then** the submission and the MIDI file carry the Pattern as it plays, with none of that dormant data
  - **And** the backup carries it all, so a restored library loses nothing
  - **Cases**:
    - **AC-2.1.8/1** — A Percussive Pattern's submission and MIDI file carry no Pitch, Key, scale, Register or progression
    - **AC-2.1.8/2** — The whole-library backup keeps a Percussive Pattern's dormant melody, and a restore brings it back
  - *(Added 2026-10-31 with AC-2.1.4's revision (T450), at the maintainer's decision: what leaves the app is the Pattern as it sounds; the backup, being every store as it is, keeps everything.)*

- **AC-2.1.6** — The Sound Mode switch is in the Pattern header
  - **Given** any Pattern open, at any viewport width
  - **When** the Composer looks for the Sound Mode
  - **Then** a two-way Percussive | Melodic switch sits in the Pattern header, under the name, showing the current Mode — never inside a collapsed section, a tab or an accordion
  - **And** one tap on the other Mode switches, with AC-2.1.1's immediacy and, on a shipped Pattern, the naming flow of US-7.3
  - **Cases**:
    - **AC-2.1.6/1** — The header carries a Percussive | Melodic switch that marks the current Mode
    - **AC-2.1.6/2** — One tap on the other Mode switches the Pattern, and the switch shows the new Mode
    - **AC-2.1.6/3** — On a 390px viewport the switch is reachable without opening any tab or accordion
  - *(Added 2026-09-13 with the layout regroup, T272. The Mode was a dropdown inside the Edit accordion, the third section from the foot of the panel — and it is the first decision about a new Pattern, deciding which half of the controls the panel shows. The usability review of 2026-09-13 walked "build a melody from nothing" and found the musician scrolling to the bottom to find it, then back up to the strip it revealed.)*

---

### User Story 6 - Assign Pitch to a Slot

*Traceability: `US-2.2` — Assign Pitch to a Slot*

**As** the Composer, once a Pattern is Melodic with a Key chosen, **I want** to assign each active Slot a specific scale degree and octave, **so that** I'm authoring a real, deliberate melody rather than relying on some automatic pitch-cycling behavior I can't fully control.

**Independent Test**: In a Melodic Pattern, arm a pitch on the strip, stamp it onto sounding Slots via their note bands, and assert the Pitch/Accent invariant holds on every path.

**Acceptance Scenarios**:

*(This story was substantially revised on 2026-08-17. It had described a pitch strip
with an armed pitch painted onto Slots; what was built instead was a Degree and an
Octave dropdown in the Edit accordion, acting on whichever Slot was last tapped —
with no visible marker for which Slot that was, and no way to select a Slot without
also cycling its Accent. The strip is now built as specified, with two changes to
the original: a Slot's tap area is split so pitch and Accent are separate gestures
(AC-2.2.10), and stamping is confined to Slots that already sound (AC-2.2.5).)*

*(2026-09-12: US-2.6 adds a second kind of Pitch the strip can arm — a chord-tone role that
resolves through a progression. It is a starting point the Composer re-stamps at will, so the
"automatic pitch-cycling behavior I can't fully control" this story was written against is
still absent: nothing here ever changes a Slot the Composer did not stamp or fill.)*

- **AC-2.2.1** — One Pitch per Slot, no chords
  - **Given** a Slot that already has a Pitch assigned
  - **When** the Composer assigns it a different Pitch
  - **Then** the new Pitch fully replaces the old one — a Slot never holds more than one Pitch (no chords)

- **AC-2.2.2** — Armed pitch defaults to degree 1, octave 4, and stays armed
  - **Given** a Melodic Pattern
  - **When** the pitch strip is shown
  - **Then** its armed pitch is degree 1 (the root) at octave 4 — the base octave, stored as `octaveOffset: 0`
  - **And** whatever is armed stays armed until the Composer changes it: stamping a Slot does not disarm it, and switching Pattern does not reset it, so a run of Slots can be given the same Pitch by tapping each in turn
  - **And** it is session state, not a stored preference — a reload starts at degree 1, octave 4 again, the same as a first visit
  - *(Revised 2026-08-17. This previously read "a Pattern entering Melodic mode for the first time, with no prior Pitch data". The armed pitch is state on the strip, not data on the Pattern, so it has no first time — it is the same on every showing. The persistence clauses are new: staying armed across stamps is what makes a run of Slots one tap each rather than a re-arm each, and keeping it out of `rm.settings.v1` keeps a transient tool position from becoming a stored schema.)*

- **AC-2.2.3** — Octave stepper clamps at its bounds
  - **Given** the octave stepper on the pitch strip
  - **When** the Composer steps beyond octave 1 or octave 7
  - **Then** the value clamps at that bound rather than wrapping
  - **And** the stepper reads as an absolute octave number, 1 to 7, while the Pattern stores `octaveOffset` −3 to +3 against the base octave of 4 — the stored representation is unchanged by this control (data-model §4)

- **AC-2.2.4** — Degree strip chromatic span
  - **Given** a Melodic Pattern with an active Key
  - **When** the Composer views the degree strip
  - **Then** it shows one chip per chromatic degree of the octave — `1`, `b2`, `2`, `b3`, `3`, `4`, `#4`, `5`, `b6`, `6`, `b7`, `7` — each armed by a single tap, with no separate accidental control and nothing hidden behind an extend control
  - **Cases**:
    - **AC-2.2.4/1** — All twelve chromatic degrees are shown at once, each armed by a single tap
    - **AC-2.2.4/2** — There is no flat/natural/sharp mode: a chip is the degree it names, so arming `b3` never relabels or re-pitches any other chip
    - **AC-2.2.4/3** — Degrees above the octave are reached with the octave stepper — a ninth is stamped as degree `2` an octave up — while a stored Pattern whose tokens use `8`–`15` still displays and plays unchanged
  - *(Revised 2026-08-23. This previously specified diatonic buttons `1`–`8` (extendable to `15`) modified by a flat/natural/sharp mode control. The maintainer reported the mode control unreadable in practice: armed degree 4 in F named `Bb4` while the control showed ♮ pressed — the ♮ described the unaltered *degree*, not the note — and pressing ♯ relabelled the entire strip. One chip per chromatic degree removes the mode entirely; the stored token vocabulary of data-model §4 is unchanged.)*

- **AC-2.2.5** — A Slot that is not sounding cannot be stamped
  - **Given** an off Slot and a currently armed pitch on the strip
  - **When** the Composer taps that Slot's note band
  - **Then** nothing changes: the Slot stays off, and no Pitch is assigned — a Pitch belongs to a note, and a Slot that does not sound has no note to hold one
  - **And** the note band is inert on such a Slot rather than looking tappable and refusing
  - *(Revised 2026-08-17. This previously read "Painting an off Slot sets Pitch and computed Accent together", so one gesture both sounded a Slot and pitched it. With the tap area split by AC-2.2.10 that conflates the two zones' jobs: the accent zone decides whether a Slot sounds, the note band decides what it sounds. Turning a Slot on is AC-2.2.11, and it does pick up the armed pitch — so the two-gesture path reaches the same place as the old one-gesture path.)*

- **AC-2.2.6** — Stamping a sounding Slot changes only its Pitch
  - **Given** a sounding Slot — whatever its Accent Level, and whether or not it already holds a Pitch — and a currently armed pitch on the strip
  - **When** the Composer taps that Slot's note band
  - **Then** its Pitch is replaced by the armed value and its Accent Level is left exactly as it was
  - **And** doing the same to further sounding Slots gives each of them that same armed pitch, one tap apiece

- **AC-2.2.7** — Cycling Accent to off clears Pitch too
  - **Given** an active Melodic Slot
  - **When** the Composer taps its accent zone to cycle Accent Level down to off (per Epic 3's override rule)
  - **Then** both its Accent Level and its Pitch clear together — a Slot cannot hold Accent 0 with a non-null Pitch, or Accent > 0 with a null Pitch

- **AC-2.2.8** — Accent/Pitch null-state invariant
  - **Given** any Slot in a Melodic Pattern, at any point
  - **When** its state is inspected
  - **Then** it always holds either (Accent 0, null Pitch) or (Accent > 0, non-null Pitch) — no UI path can produce any other combination
  - *(Clarified 2026-09-12 with US-2.6: a chord-tone Pitch — a role such as the 3rd, resolved through the chord in force — is a Pitch for the purposes of this invariant. A Slot holds a scale degree or a role, never both and never neither while it sounds.)*

- **AC-2.2.9** — Changing the armed pitch doesn't retroactively affect stamped Slots
  - **Given** Slots that have already been stamped with a pitch
  - **When** the Composer changes the armed degree, accidental or octave on the strip
  - **Then** none of those already-stamped Slots change — the new armed pitch only affects the next stamp

- **AC-2.2.10** — A Melodic Slot has two tap zones, and they do different jobs
  - **Given** a Melodic Pattern's grid
  - **When** the Composer looks at any Slot
  - **Then** it carries an accent zone along its top and a note band beneath it, as two separate controls
  - **And** tapping the accent zone cycles Accent Level exactly as it does in Percussive mode (US-3.1), never altering Pitch except by clearing it at off (AC-2.2.7)
  - **And** tapping the note band stamps the armed pitch, never altering Accent Level (AC-2.2.6)
  - **And** in Percussive mode there is no note band — the whole Slot is the accent zone, since there is no Pitch to hold
  - *(Added 2026-08-17. Pitch and Accent were previously the same tap: selecting a Slot to pitch it cost a trip round the four-step Accent cycle to put the Accent back.)*
  - *(Revised 2026-08-17. The note band was specified along the Slot's **top** edge and is now beneath the accent zone. With the band on top, the pitch sat between the eye and the accent fill it belongs to, and the maintainer reported reading both at once and resolving neither — the count and the accent are what a musician tracks while working on rhythm, so the melody goes underneath them. AC-2.2.14 carries the separation and relative weight this depends on.)*

- **AC-2.2.11** — Turning a Slot on takes the armed pitch
  - **Given** an off Slot in a Melodic Pattern and a currently armed pitch on the strip
  - **When** the Composer taps its accent zone to turn it on
  - **Then** its Accent Level is set to that Slot's computed metric default (Epic 3, US-3.1) and its Pitch is set to the armed value, in that one gesture
  - *(Added 2026-08-17, replacing the behaviour AC-2.2.5 used to carry. A Slot turned on in Melodic mode previously always took degree 1 at the base octave, ignoring the strip — so arming a pitch and building a line meant re-pitching every Slot after sounding it.)*

- **AC-2.2.12** — Both zones stay tappable at the smallest supported Slot
  - **Given** a 390px-wide (mobile) viewport and the largest supported Pattern — 32 Measures of 12/8 at Straight 16ths, per AC-15.1.10 — in Melodic mode
  - **When** the Composer aims at either zone of any Slot
  - **Then** the note band and the accent zone are each at least 24 CSS pixels in both dimensions, which the Slot's height accommodates rather than the note band being squeezed to a sliver
  - **And** the Slot stays at least 24 CSS pixels wide, so AC-15.1.10 continues to hold and the grid still never scrolls sideways

- **AC-2.2.17** — The note band's tap target follows the pointing device, not the screen size
  - **Given** a Melodic Pattern
  - **When** the Composer views it on a device with a precise pointer — a mouse or a trackpad — rather than a touchscreen
  - **Then** the hit area follows the pointing device rather than the viewport
  - **Cases**:
    - **AC-2.2.17/1** — On a precise pointer the note band's hit area shrinks to the strip it draws, so the Slot is shorter and the strip reads as the thin thing it is
    - **AC-2.2.17/2** — On a touchscreen, at any viewport width, it keeps the 24 CSS pixel target AC-2.2.12 requires — a tablet held in the hand is a touchscreen whatever its width
    - **AC-2.2.17/3** — The finger-sized target is the default, so a browser that cannot report the pointing device keeps it rather than losing it
  - *(Added 2026-08-17. AC-2.2.12's 24px floor was only ever about fingers, but it was being applied everywhere, which made the note band taller than it needs to be on the desktop where the maintainer actually composes. Keying this on the pointing device rather than the viewport is what keeps AC-2.2.12 intact where it matters: a 1024px tablet is wide, and still a touchscreen.)*

- **AC-2.2.13** — The pitch strip is present wherever pitches are edited
  - **Given** a Melodic Pattern at any viewport width
  - **When** the Composer views the grid
  - **Then** the pitch strip is visible alongside it without opening a collapsed section, since it is the palette the grid is stamped from — it heads the Melody group, which is the group on screen whenever a Melodic Pattern loads, at every width (AC-15.1.7/3)
  - **And**, given a Percussive Pattern, no pitch strip is shown at all — not shown-but-disabled (consistent with AC-2.1.2's treatment of Key)
  - *(Revised 2026-09-13 with T272. On a phone the workbench is tabbed (AC-15.1.7) and the strip lives on the Melody tab: "without opening anything" holds because that tab is the one selected when a Melodic Pattern loads, and switching Mode selects it again. Choosing the Rhythm or Practice tab hides it by the musician's own act, which is not a collapsed section.)*

- **AC-2.2.14** — The note band is subordinate to the counting syllable, and separated from it
  - **Given** a Melodic Slot that sounds
  - **When** the Composer looks at it while working on rhythm rather than melody
  - **Then** the note band sits below the accent zone, set apart from it and in lighter type, so that the eye can settle on the count and the accent without the pitch competing for it
  - **Cases**:
    - **AC-2.2.14/1** — The note band is rendered below the accent zone, not above it
    - **AC-2.2.14/2** — A visible gap separates the two zones, so neither reads as part of the other
    - **AC-2.2.14/3** — The note band's text is rendered at least a third smaller than the counting syllable, so the difference is legible as a difference rather than merely present
    - **AC-2.2.14/4** — The counting syllable is rendered bold and the note band's text is not, at a weight separation of at least 300 — a Medium face reads as bold at these sizes, so "bolder" is not enough
    - **AC-2.2.14/5** — Neither line of the note band is clipped on any axis: the band gives its two lines enough leading that ascenders and descenders are not shaved
    - **AC-2.2.14/6** — The counting syllable is the brightest text in the Slot, the scale degree dimmer, and the note name dimmer still — so the ordering survives a reader whose browser settings flatten every size and weight difference
  - *(Added 2026-08-17. The band was previously flush against the accent zone and carried heavier text than it needed, which is what made the two compete. Note that /3 was met by *raising* the syllable rather than shrinking the pitch: the maintainer could not read the pitch at the size that would otherwise have been needed, so the separation comes from the syllable growing.)*
  - *(/3 reversed on 2026-08-17, from two lines to one. It was stacked because side by side did not fit at the 24px minimum Slot width — but that arithmetic assumed a font this app does not control, and under the maintainer's 14px minimum it was wrong anyway. Stacking also made the band a second block of text, which is the opposite of the thin strip AC-2.2.14 asks for. On one line the band is half the height, and where the text needs more room the Slot widens and its Beat wraps within the Measure, which is what AC-15.1.10 already provides for.)*
  - *(/6 added last on 2026-08-17, and it is the one that actually holds. /3 and /4 both specify things a reader's browser can overrule: a minimum-font-size setting raises the syllable and the pitch to the same value, so no declared ratio survives it, and a substituted typeface with heavy weighted bottoms makes every weight look bold. Both are true on the maintainer's machine, which is why three passes at "make it smaller" changed nothing they could see. Colour is the one channel neither setting touches, so it is the one the ordering rests on; /3 and /4 remain as reinforcement where they are honoured.)*
  - *(/3 and /4 tightened, and /5 added, later on 2026-08-17. As first written, /3 said only "a smaller font size" and /4 only "bolder" — which 13px against 10px, and weight 700 against 500, both satisfied while looking identical on screen. A criterion that any difference passes is not a criterion; both now carry the margin that makes the difference visible. /5 exists because the first implementation shipped clipped text past a green gate: the truncation check ran on the horizontal axis only, and the two lines were overflowing the band vertically.)*

- **AC-2.2.15** — A Slot's note band names the note as well as the degree
  - **Given** a sounding Slot in a Melodic Pattern with a Key
  - **When** the Composer reads its note band
  - **Then** it carries both the degree and the note that degree names in this Key, so that reading the melody never requires converting a degree into a note in the head
  - **Cases**:
    - **AC-2.2.15/1** — The band shows the Slot's scale degree, including any accidental
    - **AC-2.2.15/2** — The band shows the note name that degree resolves to in the Pattern's Key — letter, accidental where the spelling has one, and absolute octave number
    - **AC-2.2.15/3** — The two are shown on one line within the band, so the band stays a thin strip under the accent zone rather than a second block of text competing with it
    - **AC-2.2.15/4** — Changing the Pattern's Key updates every note name shown, while no stored degree or octave value changes (AC-2.3.2)
    - **AC-2.2.15/5** — The note name is spelled diatonically against the Key: each degree takes its own letter, so degree 3 in D♭ is `F` and `b3` is `Fb` rather than `E`, which is how the interval is written on a stave
  - *(Added 2026-08-17. The grid previously showed the degree alone. A degree is what the Composer authors, but a note name is what they play on an instrument, and holding the conversion in the head is work the app can do.)*

- **AC-2.2.16** — The pitch strip names the note each degree will stamp
  - **Given** the pitch strip in a Melodic Pattern with a Key
  - **When** the Composer looks at the degree buttons
  - **Then** each shows both the scale degree and the note name it would stamp — the same pairing AC-2.2.15 puts in the grid, so the palette and the thing it stamps read alike
  - **Cases**:
    - **AC-2.2.16/1** — Each degree chip shows the note name it would stamp at the currently armed octave, alongside the degree
    - **AC-2.2.16/2** — Changing the Key or the octave updates those names, since they describe what the chip will do rather than what it is called
  - *(Revised 2026-08-23 with AC-2.2.4: the armed accidental no longer exists as an input to a chip's name — each chromatic chip carries its own accidental.)*

- **AC-2.2.18** — The armed control stays marked while the pointer is on it
  - **Given** an armed control on the pitch strip — any degree chip *(the accidental group this also named retired with AC-2.2.4's 2026-08-23 revision)*
  - **When** the pointer hovers it — including the hover state a touchscreen leaves stuck on a control after tapping it
  - **Then** the armed marking — the filled chip and the dark text sized to that fill — still applies, rather than the hover ground replacing the fill and leaving dark text on a dark chip
  - *(Added 2026-08-23. Reported by the maintainer: tapping a degree turned it black-on-black. The hover rule outranked the armed rule in specificity, so the armed chip kept its dark ink but swapped its bright fill for the hover ground — permanently, on a touchscreen, where hover sticks after a tap.)*

- **AC-2.2.19** — The Key is chosen on the pitch strip
  - **Given** a Melodic Pattern open
  - **When** the Composer looks for the Key
  - **Then** the Key picker is on the pitch strip, beside the scale picker — with the note palette it governs — and not in the Rhythm group among structural controls
  - **And** changing it there behaves exactly as before: guarded on a shipped Pattern (the AC-2.5.4 flow), renaming every note shown (AC-2.2.15/4, AC-2.2.16/2), never altering a stored degree (AC-2.3.2)
  - **Cases**:
    - **AC-2.2.19/1** — The Key picker renders on the pitch strip beside the scale picker
    - **AC-2.2.19/2** — The Rhythm group holds no Key picker
    - **AC-2.2.19/3** — In Percussive mode there is no Key picker anywhere, the pitch strip included (consistent with AC-2.3.3's treatment of Key)
    - **AC-2.2.19/4** — The Key picker carries a visible label of its own reading Key, and the strip's Note label names the degree chips it sits with — neither picker is left to be identified by the label of the other
  - *(Case /3's cross-reference corrected 2026-10-31 (T448): it cited AC-2.1.2, which is the Percussive default; Key's treatment in Percussive mode is AC-2.3.3's.)*
  - *(Added 2026-09-07 at the maintainer's request: "the key, when I'm in Melodic — I really think that should be in the notes section, because I'm up and hunting around trying to find it." The Key sat in the Edit accordion beside Sound and + Measure; everything else about a note — the scale, the degrees, the octave — already lives on the pitch strip.)*
  - *(/2 retitled 2026-09-13 with T272: the Edit accordion became the Rhythm group, which is where the structural controls now live.)*
  - *(/4 added 2026-09-13. Reported by the maintainer while working on US-2.9: "where it says it says note, and it says C — but I really, it should be key". The Key picker had no label of its own and sat immediately after the strip's Note label, so the label of the degree chips read as the label of the Key.)*

---

### User Story 7 - Transpose to a Key

*Traceability: `US-2.3` — Transpose to a Key*

**As** the Composer, **I want** to pick a root key for a Melodic Pattern, **so that** I can practice or transcribe the same melodic shape in whatever key I actually need, without re-authoring every Pitch by hand.

**Independent Test**: Change a Melodic Pattern's Key and assert playback re-transposes while stored degree/octave data is unchanged.

**Acceptance Scenarios**:

- **AC-2.3.1** — Default Key
  - **Given** a Pattern newly switched to Melodic mode with no Key previously chosen
  - **When** its Key is initialized
  - **Then** it defaults to C

- **AC-2.3.2** — Changing Key re-transposes without altering stored data
  - **Given** a Melodic Pattern with existing per-Slot degree/octave data
  - **When** the Composer changes its Key
  - **Then** playback immediately re-transposes to the new Key, and no stored degree/octave value on any Slot is altered

- **AC-2.3.3** — Percussive Patterns have no Key
  - **Given** a Percussive Pattern
  - **When** the Composer looks for a Key control
  - **Then** none is shown — Key is not applicable, not merely hidden or disabled

---

### User Story 8 - Audio quality

*Traceability: `US-2.4` — Audio quality*

**As** the Practicing Musician, **I want** both Sound Modes to sound the way the predecessor application did, **so that** what I practise against is the sound I already know, and the app stays a self-contained static artifact with no audio assets to fetch.

*(Revised 2026-08-17. This story originally specified a sampled piano, on the assumption that synthesis sounded insufficiently musical. Built and heard, the maintainer preferred the predecessor's synthesised engine for both Modes. That engine is now ported verbatim — see research.md D-003. The sampled-piano path and its soundfont dependency were removed.)*

*(Revised 2026-10-24 with US-2.13, Constitution 3.9.0. The synth is now one of three melodic voices, alongside a bundled Salamander Grand piano and the sampled guitar, and is no longer the only one. Piano is the default. This story now governs the Synth voice and Percussive mode. US-2.13 governs the choice and the sampled voices. AC-2.4.1, AC-2.4.2 and AC-2.4.4 are retitled to say which voice they govern, and AC-2.4.3 is revised so that a sampled voice still loading falls back to the synth rather than waiting. The maintainer asked: "I don't like the current synth sounds as the only option for piano.")*

**Independent Test**: Play both Sound Modes and assert each routes through the ported chain, that no network request is made for audio, and that neither Mode waits on an asset.

**Acceptance Scenarios**:

- **AC-2.4.1** — The Synth voice uses the ported synthesis chain
  - **Given** a Melodic Pattern during playback, with Synth the melodic voice (AC-2.13.1)
  - **When** any note sounds
  - **Then** it is produced by three detuned sine oscillators through a shared gain envelope, a low-pass filter sweeping 2000 Hz down to 600 Hz across the note's decay, and both a dry path and a reverb send — the predecessor's chain, unchanged

- **AC-2.4.2** — Percussive and Synth fetch no audio asset
  - **Given** the app is opened with Synth the melodic voice, and both Sound Modes are played
  - **When** network activity is observed
  - **Then** no request is made for any audio asset, from this origin or any other — Percussive and the Synth voice are pure Web Audio synthesis, and the reverb impulse is generated at runtime rather than loaded. The sampled voices' requests are governed by AC-2.13.4 and AC-19.7.1

- **AC-2.4.3** — Neither Sound Mode waits on anything to load
  - **Given** the app has just opened
  - **When** the Composer presses Play on a Melodic Pattern, or on a Percussive one
  - **Then** each sounds immediately, whatever the melodic voice: Percussive and Synth have nothing to load, and a sampled voice whose recordings are not yet ready sounds each note through the synth rather than waiting (AC-2.13.4/2) — Play is never held for a load

- **AC-2.4.4** — Synth notes share one reverb and one compressor
  - **Given** several Melodic notes sounding at once through the Synth voice
  - **When** they play
  - **Then** they route through a single shared convolver and a single shared dynamics compressor rather than one per note, so overlapping notes cost nothing extra and stacked notes cannot clip

- **AC-2.4.5** — Percussive playback stays dry and single-oscillator
  - **Given** a Percussive Pattern during playback
  - **When** any note sounds
  - **Then** it is a single sine oscillator bending down to 0.85× its starting frequency across a 0.1 s decay, routed through the shared compressor only — no chorus, no filter, no reverb

---

### User Story 9 - Per-Slot dynamics with musically-normal defaults

*Traceability: `US-3.1` — Set per-Slot dynamics, defaulting to musically-normal accent*

**As** the Composer, **I want** a Slot to default to the accent a musician would naturally give that metric position when I turn it on, **so that** I'm not manually re-accenting every downbeat and backbeat by hand on every single pattern I build.

**Independent Test**: Turn on Slots across every Beat position and Recipe and assert each lands on its computed metric default, then assert the override cycle from each starting default.

**Acceptance Scenarios**:

- **AC-3.1.1** — Turning on a Slot lands on its computed default, not a fixed value
  - **Given** Beat 2 of a 4/4 Measure, currently off
  - **When** the Composer turns on its first Slot
  - **Then** that Slot's Accent Level is set to Weak (1) — its computed metric default, per AC-3.1.2 — not a fixed value shared by every Slot regardless of position
  - *(Note added 2026-08-17. "Tapping a Slot" throughout this story means tapping its accent zone. In Melodic mode a Slot's tap area is split, and the note band along its top edge stamps Pitch instead — see AC-2.2.10. Nothing about the Accent values or the override cycle below changes; only the part of the Slot that triggers them. In Melodic mode this same tap also assigns the armed pitch, per AC-2.2.11.)*

- **AC-3.1.2** — Beat Accent table
  - **Given** a Measure set to time signature `<signature>`
  - **When** each Beat's default accent is computed
  - **Then** the Beats (position 1 → last) default to exactly:

  | `<signature>` | Beat accents, position 1 → last |
  |---|---|
  | 1/4 | Strong |
  | 2/4 | Strong, Weak |
  | 3/4 | Strong, Weak, Weak |
  | 4/4 | Strong, Weak, Medium, Weak |
  | 5/4 | Strong, Weak, Weak, Weak, Weak |
  | 6/4 | Strong, Weak, Weak, Medium, Weak, Weak |
  | 7/4 | Strong, Weak, Weak, Weak, Weak, Weak, Weak |
  | 6/8 | Strong, Weak, Weak, Medium, Weak, Weak |
  | 7/8 | Strong, Weak, Weak, Weak, Weak, Weak, Weak |
  | 9/8 | Strong, Weak, Weak, Weak, Weak, Weak, Weak, Weak, Weak |
  | 12/8 | Strong, Weak, Weak, Weak, Weak, Weak, Medium, Weak, Weak, Weak, Weak, Weak |

- **AC-3.1.3** — Within-Beat rule, 4-Slot Recipe on a Strong Beat
  - **Given** Beat 1 of a 4/4 Measure (Strong, per AC-3.1.2) on the Straight 16ths Recipe (4 Slots)
  - **When** each Slot's default accent is computed
  - **Then** Slot 1 = Strong, Slot 2 = Weak, Slot 3 = Medium, Slot 4 = Weak

- **AC-3.1.4** — Within-Beat rule, 4-Slot Recipe on a Weak Beat
  - **Given** Beat 2 of a 4/4 Measure (Weak, per AC-3.1.2) on the Straight 16ths Recipe (4 Slots)
  - **When** each Slot's default accent is computed
  - **Then** Slot 1 = Weak, Slot 2 = Weak, Slot 3 = Medium, Slot 4 = Weak — the "&" is Medium in every Beat, not only in strong ones, so the within-Beat shape is the same wherever you are in the Measure

- **AC-3.1.5** — Within-Beat rule, 4-Slot Recipe on a Medium Beat
  - **Given** Beat 3 of a 4/4 Measure (Medium, per AC-3.1.2) on the Straight 16ths Recipe (4 Slots)
  - **When** each Slot's default accent is computed
  - **Then** Slot 1 = Medium (the Beat's own level), Slot 2 = Weak, Slot 3 = Medium (the "&"), Slot 4 = Weak

- **AC-3.1.17** — A Slot that does not sound reads as silent at a glance
  - **Given** a Measure in which some Slots sound and some do not
  - **When** the Practicing Musician looks at the rhythm rather than at any one Slot
  - **Then** the sounding Slots carry the visual weight, so the shape of what plays is legible without reading each cell in turn
  - **Cases**:
    - **AC-3.1.17/1** — A silent Slot shows a dot in place of its counting syllable, so a cell either carries a syllable or does not, rather than carrying the same syllable at two weights
    - **AC-3.1.17/2** — That dot is dimmer than a sounding Slot's syllable, so the distinction survives a reader whose browser clamps small sizes to a minimum
    - **AC-3.1.17/3** — The syllable the dot stands for stays available to assistive technology, so nothing is lost that a sighted reader still gets from position
    - **AC-3.1.17/4** — The Accent bar keeps its proportion to the Slot at every Recipe, so a wide cell does not reduce the Accent to a detail
  - *(Added 2026-08-17. Every syllable was rendered identically whether or not its Slot sounded, so the largest, boldest thing in an empty cell was text carrying no information about the rhythm.)*
  - *(Revised the same day. The first attempt kept the syllable on a silent Slot and made it lighter, smaller and dimmer — three channels, and still too subtle to scan across a Measure in which most Slots sound. Replacing it outright is what the maintainer's predecessor app did and what they asked for: a cell either has a syllable in it or it has a dot, which is a difference in kind rather than in degree. /2 survives from that attempt because the reason for it does — at a browser-enforced minimum font size a smaller dot is clamped back up, and colour is the channel no reader setting overrules.)*

- **AC-3.1.18** — A cell is coloured by what it sounds, or by what it would sound
  - **Given** a Measure part-way through being written, where some Slots sound and some do not
  - **When** the Composer looks at it
  - **Then** each cell carries a colour saying where it sits in the Beat, so the Beat's shape is
    legible before anything has been written into it
  - **Cases**:
    - **AC-3.1.18/1** — A Slot that does not sound is tinted by its metric position — the Accent Level it would take if turned on — so a downbeat never looks like an "e"
    - **AC-3.1.18/2** — A Slot that sounds is tinted by its actual Accent Level instead, more strongly than any resting tint, so what sounds wins the eye over what merely could
    - **AC-3.1.18/3** — Its counting syllable takes the same Accent Level's colour, so the cell reads as one thing rather than as text sitting on an unrelated ground
    - **AC-3.1.18/4** — The syllable's colour clears 4.5:1 against the tint behind it at every Accent Level, since the fills are chosen for separability as blocks and are not all usable as text
  - *(Added 2026-08-17, carried over from a predecessor app of the maintainer's that reads better than this one did. The grid had one ground for every cell, so an empty Measure was a row of identical boxes and a half-written one gave no clue which positions were structurally strong. Tinting by metric position is the same information AC-3.1.2's table already computes, shown rather than left implicit.)*

- **AC-3.1.16** — The within-Beat shape is identical in every Beat
  - **Given** a 4/4 Measure with every Beat on the Straight 16ths Recipe
  - **When** every Slot's default accent is computed
  - **Then** the four Beats read: Strong Weak Medium Weak · Weak Weak Medium Weak · Medium Weak Medium Weak · Weak Weak Medium Weak
  - **And** only Slot 1 varies between Beats — it carries that Beat's own level — while Slots 2, 3 and 4 are Weak, Medium, Weak in every Beat without exception
  - *(Revised 2026-08-17. The "&" previously took one level below its own Beat, floored at Weak, so only Beat 1's "&" came out Medium. That was inconsistent between Beats, and it also made Beat 1's "&" equal in weight to the Beat 3 downbeat, which the metric hierarchy does not support. Three Accent Levels cannot represent a four-deep hierarchy, and this is the collapse that matches how the subdivision is played.)*

- **AC-3.1.6** — Within-Beat rule, 2-Slot Recipe
  - **Given** Beat 1 of a 2/4 Measure (Strong, per AC-3.1.2) on the Straight 8ths Recipe (2 Slots)
  - **When** each Slot's default accent is computed
  - **Then** Slot 1 = Strong, Slot 2 = Weak — a 2-Slot Recipe never produces a Medium Slot, since it has no position beyond the first and last

- **AC-3.1.7** — Within-Beat rule, 3-Slot Triplet Recipe
  - **Given** Beat 1 of a 3/4 Measure (Strong, per AC-3.1.2) on the Triplet 8ths Recipe (3 Slots)
  - **When** each Slot's default accent is computed
  - **Then** Slot 1 = Strong, Slot 2 = Weak, Slot 3 = Weak — a 3-Slot Recipe never produces a Medium Slot, since 3 is odd

- **AC-3.1.8** — Within-Beat rule, 5-Slot mixed Recipe
  - **Given** Beat 1 of a 4/4 Measure (Strong, per AC-3.1.2) on the Straight → Triplet split Recipe (5 Slots, per US-1.3's AC-1.3.4)
  - **When** each Slot's default accent is computed
  - **Then** Slot 1 = Strong, Slots 2–5 = Weak — a 5-Slot Recipe never produces a Medium Slot, since 5 is odd, and this holds regardless of the Recipe spanning two Subdivision Groups (straight then triplet)

- **AC-3.1.9** — Within-Beat rule, 1-Slot undivided Recipe
  - **Given** Beat 1 of a 6/8 Measure (Strong, per AC-3.1.2) on the Undivided Recipe (1 Slot)
  - **When** that Slot's default accent is computed
  - **Then** Slot 1 = Strong — the Beat's own accent, since there is only one Slot to hold it

- **AC-3.1.10** — Computed default recomputes fresh after a Recipe reset
  - **Given** Beat 3 of a 4/4 Measure, whose Straight 16ths Recipe was just changed to Straight 8ths and back to Straight 16ths, clearing its Slots each time (per AC-1.3.6)
  - **When** the Composer turns Slot 1 back on
  - **Then** it defaults to Medium — freshly recomputed from Beat 3's position, not from whatever Accent Level it held before the Recipe changes

- **AC-3.1.11** — Override cycle, Strong default
  - **Given** Slot 1 of Beat 1 in a 4/4 Measure, currently at its computed default of Strong (3)
  - **When** the Composer taps it three more times in a row
  - **Then** it goes Strong(3) → Weak(1) → Medium(2) → Off(0) on those three taps, and a fourth tap returns it to Strong(3)

- **AC-3.1.12** — Override cycle, Medium default
  - **Given** Slot 1 of Beat 3 in a 4/4 Measure, currently at its computed default of Medium (2)
  - **When** the Composer taps it three more times in a row
  - **Then** it goes Medium(2) → Strong(3) → Weak(1) → Off(0) on those three taps, and a fourth tap returns it to Medium(2)

- **AC-3.1.13** — Override cycle, Weak default
  - **Given** Slot 1 of Beat 2 in a 4/4 Measure, currently at its computed default of Weak (1)
  - **When** the Composer taps it three more times in a row
  - **Then** it goes Weak(1) → Medium(2) → Strong(3) → Off(0) on those three taps, and a fourth tap returns it to Weak(1)

- **AC-3.1.14** — Percussive accent-to-sound mapping is deterministic
  - **Given** a Percussive Slot at Accent Level 3 (Strong) and another at Accent Level 1 (Weak)
  - **When** both sound during playback
  - **Then** the Level-3 Slot is audibly louder and brighter than the Level-1 Slot, with the exact frequency/amplitude pair for each level fixed and deterministic — never randomized

- **AC-3.1.15** — Melodic accent-to-sound mapping is independent of Pitch
  - **Given** a Melodic Slot at Accent Level 3 (Strong) and another at Accent Level 1 (Weak), both assigned the same Pitch
  - **When** both sound during playback
  - **Then** the Level-3 Slot has a louder gain envelope and different decay time than the Level-1 Slot, while both play the identical Pitch

---

### User Story 10 - Play a Pattern on loop

*Traceability: `US-4.1` — Play a Pattern on loop*

**As** the Practicing Musician, **I want** to press Play and have the Pattern loop continuously with synced audio and a visual cursor, **so that** I can drill it hands-free without having to keep restarting it myself.

**Independent Test**: Play a multi-meter Pattern and assert timing accuracy over sustained looping, visual/audio sync, correct per-Measure iteration, and the stop-and-reset behaviour when the device suspends audio.

**Acceptance Scenarios**:

- **AC-4.1.1** — Playback stays sample-accurate over long loops
  - **Given** a Pattern at 120 BPM playing continuously for 500 loop repeats
  - **When** the audio timestamp of the first Slot of loop 500 is measured against the audio timestamp predicted from the Pattern's tempo and loop 1's start time
  - **Then** the two differ by less than 10 milliseconds — every event time is computed from `AudioContext.currentTime`, never from a wall-clock timer (`setTimeout`/`setInterval`), which is what keeps this bounded regardless of how long playback runs *(Assumption: the 10ms tolerance is a reasonable starting bound, not a number you've confirmed.)*

- **AC-4.1.2** — Visual highlight stays in sync with audio
  - **Given** a Pattern is playing
  - **When** a given Slot's audio event fires
  - **Then** that Slot's visual highlight appears within 20 milliseconds of the audio event, because the visual update is driven from the same scheduled event queue as the audio, not a separately-timed animation loop *(Assumption: the 20ms tolerance is a reasonable starting bound, not a number you've confirmed.)*

- **AC-4.1.7** — The playback highlight marks the counting cell, and fills it
  - **Given** a Pattern is playing
  - **When** the Practicing Musician follows along
  - **Then** the sounding Slot is marked in a way the eye lands on without being hunted for, on the part of the Slot carrying the count
  - **Cases**:
    - **AC-4.1.7/1** — It is the accent zone that is marked — the cell carrying the counting syllable — never the note band beneath it
    - **AC-4.1.7/2** — That cell fills completely with its own Accent colour, rather than being outlined
    - **AC-4.1.7/3** — The counting syllable stays legible against the fill, at every Accent Level
    - **AC-4.1.7/4** — A Slot that does not sound still shows the cursor as it passes, so the pulse can be followed through rests
  - *(Added 2026-08-17. AC-4.1.2 fixed the highlight's timing and said nothing about its appearance, so what shipped was a 2px outline — and in Melodic mode it was drawn around the whole Slot, which reads as a box around the note name rather than around the count. The maintainer, following playback while practising, described hunting for it as stressful. A filled cell is found without effort; an outline has to be looked for.)*

- **AC-4.1.3** — Loop counter increments once per full pass
  - **Given** a Pattern is playing on loop
  - **When** the full Pattern (all Measures, in order) completes one pass
  - **Then** the loop counter increments by exactly 1

- **AC-4.1.4** — Mixed-meter Pattern plays each Measure by its own Time Signature
  - **Given** a Pattern whose Measure 1 is 4/4 and Measure 2 is 6/8
  - **When** it plays
  - **Then** each loop plays Measure 1's 4 quarter-note Beats followed by Measure 2's 6 eighth-note Beats, each Beat sounding according to its own Recipe, before the loop counter (AC-4.1.3) increments and the sequence repeats from Measure 1

- **AC-4.1.5** — Audio the device has actually taken away pauses the transport
  - **Given** a Pattern has been playing for 40 loops and the device takes audio away — the AudioContext reports `suspended` or `interrupted`, whether it announces that with a `statechange` or is merely found in that state at the next scheduling tick
  - **When** that suspension is detected
  - **Then** scheduling and sounding stop at once — no audio is scheduled or sounds while suspended — but the playback cursor's position and the loop counter are held rather than reset, so a suspension the device offers back can pick the run up from exactly here (AC-4.1.6)
  - **And** a page that is merely backgrounded or hidden, with its context still running, is **not** a suspension and does not pause anything: the run plays on
  - **Cases**:
    - **AC-4.1.5/1** — A context that reports `suspended` or `interrupted` pauses the run, holding its position and loop counter
    - **AC-4.1.5/2** — A page hidden while its context keeps running plays on — scheduling continues and the loop counter keeps climbing
  - *(Revised 2026-09-14: previously this reset the transport to the top of Measure 1 with the loop counter at 0, unconditionally. See AC-4.1.6's parenthetical for why.)*
  - *(Revised 2026-09-19 at the maintainer's request, from an iPhone report against AC-4.1.12's own first attempt: the keep-alive element did its job — the lock screen showed the app playing — and the Pattern still fell silent, because this criterion treated "the browser tab is backgrounded by the OS" as itself a suspension. `src/audio/context.js` fired the suspend signal the moment the page went hidden while the context was still running, so locking the phone made the app pause **itself**, whatever iOS would have allowed. Hidden is not proof that audio is gone; only the context's own state is. The shortcut existed because a mobile browser can suspend without firing `statechange`, and that job moves to the scheduling tick, which reads the context's real state each time it runs — a truthful signal rather than a proxy for one. The unrecoverable case (AC-4.1.6/2) is untouched and still catches a context that never comes back.)*

- **AC-4.1.6** — Returning after a suspension resumes automatically when the context recovers
  - **Given** playback was paused by a suspension (AC-4.1.5)
  - **When** the AudioContext the device took away comes back to running — the phone unlocks, the call ends, the tab returns to the foreground — while that is still the run it interrupted
  - **Then** playback resumes on its own from the loop and the position it paused at, with no Play press required
  - **Cases**:
    - **AC-4.1.6/1** — A recoverable suspension continues the same run: the loop keeps counting and the pass in progress finishes from where it paused, with no restart
    - **AC-4.1.6/2** — An unrecoverable suspension — the context stays stuck even after `src/audio/context.js`'s STUCK_STATES replace-and-close recovery has had its say, or that recovery hands back a genuinely different context object rather than the one that was interrupted — falls back to stop-and-reset, exactly as before this revision: the transport goes to stopped, the cursor returns to the first Slot of Measure 1, the loop counter resets to 0, and pressing Play starts a fresh run
  - *(Revised 2026-09-14 at the maintainer's request: practising hands-free with the phone screen off, the device backgrounding the tab or locking the screen — ordinary within a few minutes of a practice run — was resetting playback to the top of the Pattern every time, which defeats the point of a practice loop. The maintainer considered and declined the smaller alternative of merely remembering the position for the next manual Play, because the screen-off case is exactly the one where pressing Play by hand is not convenient. This is best-effort, not a guarantee: iOS Safari and other mobile browsers may still kill background audio outright regardless of what the app does, which is why Case /2 — falling back to today's stop-and-reset — is kept rather than assumed away. A replacement context counts as Case /2 too, not Case /1: its audio clock starts fresh and unrelated to the interrupted context's, so nothing can re-anchor a paused run's position against it in place — that is not "the same run it interrupted" the way Case /1 requires, and AC-4.1.10's gesture-time recovery on Play, which rebuilds the graph against a replacement deliberately, is the path back whenever Case /2 is what happened.)*

- **AC-4.1.11** — Media Session state and metadata track playback, where the browser supports it
  - **Given** a browser exposing `navigator.mediaSession`
  - **When** playback starts, is paused by a recoverable suspension (AC-4.1.5), resumes (AC-4.1.6/1), or stops
  - **Then** `navigator.mediaSession.playbackState` follows `'playing'`, `'paused'`, `'playing'` again, or `'none'` in step, and `navigator.mediaSession.metadata` names the Pattern playing — best-effort scaffolding that makes some mobile OSes more willing to keep a backgrounded audio session alive, and gives the lock screen its own "Now Playing" treatment while it does
  - **Cases**:
    - **AC-4.1.11/1** — `playbackState` follows `'playing'`, `'paused'`, `'playing'` again and `'none'` across a start, a recoverable suspension, its resume and a stop, and `metadata` names the Pattern playing
    - **AC-4.1.11/2** — A browser without `navigator.mediaSession` — including the automated test environment — is unaffected: every call is a no-op and none of them throw
  - *(Added 2026-09-14 alongside AC-4.1.5/AC-4.1.6's revision: entirely feature-detected, so it changes nothing for a browser without the API and nothing here promises the OS will honour it — it is one more thing a background session can point to, not a guarantee it survives.)*

- **AC-4.1.12** — A keep-alive media element holds the audio session open while a run lasts
  - **Given** a mobile browser whose OS suspends a page's audio when the screen locks or the tab is backgrounded, and which keeps a page alive while it is playing media
  - **When** playback starts at a transport control
  - **Then** a looping media element starts alongside the run, playing generated silence — never a shipped audio asset — so the page holds an active media session for as long as the run lasts, and it is stopped when playback stops
  - **And** it plays that silence audibly rather than muted, and goes on playing it for the life of the run: AC-4.1.15's render is carried by a second element, so nothing done to the render can cost the page the session this one holds
  - **Cases**:
    - **AC-4.1.12/1** — Play starts the keep-alive element playing; Stop ends it
    - **AC-4.1.12/2** — A recoverable suspension leaves the keep-alive element playing, since being the thing the OS declines to kill is the whole of its job — only a stop ends it
    - **AC-4.1.12/3** — A browser that cannot play it — no `Audio` constructor, or a `play()` that rejects — is unaffected: playback starts, runs and stops exactly as it would without it, and nothing throws
  - *(Added 2026-09-19 from the maintainer's iPhone report — Case /2's "recoverable suspension" is AC-4.1.5's, named here rather than in the Case's own title, since an AC ID inside a title makes `check:trace`'s per-mention scan read the test as a wrongly-named proof of *that* AC (see T309): practising with the screen off, Safari was taking the audio away within a few seconds of the lock. AC-4.1.5/AC-4.1.6's revision made the return graceful — the run pauses and picks itself back up on unlock, which is what the maintainer observes — but nothing stopped the suspension happening in the first place, and a Pattern that goes silent the moment the screen sleeps cannot be practised hands-free. A page playing an audio element is the one lever a web page has over that decision. Best-effort, and more so than AC-4.1.11: it is a behaviour of Apple's that is neither specified nor promised, it cannot be proven in CI — no automated browser locks a real phone's screen — and it may stop working whenever Apple chooses. AC-4.1.5/AC-4.1.6 are deliberately kept underneath it as the fallback for when it does not hold, rather than being retired on the strength of it. Constitution 6's "no audio assets" is untouched: the silence is a runtime-generated buffer, the same standing as the reverb impulse.)*
  - *(Revised 2026-09-21: the maintainer reported this working exactly as far as it goes and no further — the lock screen showed the app playing and the Pattern still fell silent, because iOS suspends Web Audio on lock whatever the media session says. Holding the session was never going to be enough on its own; what it bought is an element that is already playing at the moment of locking, which AC-4.1.15 now uses to carry the sound. So the element's content is no longer always silence, and this criterion says so. It stays inaudible while the screen is on, which is what keeps the change invisible to anyone not locking their phone.)*
  - *(Revised again 2026-09-22, after T338 shipped with the render in **this** element: the two jobs turned out to be incompatible on iOS. A media session wants audible silence; a render waiting for the screen to lock wants to be muted; and one element cannot be both. They are two elements now, and this criterion describes only the one that holds the session — which never stops playing audible silence and so can never lose it. See AC-4.1.15/7 for the other half.)*

- **AC-4.1.13** — The OS's own Now Playing controls drive the transport
  - **Given** a browser exposing `navigator.mediaSession.setActionHandler`
  - **When** the Practicing Musician presses play, pause or stop on the OS's own transport controls — the lock screen, Control Centre, a headphone button — rather than the app's
  - **Then** the app's transport starts or stops in step, exactly as pressing the app's own Play or Stop would, including the reset-to-top that the app's Stop performs
  - **Cases**:
    - **AC-4.1.13/1** — The `'play'` action starts playback when the transport is stopped
    - **AC-4.1.13/2** — The `'pause'` and `'stop'` actions both stop playback when it is running
    - **AC-4.1.13/3** — A browser without `setActionHandler` is unaffected: registering the handlers is a no-op and nothing throws
  - *(Added 2026-09-19 alongside AC-4.1.12, which puts the app on the lock screen in earnest: once the OS shows Now Playing controls for this page, controls that do nothing are worse than no controls. The app has no pause of its own — the transport is Play and Stop (AC-4.1.1, AC-4.1.4) — so `'pause'` is mapped to the app's Stop rather than inventing a third transport state, and Case /2 says so outright so the mapping is a stated decision rather than a surprise on the lock screen.)*

- **AC-4.1.14** — Scheduling ticks come from the audio thread, so a backgrounded page keeps its cadence
  - **Given** a Pattern playing while the page is backgrounded, where `setInterval` is throttled to as little as once a minute
  - **When** the scheduler needs to top up its lookahead
  - **Then** the polling cadence is driven from the AudioContext's own thread — an `AudioWorklet` that posts a tick as it renders — rather than from a wall-clock timer, so the cadence survives the throttling, and it stops exactly when the context stops, which is the same signal AC-4.1.5 pauses on
  - **And** a browser without `AudioWorklet` falls back to the wall-clock timer and behaves exactly as it does today, adaptive lookahead included
  - **Cases**:
    - **AC-4.1.14/1** — Where `AudioWorklet` is available, the transport's ticks come from it and the wall-clock timer is not what drives scheduling
    - **AC-4.1.14/2** — Where it is not available, or its module fails to load, the wall-clock timer drives scheduling exactly as before and playback is unaffected
  - *(Added 2026-09-19 alongside AC-4.1.5's revision, and required by it: not pausing a hidden page is worthless on its own, because a hidden page's `setInterval` is throttled to roughly once a minute while the lookahead reaches at most 1.5 seconds ahead — the run would sound for a second and a half and then gap. An audio-thread tick is immune to that throttling, and it has a second property worth more than the first: it exists if and only if audio is actually flowing, so it cannot report a cadence the audio is not keeping. Constitution III is unaffected and better served — the tick still only drives the polling cadence, never when a note sounds, and the audio clock remains the only timebase.)*

- **AC-4.1.15** — The run is rendered ahead, so a locked screen keeps hearing it
  - **Given** a Pattern playing, on a browser that suspends Web Audio when the screen locks but keeps a playing media element sounding
  - **When** the screen goes off
  - **Then** the media element AC-4.1.12 already has playing takes the sound over from the live transport, from the position the run had reached, and keeps looping the Pattern — the same voices the transport plays, rendered ahead of time through `core/timeline` rather than approximated
  - **And** the screen coming back hands the sound to the live transport again
  - **Cases**:
    - **AC-4.1.15/1** — Play renders the run and gives it to the element, which keeps playing inaudibly until the screen goes off
    - **AC-4.1.15/2** — The page going hidden hands the sound to the element, seeked to the position the run had reached
    - **AC-4.1.15/3** — The page returning hands the sound back: the element goes inaudible again without ever stopping, so the media session is unbroken in both directions
    - **AC-4.1.15/4** — What is rendered is the whole cycle — every pass until the fills and progressions in force repeat — so a cycling run keeps cycling with the screen off, up to a memory ceiling past which the whole passes that fit are rendered and repeat
    - **AC-4.1.15/5** — A change to what is heard — a Pattern edit, a tempo, a swing, a setting — renders again, so the screen-off audio is never the previous run
    - **AC-4.1.15/6** — A browser with no `OfflineAudioContext`, or a render that fails, is unaffected: the live transport plays exactly as it would without any of this and nothing throws
    - **AC-4.1.15/7** — The carrier is silenced by `muted`, not by `volume`: a browser that ignores `volume` on a media element — iOS Safari does, where it is read-only — must still hear nothing from the carrier while the screen is on
  - *(Added 2026-09-21 from the maintainer's third iPhone report, and the last thing a web page can do about this: AC-4.1.12 put the app on the lock screen and AC-4.1.5's revision stopped the app pausing itself, and the Pattern still went silent the instant the screen locked — because iOS suspends Web Audio on lock and no media session changes that. A media element, though, is exactly what iOS does keep playing with the screen off; the app already had one playing, holding the session. So the run is rendered ahead into that element, and the element carries the sound across the lock. Three consequences the maintainer accepted in advance: an edit made with the screen off is not heard until the screen wakes, since what is playing was rendered before it; the whole cycle is rendered where it fits under a memory ceiling, chosen over a single pass so a progression cycle keeps moving; and the handover is a seek and a volume change at the visibility event, because that is the last moment the page is certainly allowed to run code. The live transport's own position is unchanged by any of this, so waking the screen picks the run up where AC-4.1.6 left it rather than where the element had reached — a seam at the moment of waking, accepted rather than hidden, since the alternative is re-seeking a running transport from a media element's clock.)*
  - *(Case /7 added 2026-09-22 from the maintainer's fourth iPhone report, against this criterion's own first implementation: "it's playing the rhythm twice, and one of them is slightly out of time." The screen-off half worked — with the screen off he heard it once, correctly — but with the screen on he heard the live transport and the carrier at once, because the carrier was silenced with `volume = 0` and **iOS Safari ignores `volume` on a media element**. Every gate passed: desktop Chromium honours `volume`, so nothing in CI could hear the fault. The Case is written as the platform rule rather than as "use muted", so the test that proves it makes `volume` read-only the way iOS does rather than asserting which property the code sets.)*

- **AC-4.1.8** — Opening another Pattern during playback switches playback to it
  - **Given** a Pattern is playing
  - **When** the Practicing Musician opens a different Pattern — from the library list, or via Prev/Next (US-5.5)
  - **Then** the previous Pattern stops sounding and the newly opened Pattern plays from its beginning — Measure 1, loop counter at 0 — with its own remembered playback settings applied (AC-4.2.4, AC-4.4.6, AC-4.4.10)
  - **And** when nothing is playing, opening a Pattern starts no audio — playback still begins only at a transport control (FR-010)
  - **Cases**:
    - **AC-4.1.8/1** — Opening a Pattern during playback keeps the transport running and switches the audible Pattern to the one opened
    - **AC-4.1.8/2** — The Pattern opened during playback starts from its beginning, with the loop counter at 0
    - **AC-4.1.8/3** — Opening a Pattern while stopped starts no audio
  - *(Added 2026-08-23 at the maintainer's request: opening a Pattern from the library mid-playback left the previous Pattern sounding, so the panel showed one rhythm while the transport played another. Switching the running transport honours FR-010 — opening a Pattern is a user gesture.)*

- **AC-4.1.9** — Edits during playback are heard from the next pass
  - **Given** a Pattern playing on loop
  - **When** the Practicing Musician edits its content — toggling or accenting a Slot, changing a Beat's Recipe, stamping a pitch, or changing the Key, scale or Sound Mode
  - **Then** the current pass finishes under the Pattern as it sounded, and the next pass plays the edited Pattern — playback never stops, restarts, or jumps mid-pass
  - **And** the loop counter keeps counting: an edit never resets the run
  - **And** tempo, swing, the swing feel, and opening another Pattern keep their own behaviour — an immediate restart from the top (AC-4.2.2, AC-4.4.7/3, AC-4.1.8) — since they retime or replace the whole run rather than editing its content
  - **Cases**:
    - **AC-4.1.9/1** — An accent or Slot edit during playback sounds from the start of the next pass, with the transport running throughout
    - **AC-4.1.9/2** — A Recipe change during playback sounds from the start of the next pass
    - **AC-4.1.9/3** — A pitch, Key, scale or Sound Mode change during playback sounds from the start of the next pass
    - **AC-4.1.9/4** — The loop counter keeps counting across an edit rather than resetting
    - **AC-4.1.9/5** — A structural edit — adding a Measure, or a Time Signature change — takes effect at the next pass, with the pass length re-derived
  - *(Added 2026-09-07 at the maintainer's request: "if I'm editing the notes while I'm playing, it doesn't actually pick up the edits until I hit stop and restart … the next time the cycle plays through, it should reflect the new pattern." The transport froze its timeline at Play, and no content edit reached it. Next-pass pickup was chosen over an immediate restart deliberately — every existing "takes effect" AC restarts from the top, which under a hand that is editing while listening would reset the groove on every tap.)*

- **AC-4.1.10** — Play recovers audio the device took away
  - **Given** the device took audio away while the app was backgrounded — iPadOS Safari leaves the audio context reporting `interrupted`, other platforms `suspended` — and the transport stopped and reset (AC-4.1.5)
  - **When** the Practicing Musician returns to the app and presses Play
  - **Then** audio sounds again: the Play gesture resumes the context whichever suspended state it reports, and a context that stays dead after a resume is replaced with a fresh one — never requiring the app to be closed and reopened (FR-011)
  - **Cases**:
    - **AC-4.1.10/1** — The gesture-time resume recovers a context reporting `interrupted`, not only `suspended`
    - **AC-4.1.10/2** — A context still not running after a resume attempt is replaced, and the shared audio graph is rebuilt against the replacement rather than reused
    - **AC-4.1.10/3** — After the tab is backgrounded and returns, pressing Play sounds the Pattern again without a reload
  - *(Added 2026-09-07 from the maintainer's iPad report: "if I minimize the app and go to a different app and I come back, the sound is gone … I have to close the app down and restart it." FR-011 always required recovery on the next user gesture, but no AC decomposed that clause, so nothing tested it — and the resume path only handled `'suspended'`, silently skipping the `'interrupted'` state iPadOS actually reports. The suspension *detector* knew about `'interrupted'`; the recovery half did not.)*
  - *(Cross-reference added 2026-09-14 with AC-4.1.5/AC-4.1.6's revision: the Given clause's "transport stopped and reset" now describes only AC-4.1.6/2, the unrecoverable case — AC-4.1.6/1's recoverable suspension pauses and comes back on its own, never reaching a state where a deliberate Play is needed. This AC's gesture-time resume stays exactly as specified for the case where AC-4.1.6's own best-effort auto-resume could not bring the context back; it is the fallback AC-4.1.6/2 falls back to, not a separate path.)*


- **AC-4.1.16** — A Reset audio action rebuilds playback on demand
  - **Given** notes have stopped sounding, whatever the cause
  - **When** the Practicing Musician presses Reset audio in Pattern actions
  - **Then** playback stops, the audio context is closed and replaced inside that press, the audio graph is rebuilt against the replacement, and a confirmation note sounds; if shortly afterwards the replacement still is not running with its clock moving, a message says to quit and reopen the app
  - **Cases**:
    - **AC-4.1.16/1** — A Reset audio action sits in Pattern actions, ahead of Delete
    - **AC-4.1.16/2** — Pressing it stops playback, replaces the context inside the press without waiting on the old one to close, and sounds a confirmation note on the replacement
    - **AC-4.1.16/3** — When the replacement's clock still is not running, a message says to quit and reopen the app, and a reset that works shows no message
  - *(Added 2026-10-18 at the maintainer's request. With Fret Navigator open alongside on the Mac — both as Safari web apps — switching between them sometimes left one silent, and neither reloading nor reopening its page brought sound back: only quitting that app (⌘Q) did, because only that restarts Safari's audio for the app. AC-4.1.10's recovery only runs on Play and cannot reach that state. The maintainer asked for "a way of reliably being able to reload it", as Fret Navigator's Reset audio (its AC-1.8.7) gives, and placed it in Pattern actions. No page code can restart Safari's audio, so the action checks its own result and says plainly when quitting is the only way back. The replacement is created synchronously and the old context's close() is never awaited: a frozen context's close() need not ever settle, and Safari will not start a context created after an await.)*
---

### User Story 11 - Adjust tempo

*Traceability: `US-4.2` — Adjust tempo*

**As** the Practicing Musician, **I want** to set tempo via a slider or presets, **so that** I can practice a difficult pattern slower before working up to performance speed.

**Independent Test**: Change tempo during playback and assert immediate restart at the new tempo, clamping at both bounds, and per-Pattern vs global default resolution.

**Acceptance Scenarios**:

- **AC-4.2.1** — Default tempo and range
  - **Given** a new Pattern
  - **When** it is created
  - **Then** its tempo defaults to 80 BPM, adjustable within a clamped range of 18–300 BPM
  - *(Revised 2026-08-22: ceiling raised from 220 to 300 BPM at the maintainer's request. The floor, the default, and the preset list are unchanged; 300 is reached via the slider.)*
  - *(Revised again 2026-09-07: the preset row now reaches the ceiling — AC-4.2.6 — and the tempo can be typed exactly — AC-4.2.5 — so "300 is reached via the slider" no longer describes the only route. The range, floor and default are unchanged.)*

- **AC-4.2.2** — Tempo change restarts playback immediately
  - **Given** a Pattern is playing at 80 BPM, partway through Beat 2 of its 4/4 Measure
  - **When** the Practicing Musician changes tempo to 120 BPM
  - **Then** playback restarts from the top of the Pattern at 120 BPM immediately, rather than finishing the current loop at 80 BPM first
  - **And** the loop counter (AC-4.1.3) resets to 0, since the restart begins a new run

- **AC-4.2.3** — Tempo default: carried from the Pattern just left, overridden by a tempo of the Pattern's own
  - **Given** the Practicing Musician has been playing a Pattern at 100 BPM, and now opens a Pattern with no tempo of its own — one that carries the 80 BPM default and that they have never set a tempo on
  - **When** that Pattern loads
  - **Then** it loads at 100 BPM: the tempo in effect on the Pattern just left carries over, whether the Musician set it by hand or it came with that Pattern
  - **And**, given instead the Pattern being opened has a tempo of its own, it loads at that tempo regardless of what was carried — a tempo of its own being either a remembered tempo the Musician set on it (AC-4.2.4), or an authored tempo that differs from the 80 BPM default, shipped or saved
  - **And** the carried tempo survives a reload, and before any Pattern has been opened on a fresh install it is 80 BPM (AC-4.2.1)
  - **And** a Pattern the Musician has personalized — one with any remembered playback setting of its own (AC-4.2.4, AC-4.4.6, AC-4.4.10), whichever setting that was — takes nothing from the carry: it loads at what it remembers, at its authored values for the rest, and at the defaults otherwise. The carry reaches only Patterns the Musician has never adjusted
  - **Cases**:
    - **AC-4.2.3/1** — A Pattern with no tempo of its own loads at the tempo in effect on the Pattern just left
    - **AC-4.2.3/2** — A tempo the Musician has set on a Pattern outranks the carried tempo
    - **AC-4.2.3/3** — An authored tempo differing from the 80 BPM default outranks the carried tempo
    - **AC-4.2.3/4** — The tempo carries even when the Musician never touched the tempo control on the Pattern just left
    - **AC-4.2.3/5** — The carried tempo survives a reload, and is 80 BPM before any Pattern has been opened
    - **AC-4.2.3/6** — A Pattern with any remembered playback setting takes no carried tempo, even when what was remembered is its swing
  - *(Revised 2026-08-22: shipped Patterns gain a per-Pattern remembered tempo, stored as a playback setting rather than on the frozen Pattern — see AC-4.2.4.)*
  - *(Revised 2026-09-12 at the maintainer's request: "a lot of rhythms I practice in a row need to be sped up, but I always end up starting at eighty and then changing it." The global last-used default was written to `rm.settings.v1` on every tempo change and never read back, and it could not have helped if it were: 172 of the 208 shipped Patterns carry the 80 BPM default as an authored tempo, so "no tempo of its own saved" never described any of them. Two changes: what carries is now the tempo **in effect** on the Pattern just left rather than the last one set by hand, and a shipped tempo counts as the Pattern's own only when it differs from the default. The consequence, accepted knowingly: a Pattern deliberately set to exactly 80 BPM is indistinguishable from one that never had a tempo chosen, so the carried tempo wins there.)*
  - *(Case /6 added 2026-09-13 at the maintainer's request, with AC-4.4.17/6: the carry had decided field by field, so a Pattern with a remembered swing and no remembered tempo still took the tempo in effect on the Pattern just left. A Pattern the Musician has set anything on is theirs as they left it; the carry is for Patterns they have not yet touched.)*

- **AC-4.2.4** — Tempo is remembered per Pattern, shipped Patterns included
  - **Given** a shipped Pattern the Practicing Musician set to 150 BPM
  - **When** that Pattern is next loaded — later in the session or after a reload
  - **Then** it loads at 150 BPM: the tempo set on any Pattern is stored as a playback setting when it changes and applied again on load
  - **And** the shipped Pattern itself is unchanged — the remembered tempo lives in the overlay store (`rm.overlays.v1`), never on the frozen Pattern
  - **Cases**:
    - **AC-4.2.4/1** — A shipped Pattern's tempo change is applied again when the Pattern is next loaded, surviving a reload
    - **AC-4.2.4/2** — The remembered tempo lives in the overlay store and the shipped Pattern's own data is unchanged
  - *(Added 2026-08-22 at the maintainer's request: "I would like the app to remember what tempo and swing percentage I've set for any rhythm that I've played … not stored as part of the rhythm, but more of a playback setting … applied when you load the rhythm and saved when it changes." Owned Patterns already behave this way via their own saved tempo; this extends the same memory to shipped Patterns without thawing them.)*

- **AC-4.2.5** — Tempo can be typed exactly
  - **Given** the pinned bar (AC-15.1.17)
  - **When** the Practicing Musician types a BPM into the tempo entry field and commits it
  - **Then** exactly that tempo applies, clamped to 18–300 — with the same effect as the slider reaching the value: the restart of AC-4.2.2, the memory of AC-4.2.3–AC-4.2.4
  - **Cases**:
    - **AC-4.2.5/1** — A typed BPM applies exactly, and the slider follows it
    - **AC-4.2.5/2** — A typed value outside 18–300 clamps to the nearer bound, and a non-numeric entry leaves the tempo unchanged
    - **AC-4.2.5/3** — The field always shows the current tempo, however it was last set — slider, preset, or typing
  - *(Added 2026-09-07 at the maintainer's request: "I also don't have a way of just setting the tempo … to enter it exactly." The slider spans 283 integer values across a phone-width track, so any specific BPM was a hunt.)*
  - *(Revised 2026-09-13 with T272: the entry field rides in the pinned bar beside Play, so an exact tempo is set from any scroll offset; the slider and the preset row stay in the Practice group.)*

- **AC-4.2.6** — The tempo presets reach the ceiling
  - **Given** the Practice group
  - **When** the Practicing Musician looks at the tempo preset row
  - **Then** it offers 57, 67, 80, 90, 104, 120, 150, 180, 200, 220, 240, 260, 280 and 300, and tapping one sets exactly that tempo
  - **Cases**:
    - **AC-4.2.6/1** — The preset row offers exactly those fourteen values, in ascending order
    - **AC-4.2.6/2** — Tapping the 300 preset sets the tempo to the ceiling
  - *(Added 2026-09-07: T202 raised the ceiling from 220 to 300 but left the preset row at 220, so the top of the range was slider-only — and the maintainer asked for "more preselector buttons". The four additions continue the 20 BPM spacing the top of the old row already used.)*
  - *(Wording revised 2026-09-13 with T272: "the playback settings" became the Practice group. Every preset stays — the maintainer: "I do like having a lot of those toggle switches … trying at different speeds.")*

- **AC-4.2.7** — The tempo counts the first Measure's Beat, and every note lasts its written length
  - **Given** a Pattern whose Measures may mix quarter-note and eighth-note Beats
  - **When** it plays, clicks, counts in, prints or exports at a tempo
  - **Then** the tempo counts the Beat of the Pattern's first Measure — its tempo unit, a quarter note (♩) in a /4 meter or an eighth note (♪) in a /8 meter — per minute, and every Beat lasts its own written length against it: an eighth-note Beat is half a quarter-note Beat, whatever the unit
  - **Cases**:
    - **AC-4.2.7/1** — Beside the BPM entry a mark reads ♩ or ♪ for the note the tempo counts; it is not a control, and pressing it changes nothing
    - **AC-4.2.7/2** — At ♩ = 120 a quarter-note Beat lasts 0.5 s and an eighth-note Beat 0.25 s; at ♪ = 120 an eighth-note Beat lasts 0.5 s and a quarter-note Beat 1 s
    - **AC-4.2.7/3** — A 3/8 Measure and a 5/8 Measure together last exactly as long as one 4/4 Measure at the same tempo, in playback and in the exported MIDI file
    - **AC-4.2.7/4** — With the click counting the Beat, the metronome clicks every Beat at its own length, and the count-in counts the first Measure's Beats at their length
    - **AC-4.2.7/5** — A Pattern saved with a tempo unit of its own counts its first Measure's Beat instead, and the stored unit is not written back when it is saved
    - **AC-4.2.7/6** — Changing the first Measure between a /4 and a /8 meter changes the note the tempo counts, the number staying as it was
  - *(Added 2026-10-18 at the maintainer's request. Until now tempo counted Beats, and an eighth-note Beat lasted as long as a quarter-note one — so a 3/8 + 5/8 pair beside a 4/4 bar played for twice the bar's length. The maintainer: "you cannot have quarter notes and 8th notes have the same duration. The playback engine needs to calculate the duration of each note accurately. Usually in music we say what counts as a beat." The ♩/♪ choice, and leaving ♩. out (Constitution Principle I), chosen the same day. No shipped Pattern has an eighth-note Measure, so none is retimed. research.md D-017.)*
  - *(Revised 2026-11-21 at the maintainer's request, T540: the ♩/♪ control is gone, and the tempo counts the first Measure's Beat. It read "the tempo counts the Pattern's tempo unit", with /1 a control switching ♩ and ♪, /4 "The metronome clicks every Beat at its own length …", and /5 a Pattern that states no unit counting its first Measure's Beat, the unit stated on opening so a later meter change would not retime it. The maintainer, at ♩ = 150, switched to ♪ expecting a click twice as fast and heard everything at half speed: "I would think the pulse would be on eighth notes at that point … The actual tempo should be based on the time signature." What the click counts became its own setting, AC-4.3.7. Told before the work that a Pattern whose unit was switched by hand against its meter changes speed, the maintainer chose to remove the control rather than keep it beside the new setting. /6 added the same day. research.md D-017, amended.)*

---

### User Story 12 - Metronome click and count-in

*Traceability: `US-4.3` — Metronome click and count-in*

**As** the Practicing Musician, **I want** to enable a metronome click and a count-in measure, **so that** I have a clear timing reference before and during playback.

**Independent Test**: Enable each, assert the click is Sound-Mode-independent, count-in length matches the first Measure's Beat count, and both settings survive a reload.

**Acceptance Scenarios**:

- **AC-4.3.1** — Metronome/count-in defaults
  - **Given** a new Pattern
  - **When** it is created
  - **Then** its metronome click defaults to off and its count-in defaults to on

- **AC-4.3.2** — Click tone is identical across Sound Modes
  - **Given** a Percussive Pattern and a Melodic Pattern, both with the metronome click enabled
  - **When** each plays
  - **Then** the click tone is acoustically identical in both — the click never changes with Sound Mode

- **AC-4.3.3** — Count-in length matches the first Measure's Beat count
  - **Given** a Pattern whose first Measure is 6/8 and count-in is enabled
  - **When** playback starts
  - **Then** exactly 6 clicks (one per Beat of that 6/8 Measure) play before the Pattern's first audible event
  - **And**, given instead the first Measure is 4/4, exactly 4 clicks play before playback starts

- **AC-4.3.4** — Metronome setting persists across reloads
  - **Given** the Practicing Musician turns the metronome click off
  - **When** they reload the app (or return in a later session)
  - **Then** the metronome click is still off — the setting persists across reloads, not just within the current session

- **AC-4.3.5** — Count-in setting persists across reloads
  - **Given** the Practicing Musician turns count-in off (from its on-by-default state, AC-4.3.1)
  - **When** they reload the app (or return in a later session)
  - **Then** count-in is still off — the setting persists across reloads, the same way metronome click does (AC-4.3.4)

- **AC-4.3.6** — Metronome/count-in have no per-Pattern override, unlike tempo
  - **Given** the metronome and count-in persistence in AC-4.3.4–4.3.5
  - **When** compared to tempo's persistence model, which supports a per-Pattern override on top of the global last-used value (AC-4.2.3)
  - **Then** metronome and count-in are treated as a single global app-wide preference with **no** per-Pattern override — every Pattern always uses the one current global on/off value, confirmed

- **AC-4.3.7** — The musician chooses what the metronome click counts
  - **Given** the metronome click on
  - **When** the musician chooses what it counts — the Beat, sixteenths, eighths, quarters, halves, wholes or the Measure
  - **Then** the click sounds once per that note value against the tempo, starting again on every Measure's downbeat, and nothing but the click changes
  - **Cases**:
    - **AC-4.3.7/1** — A click-value menu sits beside every Click or Metronome toggle, offering Beat, 16ths, 8ths, Quarters, Halves, Wholes and Measure, with Beat chosen on a first load
    - **AC-4.3.7/2** — Beat clicks every Beat of each Measure at its own length: four clicks in a 4/4 Measure, six in a 6/8 one
    - **AC-4.3.7/3** — A note value clicks at its written length against the tempo: at ♩ = 120 in 4/4, 16ths every 0.125 s, 8ths every 0.25 s, quarters every 0.5 s, halves every 1 s and wholes every 2 s
    - **AC-4.3.7/4** — Measure clicks once in every Measure, on its downbeat
    - **AC-4.3.7/5** — The click starts again at every bar line: the first click of each Measure is on its downbeat and accented, and a value that does not fill the Measure evenly stops at the bar line — a half-note click in 3/4 sounds on Beats 1 and 3, a quarter-note click in 7/8 on Beats 1, 3, 5 and 7, a whole-note click in 3/4 once
    - **AC-4.3.7/6** — The count-in is unchanged by it: one click for each Beat of the first Measure
    - **AC-4.3.7/7** — It is one app-wide setting, kept across reloads, with no per-Pattern override, and the Composer's metronome counts what it says
    - **AC-4.3.7/8** — Changing it while the Composer plays stops and restarts nothing: the click counts the new value from the next click
  - *(Added 2026-11-21 at the maintainer's request, T540: "I actually would like more options. I'd like to be able to do eighth notes, 16th notes, quarter notes, half notes, whole notes, and full measures … this is really on the metronome itself. The actual tempo should be based on the time signature. So they're two slightly different things." Decisions taken with the maintainer the same day: the click starts again at every bar line rather than running straight through; the count-in keeps counting Beats; one app-wide setting. Decision taken without asking: Beat is an eighth choice and the default, since an app-wide value has to click a 4/4 and a 6/8 Pattern as they clicked before; and in Practice changing it restarts the run, as every setting there does (AC-4.2.2). Constitution 3.10.1 states that the click is a listening aid and not a reading of the meter; research.md D-017, amended.)*

---

### User Story 13 - Swing

*Traceability: `US-4.4` — Swing*

**As** the Composer, **I want** to apply swing to straight-feel portions of a Pattern, **so that** it feels less mechanical without forcing me to hand-author a triplet feel where I don't actually want one.

**Independent Test**: Set swing on a straight Subdivision Group and assert the computed onset shift, and that triplet groups are unaffected and expose no control.

**Acceptance Scenarios**:

- **AC-4.4.1** — Swing default and range
  - **Given** a straight-feel Subdivision Group
  - **When** it is created
  - **Then** its swing amount defaults to 0, adjustable from 0–100 in integer steps

- **AC-4.4.2** — Per-group swing amounts carried in a Pattern's data play as authored
  - **Given** a Pattern whose data gives one straight-feel Subdivision Group a swing amount of 40 and another a swing amount of 60 — one of them the straight half of a Beat on the Straight → Triplet split Recipe (per AC-1.3.4) — with a Pattern-wide amount of 20
  - **When** it plays
  - **Then** each of those two groups swings at its own amount, 40 and 60, the triplet half is not swung, and the Pattern-wide 20 applies only to straight groups that carry no amount of their own (AC-4.4.13)
  - *(Revised 2026-10-31 at the maintainer's decision (T448). Its title said swing is "set" per Subdivision Group, and its When had the Composer look at a triplet group's swing setting — which AC-4.4.3 said does not exist, and which no screen has offered since the swing control became Pattern-wide (AC-4.4.12). What survives, per the second 2026-08-22 note below, is the data: per-group amounts play as authored. It is restated as that.)*
  - *(Clarified 2026-08-22: the swing **amount** stays per Subdivision Group. The swing **feel** — the pulse level the amount pairs at, AC-4.4.7 — is one value for the whole Pattern; a Pattern swings at one metric level however many groups carry amounts.)*
  - *(Clarified again 2026-08-22, later the same day: per-group independence is a property of the **data** — a shipped or imported Pattern may carry differing per-group amounts, which play as authored — while the swing **control** is Pattern-wide (AC-4.4.12). The maintainer found the control only ever reached Measure 1 Beat 1, so every other Measure played straight; a slider that silently governs one Beat is a defect, not independence. Per-group values act as overrides over the Pattern-wide amount (AC-4.4.13), and moving the control clears them so what is heard is what it shows.)*

- *(AC-4.4.3 "Triplet-feel groups have no swing control" was withdrawn 2026-10-31 at the maintainer's decision (T448). It presumed a swing control on each group; since AC-4.4.12 there is one Pattern-wide control and no group has one, so it was true of every group and proved nothing. What a musician sees on a Pattern with no straight-feel group is AC-4.4.14's.)*

- **AC-4.4.4** — Swing only affects the straight portion of a mixed Beat
  - **Given** a Beat on the Straight → Triplet split Recipe, with the straight group's (Slots 1–2) swing set to 60
  - **When** it plays
  - **Then** Slot 2's onset shifts later per AC-4.4.5's formula, while Slots 3–5 (the triplet group) play at their unshifted triplet timing regardless of the straight group's swing value

- **AC-4.4.5** — Swing timing formula
  - **Given** a straight Subdivision Group of *N* Slots (2 or 4, per US-1.3's Recipes) with swing amount *S* (0–100) and a per-Slot duration *d* seconds at the current tempo
  - **When** the group plays
  - **Then** every Slot keeps its nominal onset time **except** the Slot at position (*N*/2 + 1) — the first Slot of the group's second half — whose onset is delayed by `min(S / 100 × d, 0.95 × d)` seconds, and no other Slot's timing changes
  - **And**, worked example: Beat 1 of a 4/4 Measure at 120 BPM (quarter note = 0.5s) on the Straight 16ths Recipe (*N*=4, *d*=0.125s per 16th note) with swing 67 — Slot 3 (the "&", position *N*/2+1 = 3) nominally onsets at 0.250s after the beat starts, and instead onsets at 0.250s + min(0.67 × 0.125s, 0.95 × 0.125s) = 0.250s + 0.084s = 0.334s; Slots 1, 2, and 4 are unaffected *(Assumption: this formula, including the 0.95×d cap, is carried over from the original app's design and hasn't been explicitly re-confirmed for this rebuild.)* *(Clarified 2026-08-22: this formula is the timing of the default **8ths** swing feel. At the 16ths and Quarters feels the same long–short principle pairs a different pulse — AC-4.4.8 and AC-4.4.9; the maintainer found that a pattern sounding no "&" — quarters on 1 and 2, say — could never swing, because the one delayed pulse was never played.)*

- **AC-4.4.6** — Swing is a playback setting: it never forks a shipped Pattern, and is remembered per Pattern
  - **Given** a shipped Pattern is loaded
  - **When** the Practicing Musician changes a Subdivision Group's swing
  - **Then** the change applies to playback immediately with no naming prompt and no new Pattern created — unlike the content mutations of AC-7.3.1, swing is a playback setting like tempo
  - **And** the value is remembered per Pattern in the overlay store (`rm.overlays.v1`) and applied again on load; the shipped Pattern's own data is unchanged
  - **And** the library's `swing` Tag still derives from the shipped Pattern's own data — a playback swing does not make it filterable under `swing`, while the open Pattern's header reflects what is actually heard
  - **And** on an owned Pattern swing keeps saving into the Pattern itself, exactly as before
  - **Cases**:
    - **AC-4.4.6/1** — Changing swing on a shipped Pattern shows no naming prompt and creates no new Pattern
    - **AC-4.4.6/2** — The swing set on a shipped Pattern is applied again when it is next loaded, surviving a reload
    - **AC-4.4.6/3** — The remembered swing lives in the overlay store and the shipped Pattern's own data is unchanged
    - **AC-4.4.6/4** — A playback swing does not give a shipped Pattern the `swing` Tag in the library
  - *(Added 2026-08-22 at the maintainer's request: changing swing on a built-in forced "create a new rhythm", where tempo did not. Playback, the cursor and MIDI export all consume the one timeline built from the loaded Pattern, so an export of a loaded shipped Pattern carries the playback tempo and swing you hear — accepted knowingly. Duplicate detection compares the stores, not the loaded Pattern, and is unaffected.)*
  - *(Clarified 2026-08-22 with AC-4.4.12: since the control became Pattern-wide, the overlay remembers the one Pattern-wide amount rather than per-group entries. Per-group entries already stored keep applying on load, as overrides.)*

- **AC-4.4.7** — Swing feel: the Pattern chooses which pulse swing pairs at
  - **Given** a loaded Pattern
  - **When** the Practicing Musician looks at the Practice group
  - **Then** a Swing feel control offers exactly three levels — Quarters, 8ths, and 16ths — with 8ths, the AC-4.4.5 timing, selected by default
  - **And** the feel is one value for the whole Pattern
  - **And** selecting a feel takes effect immediately, with no confirmation step
  - **Cases**:
    - **AC-4.4.7/1** — The Swing feel control offers Quarters, 8ths, and 16ths, with 8ths selected by default
    - **AC-4.4.7/2** — The feel is one value for the whole Pattern
    - **AC-4.4.7/3** — Selecting a feel takes effect immediately, with no confirmation step
  - *(Revised 2026-08-22 with AC-4.4.12: /2 originally contrasted the Pattern-level feel against a per-group amount control. The amount control is now Pattern-wide too, so the contrast came out of the case title; per-group amounts live on as data overrides under AC-4.4.2 and AC-4.4.13.)*
  - *(Clarified 2026-08-23 with AC-4.4.14: "a loaded Pattern" here means one with at least one straight-feel Subdivision Group. On an all-triplet Pattern the feel control is absent along with the amount control, replaced by AC-4.4.14's note — a feel picker with no group to govern reads as a loading failure, which is how the maintainer reported it.)*
  - *(Added 2026-08-22 at the maintainer's request: swing delays the "&" of a beat, but a pattern that never sounds that "&" — quarters on 1 and 2, or a 16th figure whose long–short lives inside each half-beat — could never swing. The feel names the pulse the long–short pair sits on; no Slot moves and no subdivision is created or destroyed, so a 4-Slot group at the Quarters feel never produces 32nd notes.)*

- **AC-4.4.8** — 16ths feel: swing pairs the Slots within each half of a straight group
  - **Given** the Pattern's swing feel is 16ths, and a straight Subdivision Group of *N* Slots with swing amount *S* (0–100) and a per-Slot duration *d* seconds at the current tempo
  - **When** the group plays
  - **Then** in a 4-Slot group the Slots at positions 2 and 4 each onset later by `min(S / 100 × d, 0.95 × d)` seconds, while positions 1 and 3 keep their nominal onsets
  - **And** a 2-Slot group keeps every nominal onset — its Slots land on the first half of each 16th pair, where there is nothing to delay
  - **And** triplet-feel groups keep their unshifted timing, exactly as at the default feel (AC-4.4.4)
  - **Cases**:
    - **AC-4.4.8/1** — In a 4-Slot straight group, the Slots at positions 2 and 4 each onset later by min(S / 100 × d, 0.95 × d) seconds, while positions 1 and 3 keep their nominal onsets
    - **AC-4.4.8/2** — A 2-Slot straight group keeps every nominal onset at the 16ths feel
    - **AC-4.4.8/3** — Triplet-feel groups keep their unshifted timing at the 16ths feel

- **AC-4.4.9** — Quarters feel: swing pairs the Beats within a Measure
  - **Given** the Pattern's swing feel is Quarters, a Measure whose Beats pair off in order — first with second, third with fourth, and so on — a Beat duration *D* seconds at the current tempo, and *S* the swing amount of the first straight Subdivision Group of each pair's first Beat (0 when that Beat has none)
  - **When** the Measure plays
  - **Then** every sounding Slot in the second Beat of a pair onsets later by `min(S / 100 × D, 0.95 × D)` seconds, with the Beat's internal spacing unchanged
  - **And** the first Beat of each pair, and the unpaired final Beat of an odd-numerator Measure, keep their nominal onsets
  - **And** pairing restarts at each Measure's first Beat
  - **Cases**:
    - **AC-4.4.9/1** — Every sounding Slot in the second Beat of a pair onsets later by min(S / 100 × D, 0.95 × D) seconds, with the Beat's internal spacing unchanged
    - **AC-4.4.9/2** — The first Beat of each pair, and the unpaired final Beat of an odd-numerator Measure, keep their nominal onsets
    - **AC-4.4.9/3** — Pairing restarts at each Measure's first Beat

- **AC-4.4.10** — Swing feel is a playback setting: remembered per Pattern, never forking
  - **Given** a shipped Pattern is loaded
  - **When** the Practicing Musician changes the swing feel
  - **Then** the change applies with no naming prompt and no new Pattern created — a playback setting like tempo and the swing amount (AC-4.4.6)
  - **And** the feel is remembered per Pattern in the overlay store (`rm.overlays.v1`) and applied again on load; the shipped Pattern's own data is unchanged
  - **And** the feel alone never grants or removes the `swing` Tag — that Tag keeps tracking swing amounts (AC-5.3.4)
  - **And** on an owned Pattern the feel saves into the Pattern itself
  - **Cases**:
    - **AC-4.4.10/1** — Changing the swing feel on a shipped Pattern shows no naming prompt and creates no new Pattern
    - **AC-4.4.10/2** — The feel set on a shipped Pattern is applied again when it is next loaded, surviving a reload
    - **AC-4.4.10/3** — The remembered feel lives in the overlay store and the shipped Pattern's own data is unchanged
    - **AC-4.4.10/4** — A swing feel alone never grants or removes the `swing` Tag
    - **AC-4.4.10/5** — On an owned Pattern the swing feel saves into the Pattern itself

- **AC-4.4.11** — Swing feel participates in duplicate identity only when audible
  - **Given** two Patterns identical in every musical aspect except their swing feel
  - **When** duplicates are detected (AC-11.1.1)
  - **Then** they are not duplicates when any Subdivision Group's swing amount is above 0 — differing feels time the same notes differently
  - **And** they remain duplicates when every swing amount is 0, where the feel is inaudible
  - **Cases**:
    - **AC-4.4.11/1** — Patterns differing only in swing feel are not duplicates when any swing amount is above 0
    - **AC-4.4.11/2** — Patterns differing only in swing feel remain duplicates when every swing amount is 0

- **AC-4.4.12** — The swing control is Pattern-wide
  - **Given** a loaded Pattern of several Measures
  - **When** the Practicing Musician moves the swing control
  - **Then** the amount applies to every straight Subdivision Group in every Measure and Beat — not to Measure 1 Beat 1 alone — and what the control shows is what every Measure plays
  - **And** the amount is remembered per Pattern and applied again on load, exactly as AC-4.4.6 remembers it: the overlay store for a shipped Pattern, the Pattern itself for an owned one
  - **Cases**:
    - **AC-4.4.12/1** — The swing control's amount reaches every Measure and Beat of the Pattern
    - **AC-4.4.12/2** — A Measure added after swing is set inherits the amount with no further action
    - **AC-4.4.12/3** — The Pattern-wide amount set on a shipped Pattern is applied again when it is next loaded, surviving a reload
  - *(Added 2026-08-22, from the maintainer's report: "the first measure works fine … the second measure seems to ignore the swing feel." The slider only ever wrote to Measure 1 Beat 1 — the partial-reachability gap CLAUDE.md §2c names — so with an 8th pair on beat 1 of each Measure, only Measure 1 swung. The maintainer also asked outright that a Measure added later inherit the swing, with a test for that case.)*

- **AC-4.4.13** — Pattern-wide swing amount: the default every straight group inherits
  - **Given** a Pattern carrying a Pattern-wide swing amount *S*, alongside zero or more per-group amounts (AC-4.4.2's data capability)
  - **When** the Pattern plays
  - **Then** every straight Subdivision Group without its own per-group amount swings by *S* under the current feel (AC-4.4.5, AC-4.4.8, AC-4.4.9) — including groups in a Measure added, or a Beat re-subdivided, after *S* was set, since they inherit rather than copy
  - **And** a per-group amount, where present, takes precedence over *S* for its own group
  - **And** an *S* above 0 carries the `swing` Tag exactly as a per-group amount does (AC-5.3.4), and duplicate identity reads the amounts each group actually plays, however they are expressed
  - **Cases**:
    - **AC-4.4.13/1** — Every straight Subdivision Group in every Measure and Beat swings by the Pattern-wide amount
    - **AC-4.4.13/2** — A Measure added after the Pattern-wide amount is set inherits it
    - **AC-4.4.13/3** — A Beat whose Recipe changes after the Pattern-wide amount is set inherits it
    - **AC-4.4.13/4** — A per-group amount takes precedence over the Pattern-wide amount for its own group
    - **AC-4.4.13/5** — A Pattern-wide amount above 0 carries the `swing` Tag, and 0 with no per-group amounts removes it
    - **AC-4.4.13/6** — A Pattern-wide amount and per-group amounts spelling out the same values fingerprint as the same rhythm

- **AC-4.4.14** — A Pattern with no straight-feel group says swing doesn't apply
  - **Given** a loaded Pattern in which every Subdivision Group is triplet feel
  - **When** the Practicing Musician looks at the Practice group
  - **Then** no swing amount control and no Swing feel control is shown; in their place one short note explains that swing doesn't apply because the Pattern is all triplet feel — absent with a reason, in AC-4.4.3's spirit, never present-but-disabled
  - **And** a Pattern with at least one straight-feel Subdivision Group shows the swing amount and Swing feel controls and no note — mixed Recipes and all-Undivided Patterns included, since an Undivided Beat is a 1-Slot straight group and the Quarters feel (AC-4.4.9) exists precisely so such Patterns can swing
  - **Cases**:
    - **AC-4.4.14/1** — An all-triplet Pattern shows no swing amount control and no Swing feel control
    - **AC-4.4.14/2** — An all-triplet Pattern shows one note explaining swing doesn't apply to triplet feel
    - **AC-4.4.14/3** — A Pattern with a straight-feel group shows both swing controls and no note, all-Undivided Patterns included
  - *(Added 2026-08-23. The maintainer read the slider's absence on an all-triplet Pattern as a loading failure — the Swing feel picker stood alone with nothing to govern. Two changes: the absence now explains itself, and presence is decided by "any straight-feel group" rather than the old "any even-slot straight group", which wrongly hid the control on all-Undivided Patterns that the Quarters feel can swing.)*
  - *(Wording revised 2026-09-13 with T272, here and in AC-4.4.15–AC-4.4.16: "the playback settings" became the Practice group.)*

- **AC-4.4.15** — Swing presets
  - **Given** the Practice group on a Pattern with at least one straight-feel Subdivision Group
  - **When** the Practicing Musician looks at the swing amount control
  - **Then** a preset row offers 0, 15, 25, 33 and 50 — straight, light, moderate, the amount that lands an 8th pair's "&" exactly a triplet late at the 8ths feel, and hard — and tapping one sets the Pattern-wide amount exactly as moving the slider does (AC-4.4.12), clearing per-group overrides included
  - **Cases**:
    - **AC-4.4.15/1** — The swing preset row offers exactly 0, 15, 25, 33 and 50, in ascending order
    - **AC-4.4.15/2** — Tapping a swing preset sets the Pattern-wide amount and clears per-group overrides, exactly as the slider does
    - **AC-4.4.15/3** — On an all-triplet Pattern the preset row is absent along with the other swing controls (AC-4.4.14)
  - *(Added 2026-09-07 at the maintainer's request, with AC-4.4.16: the slider was the only way to set an amount, and on the iPad it was the hardest control in the app to operate — tempo at least had presets to fall back on. The values chosen with the maintainer 2026-09-07.)*

- **AC-4.4.16** — Swing can be typed exactly
  - **Given** the Practice group on a Pattern with at least one straight-feel Subdivision Group
  - **When** the Practicing Musician types an amount into the swing entry field and commits it
  - **Then** exactly that Pattern-wide amount applies, clamped to 0–100, with the same effect as the slider reaching the value — override clearing (AC-4.4.12), memory (AC-4.4.6) and the `swing` Tag (AC-4.4.13/5) included
  - **Cases**:
    - **AC-4.4.16/1** — A typed amount applies exactly, and the slider follows it
    - **AC-4.4.16/2** — A typed value outside 0–100 clamps to the nearer bound, and a non-numeric entry leaves the amount unchanged
    - **AC-4.4.16/3** — The field always shows the current amount, however it was last set — slider, preset, or typing
  - *(Added 2026-09-07 at the maintainer's request: "with both the tempo and the swing, I wanna be able to enter the value." Mirrors AC-4.2.5 for tempo.)*

- **AC-4.4.17** — Swing and swing feel never carry from the Pattern just left
  - **Given** the Practicing Musician has been playing a Pattern at swing 33 on the 16ths feel, and now opens a Pattern with no swing of its own — no remembered swing (AC-4.4.6, AC-4.4.10), no Pattern-wide amount above 0, and no per-group amounts (AC-4.4.2)
  - **When** that Pattern loads
  - **Then** it plays straight: swing 0 on the 8ths feel. Nothing about the swing on the Pattern just left reaches it — only the tempo carries (AC-4.2.3)
  - **And** a Pattern with swing of its own — remembered, Pattern-wide, or per-group — loads at that swing, exactly as before
  - **And** a reload changes nothing, because no swing is stored to carry: a fresh load starts every untouched Pattern straight
  - **Cases**:
    - **AC-4.4.17/1** — A Pattern with no swing of its own loads straight, whatever swing amount was in effect on the Pattern just left
    - **AC-4.4.17/2** — The swing feel does not carry either: a Pattern with no feel of its own loads on the 8ths feel
    - **AC-4.4.17/3** — A Pattern's own swing — remembered, Pattern-wide, or per-group — loads as it is
    - **AC-4.4.17/4** — No swing is stored to carry, so a reload starts an untouched Pattern straight
  - *(Reversed 2026-09-20 at the maintainer's request (T336). It used to say the swing amount and feel **carry** from the Pattern just left, exactly as the tempo does, with six Cases: the carry itself, the feel, a Pattern's own swing outranking it, reload persistence, the `swing` Tag staying off, and a personalized Pattern taking nothing. The maintainer, eight days on, found swing on shipped rhythm after shipped rhythm — "I honestly don't think any of them should have swing on them to start … I keep finding them, so I'm not sure what's going on" — and none of them had any: all 427 shipped Patterns are straight in the data. What they were hearing was this carry. One swing set on one rhythm followed them onto every untouched rhythm after it, and across reloads, until they set it back to 0. Tempo carrying earns its keep because nearly every rhythm needs a tempo other than 80; swing carrying did the opposite, since nearly every rhythm should be straight. Chosen with the maintainer the same day over carrying only until reload: swing never carries. Tempo still does (AC-4.2.3), and a Pattern the Musician set swing on keeps it (AC-4.4.6). Cases /5 and /6 are retired rather than renumbered: /5 was a guard on the carry, and /6 the carry's personalization rule; both are moot with no carry, and AC-4.4.6 and AC-4.2.3/6 still hold what they protected.)*
  - *(Added 2026-09-12 at the maintainer's request, with AC-4.2.3's revision: the Musician asked for tempo to carry across a practice run and chose to have swing carry with it, so a run of rhythms worked at one groove does not need the same two controls reset on every Pattern. The `swing` Tag clause is what keeps this from quietly re-opening AC-4.4.6's guarantee: a playback swing has never made a built-in filterable under `swing`, and a carried one must not either.)*
  - *(Case /6 added 2026-09-13 at the maintainer's request, with AC-4.2.3/6: the carry had decided field by field, so a Pattern with a remembered tempo and no remembered swing still took the swing in effect on the Pattern just left — the very Patterns the Musician had made their own were the ones a stray groove could reach. A Pattern the Musician has set anything on is theirs as they left it; the carry is for Patterns they have not yet touched.)*

---

### User Story 14 - Browse the library

*Traceability: `US-5.1` — Browse the library*

**As** the Practicing Musician, **I want** to see every Pattern in one place, **so that** I don't have to remember or guess where a given rhythm or melody lives before I can practice it.

**Independent Test**: Populate the library with shipped and custom Patterns and assert unified listing, correct metadata display, and Rating-then-alphabetical sort order.

**Acceptance Scenarios**:

- **AC-5.1.1** — Shipped and custom Patterns appear in one unified list
  - **Given** the library contains "Bossa Groove" (shipped with the app) and "My Custom Fill" (composed by the Practicing Musician)
  - **When** they open the library
  - **Then** both appear together in the same list, with no separate "custom" or "shipped" section dividing them

- *(AC-5.1.2 "Library entry shows name, meter, and Measure/Beat count" and AC-5.1.3 "Mixed-meter Pattern shows 'Mixed Meter' instead of one Time Signature" were withdrawn 2026-10-31 at the maintainer's decision (T448). Neither was ever built — no row has shown a meter or a Measure/Beat count — and AC-5.3.10 later settled that a row carries its name and Rating only, with AC-5.1.7's provenance marker beside them. The traceability burn-down found them standing unproven against that; a row that shows less is the design, not a gap.)*

- **AC-5.1.4** — Default sort order: alphabetical by name, then Rating descending between equal names
  - **Given** the library contains "Zebra Beat" (5★), "Apple Groove" (5★), "Mango Fill" (3★), "banana Riff" (3★), "Date Loop" (0★, unrated), and two Patterns named "Samba Break" rated 2★ and 4★
  - **When** the Practicing Musician views the library list with no other sort selected
  - **Then** the order is: "Apple Groove", "banana Riff", "Date Loop", "Mango Fill", "Samba Break" (4★), "Samba Break" (2★), "Zebra Beat" — names compare alphabetically without regard to case, and Rating, highest first, orders only Patterns whose names are equal
  - *(Revised 2026-10-31 at the maintainer's decision (T448). It said Rating descending first, then alphabetical within each Rating, and that "the list is never simply alphabetical top to bottom"; the library has sorted alphabetically, then by Rating between equal names, since it was built (T087, the same day as the criterion), which is the order the maintainer uses and chose to keep. AC-5.1.5, AC-5.1.6 and AC-5.2.3, which named the old order, follow it.)*

- **AC-5.1.5** — Sort order applies on top of Tag filtering
  - **Given** the same library as AC-5.1.4, with the Tag filter "warmup" active
  - **When** the filtered list renders
  - **Then** it applies the same alphabetical-then-Rating order (AC-5.1.4) to whichever Patterns match the Tag filter — sort order and filtering combine, they don't replace each other
  - *(Revised 2026-10-31 with AC-5.1.4 (T448): the order named was Rating descending, then alphabetical.)*

- **AC-5.1.6** — "List order" elsewhere in the doc means this sort order
  - **Given** the sort order from AC-5.1.4
  - **When** Prev/Next navigation (US-5.5) or Pattern Family display (US-11.2) references "the list" or "list order"
  - **Then** it means this alphabetical-then-Rating order, applied to whatever the current filter set is — not a separately defined ordering
  - *(Revised 2026-10-31 with AC-5.1.4 (T448): the order named was Rating descending, then alphabetical.)*

- **AC-5.1.7** — A library row says whether the Pattern ships with the app or is the musician's own
  - **Given** the library contains "Bossa Groove" (shipped with the app) and a Pattern of the same name the Practicing Musician edited into a copy of their own
  - **When** they look at the list
  - **Then** each row carries a provenance marker in words — "Built-in" on a shipped Pattern, "Custom" on one they own — so the two rows are told apart without opening either, while the list itself stays unified and undivided (AC-5.1.1)
  - **Cases**:
    - **AC-5.1.7/1** — A row for a shipped Pattern carries a marker reading "Built-in"
    - **AC-5.1.7/2** — A row for a Pattern the musician owns carries a marker reading "Custom"
    - **AC-5.1.7/3** — The marker says which it is in words, never by colour alone
    - **AC-5.1.7/4** — Two Patterns sharing one name, one shipped and one owned, are told apart by their markers, and both still sit in the one unified list
  - *(Added 2026-09-19. Asked for by the maintainer: "I'm really having trouble finding the ones I changed … I want to make sure I can easily find the built-in ones versus the ones that are not built-in." The `built-in` and `custom` automatic Tags (US-5.3) already exist and already filter correctly, and the shipped Patterns already carry them — but a row showed neither, and Tag chips were deliberately removed from rows (T151) because repeating them on every row made the list far longer to scroll. The provenance marker is the one piece of that information a row cannot do without: an edited copy keeps the name of the Pattern it came from (US-7.3), so without it two identical-looking rows are genuinely indistinguishable.)*

- **AC-5.1.8** — The library folds into groups
  - **Given** the library pane
  - **When** the Practicing Musician looks at the list
  - **Then** it is in groups — Arrangements, then Sections, then Chains, then Patterns — each under a heading that says how many entries it shows and folds the group away or opens it again, and what is folded is remembered
  - **Cases**:
    - **AC-5.1.8/1** — The library list is in groups, Arrangements ahead of Sections ahead of Chains ahead of Patterns, each under a heading naming the group and how many entries it shows, and the Arrangements, Sections and Chains groups are each absent while none is saved
    - **AC-5.1.8/2** — Tapping a group's heading folds the group, hiding its entries and leaving the heading, and tapping it again opens it; the heading says which it is
    - **AC-5.1.8/3** — Which groups are folded is remembered in `rm.settings.v1` and is in force after a reload
    - **AC-5.1.8/4** — Folding hides and never filters: the search and the Tag filters change a folded group's count as they do an open one's, and Prev/Next step through the Patterns whether or not their group is folded
  - *(/1 and the Then revised again 2026-11-20 with US-20.1, T519: saved Arrangements are the library's first group (AC-20.1.5/1).)*
  - *(/1 and the Then revised 2026-11-20 with US-5.7, T516: saved Chains joined the library as a group of their own between Sections and Patterns (AC-5.7.2). It read "Sections ahead of Patterns … and the Sections group is absent while no Section is saved".)*
  - *(Added 2026-11-15 at the maintainer's request, T495: "The library should also show sections. The library should allow me to collapse different 'sections' that contain sections or patterns or in future arrangements." The library already listed Sections ahead of the Patterns, AC-19.11.9/1; what is new is the Patterns' own heading and the folding. Decisions taken without asking: the foldable things are called groups here, so that Section means one thing; inside its group the Patterns list is the one unified list it was (AC-5.1.1, AC-5.1.7); every group starts open; a group for Arrangements joins these two when that feature exists.)*

---

### User Story 15 - Search by text

*Traceability: `US-5.2` — Search by text*

**As** the Practicing Musician, **I want** to filter the library by typing, **so that** I can jump straight to a Pattern I already know the name or description of.

**Independent Test**: Type a query and assert case-insensitive matching against name and description, with sort order preserved.

**Acceptance Scenarios**:

- **AC-5.2.1** — Search matches name and Tags
  - **Given** the library contains "Bossa Nova Groove", and "Samba Break" carrying the Tag "bossa-feel", and no other Pattern's name or Tags contain "bossa"
  - **When** the Practicing Musician types "bossa" into the search field
  - **Then** the list filters to show exactly "Bossa Nova Groove" and "Samba Break" — a Pattern matches when its name or any of its Tags contains the text, without regard to case
  - *(Revised 2026-10-31 at the maintainer's decision (T452). It said search matches name and description; no Pattern has ever had a description, and the search has always matched name and Tags. The example now shows a match by Tag.)*

- **AC-5.2.2** — Search matching is case-insensitive
  - **Given** the search from AC-5.2.1 showing only "Bossa Nova Groove"
  - **When** the Practicing Musician changes the search text to "BOSSA" (uppercase)
  - **Then** the same single result still shows — search matching is case-insensitive

- **AC-5.2.3** — Search results keep the library's default sort order
  - **Given** a search for "groove" matches "Zebra Groove" (5★) and "Apple Groove" (5★)
  - **When** the filtered list renders
  - **Then** it applies the same alphabetical-then-Rating order as AC-5.1.4 — "Apple Groove" before "Zebra Groove" — search filtering does not override the library's default sort order
  - *(Revised 2026-10-31 with AC-5.1.4 (T448): the order named was Rating descending, then alphabetical; the example holds under either.)*

- **AC-5.2.4** — Typing in the search field keeps the field focused
  - **Given** the Practicing Musician has clicked into the search field and typed "b"
  - **When** they keep typing "ossa" without touching anything else
  - **Then** the field still holds focus with the caret after the last character typed, the field reads "bossa", and the list has narrowed on every keystroke — filtering the list never takes focus away from the field being typed into

*(AC-5.2.4 added 2026-09-19. Reported by the maintainer: every keystroke in the
library search re-rendered the panel and rebuilt the input element, so the browser
dropped focus and the next character went nowhere. The criterion was never written
down — the search ACs asserted what the list shows, and nothing asserted that the
field survives showing it.)*

---

### User Story 16 - Organise by Tag, including automatic Tags

*Traceability: `US-5.3` — Organize by Tag, including automatic Tags*

**As** the Practicing Musician, **I want** to filter and organize Patterns purely by Tag, with some Tags applied automatically, **so that** I always have accurate, low-effort organization (e.g. finding every melodic pattern) without manually tagging every Pattern myself.

**Independent Test**: Change a Pattern's Sound Mode and swing and assert automatic Tags recompute; add user Tags and assert limits, de-duplication, and pill ordering.

**Acceptance Scenarios**:

- **AC-5.3.1** — Auto-tags recompute immediately on configuration change
  - **Given** a Pattern named "New Groove," currently Percussive (carrying `percussive`) with swing 0 on every Subdivision Group (no `swing` Tag)
  - **When** the Composer switches it to Melodic and sets one Subdivision Group's swing to 40
  - **Then** its Tags immediately update to carry `melodic` (no longer `percussive`) and `swing`, with no manual tagging action taken

- **AC-5.3.2** — `custom` is permanent, set once at creation
  - **Given** the Composer creates a new Pattern named "My Test Pattern"
  - **When** it is created
  - **Then** it carries the `custom` Tag
  - **And**, given they later rename it, rewrite its rhythm entirely, and save it repeatedly
  - **Then** it still carries `custom`, unaffected by any of those edits

- **AC-5.3.3** — `percussive`/`melodic` always reflects current Sound Mode
  - **Given** a Pattern currently Melodic, carrying `melodic`
  - **When** the Composer switches it to Percussive
  - **Then** it now carries `percussive` and no longer carries `melodic`

- **AC-5.3.4** — `swing` tracks live swing state
  - **Given** a Pattern with swing 0 on every Subdivision Group, carrying no `swing` Tag
  - **When** the Composer sets one Subdivision Group's swing to 25
  - **Then** it immediately carries `swing`
  - **And**, when that swing value is set back to 0 and no other Subdivision Group has swing > 0
  - **Then** `swing` is removed immediately

- **AC-5.3.5** — Auto-tags are not user-removable and render distinctly
  - **Given** a Pattern carrying `swing` because one Subdivision Group has swing 25
  - **When** the user looks for a way to remove the `swing` Tag directly
  - **Then** no removal control is available for it — no "×" affordance appears on it at any point
  - **And** it renders as an outlined chip, while a user-typed Tag like "warmup" on the same Pattern renders as a filled chip carrying a "×" — so the two are told apart by chip treatment rather than by colour alone
  - **And** a built-in Pattern's own Tags (such as "Latin") render the same locked way: they describe what the Pattern is and are not the musician's to delete, though Tags they add to that same Pattern are theirs to remove
  - **And** provenance is itself an automatic Tag — `built-in` or `custom` — rather than prose about the software, so where a Pattern came from filters and reads like any other Tag

- **AC-5.3.9** — Several Tags can be selected, and each one narrows further
  - **Given** the library contains "Bossa Groove" (tagged Latin and Song), "Samba Break" (tagged Latin), and "Ballad Feel" (tagged Song)
  - **When** the Practicing Musician selects the Latin Tag, and then also selects Song
  - **Then** the list shows only "Bossa Groove" — a Pattern must carry **every** selected Tag, so each additional Tag can only shrink the list, never grow it
  - **And** both Tag chips read as selected, and clicking either one again deselects only that Tag, leaving the other active
  - **And** a Clear control appears while any Tag is selected, returning to the whole library in one action rather than requiring each chip be switched off
  - **And**, given a combination no Pattern carries — "percussive" together with "melodic" — the list is empty and says so, rather than silently ignoring one of them
  - **And** Tag selection narrows alongside the text search and the Rating filter rather than replacing either (AC-6.1.6)
  - *(Tags are ANDed rather than ORed because the point of selecting a second one is to drill in. ORing them could only ever widen the result, which no combination of Tags would ever narrow.)*

- **AC-5.3.10** — A Pattern's Tags live on the Pattern, not repeated down the library list
  - **Given** the library showing every shipped Pattern
  - **When** the Practicing Musician looks at the list
  - **Then** no Pattern row shows its Tags — the rows carry name and Rating only
  - **And** the currently open Pattern shows its full Tag set in its header, with the same three kinds and the same removal rules as AC-5.3.5
  - **And** a Tag can be added to, or removed from, the open Pattern from that header
  - **And**, given a 390px viewport with the drawer closed, both actions work without opening the drawer at all
  - *(Tags were repeated on every one of 110 rows, which made the list far longer to scroll for information the filter chips above it already act on — and on a phone it meant opening the drawer and finding a row just to tag the Pattern already on screen. The filter chips remain: one instance, not one per row.)*

- **AC-5.3.7** — The Tag vocabulary means what it says
  - **Given** the shipped library after the 2026-08-17 curation pass
  - **When** the Practicing Musician filters by any Tag
  - **Then** `Song` returns only transcriptions of actual songs — eight Patterns that were descriptions of their own rhythm ("Downbeat ska", "3 middle up downbeat", "Djembe 1"…) no longer carry it
  - **And** `Odd Meter` returns only 5/4 and 7/4 Patterns — the five 3/4 waltzes carry `Waltz` instead, since 3/4 is a common simple meter rather than an odd one
  - **And** `Latin` returns the canonical patterns — Tresillo, Habanera, Bossa Nova, the claves — and not merely the later variations of them
  - **And** the `Song Signatures` and `Rhythm` Tags no longer exist: the first was redundant with `Song`, the second was a description every Pattern in the library satisfies
  - **And** every shipped Pattern carries at least one Tag
  - *(Two placeholder Patterns, "New Rhythm" and "My Rhythm", were removed in the same pass, taking the library from 112 to 110.)*

- **AC-5.3.6** — User Tag de-duplication is case-insensitive
  - **Given** a Pattern already tagged "Warmup"
  - **When** the user types "warmup" (lowercase) and adds it as a Tag
  - **Then** no second Tag is added — the existing "Warmup" Tag is unchanged, since matching is case-insensitive

- **AC-5.3.11** — User Tag length/count limits
  - **Given** a Pattern already carrying 20 user-typed Tags
  - **When** the user attempts to add a 21st
  - **Then** the addition is rejected, with a message saying a Pattern can carry at most 20 Tags of the user's own
  - **And**, given the user attempts to add a Tag 31 characters long, the addition is rejected, with a message saying a Tag can be at most 30 characters *(Assumption: 20 Tags / 30 characters are starting limits, not derived from a prior decision.)*
  - **Cases**:
    - **AC-5.3.11/1** — A 21st Tag of the user's own is refused, saying why, and the Pattern keeps its 20
    - **AC-5.3.11/2** — A Tag over 30 characters is refused, saying why, while one of exactly 30 is added
  - *(Renumbered and built 2026-10-31 at the maintainer's decision (T452). It was declared as a second AC-5.3.7, sharing the ID of "The Tag vocabulary means what it says", so the vocabulary's tests counted for it and it read as covered while nothing enforced either limit. It takes the next free ID; the messages are added so a refusal is never silent; Tags already over a limit on a stored Pattern are kept, since the limits govern adding.)*

- **AC-5.3.8** — Tag-filter pill ordering
  - **Given** a library where the Tags currently in use are `custom`, `percussive`, `melodic`, `swing`, "hard," and "warmup"
  - **When** the Tag-filter pills are rendered
  - **Then** they appear in this exact order: `custom`, `melodic`, `percussive`, `swing` (automatic Tags, alphabetically), followed by "hard," "warmup" (user Tags, alphabetically)

---

### User Story 17 - Navigate sequentially

*Traceability: `US-5.5` — Navigate sequentially*

**As** the Practicing Musician, **I want** to step through patterns with Prev/Next, **so that** I can drill through a filtered set (e.g. all 4/4 patterns tagged "warmup") without returning to the full list each time.

**Independent Test**: Apply a filter and step with Prev/Next, asserting it walks the filtered list and disables rather than wraps at both ends.

**Acceptance Scenarios**:

- **AC-5.5.1** — Prev/Next steps through the filtered list, not the full library
  - **Given** the Tag filter "warmup" is active, matching exactly "Bossa Groove," "Samba Break," and "Simple Fill," in that list order
  - **When** the Practicing Musician has "Bossa Groove" loaded and taps Next
  - **Then** "Samba Break" loads — the second item in the filtered list, not the second item in the full unfiltered library
  - *(Clarified 2026-09-20 with US-14.1 (T328): under a practice goal the list is the filtered list narrowed further by the level and Mode the goal bar shows (AC-14.1.4/6) — still a filtered list, never the full library. Under Any level, and under every other goal, it is exactly the list this criterion describes. 2026-10-24 with T410: the one Practise goal has no Mode, so the narrowing is the level alone.)*

- **AC-5.5.2** — Prev/Next wraps at list boundaries
  - **Given** the same filtered list as AC-5.5.1, with "Simple Fill" (the last item) currently loaded
  - **When** the Practicing Musician taps Next
  - **Then** "Bossa Groove", the first item, loads
  - **And**, given instead "Bossa Groove" (the first item) is loaded, tapping Prev loads "Simple Fill", the last — neither control is ever disabled while the list holds more than one Pattern
  - **Cases**:
    - **AC-5.5.2/1** — Next on the last Pattern of the list loads the first
    - **AC-5.5.2/2** — Prev on the first Pattern of the list loads the last
  - *(Revised 2026-10-31 at the maintainer's decision (T452). It said Prev/Next stop at the ends and are disabled there; Prev/Next have wrapped around the filtered list since the library was built (T087, the same day as the criterion), which is what the maintainer uses and chose to keep.)*

- **AC-5.5.3** — Prev/Next is reachable without scrolling
  - **Given** a Pattern is loaded and the main panel is scrolled away from its top — down the grid, or to the foot of the panel
  - **When** the Practicing Musician looks for Prev/Next
  - **Then** both controls are on screen: the navigation bar is pinned to the top of the main panel and stays put as the panel scrolls, at every viewport (US-15.1) — the same bar carries Play/Stop and the tempo entry (AC-15.1.17), with Prev/Next at its right
  - **And** there is exactly one Prev/Next control in the panel — the bar that used to sit at the foot of the panel is gone, so stepping through the library is always the same gesture in the same place
  - **Cases**:
    - **AC-5.5.3/1** — Prev/Next are on screen with the main panel scrolled to its foot
    - **AC-5.5.3/2** — The panel holds exactly one Prev/Next control
    - **AC-5.5.3/3** — Prev/Next stay reachable without scrolling at mobile width
  - *(Added 2026-09-12 at the maintainer's request: "I wanna be able to more easily move to the next rhythm — right now it's always at the bottom, sometimes I just scroll to the bottom. Ideally that next and previous control is not requiring me to scroll." The maintainer chose a pinned bar over duplicating the control at the top and the bottom, so there is one navigation control rather than two that can disagree about their state.)*

---

### User Story 18 - Counting system toggle

*Traceability: `US-5.6` — Counting system toggle*

**As** the Practicing Musician, **I want** to switch between counting systems (Takadimi syllables, numeric 1-e-&-a, or Numbered — shown as Pulse tracking), **so that** the grid matches whichever system I personally count in.

**Independent Test**: Toggle between the three systems and assert live label updates, plus the Numbered-only restriction on Patterns containing a mixed-feel Recipe.

**Acceptance Scenarios**:

- **AC-5.6.1** — Counting-system toggle updates labels live
  - **Given** "Samba Break" is loaded and playing, currently showing Takadimi syllables
  - **When** the Practicing Musician toggles to 1-e-&-a
  - **Then** every grid cell label switches to 1-e-&-a immediately, without reselecting "Samba Break" or restarting playback
  - *(Revised 2026-10-31 at the maintainer's decision (T448): "and the legend" is struck. No counting legend has ever existed in the app; the grid's own labels are what switch.)*

- **AC-5.6.2** — A Pattern containing a mixed-feel Recipe supports Numbered only
  - **Given** "Mixed Feel Groove," where at least one Beat anywhere in the Pattern uses a mixed-feel Recipe (Straight → Triplet split or Triplet → Straight split, per AC-1.3.4)
  - **When** the Practicing Musician loads it
  - **Then** its labels render in Numbered, regardless of which counting system is globally selected
  - **And** Takadimi and 1-e-&-a are shown as unavailable for this Pattern, with a brief explanation that they have no syllables for a subdivision group spanning half a Beat
  - *(This is why the half-Beat syllable question doesn't need answering: rather than inventing Takadimi/1-e-&-a vocabulary that doesn't exist for 2-Slot straight or 3-Slot triplet half-Beat groups, Patterns that create those groups simply use Numbered, which labels by position and needs no rhythmic-feel vocabulary — see AC-5.6.11.)*

- **AC-5.6.3** — Pattern-level restriction does not overwrite the global setting
  - **Given** the global counting system is Takadimi, and the Practicing Musician loads "Mixed Feel Groove" (which forces Numbered, per AC-5.6.2)
  - **When** they then load "Samba Break," which contains no mixed-feel Recipe
  - **Then** "Samba Break" renders in Takadimi — the global setting was never changed by the earlier Pattern, only overridden for the duration of that Pattern

- **AC-5.6.4** — A Pattern without mixed-feel Recipes supports all three systems
  - **Given** "Samba Break," where every Beat uses a single-feel Recipe (Straight 16ths, Straight 8ths, Triplet 8ths, or Undivided)
  - **When** the Practicing Musician loads it
  - **Then** all three counting systems are available and selectable, and it renders in whichever is globally selected

- **AC-5.6.5** — Adding a mixed-feel Recipe to a Pattern switches it to Numbered immediately
  - **Given** "Samba Break" is loaded, currently rendering in Takadimi, with no mixed-feel Recipe anywhere
  - **When** the Composer changes one Beat's Recipe to Straight → Triplet split
  - **Then** the entire Pattern's labels switch to Numbered immediately, and Takadimi and 1-e-&-a become unavailable for it
  - **And**, when the Composer changes that Beat back to a single-feel Recipe, the Pattern returns to rendering in Takadimi (the still-unchanged global setting)

- **AC-5.6.6** — Default counting system on first load
  - **Given** the app loads for the first time
  - **When** no counting system has been chosen yet
  - **Then** it defaults to Takadimi *(Assumption: not yet confirmed by you.)*

- **AC-5.6.7** — Pulse tracking: the first pulse of each group carries the group's own number
  - **Given** a Measure whose Slots, taken in order across every Beat, are its pulses, with Numbered (Pulse tracking) active
  - **When** labels are generated
  - **Then** the pulses are counted in groups, and the first pulse of each group reads that group's ordinal within the Measure — 1 for the first group, 2 for the second, and so on — while the pulses after it read their own position within the group, 2, 3, 4; so the number on a group's first pulse says where in the Measure you are, the way the leading digit of 1-e-&-a does (AC-5.6.12)
  - **Cases**:
    - **AC-5.6.7/1** — A 4/4 Measure of Straight 16ths with default accents reads 1-2-3-4, 2-2-3-4, 3-2-3-4, 4-2-3-4
    - **AC-5.6.7/2** — A 4/4 Measure of Straight 8ths reads 1-2-3-4, 2-2-3-4: two-Slot Beats are not counted alone
    - **AC-5.6.7/3** — A 2/4 Measure of Straight 8ths reads 1-2-3-4, one group across both Beats
    - **AC-5.6.7/4** — The groups restart at 1 for every Measure
  - *(Revised 2026-10-17 at the maintainer's request. It used to say Numbered restarts at 1 for every Beat, so a 4/4 Measure of 16ths read 1-2-3-4 four times over and a 2/4 Measure of 8ths read 1-2-1-2. "Really that should be 1-2-3-4 … you're basically trying to keep track of numeric patterns in your head", and with each group's first pulse carrying the group's number "now you can keep track of the beats". Numbered is a pulse-tracking scheme: it labels pulses so a musician can hold a count in their head, where the two syllable systems label the metric position. The maintainer liked "pulse tracking" as its name, so the picker shows it as such; the stored value `numbered` and the AC IDs are unchanged.)*

- **AC-5.6.8** — Pulse tracking never counts past 4
  - **Given** a Measure with more pulses between one group start and the next than fit in one group, Numbered active
  - **When** labels are generated
  - **Then** that span is divided into groups of 2, 3 or 4 pulses — never more than 4, which is as many as a musician comfortably holds — preferring the division that breaks on Beat starts, then as few groups as that allows, then groups as near equal as that allows, with the larger group first when nothing else separates two divisions
  - **Cases**:
    - **AC-5.6.8/1** — A 7/8 Measure of Undivided Beats with nothing stressed reads 1-2-3-4, 2-2-3
    - **AC-5.6.8/2** — A 5/4 Measure of Straight 8ths with nothing stressed reads 1-2-3-4, 2-2-3-4, 3-2
    - **AC-5.6.8/3** — Which Slots sound does not change the groups: a 4/4 Measure of Straight 16ths sounding only the downbeat and the last 16th still reads 1-2-3-4, 2-2-3-4, 3-2-3-4, 4-2-3-4
  - *(Revised 2026-10-17 at the maintainer's request. It used to say a Measure of 1-Slot Beats counted straight through — 1 to 7 across 7/8. "Ideally, you don't count more than 4 … once you start going over four, it's tricky." Case /3 is the maintainer's own example: playing only the downbeat and the last 16th, "I wouldn't create one giant group of 16 because that's difficult to keep track of … you'd still create four groupings and you'd have to keep track of the fact in your head that you're gonna play the first one and the last four." With nothing stressed the 7/8 division is, in their words, "kind of arbitrary" — 1-2-3-4, 2-2-3 or 1-2-3, 2-2-3-4 — and the larger-first rule picks the former; a stress chooses the latter (AC-5.6.9/2).)*

- **AC-5.6.9** — Pulse tracking: a stress begins a group
  - **Given** a Measure in which the Composer has raised a sounding Slot's Accent Level above its computed default, Numbered active
  - **When** labels are generated
  - **Then** that Slot begins a group, and the Measure's first pulse always does — it carries the downbeat, the strongest stress there is — while a computed default accent (the Medium on Beat 3 of 4/4, the Medium on every "&"), a lowered accent and a silent Slot are not stresses and begin nothing
  - **Cases**:
    - **AC-5.6.9/1** — A 4/4 Measure of Straight 16ths with pulses 1, 4, 7, 10 and 13 raised reads 1-2-3, 2-2-3, 3-2-3, 4-2-3, 5-2-3-4
    - **AC-5.6.9/2** — A 7/8 Measure of Undivided Beats with pulse 4 raised reads 1-2-3, 2-2-3-4
    - **AC-5.6.9/3** — A raised Slot that is switched off is not a stress: the groups are those of the unstressed Measure
    - **AC-5.6.9/4** — A lowered accent is not a stress: Beat 3 of a 4/4 Measure of Straight 16ths taken from Medium down to Weak still reads 1-2-3-4, 2-2-3-4, 3-2-3-4, 4-2-3-4
  - *(Revised 2026-10-17 at the maintainer's request. It used to confirm the per-Beat restart at eighth-note granularity — 1-2 seven times across 7/8 in 16ths. "Wherever there's a stress, the stress is what determines the pattern, because a higher stress would reset the counting, and that's usually how music works … if it's not stress, then it's just whether or not it's sounded, because something that's not sounded, there is no stress to it at all." Case /1 is Radiohead's Pyramid Song as the maintainer counts it: four groups of three and one of four across a 4/4 bar of 16ths. The computed defaults are not stresses because they are the meter's own shape, which the groups already follow (AC-5.6.10); only a stress the Composer placed says the count goes against the meter.)*

- **AC-5.6.10** — Pulse tracking groups follow the Beat and the compound meter
  - **Given** a Measure with nothing stressed, Numbered active
  - **When** labels are generated
  - **Then** group boundaries fall on Beat starts — and within a mixed-feel Beat, on its Subdivision Group start — wherever a division of 2s, 3s and 4s allows it, and a Measure in 6/8, 9/8 or 12/8 is divided in threes
  - **Cases**:
    - **AC-5.6.10/1** — 12/8 in Undivided Beats reads 1-2-3, 2-2-3, 3-2-3, 4-2-3; 6/8 reads 1-2-3, 2-2-3; 9/8 reads 1-2-3, 2-2-3, 3-2-3
    - **AC-5.6.10/2** — A 4/4 Measure of Triplet 8ths reads 1-2-3, 2-2-3, 3-2-3, 4-2-3: the groups break on the Beats, not in fours
    - **AC-5.6.10/3** — A 3/4 Measure of Straight 16ths reads 1-2-3-4, 2-2-3-4, 3-2-3-4
    - **AC-5.6.10/4** — A 7/8 Measure of two-Slot Beats reads 1-2-3-4, 2-2-3-4, 3-2-3-4, 4-2
  - *(Revised 2026-10-17 at the maintainer's request. It used to defer compound grouping explicitly — 12/8 read 1 through 12. This is that deferred work. The Beat structure is still exactly what the Composer authored (Constitution Principle I: 12/8 is twelve Beats); only the count's grouping reads the meter as compound, and a stress overrides it (AC-5.6.9).)*

- **AC-5.6.11** — Pulse tracking counts a mixed-feel Recipe by its halves
  - **Given** a Beat on the Straight → Triplet split Recipe (5 Slots, per AC-1.3.4) — a Pattern that therefore renders in Numbered per AC-5.6.2 — with nothing stressed
  - **When** labels are generated
  - **Then** its Slots read 1-2, 2-2-3 — a group for each Subdivision Group, since 5 is more than one group holds — and a Triplet → Straight split reads 1-2-3, 2-2; Numbered needs no rhythmic-feel vocabulary for either half, which is exactly what makes it the safe fallback for these Patterns
  - *(Revised 2026-10-17 with AC-5.6.7–AC-5.6.10: it used to read 1 through 5 straight. A half-Beat group is a Subdivision Group start, and AC-5.6.10 breaks on those.)*

- **AC-5.6.12** — 1-e-&-a scheme, the leading digit is the Beat's own number
  - **Given** a Measure set to 4/4 with every Beat on the Straight 8ths Recipe (2 Slots each), 1-e-&-a active
  - **When** labels are generated
  - **Then** the first Slot of each Beat carries that Beat's own ordinal rather than a fixed "1", giving 1-&, 2-&, 3-&, 4-& across the Measure — and this repeats fresh at 1 for every Measure, mirroring the restart rule Numbered already follows (AC-5.6.7)
  - *(Added 2026-08-17: the original ACs specified the restart-per-Beat rule for Numbered (AC-5.6.7, AC-5.6.9) but never said what the leading digit of 1-e-&-a itself counts, even though that is the entire point of the system's name. A musician loading "WR 1-D" and switching to 1-e-&-a found every Beat reading "1-&, 1-&, 1-&, 1-&" instead of "1-&, 2-&, 3-&, 4-&" — the vocabulary table had no way to know which Beat it was labeling. This closes that gap rather than reversing anything: AC-5.6.5's per-Recipe syllables are unchanged, only the first Slot's digit now tracks the Beat.)*

- **AC-5.6.13** — 1-e-&-a scheme, restart per Beat even at eighth-note-Beat granularity
  - **Given** a Measure set to 7/8 with every Beat on the Straight 16ths Recipe (2 Slots each), 1-e-&-a active
  - **When** labels are generated
  - **Then** the 7 Beats read 1-&, 2-&, 3-&, 4-&, 5-&, 6-&, 7-& in sequence — confirming the leading-digit rule (AC-5.6.12) counts Beats, not Slots, regardless of the Beat's own note-value, the same distinction AC-5.6.9 draws for Numbered

---

### User Story 19 - Rate a Pattern

*Traceability: `US-6.1` — Rate a Pattern*

**As** the Practicing Musician, **I want** to rate any Pattern 0–5 stars, **so that** I can remember which ones I like and quickly find my best-rated material later.

**Independent Test**: Set, change, and clear a Rating and assert the Rating filter — a minimum, or Unrated — combines with existing filters.

**Acceptance Scenarios**:

- **AC-6.1.1** — New Pattern defaults to Rating 0
  - **Given** the Composer creates a new Pattern named "New Pattern"
  - **When** it is created
  - **Then** its Rating defaults to 0 (unrated)

- **AC-6.1.2** — Rating filter defaults to All
  - **Given** the app loads with no Rating filter previously selected
  - **When** the library view renders
  - **Then** the Rating filter defaults to All

- **AC-6.1.3** — Tapping a star sets Rating from zero
  - **Given** "Samba Break" currently has Rating 0
  - **When** the Practicing Musician taps star position 4
  - **Then** its Rating is set to 4

- **AC-6.1.4** — Tapping the current star clears Rating
  - **Given** "Samba Break" currently has Rating 4
  - **When** the Practicing Musician taps star position 4 again
  - **Then** its Rating clears back to 0

- **AC-6.1.5** — Tapping a different star changes Rating rather than clearing it
  - **Given** "Samba Break" currently has Rating 4
  - **When** the Practicing Musician taps star position 2
  - **Then** its Rating changes to 2 — tapping a different, lower star position sets the Rating to that position rather than clearing it

- **AC-6.1.6** — Rating filter narrows an already-filtered list
  - **Given** the Tag filter "warmup" is active, matching "Bossa Groove" (Rating 5), "Samba Break" (Rating 2), and "Simple Fill" (Rating 4)
  - **When** the Practicing Musician also selects the "4★+" Rating filter
  - **Then** the list shows only "Bossa Groove" and "Simple Fill" — the Rating filter narrows the already-Tag-filtered list rather than replacing it

- **AC-6.1.7** — The open Pattern's Rating is set and shown from its header
  - **Given** any Pattern open on the main panel — being played back or composed, built-in or custom alike
  - **When** the Practicing Musician looks at the Pattern header
  - **Then** the header shows the Pattern's current Rating as the same five-star control the library rows carry
  - **And** tapping a star there sets the Rating with the same set / change / clear semantics as AC-6.1.3–AC-6.1.5, and the Pattern's library row shows the new value
  - **And**, on a built-in Pattern, the Rating persists exactly as it does when set from the library — the header is a second door onto the same Rating, never a second Rating
  - **And**, given a 390px viewport with the drawer closed, the Rating can be set without opening the drawer at all
  - **Cases**:
    - **AC-6.1.7/1** — The header shows the open Pattern's current Rating, and rating that Pattern from its library row updates the header's stars
    - **AC-6.1.7/2** — Tapping a star in the header sets the open Pattern's Rating, and its library row shows the same value
    - **AC-6.1.7/3** — Tapping the header star at the current Rating clears it to 0, and tapping a different star changes the Rating rather than clearing it
    - **AC-6.1.7/4** — On a 390px viewport with the drawer closed, a built-in Pattern is rated from the header without opening the drawer, and the Rating survives a reload
  - *(Added 2026-08-22. Requested by the maintainer: the Rating should be settable and visible on the playback/composer panel, not only in the library review. Mirrors AC-5.3.10, which moved Tags onto the header for the same reason: rating is something you do while looking at — and playing — the Pattern.)*

- **AC-6.1.8** — The Unrated filter shows only Patterns not yet rated
  - **Given** the library contains "Bossa Groove" (Rating 5), "Samba Break" (Rating 0), and "Simple Fill" (Rating 0)
  - **When** the Practicing Musician selects the "Unrated" Rating filter
  - **Then** the list shows only "Samba Break" and "Simple Fill" — Unrated matches a Rating of exactly 0, where every other option is a minimum
  - **And** the Rating filter's options read All, Unrated, 3★+, 4★+, 5★, in that order — 5★ carries no "+", since nothing rates above it
  - **And** rating a Pattern while Unrated is selected takes it off the list, since it has now been reviewed
  - **And** Unrated narrows an already-filtered list exactly as the other options do (AC-6.1.6)
  - **Cases**:
    - **AC-6.1.8/1** — Selecting Unrated shows only the Patterns whose Rating is 0
    - **AC-6.1.8/2** — The Rating filter's options read All, Unrated, 3★+, 4★+, 5★ in that order
    - **AC-6.1.8/3** — Rating a Pattern while Unrated is selected takes it off the list
    - **AC-6.1.8/4** — Unrated narrows an already search-filtered list rather than replacing it
  - *(Added 2026-10-23. Requested by the maintainer: "sometimes i want to see what i have not already reviewed. i usually assign a rating after reviewing." The filter offered only minimums, so the unreviewed Patterns could not be picked out. The "5★+" label became "5★" in the same change, at the maintainer's prompting.)*

---

### User Story 20 - Build a Pattern from scratch

*Traceability: `US-7.1` — Build a Pattern from scratch*

**As** the Composer, **I want** to add Measures and Beats, pick Recipes, toggle Slots, and — in Melodic mode — assign Pitch, **so that** I can create an original rhythm or melody from nothing.

**Independent Test**: Create a Pattern and assert its name default, name validation, and immediate presence in the library.

**Acceptance Scenarios**:

- **AC-7.1.1** — New Pattern name default and validation
  - **Given** a new Pattern
  - **When** it is created
  - **Then** its name defaults to "New Pattern," pre-selected in an editable field for immediate rename
  - **And**, if the Composer clears the name entirely and blurs the field, it reverts to the last valid name rather than staying empty

- **AC-7.1.2** — A newly created Pattern is immediately in the library
  - **Given** the Composer has just created "New Pattern" and made no edits to it yet
  - **When** they open the library (Epic 5)
  - **Then** "New Pattern" already appears there — no separate save/publish step is required to make it discoverable, even though it's still empty/unedited

---

### User Story 21 - Continuous auto-save for a Pattern you own

*Traceability: `US-7.2` — Continuous auto-save for a Pattern you own*

**As** the Composer editing a Pattern I already own (carrying the `custom` Tag), **I want** every edit to save automatically and immediately, **so that** I never have to remember to save or risk losing work, and there's no separate Save action to think about.

**Independent Test**: Edit an owned Pattern and assert each change persists individually and survives closing the app mid-edit.

**Acceptance Scenarios**:

- **AC-7.2.1** — Edits to an owned Pattern save immediately, no Save action
  - **Given** "My Custom Fill" (carrying `custom`) is loaded
  - **When** the Composer toggles a Slot on
  - **Then** that change is saved into "My Custom Fill" immediately — there is no explicit Save action anywhere in the app, and no unsaved/dirty indicator is ever shown
  - *(Clarified 2026-10-18 with US-19.9: the Composer mode has a Save, for a composition that is not yet a valid Melodic Pattern — a syllable with no note cannot be written (data-model §7) — and an unsaved mark while it is in that state. Once saved and complete it auto-saves on every change exactly as this criterion says. Practice is unchanged: no Save, no dirty indicator.)*

- **AC-7.2.2** — Each edit in a sequence saves individually
  - **Given** "My Custom Fill" is loaded
  - **When** the Composer makes a sequence of edits — toggling three different Slots, then changing one Subdivision Group's swing
  - **Then** each edit is saved as it happens individually, not batched into one save at the end of the sequence

- **AC-7.2.3** — Auto-saved edits survive an app close mid-edit
  - **Given** the Composer is actively editing "My Custom Fill" and closes the app mid-edit, without explicitly navigating away first
  - **When** they reopen the app and load "My Custom Fill" again
  - **Then** it reflects every edit made up to the moment they closed the app, since each one was already saved individually as it happened — no edit depends on a navigation event to be persisted

---

### User Story 22 - Editing a shipped Pattern requires naming a new Pattern first

*Traceability: `US-7.3` — Editing a shipped Pattern requires naming a new Pattern first*

**As** the Composer, **I want** any attempt to edit a Pattern I don't own (one shipped with the app) to immediately prompt me to name a new Pattern for my changes, **so that** shipped content can never be silently altered, and my edit always has a clear, named home from the very first change I make.

**Independent Test**: Edit a shipped Pattern and assert the naming prompt fires before the edit applies, that cancelling discards it, and that the original is never altered.

**Acceptance Scenarios**:

- **AC-7.3.1** — Editing a shipped Pattern triggers a naming prompt before the edit applies
  - **Given** "Bossa Groove" (shipped, no `custom` Tag, currently Percussive) is loaded
  - **When** the Composer makes any edit to it — toggling a Slot, changing its Sound Mode to Melodic, changing a Time Signature, or any other mutation of the Pattern's content (tempo and swing are playback settings, not edits — AC-4.2.4, AC-4.4.6 — and never trigger this prompt)
  - **Then** before that edit is applied, the Composer is prompted to name a new Pattern to hold it, with no pre-filled default name
  - *(Revised 2026-08-22: swing counted as an edit and forked a shipped Pattern into a copy. The maintainer wants it to behave like tempo — a tweak to the Pattern you are hearing, remembered per Pattern rather than a reason to own a copy. The carve-out is proven by AC-4.4.6/1.)*

- **AC-7.3.2** — Confirming the naming prompt creates a new owned Pattern
  - **Given** the prompt from AC-7.3.1, and the Composer types "Bossa Groove (Melodic)"
  - **When** they confirm
  - **Then** a new Pattern named "Bossa Groove (Melodic)" is created, carrying the `custom` Tag, containing "Bossa Groove"'s content plus the edit that triggered the prompt — and the editor now targets "Bossa Groove (Melodic)"; "Bossa Groove" itself remains completely unchanged

- **AC-7.3.3** — Canceling the naming prompt discards the edit
  - **Given** the naming prompt from AC-7.3.1 is showing
  - **When** the Composer cancels it instead of providing a name
  - **Then** the triggering edit is discarded, and "Bossa Groove" remains loaded, unedited, and unchanged

- **AC-7.3.4** — The naming prompt fires only once per shipped Pattern
  - **Given** "Bossa Groove (Melodic)" was just created via AC-7.3.2
  - **When** the Composer continues editing it
  - **Then** further edits auto-save directly into "Bossa Groove (Melodic)" per US-7.2 — the naming prompt fires only once, on the first edit to a shipped Pattern, never again once a named Pattern exists to hold the changes

- **AC-7.3.5** — Naming prompt enforces unique Pattern names
  - **Given** "Samba Break" already exists in the library
  - **When** the Composer, prompted per AC-7.3.1, types "samba break" (case-insensitively identical) and confirms
  - **Then** the action is blocked and they're prompted for a different name

---

### User Story 23 - Make a named copy of a Pattern you own

*Traceability: `US-7.4` — Make a named copy of a Pattern you own*

**As** the Composer, **I want** to explicitly make a copy of a custom Pattern under a new name, **so that** I can deliberately branch a second version (e.g. a Melodic take on a Percussive Pattern I built) while my original keeps auto-saving independently.

**Independent Test**: Invoke Make Copy on an owned Pattern and assert an independent copy is created, named, and immediately detected as a Pattern Family member.

**Acceptance Scenarios**:

- **AC-7.4.1** — Make Copy prompts for a name with no default
  - **Given** "My Custom Fill" (carrying `custom`) is loaded
  - **When** the Composer chooses Make Copy
  - **Then** they are prompted to name the copy, with no pre-filled default name

- **AC-7.4.2** — Confirming Make Copy creates an independent Pattern
  - **Given** the prompt from AC-7.4.1, and the Composer types "My Custom Fill (Melodic)"
  - **When** they confirm
  - **Then** "My Custom Fill (Melodic)" is created as a wholly independent Pattern carrying "My Custom Fill"'s content at that moment, and the editor now targets "My Custom Fill (Melodic)" — "My Custom Fill" itself is unaffected and keeps auto-saving independently

- **AC-7.4.3** — Canceling Make Copy creates nothing
  - **Given** the Make Copy naming prompt from AC-7.4.1 is showing
  - **When** the Composer cancels it
  - **Then** no copy is created, and "My Custom Fill" remains loaded and unaffected

- **AC-7.4.4** — Make Copy enforces unique Pattern names
  - **Given** "Samba Break" already exists in the library
  - **When** the Composer, prompted per AC-7.4.1, types "samba break" (case-insensitively identical) and confirms
  - **Then** the action is blocked and they're prompted for a different name

- **AC-7.4.5** — A Make Copy result immediately qualifies as a Pattern Family member
  - **Given** "My Custom Fill (Melodic)" was just created via Make Copy
  - **When** Pattern Family detection runs (US-11.2)
  - **Then** it immediately qualifies as a family member of "My Custom Fill," since it shares identical rhythm content at the instant of creation

- **AC-7.4.6** — Make Copy is unavailable on shipped Patterns
  - **Given** Make Copy is available on "My Custom Fill" (custom, owned)
  - **When** the Composer looks for the same control on "Bossa Groove" (shipped, not owned)
  - **Then** it is not available — Make Copy only applies to Patterns already carrying `custom`; editing a shipped Pattern uses the forced-naming flow instead (US-7.3)

---

### User Story 24 - Delete a Pattern

*Traceability: `US-7.5` — Delete a Pattern*

**As** the Composer, **I want** to permanently delete a Pattern I created, **so that** I can remove clutter from my library without leaving discontinued work lying around indefinitely.

**Independent Test**: Delete an owned Pattern and assert confirmation, permanence, unaffected Family members, and that shipped Patterns expose no Delete control.

**Acceptance Scenarios**:

- **AC-7.5.1** — Delete requires a naming confirmation
  - **Given** "My Custom Fill" (carrying the `custom` Tag) is loaded
  - **When** the Composer chooses Delete
  - **Then** a confirmation naming "My Custom Fill" is required before removal — e.g. *"Delete 'My Custom Fill'? This cannot be undone."*

- **AC-7.5.2** — Delete is permanent
  - **Given** the Composer confirms deleting "My Custom Fill"
  - **When** the deletion completes
  - **Then** "My Custom Fill" is permanently removed from the library, with no way to undo the action, and no longer appears in any list, filter, or search result

- **AC-7.5.3** — Only owned Patterns can be deleted
  - **Given** "Bossa Groove," a Pattern shipped with the app (no `custom` Tag)
  - **When** the Composer looks for a Delete control on it
  - **Then** none is available — only Patterns carrying the `custom` Tag can be deleted; shipped Patterns cannot be removed

- **AC-7.5.4** — Deleting one Family member doesn't affect the other
  - **Given** "My Custom Fill" is a Pattern Family member alongside "My Custom Fill (Melodic)" (US-11.2)
  - **When** "My Custom Fill" is deleted
  - **Then** "My Custom Fill (Melodic)" is entirely unaffected — consistent with AC-11.2.3's independence guarantee, since Pattern Family membership is a discovery relationship, not a data link

---

### User Story 25 - Append a second Pattern

*Traceability: `US-8.1` — Append a second Pattern*

**As** the Composer, **I want** to pick a second Pattern and append it after my current one, **so that** I can build longer phrases out of existing pieces instead of re-authoring them from scratch.

**Independent Test**: Combine two Patterns and assert concatenation, picker filtering against the Measure cap, and correct owned vs shipped save behaviour.

**Acceptance Scenarios**:

- **AC-8.1.1** — Combine has no meter-matching restriction
  - **Given** "Groove A" (4/4) and "Bossa Take 2" (a mix of 6/8 and 7/8 Measures)
  - **When** the Composer combines them
  - **Then** concatenation succeeds — there is no meter-matching restriction, since each Measure retains its own Time Signature independently

- **AC-8.1.2** — Combine picker excludes Patterns that would exceed the 32-Measure cap
  - **Given** "Groove A" has 3 Measures currently loaded, and the Combine picker is open
  - **When** the Composer looks at the list of Patterns offered
  - **Then** any Pattern with more than 29 Measures is excluded from the picker entirely — since appending it would push "Groove A" over the 32-Measure cap (AC-1.1.3) — leaving only Patterns of 1 to 29 Measures selectable
  - *(Revised 2026-08-17 for the 8-Measure cap; the threshold was "more than 3." The rule is unchanged —
    exclude what would not fit — only the arithmetic moved.)*
  - *(Revised 2026-10-23 for the 32-Measure cap; the threshold was "more than 5." Arithmetic only, as before.)*

- **AC-8.1.3** — Combining to exactly 32 Measures succeeds
  - **Given** "Groove A" (3 Measures) and the Composer selects "Fill B" (29 Measures) from the (already-filtered) Combine picker
  - **When** they confirm
  - **Then** "Fill B"'s full Measure sequence is inserted immediately after "Groove A"'s last Measure, producing exactly 32 Measures total — after first showing a preview before that confirmation
  - **And** this confirms the cap is "cannot exceed 32," not "must stay strictly below 32" — combining to exactly 32 succeeds
  - *(Revised 2026-08-17 for the 8-Measure cap. "Fill B" grew from 3 Measures to 5 so the scenario still
    lands exactly on the boundary, which is the whole point of this criterion.)*
  - *(Revised 2026-10-23 for the 32-Measure cap. "Fill B" grew from 5 Measures to 29, for the same reason.)*

- **AC-8.1.4** — Combine into an owned Pattern auto-saves
  - **Given** "My Custom Fill" (custom) is loaded and the Composer combines it with another Pattern
  - **When** Combine completes
  - **Then** the combined result auto-saves into "My Custom Fill" immediately, per US-7.2 — no separate save step

- **AC-8.1.5** — Combine into a shipped Pattern triggers the naming prompt
  - **Given** "Bossa Groove" (shipped, not owned) is loaded and the Composer combines it with another Pattern
  - **When** Combine completes
  - **Then** the Combine action itself is treated as the first edit to a shipped Pattern, triggering the naming prompt from US-7.3 before the combined result is applied anywhere

- **AC-8.1.6** — Combine picker re-filters correctly on repeated use
  - **Given** a Pattern that already has one appended Pattern, now at 31 Measures total (below the 32-Measure cap)
  - **When** the Composer wants to append a third Pattern
  - **Then** they invoke Combine again against the already-combined result, with the picker again filtered per AC-8.1.2 — now excluding any Pattern with more than 1 Measure
  - *(Revised 2026-08-17 for the 8-Measure cap; the starting total was 5. Held at one Measure of headroom
    so the re-filter is still exercised at its tightest.)*
  - *(Revised 2026-10-23 for the 32-Measure cap; the starting total was 7. Still one Measure of headroom.)*

---

*(Epic 9 — Layer — was removed from scope: the value of automatically OR-merging two Patterns' accents at matching Slot positions didn't hold up against real composition workflow, where "layering" usually means stacking distinct instrument voices rather than merging two versions of one rhythmic line. Combine (Epic 8) remains. The gap in epic numbering is intentional — it's not reused.)*

---

### User Story 26 - Duplicate a Pattern to build a variation

*Traceability: `US-10.1` — Duplicate a Pattern to build a variation*

**As** the Composer, **I want** to double a Pattern's length with an identical copy of its content, **so that** I can edit the second half into a variation, like a fill or a turnaround, without retyping the first half.

**Independent Test**: Duplicate a Pattern and assert exact content copying, focus placement, and cap-based enabling.

**Acceptance Scenarios**:

- **AC-10.1.1** — Duplicate copies the full Measure sequence exactly
  - **Given** "Groove A" (3 Measures), regardless of Sound Mode or content
  - **When** the Composer duplicates it
  - **Then** its full Measure sequence — every Time Signature, Recipe, Accent Level, and (if Melodic) Pitch — is copied exactly and appended, producing 6 Measures total

- **AC-10.1.2** — Duplicate focuses the newly-added second half
  - **Given** a Duplicate has just completed
  - **When** the editor updates
  - **Then** editing focus moves to the first Slot of the newly-added second half

- **AC-10.1.3** — Duplicate is enabled within the 32-Measure cap
  - **Given** "Groove A" has exactly 16 Measures
  - **When** the Composer looks at the Duplicate control
  - **Then** it is enabled, since doubling to 32 Measures stays within the 32-Measure cap (AC-1.1.3)
  - *(Revised 2026-08-17 for the 8-Measure cap; the Given was 3 Measures. Raised to 4 so this criterion
    still proves the boundary case — doubling to exactly the cap — rather than a case comfortably inside it.)*
  - *(Revised 2026-10-23 for the 32-Measure cap; the Given was 4 Measures, now 16 — still exactly half the cap.)*

- **AC-10.1.4** — Duplicate is disabled when doubling would exceed the cap
  - **Given** "Groove B" has 17 Measures
  - **When** the Composer looks at the Duplicate control
  - **Then** it is disabled, since doubling to 34 Measures would exceed the 32-Measure cap — Duplicate is only available when a Pattern has 16 or fewer Measures
  - *(Revised 2026-08-17 for the 8-Measure cap. This is a behaviour reversal, not a rewording: a
    4-Measure Pattern could not be duplicated under the old cap and now can. The Given moved to 5
    Measures, the smallest size for which Duplicate is still refused.)*
  - *(Revised 2026-10-23 for the 32-Measure cap. Another reversal of the same kind: Patterns of 5 to 16
    Measures can now be duplicated. The Given moved to 17, again the smallest size still refused.)*

- **AC-10.1.5** — Duplicate into an owned Pattern auto-saves
  - **Given** "My Custom Fill" (custom, 2 Measures) is loaded and the Composer duplicates it
  - **When** Duplicate completes
  - **Then** the doubled result (4 Measures) auto-saves into "My Custom Fill" immediately, per US-7.2 — no separate save step

- **AC-10.1.6** — Duplicate into a shipped Pattern triggers the naming prompt
  - **Given** "Bossa Groove" (shipped, not owned, 2 Measures) is loaded and the Composer duplicates it
  - **When** Duplicate completes
  - **Then** the Duplicate action itself is treated as the first edit to a shipped Pattern, triggering the naming prompt from US-7.3 before the doubled result is applied anywhere

---

### User Story 27 - Detect true duplicates

*Traceability: `US-11.1` — Detect true duplicates*

**As** the Composer, **I want** to be warned only when a Pattern is a genuine duplicate, **so that** I don't accumulate clutter, while still being free to keep intentionally different renditions of the same rhythm.

**Independent Test**: Compare Patterns differing in each dimension and assert only genuinely identical ones are flagged, at the correct moments.

**Acceptance Scenarios**:

- **AC-11.1.1** — True duplicate match criteria
  - **Given** "Samba Break" and "Samba Break (copy)": identical Measure sequences (Time Signatures, Recipes, Slot on/off, Accent Levels), both Percussive, and identical swing values on every Subdivision Group
  - **When** they are compared for duplication
  - **Then** they are flagged as a true duplicate pair

- **AC-11.1.2** — Differing Sound Mode, Pitch, or swing excludes a duplicate match
  - **Given** "Samba Break" (Percussive) and "Samba Break (Melodic)" (Melodic), otherwise identical Measure sequences
  - **When** they are compared
  - **Then** they are never flagged as duplicates
  - **And**, given instead two Melodic Patterns identical except for one Slot's Pitch, or two Patterns identical except for one Subdivision Group's swing value, both pairs are likewise never flagged as duplicates
  - *(Clarified 2026-09-12 with US-2.6: a progression is Pitch content for this purpose — two Patterns differing only in progression, chord quality or change setting are not duplicates, AC-2.6.9.)*

- **AC-11.1.3** — Duplicate warning fires only at Pattern-creation moments
  - **Given** the Composer, prompted to name a new Pattern (US-7.3's forced-naming flow, or US-7.4's Make Copy), types a name that would make the new Pattern a true duplicate of "Samba Break"
  - **When** they confirm that name
  - **Then** they are warned before the new Pattern is created, with the choice to proceed anyway (keep both) or cancel and stay on the naming prompt
  - *(This is the resolution to the auto-save/duplicate-warning conflict flagged earlier: since ordinary edits to an already-owned custom Pattern now auto-save continuously with no discrete "save moment" per AC-7.2.1–7.2.3, an interrupting warning on every keystroke isn't workable. The duplicate check only interrupts at the two moments a genuinely new Pattern is actually being created — US-7.3 and US-7.4 — both of which already pause for a naming prompt, so adding a duplicate check there costs no extra interruption.)*

- **AC-11.1.4** — Possible-duplicates view catches duplicates from ongoing edits
  - **Given** ongoing auto-saved edits (US-7.2) to "My Custom Fill" make it, at some point, a true duplicate of an existing Pattern it wasn't a duplicate of before
  - **When** the Composer opens the "possible duplicates" view from the actions area (AC-15.1.8)
  - **Then** it lists "My Custom Fill" alongside its duplicate as a pair, even though no interrupting warning ever fired for it — this view is the sole safety net for duplicates that emerge through ongoing edits rather than at Pattern-creation time
  - **And** the view covers the whole library, not only the Pattern currently loaded, since a duplicate that emerged through editing may be between two Patterns neither of which is open
  - **Cases**:
    - **AC-11.1.4/1** — The view lists a duplicate that no warning ever fired for
    - **AC-11.1.4/2** — The view covers the whole library, not only the loaded Pattern
  - *(Revised 2026-08-17. The AC required a view but never said how it is reached, which left the one thing a musician has to do first — find it — unspecified, and it was duly never built. It opens from the actions area alongside Export MIDI, which AC-15.1.8 already covers as "other actions", so no section order changes.)*

- **AC-11.1.5** — Removing a confirmed duplicate
  - **Given** "Samba Break" and "Samba Break (copy)" are a confirmed true duplicate pair, and the Composer selects "Samba Break (copy)" to remove
  - **When** they confirm the removal, having been shown that "Samba Break (copy)" specifically will be deleted
  - **Then** "Samba Break (copy)" is deleted from the library, and "Samba Break" remains
  - **And** a Pattern shipped with the app offers no Remove control in this view, consistent with AC-7.5.3 — where a pair is one shipped and one owned, only the owned one can be removed
  - **Cases**:
    - **AC-11.1.5/1** — Confirming removal deletes that Pattern and leaves its twin
    - **AC-11.1.5/2** — A shipped Pattern offers no Remove control in this view
  - *(Extended 2026-08-17 with the shipped-Pattern clause. The view is a new place a deletion can be initiated from, and AC-7.5.3's rule has to hold there too; stating it here means the view is specified rather than relying on whoever builds it to remember.)*

- **AC-11.1.6** — Removing the Pattern you currently have open
  - **Given** the possible-duplicates view lists "My Custom Fill" and "My Custom Fill (copy)" as a pair, and "My Custom Fill" is the Pattern currently loaded in the editor
  - **When** the Composer removes "My Custom Fill"
  - **Then** it is deleted and "My Custom Fill (copy)" — the surviving member of that pair — is loaded into the editor
  - **And** the editor is never left showing a Pattern that no longer exists
  - **Cases**:
    - **AC-11.1.6/1** — Removing the open Pattern loads its surviving twin
    - **AC-11.1.6/2** — Removing a Pattern that is not open leaves the editor where it was
  - *(Added 2026-08-17. The view invites deleting a Pattern while it is open, which US-7.5's Delete never does, so the question of where the editor lands afterwards is new. It lands on the surviving twin because that is the same music the Composer was comparing — anywhere else discards the context that brought them here.)*

---

### User Story 28 - Detect and surface Pattern Families

*Traceability: `US-11.2` — Detect and surface Pattern Families*

**As** the Composer, **I want** the system to notice when several Patterns share identical rhythm content but differ in Sound Mode or Pitch, **so that** I can find other versions of a rhythm I've already built (e.g. a root-note-drone version next to an arpeggiated version of the same groove) instead of losing track of them.

**Independent Test**: Create variants differing only in Sound Mode or Pitch and assert Family detection, independence, and viewport-dependent display.

**Acceptance Scenarios**:

- **AC-11.2.1** — Family match criteria
  - **Given** "Samba Break" (Percussive) and "Samba Break (Melodic)" (Melodic): identical Measure sequences, Recipes, Slot on/off, and Accent Levels, differing only in Sound Mode
  - **When** family detection runs
  - **Then** they are recognized as members of the same Pattern Family — precisely the set AC-11.1.2 excludes from being duplicates

- **AC-11.2.2** — Family detection recomputes on every edit, not just creation
  - **Given** any auto-saved edit (US-7.2), any Pattern created via the forced-naming flow (US-7.3), or any Make Copy (US-7.4)
  - **When** it happens
  - **Then** Pattern Family detection recomputes automatically across the library — not just at Pattern-creation moments, since ongoing edits to an existing Pattern can newly create or break a Family relationship

- **AC-11.2.3** — Family members remain fully independent
  - **Given** "Samba Break" and "Samba Break (Melodic)" are Pattern Family members
  - **When** one is edited, renamed, tagged, rated, or deleted
  - **Then** the other is entirely unaffected

- **AC-11.2.4** — Family members are discoverable via normal Tag/name listing
  - **Given** the library browse view
  - **When** the Practicing Musician looks for family members
  - **Then** they are discoverable through normal Tag/name-based listing, with no separate family-grouped view required

- **AC-11.2.5** — Family members panel: viewport-dependent display
  - **Given** the Composer is inside the Pattern editor
  - **When** the viewport is narrower than 768px
  - **Then** no family information is shown
  - **And**, when the viewport is 768px or wider, a compact area at the bottom of the editor lists the current Pattern's detected family members by name, each a link that loads that member into the editor
  - **Cases**:
    - **AC-11.2.5/1** — Below 768px no family information is shown
    - **AC-11.2.5/2** — At 768px and wider the editor lists family members as links

---

### User Story 29 - Detect when a library update duplicates your own custom Pattern

*Traceability: `US-11.3` — Detect when a library update duplicates one of your own custom Patterns*

**As** the Composer, **I want** to be proactively told when a Pattern I submitted (US-13.1) has been merged and now ships with the app, duplicating my own custom copy, **so that** I can clean up the redundant copy without having to notice it myself.

**Independent Test**: Simulate a shipped-library update that duplicates a custom Pattern and assert the one-time Remove/Keep prompt and its persistence.

**Acceptance Scenarios**:

- **AC-11.3.1** — Trigger: app load after a library update
  - **Given** the app loads and the shipped library has changed since the last time it loaded (a new app version with newly merged Patterns)
  - **When** the app checks for duplicates
  - **Then** every custom Pattern is compared against every newly-added shipped Pattern using the same true-duplicate criteria as AC-11.1.1 (full Measure sequence, Sound Mode, Pitch, swing all identical)

- **AC-11.3.2** — One-time Remove/Keep prompt, with data-loss callout
  - **Given** "Samba Break" (custom, Rating 4, Tags `custom`/"warmup") is found to be a true duplicate of a newly-shipped Pattern also named "Samba Break"
  - **When** this is detected for the first time
  - **Then** the Composer is shown a one-time prompt: *"Your custom pattern 'Samba Break' is now in the library — remove your copy? (Your Rating and Tags on it won't carry over.)"* with Remove and Keep options

- **AC-11.3.3** — Remove deletes the custom copy
  - **Given** the prompt from AC-11.3.2
  - **When** the Composer chooses Remove
  - **Then** the custom "Samba Break" is permanently deleted (per US-7.5's Delete rules, since it carries `custom`), and the shipped "Samba Break" remains as the sole copy

- **AC-11.3.4** — Keep retains both, no repeat prompt for that pair
  - **Given** the prompt from AC-11.3.2
  - **When** the Composer chooses Keep
  - **Then** both copies remain, and this specific pair is never prompted again — though it still appears in the standing "possible duplicates" view (AC-11.1.4) if the Composer wants to revisit the decision later

- **AC-11.3.5** — Resolved-pair tracking is Local Metadata
  - **Given** a Composer-custom/newly-shipped duplicate pair that has already been resolved (Remove or Keep chosen, per AC-11.3.3/11.3.4)
  - **When** the app loads again on a later occasion
  - **Then** it is not prompted a second time — which pairs have already been resolved is tracked as Local Metadata, entirely separate from either Pattern's own definition, and is never included when a Pattern is exported or submitted (US-13.1)

---

### User Story 30 - Export a single Pattern as MIDI

*Traceability: `US-12.1` — Export a single Pattern as MIDI*

**As** the Composer, **I want** to download the current Pattern as a `.mid` file, **so that** I can bring it into a DAW without re-transcribing it by ear.

**Independent Test**: Export Percussive and Melodic Patterns and assert channel routing, velocity mapping, and correct mixed-meter timing.

**Acceptance Scenarios**:

- **AC-12.1.1** — MIDI generation is entirely client-side
  - **Given** "Samba Break" is loaded
  - **When** the Composer exports it as MIDI
  - **Then** a `.mid` file is generated entirely in the browser, with no server round-trip, and offered as a download

- **AC-12.1.2** — Percussive exports to a drum channel; Melodic exports pitched notes
  - **Given** "Samba Break" (Percussive) and "Samba Break (Melodic)" (Melodic, Key C)
  - **When** each is exported
  - **Then** "Samba Break" maps to a fixed drum-channel note mapping, and "Samba Break (Melodic)" exports pitched notes exactly matching each Slot's authored degree+octave, resolved through Key C, on a melodic channel
  - *(Clarified 2026-09-12 with US-2.6: a Pattern carrying a progression exports every pass of its harmonic cycle, each chord tone resolved through the chord in force for that pass — AC-2.6.10. A Pattern with no progression still exports one pass.)*
  - *(Note 2026-11-20 with US-12.5, T527: how long an exported note lasts is now a choice, Staccato or Legato. Staccato is the file this story has always written, and is what is exported until Legato is chosen (AC-12.5.1/3). The criterion stands as written.)*

- **AC-12.1.3** — Accent Level maps to a fixed MIDI velocity table
  - **Given** a Slot at Accent Level 1 (Weak), a Slot at Accent Level 2 (Medium), a Slot at Accent Level 3 (Strong), and an off Slot (Accent Level 0)
  - **When** the Pattern is exported
  - **Then** they receive MIDI velocities 48, 80, and 112 respectively, and the off Slot produces no note event at all
  - *(Revised 2026-10-31 at the maintainer's decision (T448). It said 50, 80 and 110 under an assumption note that the values were carried over from the original app and never re-confirmed. The exporter and `contracts/file-formats.md` have always used 48, 80 and 112, every exported file carries them, and the maintainer chose those; the assumption note is dropped because the values are now confirmed.)*

- **AC-12.1.4** — Mixed-meter Pattern exports each Measure by its own Time Signature
  - **Given** "Shifting Meter" whose Measure 1 is 4/4 and Measure 2 is 6/8
  - **When** it is exported
  - **Then** Measure 1's notes are timed against 4 quarter-note Beats and Measure 2's against 6 eighth-note Beats — not a single Pattern-wide meter applied throughout

---

### User Story 31 - Submit a Pattern for review

*Traceability: `US-13.1` — Submit a Pattern for review*

**As** the Contributor, **I want** to submit a Pattern, or a batch of my Patterns, for review, **so that** my original work can become part of the shared library for other users — and, for a Pattern I want everyone to have, this is how it becomes available on every browser and device: once merged, it ships with the app itself rather than living only in the browser storage where I created it. *(Revised 2026-10-03: this read "in the absence of any sync/export-import feature, this is also the only way" one of my Patterns reaches another device. The whole-library backup (US-7.6) is now the way to carry my own library there; submission is for sharing.)*

**Independent Test**: Trigger single and bulk submission and assert payload completeness, the oversized-URL fallback, and that Local Metadata never leaks.

**Acceptance Scenarios**:

- **AC-13.1.1** — Submission mechanism: pre-filled GitHub issue link, no auth stored in-app
  - **Given** "Samba Break": Percussive, Rating 4, Tags `custom`/`swing`/"warmup," one 4/4 Measure on the Straight 16ths Recipe with Slot 1 at Strong and swing 30 on that Beat's Subdivision Group
  - **When** the Contributor clicks Submit
  - **Then** the app constructs a `github.com/<org>/<repo>/issues/new` URL with the title "New Pattern: Samba Break," the label `new-pattern`, and a body containing "Samba Break"'s full definition as a fenced code block, all encoded as URL query parameters, and presents it as a clickable link
  - **And** clicking it opens a new browser tab to GitHub's own issue-creation page, pre-filled, where the Contributor — authenticated as themselves, not the app — reviews and clicks "Submit new issue"
  - **And** the app itself never holds a GitHub credential or calls GitHub's API directly at any point
  - **Cases**:
    - **AC-13.1.1/1** — The submission URL carries the title, the `new-pattern` label and the Pattern's full definition as query parameters
    - **AC-13.1.1/2** — Submit presents the URL as a clickable link that opens GitHub's own issue page in a new tab
    - **AC-13.1.1/3** — No GitHub credential is held and GitHub's API is never called

- **AC-13.1.2** — Bulk submission batches multiple Patterns into one issue
  - **Given** three `custom`-tagged Patterns not yet submitted: "Samba Break," "My Fill," and "Bossa Take 2"
  - **When** the Contributor triggers bulk submission
  - **Then** the app constructs one issue URL titled "Bulk Pattern Submission (3 patterns)," labeled `new-pattern`, with a body containing one fenced code block per Pattern under its own heading — or, when that will not fit, the single compressed block of AC-13.1.3, which decodes to exactly that text — and also copies the same full readable text to the clipboard as a standing backup, regardless of URL length *(Revised 2026-08-17 alongside AC-13.1.3; see the parenthetical there.)*

- **AC-13.1.3** — Submissions too large to prefill readably are compressed before anyone is asked to paste
  - **Given** a submission whose pre-filled URL carrying the readable body (title + label + body) would exceed 8,000 characters
  - **When** the Contributor triggers it
  - **Then** the app does not attempt that oversized URL, and does not ask for a manual paste either — it prefills the same content compressed, as one fenced `rhythm-master` block holding a gzip+base64url payload that decodes to exactly the readable body, so the submission still arrives complete and prefilled
  - **And**, given even the compressed URL would exceed 8,000 characters, the app links to an issue pre-filled with only the title and label (no body), and shows a note instructing the Contributor to click "Copy all to clipboard" and paste the readable content into the issue body manually once the page opens
  - **And**, given the URL carrying the readable body is 8,000 characters or under, the complete title + label + readable body all prefill normally, per AC-13.1.2 *(Assumption: the 8,000-character threshold is carried over from the original app's implementation, chosen as a safe margin under GitHub's actual ~8,192-character request-URI limit.)*
  - *(Revised 2026-08-17. Was "Oversized bulk submissions fall back to title/label-only prefill
    plus manual paste" — two tiers, readable or nothing. The manual paste is a real cost: it is
    the one step in the whole flow that a Contributor can silently get wrong, and it was being
    paid by anyone whose Pattern was merely dense rather than genuinely enormous. The submitted
    JSON is highly repetitive, so it gzips to under 500 characters in every case the app can
    represent, which turns "cannot prefill" into "prefills, less readably". Readability is not
    given up where it is free: a Pattern whose readable body fits still sends readable JSON,
    which after T172 is every 4/4 Pattern at the full 8-Measure cap. The manual-paste tier
    survives as the last resort, because a large enough batch can still exceed the limit
    compressed. Reviewing a compressed submission needs the `pattern-intake` skill, which
    decodes either form — the reason that skill is part of the same change.)*
  - *(Note 2026-10-23, the 32-Measure cap (AC-1.1.3): the criterion is unchanged, but "every 4/4
    Pattern at the full cap" no longer sends readable JSON — a 32-Measure Pattern goes compressed.
    Measured on T406: the densest single Pattern, 32 Measures of 12/8 at Straight 16ths with random
    Accents, is a 1,793-character compressed URL, so one Pattern still always prefills.)*
  - **Cases**:
    - **AC-13.1.3/1** — A submission too large to prefill readably prefills the same content compressed
    - **AC-13.1.3/2** — A submission within the limit prefills title, label and body in full
    - **AC-13.1.3/3** — A submission too large even compressed falls back to title and label with the paste-it-yourself note

- **AC-13.1.4** — Already-submitted, unedited Patterns are excluded from later bulk submissions
  - **Given** "Samba Break" was submitted yesterday and has not been edited since
  - **When** the Contributor triggers a later bulk submission
  - **Then** "Samba Break" is excluded from it
  - **And**, given "My Fill" was submitted yesterday but has since been edited (auto-saved per US-7.2)
  - **Then** "My Fill" is included in the new bulk submission
  - *(Clarified 2026-08-17. "Edited since" was undefined, and a Pattern carries no
    modified timestamp — adding one would change the stored Pattern shape for a
    bookkeeping question. It is decided by comparing the Pattern's current submission
    payload against the payload that was last submitted, both held as Local Metadata:
    an edit that is undone before the next bulk run is correctly not an edit.)*
  - **Cases**:
    - **AC-13.1.4/1** — A Pattern submitted and unedited since is excluded from a later bulk submission
    - **AC-13.1.4/2** — A Pattern edited since it was submitted is included again
    - **AC-13.1.4/3** — A Pattern never submitted is included

- **AC-13.1.5** — Submission-tracking is Local Metadata, never part of the export payload
  - **Given** "Samba Break"'s last-submitted timestamp (Local Metadata)
  - **When** "Samba Break" is submitted (AC-13.1.1)
  - **Then** the last-submitted timestamp is never included in the submitted payload — it's tracked in app-local storage, keyed by "Samba Break"'s identity, entirely separate from "Samba Break"'s own Pattern definition

---

*(Epic 14 was reserved for a Tutorial System and left unspecified. It now holds US-14.1, the goals screen, specified 2026-09-20 as User Story 46 below: the same intent — a first day that does not need the whole tool — met by showing less rather than by explaining more. A step-by-step walkthrough is still out of scope.)*

---

### User Story 32 - Desktop, tablet, and mobile adaptation

*Traceability: `US-15.1` — Desktop, tablet, and mobile adaptation*

**As** the Practicing Musician on any device, **I want** the layout to adapt to my screen size, **so that** the app stays usable without zooming or hunting for controls, whether I'm at a desk or holding a phone while practicing.

**Independent Test**: Render at each breakpoint and assert sidebar behaviour, accordion collapsing, section order, and that no control forces horizontal page scroll.

**Acceptance Scenarios**:

- **AC-15.1.1** — Breakpoint definitions
  - **Given** a viewport 767px wide, one 768px wide, one 1100px wide, and one 1101px wide
  - **When** layout breakpoints are evaluated
  - **Then** 767px resolves to mobile, 768px and 1100px both resolve to tablet, and 1101px resolves to desktop — mobile is ≤767px, tablet is 768–1100px inclusive, desktop is >1100px

- **AC-15.1.2** — Desktop sidebar is a 300px column, open on load and collapsible
  - **Given** a 1400px-wide (desktop) viewport
  - **When** the app loads
  - **Then** the sidebar renders as a 300px-wide column alongside the main panel, open
  - **And** a library toggle is present in the main panel, which collapses the sidebar out of the layout entirely — the main panel then occupies the full width — and reopens it
  - *(Revised 2026-08-17. This previously read "always visible, with no drawer toggle". The library is the tallest thing in the app, so it is the pane most likely to be scrolled; leaving it permanently on screen meant the musician who had just chosen a Pattern kept a 300px column of what they were no longer looking at. It is open on load and one control away thereafter, so nothing is hidden by default — see AC-15.1.6 and AC-15.1.13.)*

- **AC-15.1.3** — Tablet sidebar is a 240px column, open on load and collapsible
  - **Given** a 900px-wide (tablet) viewport
  - **When** the app loads
  - **Then** the sidebar renders as a 240px-wide column — narrower than desktop's 300px — open, and collapsible by the same toggle, rather than becoming a drawer
  - *(Revised 2026-08-17, with AC-15.1.2. Tablet differs from desktop only in the column's width; the collapse behaviour is identical, so a Pattern loaded at 900px does not behave differently from one loaded at 1400px.)*

- **AC-15.1.4** — Mobile sidebar is an off-canvas drawer
  - **Given** a 390px-wide (mobile) viewport
  - **When** the app loads
  - **Then** the sidebar renders as an off-canvas drawer sized to 85% of viewport width, capped at a 320px maximum, opened and closed via a toggle control rather than being permanently visible

- **AC-15.1.5** — Mobile drawer auto-opens on every page load
  - **Given** a 390px-wide (mobile) viewport
  - **When** the app loads
  - **Then** the drawer opens automatically
  - *(Clarified 2026-09-20 with US-14.1 (T326): a load that lands on the goals screen (AC-14.1.1) still opens the drawer, behind the screen; choosing a goal then shows the main panel with the drawer closed, as loading a Pattern does (AC-15.1.6), since the panel is what was asked for. Pick from the library (AC-14.1.4/3) and the toggle are the ways back in.)*
  - **And**, when the Practicing Musician reloads the page again later, it auto-opens again — this happens on every load at mobile width, not only the first-ever visit

- **AC-15.1.6** — The library collapses whenever a Pattern is loaded, at every width
  - **Given** the library open at a 390px (mobile), 900px (tablet) or 1400px (desktop) viewport
  - **When** the Practicing Musician selects a Pattern from it, **or** creates a new one from it
  - **Then** the library collapses automatically, revealing the loaded Pattern in the main panel — as an off-canvas drawer sliding away on mobile, and as a column leaving the layout above it
  - **And** the main panel is returned to its top, so the loaded Pattern is what the musician is looking at rather than whatever was at that scroll offset before
  - **And**, given instead they search, filter by Tag or Rating, rate a Pattern, or add a Tag, the library stays open at every width — those are work done *inside* the library, and dismissing it would interrupt them
  - *(The rule is "did this change what the main panel shows", not "was this a particular control" — otherwise every new way to load a Pattern has to remember to close the drawer, and one of them will not.)*
  - *(Revised 2026-08-17. This previously applied at mobile only and stated explicitly that the sidebar stays visible on tablet and desktop. Scrolling deep into a 110-Pattern list and picking one left the musician with the chosen Pattern on screen and the list still occupying a third of the window — so the rule now holds at every width, and the mobile special case is gone. Reopening is AC-15.1.13.)*

- **AC-15.1.7** — The workbench is tabbed at every width
  - **Given** the four workbench groups — Melody (US-2.2, US-2.6, US-2.7, US-2.8; Melodic only), Rhythm (US-1.1, US-1.3, US-8.1, US-10.1, US-10.2), Practice (US-4.2–US-4.4, US-5.6) and Compose (US-18.1; Melodic with a progression only)
  - **When** the Practicing Musician views them at any viewport width — 390px (mobile), 900px (tablet) or 1400px (desktop)
  - **Then** a tab bar names the groups and exactly one group is on screen at a time: Melody when a Melodic Pattern loads, Rhythm when a Percussive one does, and thereafter whichever tab was last tapped — until the next Pattern loads or the Mode changes, which reset it
  - **And** the tab bar and its groups are Lab's work surface (AC-15.1.20/4), under the rhythm band at every width; on a wide panel the surface scrolls on its own under the band (AC-15.1.18) — tabbed either way, in the order AC-15.1.8 fixes
  - **And** the Pattern actions section (US-7.4, US-7.5, US-11.1, US-12.1, US-13.1) renders as an accordion, collapsed by default, on mobile, and expanded rather than as an accordion on desktop
  - **Cases**:
    - **AC-15.1.7/1** — On mobile a tab bar names the workbench groups and exactly one group is on screen
    - **AC-15.1.7/2** — On desktop and tablet the tab bar is shown too, and exactly one applicable group is on screen at a time
    - **AC-15.1.7/3** — A Melodic Pattern opens on the Melody tab and a Percussive one on the Rhythm tab, and switching Mode selects the tab for the new Mode
    - **AC-15.1.7/4** — Tapping a tab shows that group and hides the others, and the Melody and Compose tabs are absent on a Percussive Pattern, Compose also on a Melodic one without a progression
    - **AC-15.1.7/5** — Pattern actions is a collapsed accordion on mobile and an expanded section on desktop
  - *(Revised 2026-10-24 with T410, D-018 phase 2: the tabbed workbench is no longer the main panel's own shape but what Lab — and, until their own screens land, the making goals — put on the frame's one work surface (AC-15.1.20). It sits under the rhythm band rather than beside it; the And-clause above said "beside the grid", which the two panes of AC-15.1.18 provided and the frame does not. The Cases are unchanged: they describe the tab bar, which is unchanged.)*
  - *(Revised 2026-09-20 with US-14.1 (T326): a chosen goal offers only the groups it is for, so a tab can also be absent because the goal has no use for it (AC-14.1.2). This criterion describes Lab, where every group is offered; the reset rule — Melody or Rhythm on load, whichever is first offered — reads "the first offered group that applies to the Pattern" under any goal.)*
  - *(Revised 2026-09-13 with T290, reversing the second And-clause and Case /2 of the same day's rewrite below. Measured on the built app: with the groups stacked open above mobile, an eight-bar Melodic Pattern with a progression made the main panel 2562px tall on a 1920×1080 TV and 2602px on a 1180×820 tablet — 2.4 and 3.2 screens — of which about 1280px was the four groups stacked under the grid. The maintainer, 2026-09-13: "I don't want scrolling to become the norm … having tabs for the control sections even on tablet is totally fine." One tab is on screen at every width; a wide panel puts it beside the grid (AC-15.1.18), so on a TV nothing in the workbench is ever scrolled to. The rewrite's own reasoning — "above mobile there is room to stack" — was true of the four-bar Pattern it measured and false of an eight-bar one.)*
  - *(Revised 2026-09-13 with US-2.8 and US-18.1 (T282, T284): a fourth group, Compose, after Practice; fill cycling moves from Practice to Melody (AC-2.7.1). Three groups became four because sequencing kept fills into a Chain is a different job from auditioning them, and a mode inside Melody would be the hidden state this criterion's rewrite the same day was removing.)*
  - *(Rewritten 2026-09-13 with T272. The previous wording collapsed "playback settings" and "edit controls" to accordions. The 2026-09-13 usability review measured the panel: on a four-bar Melodic Pattern the always-open harmony block alone was 428px on a phone, and Play sat 882px down an 800px screen. Tabs give the grid plus one palette one phone screen, with the transport pinned above (AC-15.1.17). Above mobile there is room to stack, and stacking keeps every control one glance away, so nothing there is tabbed.)*

- **AC-15.1.8** — Fixed main-panel section order
  - **Given** the main panel at any viewport width
  - **When** its sections are laid out
  - **Then** the order is fixed top to bottom, below the pinned bar (‹ Goals, the library toggle, Related, Play/Stop with the exact tempo entry and its ♩/♪ unit, and quick navigation — AC-5.5.3, AC-15.1.17, AC-15.1.20/1) and the goal strip under it (AC-15.1.20/2): Pattern header, carrying the Sound Mode switch (AC-2.1.6) → chord strip (US-2.6, Melodic with a progression only) → grid, with the View control, Grid | Sheet, at its head (AC-12.2.1) and the brush line under it (AC-1.3.12) → the workbench tab bar (AC-15.1.7) → Melody group: Roll the dice (US-2.14), then pitch strip (US-2.2) then harmony controls (US-2.6), then fill cycling and Keep (US-2.7, US-2.8) (Melodic only) → Rhythm group: Subdivision strip (US-1.3) then the Measure controls (US-1.1, US-8.1, US-10.1, US-10.2) → Practice group: click and count-in (US-4.3), tempo slider and presets (US-4.2), swing (US-4.4), counting system (US-5.6) → Compose group: progression, kept-fill palette, the Chain, Play chain, Save and Export Chain MIDI (US-18.1) (Melodic with a progression only) → Pattern actions: copy, MIDI export (US-12.1), duplicates (US-11.1), submission (US-13.1), delete (US-7.5) → family members (US-11.2, ≥768px only)
  - **And** in Percussive mode the Melody and Compose groups, their tabs and the chord strip are absent rather than empty rows, so the order there is the same list with those entries removed — Compose likewise absent on a Melodic Pattern without a progression; likewise the family members area is absent below 768px, and absent at any width when the Pattern has no family members
  - **And** the same list is the frame's two parts, one above the other (AC-15.1.20): the Pattern header, chord strip and grid with its View control are the rhythm band; the tab bar, the groups, Pattern actions and family members are the work surface — each keeping the order above, so no section ever swaps places with another, and on a wide panel each scrolling on its own (AC-15.1.18)
  - *(Revised 2026-10-25 with US-2.14 (T442): the Melody group gains a first entry, Roll the dice, ahead of the pitch strip, and a No dice toggle beside each of the seven controls the roll can change — Key, Scale and Register on the pitch strip, Progression, Chord changes, Fill and Voicing among the harmony controls. The maintainer chose the head of the group over its foot. The section order is untouched: the entry is inside the Melody group.)*
  - *(Revised 2026-11-01 with T468: the Melody group's last entry — Add variation and Double Length — is on every making goal, Lab and Play it in included, not only those with no Rhythm group (AC-10.4.8/1 revised the same day). The section order is untouched: the entry is inside the Melody group.)*
  - *(Revised 2026-11-01 with US-10.4 (T466): the Melody group's last entry returns — Double Length and Add variation, on a making goal with no Rhythm group, Make it melodic and Combine patterns — exactly as the 2026-10-25 revision below placed it, closing the gap the withdrawal named. The section order is untouched: the entry is inside the Melody group.)*
  - *(Revised 2026-10-31 with US-10.3's withdrawal (T446): the Melody group's last entry below — Double Length and Add variation on a making goal with no Rhythm group — is removed, and the list is as it was before 2026-10-25 apart from US-2.14's Roll the dice. One consequence is named rather than left to be found: Make it melodic and Combine patterns again show no Double Length, which D-018's ruling says every making goal should; restoring it on its own is a change for the redesign or a story of its own, not part of a withdrawal.)*
  - *(Revised 2026-10-25 with US-10.3 (T436): the Melody group gains a last entry, Double Length and Add variation, shown only on a making goal whose tab bar has no Rhythm group — Make it melodic and Combine patterns. D-018's ruling is that Double Length is visible on every making goal, and the maintainer asked for Add variation on the chord-progression-and-fill goals; in Lab and Build a rhythm both stay in the Rhythm group alone, so nothing is shown twice. The section order is untouched: the entry is inside the Melody group.)*
  - *(Revised 2026-10-24 with T410, D-018 phase 2: the two side-by-side panes of 2026-09-13 become the rhythm band above the work surface, the frame of the maintainer's storyboard (board 0); the pinned bar gains ‹ Goals at its left and Related beside the library toggle, and the goal bar of 2026-09-20 becomes the goal strip under it. The ordered list itself is untouched.)*
  - *(Clarified 2026-10-18 with US-19.1: the pinned bar also carries a Practice | Composer switch (AC-19.1.1), and in Composer mode the Composer's own panel stands in for both panes. This criterion describes Practice, which is unchanged; the Composer's layout is its own (US-19.1–US-19.5).)*
  - *(Revised 2026-09-20 with US-14.1 (T326): the pinned bar carries a second row, the goal bar — the Goals control, the goal's name and, under the practice goals, the level and Give me one and Pick from the library; under Lab, the Help toggle (AC-14.1.1/3, AC-14.1.3/3, AC-14.1.4/1). It sits with the pinned bar above the panes, so the section order this criterion fixes is untouched; and under a goal the groups, Pattern actions and family members it has no use for are absent rather than empty, in exactly the way the Melody group already is in Percussive (AC-14.1.2).)*
  - *(Revised 2026-09-13 with T290: the tab bar is present at every width (AC-15.1.7), and on a wide panel the list is laid out as two panes rather than one column (AC-15.1.18). The order itself is untouched; what changed is that a wide panel reads it as two columns rather than one.)*
  - *(Revised 2026-09-13 with US-2.8 and US-18.1 (T282, T284): fill cycling returns to the Melody group with Keep beside it, and a Compose group follows Practice. See AC-2.7.1 and AC-15.1.7 for the reasoning.)*
  - *(Rewritten 2026-09-13 with T272, superseding the ordered list the revisions below describe; they are kept as the record of how the previous order was reached. The 2026-09-13 usability review found the panel organised by what kind of control a thing was — a "Playback settings" accordion, an "Edit" accordion holding two controls, an "Export & actions" accordion holding three structure edits beside Delete — rather than by what the musician is doing. The groups are now named for the job: Melody, Rhythm, Practice. Play and the tempo entry leave the ordered list for the pinned bar, where Prev/Next already went for the same reason (AC-5.5.3): they are reached on every Pattern, and on a four-bar Pattern Play sat below the fold of a phone. Melody precedes Rhythm because, when it is present at all, it is what the musician switched into Melodic to reach; Rhythm precedes Practice because the palettes are aimed at while the grid is edited and the practice settings are set once per run.)*
  - *(Revised 2026-08-17. The pitch strip is new, and sits immediately below the grid because it is the palette the grid is stamped from — a Slot's note band is aimed at while reading the strip, so putting anything between them, or putting the strip in a collapsed section, defeats it (AC-2.2.13). The cost is that the play controls move down by one strip row in Melodic mode; the transport keeps its position in Percussive, which is most of the library.)*
  - *(Revised again 2026-08-17: the pitch strip now sits **below** the play controls rather than above them. The clause above traded the transport's position away to keep the strip adjacent to the grid; used daily, that trade was the wrong way round — the transport is reached on every Pattern in either Mode, the strip only while composing a melody, and displacing Play on every Melodic Pattern cost more than the strip's adjacency won. The strip is still never inside a collapsed section, so AC-2.2.13 is untouched: what changed is which of two always-visible sections comes first.)*
  - *(Clarified 2026-09-12 with US-12.2: the grid entry is the grid **or the sheet music view shown in its place** — the Grid | Sheet toggle swaps what that one section holds and moves nothing else, so the order this AC fixes is unchanged.)*
  - *(Revised 2026-09-12 with US-2.6: two entries added. The chord strip sits between the header and the grid because Now and Next are read in the same glance as the Measure being played (AC-2.6.7/1); the harmony controls sit under the pitch strip because the chords are the other half of the same palette — the strip says which notes are fixed, the harmony section which chords the rest follow. Both are conditional in exactly the way the pitch strip already is — absent, not empty, when they do not apply — so what this AC guarantees is unchanged. Layout approved by the maintainer 2026-09-12 as part of the US-2.6 spill.)*
  - *(Revised again 2026-08-17 for the family members area. As written, this AC said the order is identical at every width, which AC-11.2.5 directly contradicts: it requires that area at 768px and wider and nothing below it. Both cannot be true, so the conflict is resolved here rather than left for whoever hit it next. The entry is conditional in the same way the pitch strip already is — an absent entry rather than a reordered list — so what this AC guarantees is unchanged: the sections that are present are always in this order, and none ever swaps places with another. Family members go last because they are a way out of the current Pattern, not a control on it; putting them above quick navigation would separate the transport from the controls it drives.)*

  - *(Revised again 2026-08-17 for the Recipe strip. It sits directly below the play controls
    and above the pitch strip, for the reason the entry order already encodes: it is a palette,
    like the pitch strip, so it belongs with it rather than among the collapsed control
    sections — but unlike the pitch strip it applies to every Pattern in either Sound Mode, so
    the always-present palette comes first and the Melodic-only one follows. Nothing above it
    moves, so the transport keeps the position the previous revision was careful to give it.)*

  - *(Revised 2026-09-12 for quick navigation, which leaves this list. It was the second-to-last entry, below every collapsed section; the maintainer practises by stepping through a filtered list and had to scroll the whole panel to reach it (AC-5.5.3). It now rides in the pinned bar at the top of the panel alongside the library toggle, which was already pinned there for the same reason. The ordered list is otherwise untouched — no section swaps places with another, and the transport keeps its position.)*

- **AC-15.1.9** — Wide controls never force horizontal page scrolling
  - **Given** a 390px-wide (mobile) viewport
  - **When** the Melodic Pitch strip (US-2.2) or Recipe picker (US-1.3) is shown
  - **Then** each renders fully usable within that width, and the page body itself never scrolls horizontally — any internal scrolling is contained to the individual control

- **AC-15.1.10** — Grid remains usable for the largest supported Pattern on mobile
  - **Given** a 390px-wide (mobile) viewport and a Pattern at the maximum size: 32 Measures of 12/8, every Beat on the Straight 16ths Recipe (768 Slots total)
  - **When** the Practicing Musician views it
  - **Then** each Measure occupies its own bounded block, the thirty-two blocks stack vertically, and the musician reads down the page
  - **And** no Slot is narrower than 24 CSS pixels, so every Slot stays tappable
  - **And** where a Measure's Beats cannot fit one line at that Slot width, they wrap onto further lines *within* that Measure's block, and a single Beat is never split across a line break — so the subdivision of a Beat always reads as one unit
  - **And** neither the page body nor the grid scrolls horizontally at any point
  - *(A Measure cannot always be literally one line: 12/8 at Straight 16ths is 24 Slots, which needs 576 px at the 24 px tap minimum — wider than a 390 px phone. The Measure stays the unit of layout; its Beats wrap inside it.)*
  - *(Revised 2026-10-23 for the 32-Measure cap (AC-1.1.3): the Given was 8 Measures and 192 Slots, and eight blocks stacked. Every per-Measure rule is unchanged; only the page grows.)*

- **AC-15.1.11** — Playback keeps the sounding Measure in view on mobile
  - **Given** the Pattern from AC-15.1.10 playing on a 390px viewport, with Measure 1 visible and Measure 5 below the fold
  - **When** playback reaches Measure 5
  - **Then** the grid scrolls Measure 5 into view without the musician touching the screen
  - **And** on looping back to Measure 1, the grid scrolls back to it

- **AC-15.1.12** — The library and the main panel scroll independently
  - **Given** a 1400px (desktop) or 900px (tablet) viewport, the library open, and both panes holding more content than fits — the full Pattern list beside a six-Measure Pattern with every section expanded
  - **When** the Practicing Musician scrolls the library to the bottom of the list
  - **Then** the main panel does not move: the Pattern header, grid and transport stay exactly where they were
  - **And**, when they scroll the main panel instead, the library does not move
  - **And** neither pane extends the page: the document itself never scrolls vertically, each pane is bounded to the viewport height and carries its own scrollbar
  - *(Clarified 2026-09-13 with T290: on a wide panel the main panel itself splits into two panes that scroll on their own (AC-15.1.18); "the main panel" here is then the grid pane, and what this criterion guarantees — the library and the Pattern never share a scrollbar, and the document never scrolls — is unchanged.)*
  - *(Added 2026-08-17. The two panes previously shared the document's single scrollbar, so reading down the library carried the player off the top of the window and choosing a Pattern left the musician scrolled to a position that had nothing to do with it.)*

- **AC-15.1.13** — The collapsed library is one control away, and every load starts it open
  - **Given** the library collapsed at any viewport width
  - **When** the Practicing Musician activates the library toggle in the main panel
  - **Then** the library reopens — as the drawer on mobile, as the column above it — and the toggle reports its open state to assistive technology
  - **And** the toggle stays reachable however far the main panel has been scrolled, so reopening the library never requires scrolling back up to find the control first
  - **And**, when they reload the page, the library is open again at every width regardless of how they left it — the collapsed state is a within-session position, not a stored preference, so the app never opens with its library missing
  - *(Added 2026-08-17, with the collapse behaviour in AC-15.1.6. The "open on every load" half generalises AC-15.1.5 from the mobile drawer to all three widths.)*

- **AC-15.1.14** — Beats are one width, and a wrapped Measure's lines are balanced
  - **Given** a Measure whose Beats wrap, per AC-15.1.10 — a 4/4 Measure at 390px, where three Beats fit a line and the fourth does not
  - **When** the Practicing Musician views it
  - **Then** the Beats are laid out on a shared column width rather than each Beat taking whatever
    room its line has left, and they are divided between lines as evenly as the Beat count allows
  - **And** the shared width holds whatever Recipe a Beat carries: in a Measure whose Beats are
    subdivided differently, a 2-Slot Beat and a 4-Slot Beat are the same width and it is their
    Slots that differ, since the two sound the same duration
  - **Cases**:
    - **AC-15.1.14/1** — Every Beat in a Measure is the same width as every other Beat in it, on its own line and across lines
    - **AC-15.1.14/2** — No Beat is narrower than its own Slots need at the 24px minimum, so the grid still never scrolls sideways
    - **AC-15.1.14/3** — Beats divide evenly between lines: four Beats where three fit lay out two and two, never three and one
    - **AC-15.1.14/4** — Where every Beat fits one line, they occupy that one line and still share the width
    - **AC-15.1.14/5** — The layout re-balances when the width available to the grid changes
  - *(Added 2026-08-17. Reported against a 4/4 Pattern on a phone: three Beats sat on the first line and the fourth spread across the whole of the second. AC-15.1.10 required the wrap and forbade a Beat splitting across it, but said nothing about the widths that come out, and the flexbox implementing it grew whatever landed on a line to fill that line. This states the widths, which AC-15.1.10 leaves open, and does not change what it requires.)*
  - *(Clarified 2026-08-17, with AC-15.2.7. "Share the width" in /4 means the Beats on a line have ONE width between them, the same as on every other line. It does not mean they fill the line: AC-15.2.7 caps a cell at its preferred size and lets a short line's spare room stay empty, and every Case here still holds under that cap.)*

- **AC-15.1.15** — Added to the Home Screen, the app opens standalone
  - **Given** the deployed site opened in a phone browser
  - **When** the Practicing Musician adds it to their Home Screen and opens the saved icon
  - **Then** the app opens as a standalone web app — full screen, no browser address bar, in
    the icon's own container rather than whichever browser is the device default
  - **Cases**:
    - **AC-15.1.15/1** — `index.html` declares the Home-Screen web-app metas: `apple-mobile-web-app-capable` yes, `apple-mobile-web-app-status-bar-style` black-translucent, `apple-mobile-web-app-title` Rhythm Master, and a viewport with `viewport-fit=cover` so the existing safe-area padding keeps the top controls clear of the status bar
    - **AC-15.1.15/2** — `index.html` links an `apple-touch-icon`, and the image it names ships with the build, so the saved icon is the app's own rather than a page screenshot
  - *(Added 2026-08-23. Without these metas the Home-Screen entry is a plain bookmark: it opens in the device's default browser with full browser chrome — reported as Rhythm Master opening in Chrome with an address bar while Ear Trainer, which declares them, opens standalone.)*

- **AC-15.1.16** — Operating a control neither steals focus nor moves the view
  - **Given** any Pattern open, with a control that dispatches a change — the swing slider, the Sound Mode switch, a tempo preset — under the Practicing Musician's hands
  - **When** operating it changes the Pattern or a setting and the UI updates to show the result
  - **Then** the control stays focused, and the next adjustment lands on it without re-selecting it — a setting that takes several adjustments to get right, swing being the reported one, is adjusted repeatedly without re-finding the control each time
  - **And** the sounding-Measure autoscroll (AC-15.1.11) stands down the moment the musician touches the main panel during playback, and stays stood down for the remainder of that playback run — the view is theirs until they stop; the next Start restores tracking, so hands-off playback is unchanged
  - **And** when an update changes the height of the content above the focused control — a swing amount leaving 0 adds a Tag chip to the header (AC-4.4.13/5); switching Percussive to Melodic inserts the Melody group above the Rhythm and Practice groups — the main panel's scroll offset compensates, as far as the panel can scroll, so the control stays where it was on screen
  - **And** none of this depends on the control holding focus: a touchscreen moves no focus onto a slider, and the slider under the finger is still kept alive across the updates it causes and still anchors the compensation
  - **Cases**:
    - **AC-15.1.16/1** — The control being operated keeps focus across the update it causes
    - **AC-15.1.16/2** — Touching or scrolling the main panel during playback stands the autoscroll down for the rest of that run, and the next Start restores it
    - **AC-15.1.16/3** — A control keeps its place on screen when an update changes the height of the content above it
    - **AC-15.1.16/4** — A slider under a pointer drag keeps its DOM node across the updates it causes even when it never received focus, so a touch drag is not severed mid-gesture
    - **AC-15.1.16/5** — The height compensation anchors on the control under the pointer when nothing holds focus
    - **AC-15.1.16/6** — A button held mid-tap keeps its DOM node across the renders playback streams, so a tap on Stop lands at any tempo
    - **AC-15.1.16/7** — A panel whose rebuild would change nothing is left untouched, so an open picker survives the renders playback streams
    - **AC-15.1.16/8** — A number or text entry typed into but not yet committed keeps what is typed across the renders playback streams: a render writes its own value onto that entry only once the typing is committed or the entry is left
    - **AC-15.1.16/9** — A scroll of the main panel the app did not itself perform stands the autoscroll down, whatever gesture produced it and whether or not it raised a pointer or keyboard event
  - *(Added 2026-08-23. Reported by the maintainer: every tap on the swing control or the Sound select rebuilt the panel and dropped focus, and — during playback — the sounding-Measure autoscroll fired on the re-render each adjustment caused, yanking the view back to the Pattern mid-adjustment. AC-15.1.11's hands-off tracking is untouched; this pins what happens while hands are on the controls.)*
  - *(Revised 2026-09-07, adding /4 and /5. The maintainer re-reported the symptom from the iPad: "as soon as I touch the swing thing, it refocuses the entire screen." The /1–/3 protections all keyed off `document.activeElement`, and iPadOS Safari does not focus a range input on touch — so on the reported device every protection silently stood down. The operated control is now tracked by pointer as well as by focus. Swing suffered more than tempo for a second reason: crossing amount 0 adds or removes the automatic `swing` Tag chip in the header (AC-4.4.13/5), changing the height above the slider — the /3 case exactly, previously uncompensated under touch.)*
  - *(Revised again 2026-09-07, adding /6. Reported by the maintainer: "if i am playing a rhythm at fast tempo like 200 the stop button does not seem to work easily … if i slow the tempo then the stop works more easily." A tap only becomes a click if the element survives from finger-down to finger-up, and playback re-renders on every sounding event — at 200 BPM a render lands inside nearly every tap window, replacing the Stop button under the finger and eating the tap; at slow tempos taps slip between renders, which is exactly the tempo dependence reported. The /4 keep-alive covered only inputs and selects; the pointer-held control is now kept alive whatever its tag, with a kept-alive button's label still following the fresh render.)*
  - *(Wording revised 2026-09-13 with T272 for the regrouped panel — the Sound select became the header's Mode switch, and the /3 example names the Tag chip case as well; the criterion is unchanged.)*
  - *(Revised 2026-09-13, rewriting the autoscroll clause and /2. Reported by the maintainer: "every time the pattern repeats, it jumps back to the top of the screen … I have to keep stopping the melody to make changes." The two-second grace was a guess at how long an adjustment takes, and tweaking a tempo or a melody while listening takes far longer — so the autoscroll expired mid-experiment and the loop back to Measure 1 (AC-15.1.11) hauled the view to the top of a long Pattern, repeatedly. Standing down for the whole run replaces the guess with a rule the musician controls: hands on means the view is theirs until they stop. AC-15.1.11 is untouched — it describes hands-off playback, which still tracks.)*
  - *(Revised 2026-09-13, widening /2 and adding /9. The maintainer reported the /2 symptom still standing on an iPhone added to the Home Screen: "I scroll down to try to make some tweaks, but then it keeps scrolling right back up to the pattern." /2 was implemented by listening for `pointerdown`, `input` and `keydown` on the panel — but a scroll is none of those. A finger drag happens to raise `pointerdown` first, which is why this passed in a browser and on the devices it was checked against; a scroll that raises no pointer event at all — momentum carrying on after the finger lifts, and whatever iOS does in standalone — left the autoscroll armed, and the next sounding event hauled the view back. Reproduced: the panel scrolled to 1407px during playback was back at 241px within 700ms. The signal is now the view having moved rather than any particular input: if the panel scrolled and the app did not scroll it, the musician did. Programmatic scrolls the app makes — the autoscroll itself, the height compensation of /3, the reset on loading a Pattern — are excluded, or the autoscroll would stand itself down on its own first scroll and AC-15.1.11's hands-off tracking would never survive one.)*
  - *(Revised 2026-09-13, adding /7. Reported by the maintainer from the TV: opening the chord-progression picker during playback left it "flickering on and off, and I can't actually select anything" — so any change of progression meant stopping first. A kept-alive select still took its whole option list from every fresh render (/1's keep-alive preserves the element, not its children), and playback renders on every sounding event, so the open native dropdown was torn down and rebuilt several times a second; where the browser opens a picker without moving web focus onto it, as the VIDAA browser does, no protection engaged at all and the element itself was replaced each tick. The panels concerned do not change between ticks — the rebuilds were identical and did nothing. A rebuild that would produce the markup already on screen is now skipped outright, which is both the fix and the reason the fix is safe: nothing the musician can see is being preserved against a render that wanted to change it.)*
  - *(Revised 2026-09-13, adding /8. Reported by the maintainer: typing 2 into Cycle fills' Repeats box while a Melodic Pattern played left the cycle still moving on every four harmonic cycles. The keep-alive of /1 preserves the entry's node and /7 skips only rebuilds that would change nothing — but a half-typed entry makes the rebuild differ, and the render then wrote the stored value back over the digits before the `change` event that commits them could fire. Playback renders on every sounding event, so the overwrite landed within a fraction of a second and the typed count never reached the setting; the Tempo entry had the same fault, and every future entry box would have inherited it. The write-back itself is kept — it is what returns a name field cleared to empty to the last valid name (AC-7.1.1) — and now stands down only for the entry actually being typed into, until its value is committed or it is left.)*

- **AC-15.1.17** — Play and the exact tempo entry are pinned with the navigation
  - **Given** a Pattern is loaded and the main panel is scrolled away from its top — down the grid, or to the foot of the panel
  - **When** the Practicing Musician reaches for Play, Stop or the tempo
  - **Then** Play/Stop and the exact tempo entry (AC-4.2.5), with its ♩/♪ unit (AC-4.2.7), are on screen: they ride in the pinned bar of AC-5.5.3, between ‹ Goals, the library toggle and Related on their left and Prev/Next on their right (AC-15.1.20/1), at every viewport width
  - **And** there is exactly one Play/Stop control in the panel
  - **Cases**:
    - **AC-15.1.17/1** — Play is on screen with the main panel scrolled to its foot, and starts playback from there
    - **AC-15.1.17/2** — The tempo entry is on screen with the main panel scrolled to its foot, and a tempo typed there applies
    - **AC-15.1.17/3** — Play and the tempo entry stay reachable without scrolling at mobile width
    - **AC-15.1.17/4** — The panel holds exactly one Play/Stop control; the only other transport button is the Stop a stopped cycle adds beside Play, and it is absent whenever no cycle is on or the Pattern is playing
  - *(Revised 2026-10-24 with T410, D-018 phase 2: the bar is the frame's pinned bar, "identical everywhere" in the maintainer's storyboard — ‹ Goals, Library, Related, Play/Stop, BPM with its unit, Prev/Next — so this criterion names its neighbours; what it guarantees, Play and the tempo one reach away at any scroll offset, is unchanged. The goal strip is the bar's second row, as the goal bar was.)*
  - *(Case /4 revised 2026-09-20 with AC-2.7.2/8 and AC-2.10.2/8 (T334): the second Stop rides in the same pinned transport, since it is a transport gesture, and it is the one exception to "exactly one" — present only while a cycle is on and the transport is stopped, so the ordinary Pattern still shows a single button.)*
  - *(Revised 2026-09-20 with US-14.1 (T326): the bar gains a second row for the goal controls (AC-15.1.8). Play and the tempo entry keep the first row, so nothing here moves; the second row wraps under it at every width.)*
  - *(Added 2026-09-13 with T272. Measured in the usability review of the same day: on a four-bar Melodic Pattern Play sat 780px down a 900px desktop window and 882px down an 800px phone, while the bar above it pinned only Library and Prev/Next. Play is the one control every session uses, and tempo the one most adjusted mid-practice; the slider and the preset row stay in the Practice group, where there is room for them, and the entry field is the pinned door to the same value.)*

- **AC-15.1.18** — On a wide panel the rhythm band and the work surface each scroll on their own
  - **Given** the main panel at least 1024px wide — a TV or desktop window, or a tablet in landscape with the library collapsed — and a Pattern whose grid is taller than the window, eight Measures of 4/4
  - **When** the Practicing Musician looks at the panel
  - **Then** below the pinned bar and the goal strip (AC-15.1.17, AC-15.1.20) the rhythm band holds the Pattern header, the chord strip and the grid with its View control, and the work surface under it holds the tab bar, the groups, Pattern actions and family members — or the goal's own surface (AC-15.1.20/4)
  - **And** the work surface is on screen without scrolling, however long the Pattern is, and each part scrolls on its own: scrolling the band leaves the surface where it was, and the main panel itself never scrolls
  - **And** the split follows the panel's width rather than the viewport's, so opening the library beside a 1200px window makes the panel scroll as one and collapsing it restores the two scrolls; below 1024px of panel width the band and the surface are plain blocks and the main panel scrolls as one (AC-15.1.12)
  - **And** playback keeps the sounding Measure in view within the band, as AC-15.1.11 provides on mobile, and the work surface does not move for it
  - **Cases**:
    - **AC-15.1.18/1** — With the panel 1024px or wider the rhythm band sits under the pinned bar and the work surface under the band, and the work surface is on screen without scrolling however long the Pattern is
    - **AC-15.1.18/2** — The rhythm band scrolls on its own: scrolled to the foot of an eight-Measure Pattern, the work surface has not moved and the main panel's own scroll offset is still zero
    - **AC-15.1.18/3** — Below 1024px of panel width the band and the surface are plain blocks and the main panel scrolls as one
    - **AC-15.1.18/4** — The split follows the panel's width, not the viewport's: opening the library beside a 1200px window makes the panel scroll as one, and collapsing it restores the two scrolls
    - **AC-15.1.18/5** — During playback on a wide panel the sounding Measure is scrolled into view within the rhythm band and the work surface does not move
  - *(Revised 2026-10-24 with T410, D-018 phase 2. The two panes side by side become the frame's rhythm band above its work surface: the maintainer's storyboard (board 0) puts the rhythm "across the full width and as many lines as it needs" and the tools under it, and D-018 records the tabbed workbench and the two panes going while "the breakpoints, the drawer, one Measure per row on a phone (D-006) and the autoscroll are unchanged." What the two panes were for — the controls on screen without scrolling however long the Pattern is, since the maintainer "wanna keep everything into one screen wherever possible" (2026-09-13) — is kept by the band and the surface each scrolling on their own, with the band capped in the Design layout and the surface capped in the Playback layout (AC-15.1.20/5). The 1024px threshold is kept: it still separates a desk or a landscape tablet from a phone or a portrait tablet, which is what one scroll or two is about. How much room the band takes — "zoomed to fill its width and shrinking as measures are added" on board 0b — is the making screens' business, in their phases.)*
  - *(Added 2026-09-13 with T290. The maintainer, after the same day's regrouping: "in the TV and the tablet view, now it looks like there's a lot more scrolling required … I wanna keep everything into one screen wherever possible." Measured on the built app, an eight-bar Melodic Pattern was 2.4 screens on a 1920×1080 TV. Three layouts were put to them: tabs alone in one column, which still left 1.7 screens because the grid is 984px of them; the grid on top with a scrollable control strip beneath, which on that Pattern leaves the strip under 100px; and this — the grid beside the controls, each scrolling on its own, chosen 2026-09-13. The split keys on the panel's width, not the viewport's, because the library takes 240–300px beside it: the same window is wide enough for two panes with the library collapsed and not with it open. 1024px is the narrowest panel whose grid pane still holds a plain 4/4 Measure on one line — 548px of box beside the workbench pane's 400px floor — so a tablet in landscape with the library collapsed gets the panes and a tablet in portrait does not; a 4/4 Measure on Straight 16ths — 910px of box — wraps its Beats in the grid pane below about 1320px, which is AC-15.1.10's provision and was preferred to scrolling; from 1366px, the smallest tablet in landscape that shows it, it has its line.)*

- **AC-15.1.19** — Measures flow left to right and wrap by whole Measure
  - **Given** a Pattern of several Measures and a grid wide enough for more than one of them at the preferred cell size (AC-15.2.7) — a 1920px window with the library collapsed, showing 4/4 Measures on Straight 8ths
  - **When** the grid is laid out
  - **Then** the Measures flow left to right in Pattern order, as many on a row as fit whole at their preferred width, and a Measure that does not fit the room left on a row starts the next row — a Measure is never split across rows, and its Beats wrap inside it only when it is wider than the whole row (AC-15.1.10)
  - **And** the rows re-flow when the grid's width changes, and at 390px the densest supported Pattern still stacks one Measure per row, since every one of its Measures is wider than the grid
  - **Cases**:
    - **AC-15.1.19/1** — Where the grid is wide enough for several Measures at their preferred cell size, they sit on one row, left to right, in Pattern order
    - **AC-15.1.19/2** — A Measure that does not fit the room left on a row starts the next row whole: no Measure is split across rows
    - **AC-15.1.19/3** — A Measure wider than the grid takes the whole row and wraps its Beats inside it, so at 390px the densest supported Pattern still stacks one Measure per row
    - **AC-15.1.19/4** — The rows re-flow when the grid's width changes: collapsing the library beside the grid can put on one row two Measures that were on separate rows before
  - *(Added 2026-09-13 with T290, amending D-006's "one Measure per row". On a 1920×1080 TV an eight-bar 4/4 Pattern was 984px of grid with about 1000px of empty panel to the right of every row. The maintainer's rule, 2026-09-13: "design to support a certain number of cells wide and then fit based on how many cells are available to fit the beats and measures as they are configured in terms of time signatures and subdivision. but don't split a measure across two rows." The cell is one size (AC-15.2.7) and a Measure box hugs its Beats (AC-15.2.8/2), so how many Measures fit a row follows from each Measure's own Slot count — its Time Signature and Recipes — and the width the grid has; nothing is configured.)*

- **AC-15.1.20** — One frame for every goal
  - **Given** any goal chosen, at any viewport width
  - **When** the main panel is shown
  - **Then** it is one frame: a pinned bar that is the same under every goal, a goal strip under it holding the goal's own quick controls, the rhythm band — the Pattern header, the chord strip and the grid or sheet with its View control — across the panel's full width, and one work surface holding only what the goal is for; there is no tab bar of the panel's own and no Practice | Composer mode switch in the pinned bar
  - **And** the frame has two proportions: the **Playback layout**, where the music takes the room and the tools are one rail, which is Practise a rhythm's; and the **Design layout**, where the band is capped and the tools take the rest, which is every other goal's
  - **Cases**:
    - **AC-15.1.20/1** — The pinned bar holds, left to right, ‹ Goals, Library, Related, Play/Stop with the tempo entry and its ♩/♪ unit, and Prev/Next, the same under every goal and at every width; in the Composer, a Metronome toggle and its click value join Play/Stop; Related is a placeholder, disabled and saying so, until Share and tidy up lands
    - **AC-15.1.20/2** — The goal strip under the pinned bar names the goal and holds its own quick controls: Practise a rhythm's level, Give me one, Pick from the library, Click and Count-in; Lab's Help toggle; and, on every goal but Practise a rhythm, the Practice | Composer switch until Play it in's own screen lands
    - **AC-15.1.20/3** — The rhythm band holds the Pattern header, the chord strip, and the grid or sheet with the View control at its head — Grid | Sheet, with Note aids and Print / PDF while Sheet shows — and the brush line under it, across the panel's full width under every goal
    - **AC-15.1.20/4** — One work surface under the band holds what the goal is for — the tabbed workbench with Pattern actions and the family members under Lab and the making goals, the settings rail under Practise a rhythm, the Composer's panel in Composer mode, and the Arrangement's panel in Arrange mode — and nothing sits beside the band
    - **AC-15.1.20/5** — The panel is marked with the layout in force: Playback under Practise a rhythm, where on a wide panel the band takes at least the height the rail does and the rail is capped; Design under every other goal, where on a wide panel the band is capped and the work surface takes the rest
  - *(/4 revised 2026-11-20 with US-20.1, T519: Arrange is a third mode, and its panel stands in for the band and the surface as the Composer's does (AC-20.1.1/1). It read "… and the Composer's panel in Composer mode — and nothing sits beside the band". Found by this criterion's own test, which lists what the frame holds and failed on the new panel; the criterion was revised before the test.)*
  - *(/1 revised 2026-11-21 with AC-19.6.3/1 and AC-4.3.7, T540: it read "while the Composer plays, a Metronome toggle joins Play/Stop". The maintainer: "i can't seem to turn the metronome on in composer mode until i hit play … i should be able to have a toggle on whether it is on or off independent of the play button. but it will only sound once the play mode has been engaged.")*
  - *(/1 revised 2026-11-15 with AC-19.6.3, T497: the bar held the same five things everywhere. The maintainer asked for the Composer's metronome as "a toggle at the top", was told that meant this criterion, and chose the pinned bar over the record bar. Nothing else joins the bar, and under every goal in Practice it is as it was.)*
  - *(Added 2026-10-24 with T410, research.md D-018 phase 2, from the maintainer's storyboard (boards 0 and 0b): "Every goal is this frame. ① never changes: Play, BPM with its ♩/♪ unit, Prev/Next, Related. ③ is the rhythm as grid or sheet, with the sheet's note aids under Aids. ② and ④ change with the goal." and "Same frame, two proportions. Design gives the tools room; Playback gives the music room, as sheet or as grid." The reason is D-018's: one frame answers the maintainer's consistency ask — "ideally there is some overall consistency across tailored views so the user is not feeling like they are using 10 different apps" — and the per-goal surface the tailoring ask. Two things wait for later phases and are said here so they are not mistaken for dropped: Related opens the family of the rhythm on screen in phase 7, and a making goal dropping into the Playback layout when Play is pressed is each screen's own decision in its phase, since Lab's controls are adjusted while listening (AC-15.1.16) and must not shrink away under it. The Practice | Composer switch is carried in the strip rather than the pinned bar so that nothing the Composer offers is lost before phase 6 makes it the Play it in screen (AC-14.1.2/6).)*

---
### User Story 33 - Ship with a seeded Pattern library

*Traceability: `US-16.1` — Seed the library by converting the predecessor application's Patterns*

**As** the Practicing Musician, **I want** the app to arrive already stocked with a substantial
library of Patterns, **so that** I have material to practise on the first time I open it rather
than facing an empty list and having to author everything myself before the tool is useful.

**Independent Test**: Load the app with a cleared browser profile and assert the shipped library is
present, correctly structured, and immediately playable without any authoring step.

**Acceptance Scenarios**:

- **AC-16.1.1** — Shipped library present on first run
  - **Given** a browser profile with no stored data
  - **When** the Practicing Musician opens the app for the first time
  - **Then** the library contains every Pattern in `data/seed-patterns.json`, each immediately
    selectable and playable
  - **And** the library's counter reports that same number, whatever it currently is
  - *(Revised 2026-08-17. This previously named a literal count — "the full set of 110 shipped
    Patterns". The library grows by addition: a Pattern is appended to the data file and no code
    changes (US-16.2), so a number written into an Acceptance Criterion is stale the moment the next
    one lands, and the spec would have to be amended for a change it does not govern. The count is
    still asserted, against the data file rather than a literal, so a loader or list that drops
    Patterns still fails.)*

- **AC-16.1.2** — Shipped Patterns are not marked as user-authored
  - **Given** any shipped Pattern in the seeded library
  - **When** its Tags are inspected
  - **Then** it does not carry the `custom` Tag, and it is therefore neither deletable (AC-7.5.3)
    nor directly editable without the naming prompt (US-7.3)

- **AC-16.1.3** — Legacy category becomes a Tag
  - **Given** a legacy Pattern whose category was "Song Signatures"
  - **When** it is converted
  - **Then** the resulting Pattern carries "Song Signatures" as a user-style Tag, alongside whatever
    automatic Tags its configuration produces (AC-5.3.1)

- **AC-16.1.4** — Straight and triplet beats map to Recipes
  - **Given** a legacy beat of 4 straight slots and a legacy beat of 3 triplet slots
  - **When** they are converted
  - **Then** they become Beats on the Straight 16ths and Triplet 8ths Recipes respectively, with
    each non-empty legacy slot becoming an active Slot and each empty one becoming an off Slot

- **AC-16.1.5** — One Pattern-wide meter becomes a per-Measure Time Signature
  - **Given** a legacy Pattern in 4/4 with 8 beats
  - **When** it is converted
  - **Then** it becomes 2 Measures, each carrying Time Signature 4/4 and holding 4 Beats, satisfying
    AC-1.2.2's Beat-count rule

- **AC-16.1.6** — Sub-measure drill cells become their own short Measure
  - **Given** a legacy one-beat drill cell that looped every beat in the predecessor, carrying the
    legacy meter 4/4 only because that was the only meter it could carry
  - **When** it is converted
  - **Then** it becomes a Pattern of one 1/4 Measure holding that single Beat, so it still loops
    every beat exactly as it did before
  - **And**, given a legacy two-beat cell, it becomes one 2/4 Measure holding two Beats
  - **And** the cell is neither repeated to fill a longer Measure nor padded with rests — both would
    change the drill: repetition makes successive copies sound different under metric accenting
    (AC-3.1.2), and padding inserts silence that was never in the original

- **AC-16.1.7** — Deliberate accents are preserved; everything else uses computed defaults
  - **Given** a legacy Pattern that stored an explicit accent array on its beats
  - **When** it is converted
  - **Then** those accent values are carried across as explicit per-Slot overrides
  - **And**, given a legacy Pattern with no stored accents, its Slots carry no accent override at
    all, so the new metric defaults (AC-3.1.2, AC-3.1.3) compute them — honouring FR-003's rule that
    defaults are computed rather than stored

- **AC-16.1.8** — Melodic Patterns have their pitches resolved at conversion time
  - **Given** a legacy melodic Pattern whose pitches were produced at playback time by cycling a
    scale-degree scheme
  - **When** it is converted
  - **Then** each active Slot carries the explicit scale degree and octave that the predecessor
    would have sounded at that position, so playback needs no runtime pitch cycling (US-2.2)
  - **And** the Pattern carries the Key it was authored in

- **AC-16.1.9** — Trailing silent Measures are dropped
  - **Given** a legacy Pattern whose final Measure contains no active Slots
  - **When** it is converted
  - **Then** that trailing Measure is removed, so the Pattern's length reflects its actual musical
    content rather than legacy padding

- **AC-16.1.10** — Seeded data satisfies every structural rule in this specification
  - **Given** the complete seeded library
  - **When** it is validated against this specification
  - **Then** every Measure holds exactly its Time Signature's numerator in Beats (AC-1.2.2), every
    Pattern is within the 32-Measure cap (AC-1.1.3), every Time Signature is one of the fourteen supported
    values (AC-1.2.1), and every Melodic Slot that is on carries a Pitch while every off Slot
    carries none (AC-2.2.8)
  - *(Revised 2026-10-31 (T448): "eleven" supported values became fourteen with AC-1.2.1's 2026-10-18 revision; the count is corrected.)*

- **AC-16.1.11** — The legacy conversion was a one-time step, and its rules are tested
  - **Given** the conversion tool and legacy-shaped input
  - **When** it converts
  - **Then** each rule of AC-16.1.3–AC-16.1.9 holds, and a Pattern it cannot convert cleanly — over the
    32-Measure cap, an unsupported Time Signature, or a Measure whose Beats disagree with its Time Signature —
    is reported by name rather than silently dropped or corrupted
  - *(Revised 2026-10-31 at the maintainer's decision (T448). It said re-running the conversion "reproduces the shipped seed data exactly". It cannot and should not: the shipped library has been curated by hand since the conversion (CLAUDE.md §7, T130), and holds 317 Patterns added after it, so a re-run would erase them. The conversion's rules are what remain worth proving. The tool's own check still enforced the old 6-Measure cap; it now uses the 32-Measure one.)*

---

### User Story 34 - Add Patterns by editing a data file

*Traceability: `US-16.2` — The shipped Pattern library is data, not code*

**As** the maintainer, **I want** the shipped Pattern library to live in a plain data file that I can
edit directly, **so that** I can add, correct, or remove Patterns without touching application code,
running a build, or going through a specification workflow.

**Independent Test**: Add a well-formed Pattern to the data file by hand, reload the app, and confirm
it appears in the library and plays correctly, with no source file modified.

**Acceptance Scenarios**:

- **AC-16.2.1** — Patterns are data, not source
  - **Given** the shipped Pattern library
  - **When** its storage location is inspected
  - **Then** it is a standalone, human-readable data file, not a collection of literals embedded in
    application source code

- **AC-16.2.2** — Adding a Pattern requires no code change
  - **Given** the maintainer wants to add a new Pattern to the shipped library
  - **When** they append a well-formed Pattern entry to the data file and reload the app
  - **Then** the Pattern appears in the library and is fully playable, with no application source
    file having been edited and no build step required beyond whatever normally serves the app

- **AC-16.2.3** — Malformed entries fail loudly, not silently
  - **Given** a Pattern entry in the data file that violates a structural rule — a Measure whose Beat
    count does not match its Time Signature, an unsupported Time Signature, or a Melodic Slot that is
    on but carries no Pitch
  - **When** the build checks the data file (`npm run validate:seed`, which every deploy runs)
  - **Then** the build fails with the problem stated clearly, identifying the offending Pattern by name and the rule
    it breaks, so a malformed entry never reaches a deployed build
  - *(Revised 2026-10-31 at the maintainer's decision (T448). The When said "the app loads it". The shipped library has been validated at build time by design since `npm run validate:seed` became a gate — `tools/unwired-baseline.json` records `validateAll` as deliberately not called on load — so a bad entry is stopped before it can ship rather than reported to whoever opens the app.)*

- **AC-16.2.4** — The data file is versioned
  - **Given** the shipped Pattern data file
  - **When** it is read
  - **Then** it carries a schema version, so a future format change can be detected and migrated
    rather than misread (FR-005)

---

### User Story 35 - Read the grid's structure without straining

*Traceability: `US-15.2` — Structural boundaries in the grid are visible*

**As** the Practicing Musician, **I want** the divisions of the grid — where one Measure ends, where
one Beat ends, and where a Slot's accent stops and its melody begins — to be plainly visible against
the dark background, **so that** I can read a Pattern at a glance during practice instead of
squinting to work out which notes belong to which Beat.

*(Added 2026-08-17. The grid drew every boundary in one token, `--line`, at roughly 1.2:1 against the
panel behind it — below any usable threshold — and a Beat had no drawn boundary at all, only
whitespace. This story is about the lines that carry structure. It deliberately does not touch the
Accent palette, which is governed by Principle II and its own CVD gate.)*

**Independent Test**: Read the computed border colours of a Measure, a Beat, a Slot and a Melodic
Slot's zone divider from a rendered grid, and assert each clears 3:1 against the surface behind it.

**Acceptance Scenarios**:

- **AC-15.2.1** — Every structural boundary in the grid clears a legibility threshold
  - **Given** a rendered grid at any viewport width
  - **When** each boundary's drawn colour is compared with the surface immediately behind it
  - **Then** each reaches a contrast ratio of at least 3:1 — the threshold WCAG 2.1 sets for a
    non-text graphical object that carries meaning, which these do: they are what says a Slot
    belongs to this Beat and not the next
  - **Cases**:
    - **AC-15.2.1/1** — A Measure block's border, against the page background behind it
    - **AC-15.2.1/2** — A Beat's border, against the Measure panel behind it
    - **AC-15.2.1/3** — A Slot's border, against the Measure panel behind it
    - **AC-15.2.1/4** — A Melodic Slot's accent-to-note divider, against the Slot's unfilled background

- **AC-15.2.2** — A Beat boundary is drawn, not left to spacing alone
  - **Given** a Measure containing more than one Beat
  - **When** the Practicing Musician looks for where one Beat ends and the next begins
  - **Then** a drawn rule separates it from the next, so the grouping survives at the density where
    the gaps between Slots and the gaps between Beats are only a few pixels apart (AC-15.1.10)
  - *(Revised 2026-08-17. This required each Beat to carry "its own drawn border", which produced a
    box inside a box inside a box — Measure, then Beat, then Slot — and the maintainer reported the
    nesting as the thing making the grid hard to read, not the thing making it legible. A single
    rule between Beats draws the same boundary with one line instead of four. What the criterion
    protects is unchanged: the boundary is drawn rather than implied by a few pixels of extra gap.)*

- **AC-15.2.6** — A counting cell is square
  - **Given** the grid at any viewport width
  - **When** the Practicing Musician looks at the cells carrying the counting syllables
  - **Then** the cell is square rather than stretched to whatever width its Recipe leaves it
  - **Cases**:
    - **AC-15.2.6/1** — Each counting cell is as tall as it is wide, within a pixel, in both Sound Modes and at every Recipe
    - **AC-15.2.6/2** — The square never costs a tap target: where a Slot is at its minimum width the cell is that wide and that tall, which still clears the 24 CSS pixels AC-2.2.12 requires
  - *(Added 2026-08-17. A counting cell is the unit the eye counts, and a square reads as one unit
    where a wide rectangle reads as a span of time — which is what an undivided Beat's cell had
    become. Carried over from the maintainer's predecessor app.)*

- **AC-15.2.7** — A counting cell is one size, whatever Pattern it is in
  - **Given** any two Patterns, or any two Measures of one Pattern, viewed at the same viewport width
  - **When** the Practicing Musician compares their counting cells
  - **Then** a cell renders at one preferred size — 44 CSS pixels, the size of the predecessor app's cells — regardless of how many Beats or Measures the Pattern holds, so a one-Beat Pattern's cell is the same cell as a four-Beat Pattern's, and adding a Measure adds cells of that same size
  - **And** the Beats of a Measure sit against the Measure's start rather than being stretched to fill the line, so a short Measure leaves room empty rather than inflating its cells to occupy it
  - **And** the preferred size is a ceiling, not a floor: where a Measure cannot fit its Beats at that size, cells shrink towards the 24 CSS pixel minimum and Beats wrap exactly as AC-15.1.10 and AC-15.1.14 already provide, so nothing about the dense case changes
  - **And** a cell whose own content needs more room than the preferred size — a wide note name in the Melodic band, or a longer Slot in a Measure whose Beats are subdivided differently (AC-15.1.14) — is still allowed it; the ceiling is on what the *line's* spare room can do to a cell, not on what its content or its duration can
  - **Cases**:
    - **AC-15.2.7/1** — A one-Beat Pattern, a four-Beat Pattern and a twelve-Beat Pattern render their counting cells at the same width and height on a desktop viewport wide enough to hold all three at that size
    - **AC-15.2.7/2** — Adding a Measure to a Pattern leaves every cell, old and new, at the size the cells were before
    - **AC-15.2.7/3** — At the preferred size a cell is 44 CSS pixels wide, within a pixel, in both Sound Modes
    - **AC-15.2.7/4** — Where every Beat fits one line at the preferred size, the Beats occupy the start of the line and no cell is wider than the preferred size
    - **AC-15.2.7/5** — Where the Beats do not fit at the preferred size, cells shrink and Beats wrap as before, and the grid still never scrolls sideways
  - *(Added 2026-08-17. Reported by the maintainer: "the size of the cells varies wildly based on when the pattern is loaded — for a 1 beat pattern the cells are ridiculously huge; if I add a measure the second measure is also huge; overall they are too big." The Beat tracks shared the line's width, so a cell's size was whatever its share of the line came to, and a square cell then took that width as its height too. This pins the size the predecessor app used and lets the line's spare room go spare. AC-15.1.14/4's "still share the width" means the Beats keep one shared width on that line, which they still do; it never required them to fill it.)*

- **AC-15.2.8** — The main panel is a column, and a Measure box hugs its Beats
  - **Given** a desktop viewport wider than the panel's content column
  - **When** the Practicing Musician looks down the main panel
  - **Then** every section — header, grid, transport, Subdivision strip, settings, edit, actions — sits in one left-aligned column of bounded width, so the panel reads as a document rather than as a stack of full-width bands each holding its content in one corner — or, on a wide panel, in one of the two panes of AC-15.1.18, each of which is such a column
  - **And** each Measure's box is as wide as its meter label and Beats need, not as wide as the column, so a bar with more in it is a wider bar and the box is never a frame around empty panel
  - **And** where the column is narrower than a Measure's Beats want, the box takes the column and the Beats wrap inside it exactly as AC-15.1.10 and AC-15.1.14 provide, so nothing about a phone or a dense bar changes
  - **Cases**:
    - **AC-15.2.8/1** — On a wide desktop viewport no section is wider than the pane holding it, and the sections of a pane share one left edge
    - **AC-15.2.8/2** — A Measure box is as wide as its Beats and label: a 3/4 Measure's box is narrower than a 4/4 Measure's, and neither reaches the column's edge
    - **AC-15.2.8/3** — On a 390px viewport the densest supported Pattern's boxes take the width available and nothing scrolls sideways
    - **AC-15.2.8/4** — The Subdivision strip sits on the panel's left edge with the sections around it, not centred in the panel
  - *(Clarified 2026-10-24 with T410, D-018 phase 2: the two panes are now the rhythm band and the work surface, one above the other (AC-15.1.20); "the pane holding it" in /1 reads as whichever of the two a section is in. The band's sections are bounded by the band, which takes the panel's full width (AC-15.1.19); the surface's keep the content column.)*
  - *(Revised 2026-09-13 with T290. Case /1 said one column and one left edge for the whole panel; on a wide panel there are now two panes (AC-15.1.18), and each is the column this criterion describes. The grid pane's sections are bounded by the pane rather than by the 1120px content column, since the pane is already the bound and Measures now flow across the width it has (AC-15.1.19). Case /2's test also asserted that two Measure boxes share one left edge, which this criterion never said and AC-15.1.19 contradicts; that assertion is gone and the Case's own wording is untouched.)*
  - *(Added 2026-08-17, the same day as AC-15.2.7 and because of it: once the cells stopped filling the line, the maintainer reported that "each section including the pattern cells has a very wide box it's in that looks awkward." The panel was as wide as the window and every section a band across it; the Measure box drew a border around the emptiness. Left-aligned rather than centred so that nothing moves when the library takes or gives back its column.)*

- **AC-15.2.3** — The boundaries form a hierarchy, so nesting is readable
  - **Given** a Measure containing Beats containing Slots
  - **When** their borders are compared
  - **Then** the Measure's boundary is the most prominent, the Beat's next, and the Slot's least —
    so the eye resolves the larger grouping first rather than meeting three identical lines

- **AC-15.2.4** — The grid's boundary colours belong to the grid alone
  - **Given** the grid's boundary colours
  - **When** they are changed
  - **Then** no dialog, control bar, library row, accordion divider or sidebar edge changes with
    them — the grid carries its own tokens, so it can be tuned for reading a Pattern without
    restyling the whole application

- **AC-15.2.5** — Raising boundary contrast leaves the Accent and feel encodings intact
  - **Given** the grid with its boundaries at full contrast
  - **When** Accent Levels and a mixed Recipe's straight/triplet boundary are inspected
  - **Then** the four Accent states remain separable under simulated colour vision deficiency
    (Principle II, `npm run check:cvd`), and the triplet group's boundary remains distinguishable
    from an ordinary Slot border — a brighter grid must not drown the two encodings that carry
    musical meaning

---

### Edge Cases

- **Meter change destroys Slot content.** Changing a Measure's Time Signature resets its Beats and
  discards existing Slot content rather than remapping it, because there is no unsurprising way to
  carry Slots across a Beat-count change. This is mitigated by making the reset a single undoable
  action (AC-1.1.7) rather than by attempting a remap.
- **Recipe change discards a Beat's notes.** Any Recipe change clears the Beat, in either
  direction, so confirmation naming the number of notes to be cleared is required whenever the
  Beat has notes (AC-1.3.7, AC-1.3.8); an empty Beat changes Recipe silently (AC-1.3.10).
- **A Pattern that cannot express the selected counting system.** A Pattern containing a mixed-feel
  Recipe has no Takadimi or 1-e-&-a vocabulary for half-Beat groups, so it renders in Numbered
  regardless of the global setting, without overwriting that setting (AC-5.6.2, AC-5.6.3).
- **Duplicates that emerge mid-edit.** Because owned Patterns auto-save continuously, there is no
  discrete save moment at which to interrupt with a duplicate warning. Duplicates created this way
  surface only in the standing possible-duplicates view (AC-11.1.4), never as a modal.
- **A submitted Pattern is later merged upstream.** The user then holds a custom copy duplicating a
  newly-shipped one; a one-time Remove/Keep prompt resolves it, and the resolution is remembered as
  Local Metadata (US-11.3).
- **Bulk submission exceeds the URL length limit.** Falls back to a title/label-only prefilled issue
  plus clipboard copy with paste instructions, rather than emitting a broken link (AC-13.1.3).
- **The device suspends audio mid-session.** A phone locking or a call arriving during a long
  practice run stops the transport and resets it to the top of the Pattern with the loop counter
  at 0, rather than silently continuing or auto-resuming; restarting is a deliberate Play
  (AC-4.1.5, AC-4.1.6). This keeps FR-010 intact — regaining focus is not a transport interaction.
- **Tempo changed during playback.** The change takes effect immediately by restarting playback
  from the top of the Pattern at the new tempo and resetting the loop counter, rather than
  retiming the loop in place (AC-4.2.2).
- **Melodic playback before samples finish loading.** Play shows a loading state and waits;
  Percussive playback is unaffected and remains immediately available (AC-2.4.3).
- **The densest supported Pattern on the smallest supported screen.** 32 Measures of 12/8 at Straight
  16ths is 768 Slots on a 390 px viewport. Rather than shrinking Slots below a tappable size or
  scrolling sideways, each Measure takes its own block and the Pattern is read down the page, with
  playback auto-scrolling the sounding Measure into view (AC-15.1.10, AC-15.1.11). A Measure whose
  Beats exceed one line wraps them inside its own block rather than overflowing — 24 Slots at the
  24 px tap minimum needs 576 px, so at 12/8 a single line is arithmetically impossible on a phone.
- **A legacy Pattern shorter than one Measure.** The predecessor allowed one- and two-beat drill
  cells that looped sub-measure while nominally carrying a 4/4 meter. These convert to 1/4 and 2/4
  Measures respectively (AC-16.1.6), preserving the original loop length exactly. This is why 1/4
  is a supported Time Signature (AC-1.2.1).
- **Editing a Pattern the user does not own.** Any edit to a shipped Pattern triggers a naming prompt
  before the edit applies; cancelling discards the edit and leaves the shipped Pattern untouched
  (US-7.3). Shipped Patterns are never mutated and never deletable.

---

### User Story 36 - Buy the app on the App Store and Google Play

*Traceability: `US-17.1` — Buy the app on the App Store and Google Play*

*(Added 2026-08-18 under Constitution 3.5.0 and research.md D-009/D-010. Asked for directly:
"I want to create a version of this app that can be hosted on the apple and android app stores.
i would also like to allow for monthly subscription pricing and outright purchase, along with a 3
day free trial. so a person may use the app for 3 days, subscribe for a few months and then
decide to buy it.")*

**As** the Practicing Musician who found Rhythm Master in an app store, **I want** to try it free
for three days, then pay monthly for as long as I am using it, and buy it outright once I know I
will keep it, **so that** I never pay for something I have not tried and never keep paying for
something I have decided to own.

**Independent Test**: Run the store build against a scripted fake store (`?billing=fake`) and
assert what appears with no purchase, after starting the trial, after buying outright, after
restoring, and on a launch where local storage lies about a purchase; run the web build with no
store at all and assert nothing about buying appears.

**Vocabulary**: the *store build* is the same web build wrapped in a native shell and installed
from the App Store or Google Play (D-009); the *web build* is the free version served as a page.
The *store* is Apple's or Google's billing service, the only authority on what has been bought.
There are two products, `rm.monthly` (a monthly subscription whose introductory offer is a 3-day
free trial) and `rm.lifetime` (a one-time purchase). *Entitlement* is one of `none`, `trial`,
`subscribed`, `lifetime`, derived from the store's current purchases and the clock.

**Acceptance Scenarios**:

- **AC-17.1.1** — Entitlement is derived from the store's current purchases and the clock, and from nothing else
  - **Given** the list of current purchases the store reports, and the time now
  - **When** entitlement is derived
  - **Then** the answer depends on that list and that time only — never on anything the app stored itself
  - **Cases**:
    - **AC-17.1.1/1** — No current purchase derives `none`
    - **AC-17.1.1/2** — A current `rm.monthly` inside its free-trial period derives `trial`, with the trial's end
    - **AC-17.1.1/3** — A current `rm.monthly` past its free-trial period derives `subscribed`, with its next renewal
    - **AC-17.1.1/4** — A current `rm.lifetime` derives `lifetime`, whatever else is present
    - **AC-17.1.1/5** — An `rm.monthly` whose expiry has passed derives `none`

- **AC-17.1.2** — With no entitlement the store build shows the paywall and nothing else
  - **Given** the store build launched with entitlement `none`
  - **When** it finishes loading
  - **Then** a paywall covers the app; no grid, control or library is reachable behind it
  - **And** it offers exactly the two products, each named and priced in the store's own words — the title and price string the store returns — never a value written into the app
  - **And** the subscription is presented as the free trial it begins with: "Start your free 3-day trial", then the store's monthly price
  - **Cases**:
    - **AC-17.1.2/1** — The paywall covers the app and nothing behind it is reachable
    - **AC-17.1.2/2** — Both products appear with the store's own title and price string
    - **AC-17.1.2/3** — The subscription is offered as a 3-day free trial that continues at the store's monthly price

- **AC-17.1.3** — Starting the free trial begins the monthly subscription and opens the app
  - **Given** the paywall
  - **When** the Musician chooses "Start your free 3-day trial" and the store completes the purchase of `rm.monthly`
  - **Then** the paywall closes and the full app is available, with entitlement `trial`
  - **And**, given the store reports the purchase cancelled or failed
  - **Then** the paywall stays, says so in one line, and nothing is unlocked
  - **Cases**:
    - **AC-17.1.3/1** — A completed `rm.monthly` purchase closes the paywall and opens the app
    - **AC-17.1.3/2** — After the trial purchase the entitlement is `trial`
    - **AC-17.1.3/3** — A cancelled or failed purchase leaves the paywall up, with a one-line notice

- **AC-17.1.4** — Buying outright grants a permanent entitlement
  - **Given** the paywall, or a Musician on the trial or subscribed
  - **When** the Musician chooses to buy outright and the store completes the purchase of `rm.lifetime`
  - **Then** the app is available with entitlement `lifetime`
  - **And** it stays available on a later launch on which the store reports no subscription at all — only the `rm.lifetime` purchase
  - **Cases**:
    - **AC-17.1.4/1** — A completed `rm.lifetime` purchase from the paywall opens the app as `lifetime`
    - **AC-17.1.4/2** — On a later launch with only `rm.lifetime` current, the app opens without a paywall

- **AC-17.1.5** — Restore Purchases recovers an entitlement bought on another device
  - **Given** the paywall on a fresh install, and a store account that already holds `rm.lifetime`
  - **When** the Musician chooses "Restore purchases"
  - **Then** the paywall closes and the app is available as `lifetime`
  - **And**, given the store account holds nothing
  - **Then** the paywall stays and says nothing was found to restore
  - **Cases**:
    - **AC-17.1.5/1** — Restoring with a purchase on the account closes the paywall and opens the app
    - **AC-17.1.5/2** — After restoring `rm.lifetime` the entitlement is `lifetime`
    - **AC-17.1.5/3** — Restoring with nothing on the account leaves the paywall up, and says so

- **AC-17.1.6** — Entitlement is asked of the store on every launch, never trusted from local storage
  - **Given** local storage carrying any claim of a purchase, and a store reporting no current purchase
  - **When** the store build launches
  - **Then** the paywall is shown — the local claim is ignored

- **AC-17.1.7** — The paywall carries the legal and account controls the stores require
  - **Given** the paywall
  - **When** it is shown
  - **Then** it links to the Terms of Use and the Privacy Policy, both shipped with the app and opening in-app, and offers "Restore purchases"
  - **Cases**:
    - **AC-17.1.7/1** — Terms of Use and Privacy Policy links are present and each opens the shipped page
    - **AC-17.1.7/2** — "Restore purchases" is present on the paywall

- **AC-17.1.8** — A Musician on the trial or subscribed can see where they stand and buy outright from inside the app
  - **Given** the store build with entitlement `trial`, `subscribed` or `lifetime`
  - **When** the Musician opens "Purchases" from the app's header
  - **Then** it states the entitlement in one line — "Free trial, ends <date>", "Subscribed, renews <date>", or "Purchased — yours to keep"
  - **And**, unless already `lifetime`, offers "Buy outright" at the store's price, which on completion changes the line to "Purchased — yours to keep"
  - **And**, while `trial` or `subscribed`, offers "Manage subscription", which opens the store's own subscription management
  - **Cases**:
    - **AC-17.1.8/1** — The Purchases dialog states the current entitlement in one line, with its date where there is one
    - **AC-17.1.8/2** — Buy outright is offered until `lifetime`, and completing it updates the line
    - **AC-17.1.8/3** — Manage subscription is offered while on the trial or subscribed, and opens the store's own management

- **AC-17.1.9** — The web build is free and unchanged
  - **Given** the web build, served as a page with no store
  - **When** it loads
  - **Then** the app opens at once — no paywall, no "Purchases" control, nothing about buying anywhere in it
  - **And** the web build's source does not statically import the billing plugin, so the page never loads it
  - **Cases**:
    - **AC-17.1.9/1** — The web build opens the app with no paywall and no Purchases control
    - **AC-17.1.9/2** — The web build never statically imports the billing plugin

### User Story 37 - Choose a scale

*Traceability: `US-2.5` — Choose a scale*

**As** the Composer, **I want** to pick the scale I am working in and see, on the chromatic degree strip, which degrees belong to it, **so that** I can compose inside a scale — or step outside it deliberately — without keeping the scale's formula in my head.

*(Added 2026-08-23. Asked for by the maintainer alongside AC-2.2.4's chromatic revision: with all twelve degrees always visible, the strip needs to say which of them are "in". The scale catalogue is adopted from the maintainer's fret-navigator project so the two tools agree on names and formulas, extended with the three pentatonic modes it lacked.)*

- **AC-2.5.1** — The scale picker offers the full catalogue
  - **Given** the pitch strip in a Melodic Pattern
  - **When** the Composer opens the scale picker
  - **Then** it offers exactly these scales, grouped: Church Modes — Ionian (Major), Dorian, Phrygian, Lydian, Mixolydian, Aeolian (Natural Minor), Locrian; Pentatonic — Major Pentatonic, Suspended Pentatonic, Blues Minor Pentatonic, Blues Major Pentatonic, Minor Pentatonic, Hirajoshi (1 2 ♭3 5 ♭6), In Sen (1 ♭2 4 5 ♭7); Blues — Minor Blues, Major Blues; Other — Harmonic Minor, Melodic Minor, Harmonic Major (1 2 3 4 5 ♭6 7), Phrygian Dominant (1 ♭2 3 4 5 ♭6 ♭7), Lydian Dominant (1 2 3 ♯4 5 6 ♭7), Altered (1 ♭2 ♭3 ♭4 ♭5 ♭6 ♭7), Double Harmonic (1 ♭2 3 4 5 ♭6 7), Hungarian Minor (1 2 ♭3 ♯4 5 ♭6 7); Symmetric — Whole Tone (1 2 3 ♯4 ♯5 ♭7), Diminished Whole-Half (1 2 ♭3 4 ♭5 ♭6 6 7), Diminished Half-Whole (1 ♭2 ♭3 3 ♯4 5 6 ♭7); Bebop — Bebop Dominant (1 2 3 4 5 6 ♭7 7), Bebop Major (1 2 3 4 5 ♯5 6 7)
  - *(Revised 2026-12-23 at the maintainer's request (T572): the catalogue grows from sixteen scales to twenty-nine, the same list fret-navigator takes in the same week, so the two tools still agree on names and formulas. Cases /2 and /4 reworded to the larger groups, /5 and /6 added. The dice of US-2.14 rolls across whatever the picker offers, so it now lands on any of the twenty-nine — approved with the change.)*
  - **Cases**:
    - **AC-2.5.1/1** — The seven church modes are offered
    - **AC-2.5.1/2** — Seven pentatonic scales are offered — Major, Suspended, Blues Minor, Blues Major and Minor Pentatonic, Hirajoshi and In Sen
    - **AC-2.5.1/3** — Minor Blues and Major Blues (six-note) are offered
    - **AC-2.5.1/4** — Eight other seven-note scales are offered — Harmonic Minor, Melodic Minor, Harmonic Major, Phrygian Dominant, Lydian Dominant, Altered, Double Harmonic and Hungarian Minor
    - **AC-2.5.1/5** — Three symmetric scales are offered — Whole Tone, Diminished Whole-Half and Diminished Half-Whole
    - **AC-2.5.1/6** — Bebop Dominant and Bebop Major are offered

- **AC-2.5.2** — In-scale degrees are marked; every degree stays armable
  - **Given** a chosen scale
  - **When** the Composer views the chromatic degree strip
  - **Then** the chips whose degrees belong to the scale are visibly marked as in-scale, by more than colour alone, and every chip — in scale or out — can still be armed and stamped
  - **Cases**:
    - **AC-2.5.2/1** — Exactly the scale's own degrees are marked in-scale, and changing the scale re-marks the strip
    - **AC-2.5.2/2** — An out-of-scale chip can still be armed and stamped
    - **AC-2.5.2/3** — In-scale is legible by more than colour alone

- **AC-2.5.3** — Chip labels follow the scale's own spelling
  - **Given** a chosen scale whose formula spells the tritone as `b5` — Locrian, or either Blues scale
  - **When** the Composer views the strip
  - **Then** that chip reads `b5` and stamps `b5`; under every other scale it reads and stamps `#4` — the label, the token stamped, and the scale's formula always agree

- **AC-2.5.4** — The scale is saved with the Pattern, defaulting to Major
  - **Given** a Melodic Pattern
  - **When** the Composer changes its scale, closes it, and reopens it
  - **Then** the scale they chose is restored with the Pattern
  - **Cases**:
    - **AC-2.5.4/1** — A changed scale survives a close and reopen of the Pattern
    - **AC-2.5.4/2** — A Melodic Pattern that carries no stored scale reads as Ionian (Major), so Patterns saved before the field existed need no migration
    - **AC-2.5.4/3** — `scale` is used only on Melodic Patterns: switching to Percussive keeps a stored scale unused, switching to Melodic uses it (the stored value if present, else Ionian)
    - **AC-2.5.4/4** — Every shipped Melodic Pattern carries its `scale` explicitly, a catalogue id, never left to the default
    - **AC-2.5.4/5** — On a shipped Pattern the scale is read-only in place, exactly as the Key is: changing it goes through the same guarded copy flow, never mutating the shipped Pattern
  - *(/3 revised 2026-10-31 with AC-2.1.4 (T450): it said switching to Percussive removes the scale. It now stays, unused, so the melody comes back in its own scale.)*
  - *(AC-2.5.4/4 revised 2026-09-13. It read "carries `scale: "ionian"` explicitly" while every shipped Melodic Pattern happened to be in a major key. The melodic exercises (T270) carry progressions in minor, modal and blues keys, and a Pattern whose chords are minor should print a minor key signature and walk a minor scale — so the criterion is that the scale is stated, not that it is Major.)*

- **AC-2.5.5** — The scale never changes what is stamped or heard
  - **Given** any Pattern with stamped Pitches
  - **When** the Composer changes the scale
  - **Then** no stored degree, octave, or Slot changes, and playback is identical — the scale drives the strip's marking and labels only

---

### User Story 38 - Build a melody from a chord progression

*Traceability: `US-2.6` — Build a melody from a chord progression*

**As** the Composer, **I want** to lay a chord progression over a rhythm Pattern so that each sounding Slot plays one chord tone of whichever chord is in force, **so that** I can practise a rhythm through a progression — one chord per pass, or one per Measure — read what is coming next off the screen, and save the result as a melody of my own.

*(Added 2026-09-12 at the maintainer's request: "when I have a rhythm, I want to be able to use chord tones to layer on top of the rhythm … I could play one chord for four measures, then switch to another chord … or each measure I switch the chord … I want to be able to pick chord progressions easily … see the name of each chord based on the key I'm in … modify the chord quality for that progression … visualize what's actually playing … and save these full-on melodies." A Slot still holds exactly one Pitch (AC-2.2.1): a chord-tone Pitch is a role — Root, 3rd, 5th, 7th or 9th — that resolves to a note through the chord in force, the Key, and its octave, instead of through a fixed degree. The 8-Measure cap stands: a progression longer than the Pattern is carried across passes rather than by a longer grid, so every phone-layout criterion holds unchanged.)*

**Independent Test**: Give a Melodic Pattern a progression, stamp roles onto its Slots, and assert that each pass sounds the members of the chord in force, that the chord strip marks Now and Next as playback moves, and that the progression survives a reload and reaches the MIDI file.

**Acceptance Scenarios**:

- **AC-2.6.1** — A progression is chosen from a catalogue of named progressions
  - **Given** a Melodic Pattern in a Key with a chosen scale
  - **When** the Composer chooses an entry from the catalogue
  - **Then** the Pattern takes that progression as concrete chords — one per step, each a chromatic degree of the Key with a quality — spelled from the Key and scale at the moment of choosing
  - **Cases**:
    - **AC-2.6.1/1** — The picker offers None first, then Custom, then every catalogue entry under nine group headings in this order: Three chords and repeats, Pop, Minor, Jazz, Blues, Modal and rock, Classical and folk, Indie and alt, Sus and open chords
    - **AC-2.6.1/2** — Choosing a progression gives the Pattern one chord per step, each named in the Pattern's Key: I–IV–V in C is C, F and G
    - **AC-2.6.1/3** — Qualities are diatonic to the scale at the moment of choosing: i–iv–v in C Aeolian is Cm, Fm and Gm, and ii–V–I in C Ionian is Dm7, G7 and Cmaj7
    - **AC-2.6.1/4** — A scale that is not seven-note spells its chords from the parallel Ionian, or from Aeolian when the scale has ♭3 and no 3: I–IV–V under C Minor Pentatonic is Cm, Fm and Gm
    - **AC-2.6.1/5** — A step whose root lies outside the scale takes the quality the catalogue names for it, or a major triad: ♭VII in C Ionian is B♭
    - **AC-2.6.1/6** — Choosing None removes the progression, and every chord-tone Pitch becomes the scale degree it sounded under the first chord, so the first pass sounds exactly as before
    - **AC-2.6.1/7** — Choosing a progression keeps the arpeggio already chosen, sets Ascending only when the arpeggio is None so the chords are audible at once, and leaves every stored Pitch exactly as it was
    - **AC-2.6.1/8** — The Three chords and repeats group holds I–IV–V, I–I–IV–V, I–IV–IV–V, I–IV–V–V, I–IV–V–IV, I–IV–V–I, I–IV–I–V, I–I–V–IV, I–V–IV–I, I–IV and I–V
    - **AC-2.6.1/9** — The Pop group holds I–V–vi–IV, vi–IV–I–V, IV–I–V–vi, V–vi–IV–I, IV–V–vi–I, I–vi–IV–V, I–IV–vi–V, I–V–vi–iii, I–iii–vi–IV, I–ii–IV–V, I–IV–ii–V, I–ii–iii–IV, vi–V–IV–III, the Royal Road IV–V–iii–vi, Creep's I–III–IV–iv, I–IV–iv–I, Something's I–Imaj7–I7–IV and Wonderwall's vi–I–V–II, then the song progressions filed under it
    - **AC-2.6.1/10** — The Minor group holds i–iv–v, i–i–iv–v, i–iv–iv–v, i–iv–v–v, i–iv–V, i–i–iv–V, i–iv–iv–V, i–iv–V–V, i–iv–i–V, i–♭VI–♭III–♭VII, the Andalusian i–♭VII–♭VI–V, the Aeolian vamp i–♭VII–♭VI–♭VII, i–i–♭VI–♭VII, i–i–♭VII–♭VI, i–♭III–♭VII–♭VI, i–iv–♭VII–♭III, ♭VI–♭VII–i–i and Hotel California's i–V–♭VII–IV–♭VI–♭III–iv–V, then the song progressions filed under it
    - **AC-2.6.1/11** — The Jazz group holds ii–V–I, ii–V, ii–V–I–I, the ii–V–I–VI7 turnaround, I–vi–ii–V, iii–vi–ii–V, I–VI7–ii–V, the minor ii°–V–V–i, the ragtime III7–VI7–II7–V7–I, the backdoor iv–♭VII–♭VII–I, the tritone substitution ii–♭II–♭II–I, Autumn Leaves' iv–♭VII–♭III–♭VI–ii°–V–i, the Coltrane changes and the circle of fifths in sevenths
    - **AC-2.6.1/12** — The Blues group holds the twelve-bar blues, its quick-change, V–V and no-turnaround forms, the twelve-bar minor blues, the twelve-bar jazz blues, the eight-bar blues and I7–IV7–IV7–V7
    - **AC-2.6.1/13** — The Modal and rock group holds I–♭VII–IV, I–♭VII–IV–I, I–I–♭VII–IV, I–♭VII–IV–IV, I–♭VII, the Mario cadence ♭VI–♭VII–I–I, I–♭III–IV–IV, the Dorian i–IV, i–♭VII, the Lydian I–II and the Phrygian i–♭II, then the song progressions filed under it
    - **AC-2.6.1/14** — The Classical and folk group holds Pachelbel's I–V–vi–iii–IV–I–IV–V, the Passamezzo antico, the Romanesca, the Folia, the circle of fifths in triads and I–ii–V–I, then the song progressions filed under it
    - **AC-2.6.1/15** — No two catalogue entries spell the same chords under the default scale, so a chosen entry is always matched back to its own name
    - **AC-2.6.1/16** — The Indie and alt group holds vi–vi–V–I, vi–IV–V–V, vi–V–IV–V, IV–vi–I–V, I–V–vi–V, vi–iii–IV–I, I–iii–vi–V, the double plagal ♭VII–IV–IV–I, I–V–♭VII–IV, the Dorian vamp i–♭VII–♭VII–IV, the Dorian i–♭III–♭VII–IV, i–i–♭III–iv and Imaj7–V–iii–II (Fast Car), then the song progressions filed under it
    - **AC-2.6.1/17** — The Sus and open chords group holds I–Isus4–I–Isus2, Isus2–Isus2–Isus4–I, I–Isus4–IV–V, the delayed dominant Vsus4–V–I–I, V7sus4–V7–I–I, the suspended cadence ii7–ii7–V7sus4–Imaj7, I–IVsus2–I–V (Free Fallin’), the open sus loop Isus2–IVsus2–IVsus2–Vsus4, the suspended pop loop I–V–vi–IVsus2, vi–IV–Isus2–Vsus4, the Mixolydian sus I–♭VIIsus2–♭VIIsus2–IVsus2, the minor sus vamp i–♭VIIsus2–♭VIIsus2–♭VIsus2, IVadd9–I–I–V, Iadd9–IVadd9–IVadd9–V and I–IVadd9–vi7–V, then the song progressions filed under it
    - **AC-2.6.1/18** — Every song progression files after its heading's own entries, under the heading its chords fit: a suspended or add9 chord under Sus and open chords, else a loop that starts on a minor vi under Minor, else a root from outside the major scale under Modal and rock, else Pop for Coldplay, Classical and folk for Bob Dylan, and Indie and alt for Radiohead, The National, Wilco and Bon Iver
    - **AC-2.6.1/19** — Every song progression is spelled from the Ionian tonic of the major key whose signature holds the most of its song's chords: a loop of Am, F, C and G is vi–IV–I–V, never i–♭VI–♭III–♭VII, and a loop of G, Am7, C and Dm7 is spelled in C, since Dm7 rules out G
    - **AC-2.6.1/20** — No heading's own entry has three chords except the five that sit beside their own repeat shapes: I–IV–V, i–iv–v, i–iv–V, ii–V–I and I–♭VII–IV
    - **AC-2.6.1/21** — A step of a seven-note scale whose stacked thirds are no chord in the catalogue takes a major triad, and the seventh chord they form where there is one: V in C Double Harmonic is G, and G7♭5 as a seventh
  - *(Revised 2026-12-23 with AC-2.5.1's larger catalogue (T572): Case /4 read "A pentatonic or blues scale", and now covers the symmetric and bebop scales and the two Japanese pentatonics by the same rule; Case /21 states what a seven-note scale does where its thirds stack no known chord, which before Double Harmonic and Hungarian Minor no scale did.)*
  - *(/1 revised 2026-10-31 with US-2.17 (T458): Custom is added as a fixed second entry, between None and the first heading. It used to come last, and only once the chords had been edited away from every catalogue entry — so a progression could only begin as somebody else's. Choosing it now starts a progression from one chord, the tonic of the Key and scale (AC-2.17.1). Everything else in /1–/20 is unchanged: None is still first and the catalogue is still the whole of what follows.)*
  - *(/9, /10, /13, /14, /16 and /17 revised to end with the song progressions /18 files under them, and /18 added, 2026-09-24 at the maintainer's request: "I want to make sure we have a lot of the chord progressions that I like … Radiohead, The National, Wilco, Bon Iver … Coldplay … Bob Dylan … the top 20 … get the chord progressions for those … indicate which bands or which songs use those progressions." Each artist's most-streamed songs were transcribed section by section as scale degrees in the song's own key; a song whose loop the catalogue already held is credited to that entry (AC-2.6.11) rather than duplicated, as /15 requires, and the rest became 112 new entries. The maintainer chose to fold them into the existing headings rather than add one per artist, so the catalogue stays one list of styles; they file after each heading's own entries, so the entries a heading held before keep their order. Qualities are explicit on every song entry, so each is what the song plays under any scale, as /5 allows. Slash chords lose their bass, and qualities the catalogue lacks take the nearest it has (m11 as m7, a power chord as major), a simplification the maintainer chose over dropping the song. Only chords are held — no lyric. A song whose chords could not be confirmed from a published source was left out rather than guessed. The catalogue grew from 114 entries to 226, and every entry joins progression cycling (US-2.10), which the maintainer chose; AC-4.1.15/4's memory ceiling was raised with it, from 30 MB to 60 MB, so a locked-phone cycle through the whole catalogue is still held in full.)*
  - *(/8, /10–/13, /16 and /17 revised and /20 added 2026-10-25 at the maintainer's request: "There are a lot of three chord progressions for built in … some of them should just repeat one of the chords so the pattern is symmetrical. Otherwise the asymmetry is not great." A three-chord loop played a chord to a Measure over a four-Measure Pattern drifts across the bar lines and takes three passes to come round. Offered extra doubled entries beside each, a Hold setting, or replacing the three-chord entries outright, the maintainer chose replacing them, as the simplest for the musician to take in, and asked for the doubled chord to vary at random: each of the 24 was given a first, middle or last chord doubled by a seeded draw that skipped any shape the catalogue already holds (/15). The five whose repeat shapes already sit beside them keep their three-chord original, which is what those groups exist to set out — and I–IV–V and ii–V–I are the worked examples a dozen other criteria are written around. The same day the three-chord song loops were re-read from the raw chord lines of their sheets: the reader had merged a chord written twice running, and a chord repeated where the loop comes round, into one, which is where most held chords went. Where the sheet writes the fourth chord — Yellow's verse, Hymn for the Weekend's and Adventure of a Lifetime's verse, My Universe, I Need My Girl's verse, Blood Bank's verse, Say You Miss Me's chorus, Weird Fishes, Fake Empire, One More Cup of Coffee's chorus, Conversation 16's chorus and Lay, Lady, Lay — the song is corrected; where it writes three chords to every line it keeps three until the maintainer has listened. Ticks on My list follow the retired entries (AC-2.12.1/4). Saved Patterns hold chords, not catalogue ids, so nothing migrates; a Pattern made from a retired entry keeps its three chords and simply no longer names a catalogue entry.)*
  - *(/18 revised and /19 added 2026-10-24 at the maintainer's request. The song progressions of 2026-09-24 were transcribed from search-result summaries, since that session could not reach any chord sheet; asked how Reckoner's bridge had been arrived at, the maintainer had the songbook re-read from each song's most-rated Ultimate Guitar Chords sheet (T408) and corrected where the sheet was clear. Reading the disagreements, the maintainer asked for each song to be keyed "based on the circle of fifths and assume Ionian mode … England's chord progression has a Dm7, which I would mean implies the key is C not G", and chose to apply it to the whole songbook. So /19 spells every song progression from the Ionian tonic of the major key whose signature holds most of its chords, ties going to the key whose tonic chord is played most often and then to the one the loop opens on; a section of three or more different chords lying wholly in another major key, as Clocks' outro does, is spelled in that one. A song in a minor key is spelled from its relative major, and a minor chord on I is left only where a song borrows it (Exit Music), so /18's Minor rule changed from a minor tonic to a loop that starts on a minor vi — the maintainer's choice, keeping Minor the place for dark-sounding loops — and a Mixolydian I–♭VII–IV song now reads V–IV–I. The heading's own entries keep their modal and minor spellings: /19 is about how songs are written down, not about the catalogue's styles. Entries a song section was credited to before may lose that credit, and song entries were regenerated under the rule; a song progression on My list keeps its tick (AC-2.12.1/4).)*
  - *(/1 revised and /16–/17 added 2026-09-14 at the maintainer's request: "I'm also looking for some of the indie folk, like, indie rock type of progressions … if there are duplicates, then obviously don't add them … I also like a lot of bands that use sus2, sus4 … I'm not sure how to adapt the existing ones … so I'd love you to have a lot more out of the box sus progressions as well and include other chords that are common with sus progressions as well." Two headings were added rather than folding the entries into the existing seven, so the sus material can be browsed as a set — the maintainer's point was that it is the hard thing to find and the hard thing to derive from a plain triad loop. The catalogue grew from 86 entries to 114. Indie and alt is the vi-first and ♭VII-bearing loops of indie folk and indie rock that the Pop and Modal and rock groups did not already hold. Sus and open chords is in two halves: progressions that genuinely live on a suspension — the open-string embellishment figure, the delayed dominant, the suspended cadence — and suspended readings of loops already in the catalogue, so the adaptation can be heard rather than worked out. add9 and m7 appear alongside sus2 and sus4 because those are the shapes that travel with them on a guitar. Every entry carries its sus, add9 or seventh quality explicitly, so it is what it says under any scale, as /5 allows. No entry duplicates another: /15 is the gate, and it is what decided which candidates were dropped.)*
  - *(/1 revised and /8–/15 added 2026-09-13 at the maintainer's request: "I don't feel there's enough chord progressions in the list … if I do a one four five, sometimes I might repeat one of those … one four five five … one one four five … one four four five … when there's symmetry, that's something that's very useful to have … they should probably be categorized … in the drop down … I realize it'll maybe be a very long list." The catalogue grew from 15 entries to 86, filed under seven style headings; the repeat shapes of every three-chord progression — first, middle or last chord doubled — are entries of their own. Drawn from the standard references: Hooktheory's popularity tables, the Wikipedia list of chord progressions, David Bennett Piano's progression series (the Royal Road, Creep, Something, Wonderwall, Hotel California, the Mario cadence, the Aeolian vamp, the circle of fifths), and the jazz and blues teaching sites. Minor-key entries carry their qualities explicitly so they are what they say under any scale; the rest are diatonic to the scale at the moment of choosing, as /3 says. Spelled chords, not catalogue ids, are what a Pattern stores, so the growth needs no migration. /15 guards the match from a Pattern's chords back to a catalogue entry: under the default scale every entry has chords of its own; under a minor scale a diatonic entry and its explicit-minor twin can coincide — I–IV–V under Aeolian is i–iv–v — and the match names whichever comes first, as it did before.)*
  - *(/7 added 2026-09-12, a spec defect found by the maintainer on the first try: "it sounded like it was literally just playing C the entire time even though it was saying it was playing the one four five." A Pattern turned Melodic holds degree 1 on every sounding Slot, and a fixed degree ignores the progression by design (AC-2.6.4/4) — so choosing a progression changed the chord names and nothing audible. The AC never said what happens to the notes already there. As first written, /7 answered it by re-reading members of the first chord as roles.)*
  - *(Voicing, 2026-10-18 with US-2.11: a progression chosen here is voiced Closest as it is spelled — every chord over the bass that moves its notes least from the chord before, the first over its root — and the same when progression cycling puts an entry in force (AC-2.11.3/7). The chords are still the Composer's data once chosen: each bass is edited in the chord editor, and a Voicing setting re-voices them all at once (AC-2.11.3). Nothing in /1–/7 changes; the chords are the same chords, placed.)*
  - *(/7 rewritten 2026-09-13 at the maintainer's request, the same problem answered a better way: "why can't, when you pick a progression, you just automatically populate a fill anyway, as a default?" An arpeggio makes the progression audible immediately, over every chord rather than only the first, and it does so without rewriting a single stored Pitch — where the old conversion silently edited the Composer's notes to achieve less. Ascending is the default because it is the plainest reading of a chord. It is set every time, without exception: the maintainer's framing is that a Pattern is either a hand-written melody or a chord-and-fill exercise, and choosing a progression declares which. The cost was named and accepted — a hand-written melody goes quiet under the fill (its Pitches are kept, AC-2.6.6/6, and return with Arpeggio None), and setting Progression to None afterwards bakes the dealt line over it per /6, which the maintainer chose to keep. On a shipped Pattern the naming guard over a progression choice covers the arpeggio set with it, so AC-2.6.6/8 asks for nothing more.)*
  - *(/7 revised 2026-10-15 at the maintainer's request: "if I have a pattern open and I change the chord progression on it, it always resets the fill back to ascending … I've often picked the fill and I'm trying different chord progressions." The 2026-09-13 rule set Ascending every time, without exception, which made auditioning progressions under one chosen fill impossible: every pick undid the fill. Only the case it existed for keeps it — with the arpeggio at None a progression changes the chord names and nothing audible, so Ascending is still set there. A fill already chosen is the Composer's decision and a progression choice no longer overrides it.)*
  - *(Cross-references: a chord edit on a shipped Pattern is guarded as the scale is, AC-2.5.4/5; a later scale change alters no chord, in the spirit of AC-2.5.5; a change-setting edit mid-play lands at the next pass per AC-4.1.9; the Key transposes without touching stored data, AC-2.3.2; stamping and turning on follow AC-2.2.6 and AC-2.2.11; Percussive strips the progression as AC-2.5.4/3 strips the scale; one timeline is SC-003.)*

- **AC-2.6.2** — Each chord's root and quality are adjusted individually
  - **Given** a Pattern with a progression
  - **When** the Composer edits one chord in the chord editor
  - **Then** that chord alone changes, and its name in the Key follows
  - **Cases**:
    - **AC-2.6.2/1** — The quality picker offers the chord catalogue under its group headings, major first and 7♭13 last
    - **AC-2.6.2/2** — Changing one chord's quality changes that chord alone: I–IV–V in C with the I set to maj7 reads Cmaj7, F, G
    - **AC-2.6.2/3** — A chord's root can be changed to any of the twelve chromatic degrees, and it is renamed accordingly
    - **AC-2.6.2/4** — A chord can be added, up to sixteen, and removed, down to one
    - **AC-2.6.2/5** — Changing the scale afterwards changes no chord: a quality is the Composer's data once chosen
    - **AC-2.6.2/6** — Editing a chord on a shipped Pattern goes through the naming prompt, as the Key does
  - *(/1 revised 2026-10-31 with US-2.16: it read "offers major, minor, diminished, augmented, sus2, sus4, 6, m6, maj7, m7, 7, m7♭5, dim7, mMaj7, 7sus4, add9, 9, maj9 and m9"; the catalogue is now forty-one qualities in eight groups, listed in full by AC-2.16.3/1, and each chord's editor also gains Omit after the bass, AC-2.16.1.)*
  - *(2026-10-18 with US-2.11: each chord's editor gains a Bass setting, offering the chord's own members, which is how its inversion is chosen (AC-2.11.1). A root or quality change here keeps the bass member where the new chord still has one (AC-2.11.1/4); the naming guard /6 covers the bass as it covers the root and quality (AC-2.11.1/5).)*

- **AC-2.6.3** — The chord changes every pass or every Measure
  - **Given** a Pattern of M Measures with a progression of n chords
  - **When** it plays on loop
  - **Then** the chord in force for any Measure of any pass is decided by the Pattern's change setting alone
  - **Cases**:
    - **AC-2.6.3/1** — Every pass: pass p sounds chord p mod n throughout, so a four-chord progression over a four-Measure Pattern takes four passes to come round
    - **AC-2.6.3/2** — Every Measure: Measure m of pass p sounds chord (p × M + m) mod n, continuing across passes rather than restarting each one — the twelve-bar blues over eight Measures comes round after three passes
    - **AC-2.6.3/3** — Every pass is the setting a newly chosen progression starts with
    - **AC-2.6.3/4** — Changing the setting while playing is heard from the next pass

- **AC-2.6.4** — A chord-tone Pitch sounds the member of the chord in force
  - **Given** a Slot holding a chord-tone Pitch
  - **When** it sounds
  - **Then** the note is the member of the chord in force that its role names, an octave above the chord's root when the role reaches past it, resolved through the Key
  - **Cases**:
    - **AC-2.6.4/1** — Root, 3rd, 5th, 7th, 9th, 11th and 13th resolve to the chord's members above its root, which sits at the armed octave: in C at octave 4 the 3rd of G is B4, its 5th is D5, and the 13th of G13 is E6
    - **AC-2.6.4/2** — A role the chord lacks sounds the chord's next-lower member: the 7th of a C major triad sounds its 5th, and the 9th of Cmaj7 sounds its 7th
    - **AC-2.6.4/3** — The same Slot sounds a different note under each chord: a Root under I–IV–V in C sounds C, then F, then G
    - **AC-2.6.4/4** — A scale-degree Pitch is unaffected by the progression, so fixed notes and chord tones mix in one Pattern
    - **AC-2.6.4/5** — Changing the Key transposes every chord and chord tone with it inside the armed octave, altering no stored role, degree or octave: I–IV–V in C sounds C, F and G from C4, and in G sounds G, C and D from G4, the C and the D coming round below the G rather than climbing past B4
    - **AC-2.6.4/6** — Playback and MIDI export resolve a chord tone through the one timeline, so the two cannot disagree
    - **AC-2.6.4/7** — The armed octave is the octave its number names, C up to B, whatever the Key: Em7 at octave 4 sounds E4 G4 B4 D5 in G exactly as it does in C, never E5 G5 B5 D6 counted upward from G4
  - *(/5 revised and /7 added 2026-11-01, a spec defect found by the maintainer practising a progression of Em7 and Bm/F♯: "Normal has the top notes pitched above the staff on the treble clef … if I pick the key as C and set the chords to Em7 and Bm/F♯ the pitches sound great. But if I pick the key as G and the same chords, then they are pitched an octave higher." As built, the armed octave ran upward from the Key's tonic — G4 to F♯5 in G — so a chord whose root lay below the tonic's letter sat up to an octave above the same chord in C, and the Register had to make up the difference; the spec said "the armed octave" without saying which of the two it meant, and the tests had pinned the first. The armed octave is now the one the octave number names, C4 to B4 at octave 4, in every Key. Offered the C3–B3 octave a pianist comps in, the guitar's E2 octave and keeping C4–B4, the maintainer chose C4–B4, where their chords in C already sounded right. Every shipped progression Pattern in a Key other than C moves down with it, and the library's Closest inversions are re-derived in that octave (AC-2.11.2/7, AC-2.11.4/4).)*
  - *(/1 revised 2026-10-31 with US-2.16: the roles were "Root, 3rd, 5th, 7th and 9th"; the catalogue's 11th and 13th chords make the 11th and 13th roles beside them, AC-2.16.3/3. A member left out of a chord is a role it lacks, so /2 resolves it, AC-2.16.2/3.)*
  - *(2026-10-18 with US-2.11: /1 describes a chord over its root, which every chord is unless a bass is chosen for it. With a bass chosen, the role still resolves to the same member of the same chord, but through the chord's stack — the bass in the armed octave, the members below it lifted an octave (AC-2.11.2) — so a Root under C/E sounds C5. /2–/6 hold as written under either.)*
  - *(Clarified 2026-09-12 with AC-2.6.6's rewrite: /4 describes a Pattern whose arpeggio is None. With an arpeggio set every sounding Slot follows the deal, fixed degrees included; the stored Pitches are kept and come back with None. Likewise AC-2.6.1/6 bakes what was sounding — the dealt roles, when an arpeggio is set — so the first pass is unchanged either way.)*

- **AC-2.6.5** — The pitch strip stamps fixed notes only; a progression's notes come from the arpeggio
  - **Given** a Melodic Pattern, with a progression or without one
  - **When** the Composer looks at the pitch strip
  - **Then** it carries degree chips alone — there is no chord-tone role to arm — so the Composer either writes a melody by hand or hands the notes to the progression and its arpeggio, and is never asked to do both at once
  - **Cases**:
    - **AC-2.6.5/1** — The pitch strip carries no chord-tone role chips, whether or not the Pattern has a progression
    - **AC-2.6.5/2** — While a Pattern has a progression and no arpeggio, the harmony section says the notes stay fixed while the chords change, and points at the arpeggio setting
  - *(Rewritten 2026-09-13 at the maintainer's request. As built, /1–/6 put a second row of chips on the pitch strip — Root, 3rd, 5th, 7th, 9th — for stamping a line that follows the chords Slot by Slot. The maintainer, practising with it daily: "I don't see what kind of task would require the chord tones control … I am either going to just stamp melody notes using the original picker or choose a chord progression, specify chord qualities and fill." The control also read as a display of the chords' tones and failed as one: it spells the chord in force, which at rest is always the first chord, so stamping into a Measure under a later chord meant reading the wrong chord's note names — worst in exactly the case that needed it most, chords changing every Measure. The one task it served, a hand-written line whose shape transposes with the harmony, is a fill the catalogue does not yet hold; the maintainer judged the 23 existing fills to cover it for now and declined a custom-fill feature. Chord-tone Pitches are untouched by this — they remain in the data model (data-model §3), in the shipped library, in playback, MIDI export and the grid's note bands, and mix with fixed degrees as AC-2.6.4/4 says; they are created by the arpeggio, not by hand. Old /7 survives as the new /2, with the pointer to the role chips dropped.)*

- **AC-2.6.6** — An arpeggio deals chord tones across the sounding Slots
  - **Given** a Pattern with a progression and some sounding Slots
  - **When** the Composer sets an arpeggio
  - **Then** every sounding Slot sounds the role the arpeggio deals to it, in time order through the pass, over whichever chord is in force — a line the Composer never stamps by hand, and one that re-deals itself as the rhythm changes
  - **Cases**:
    - **AC-2.6.6/1** — The arpeggio setting offers None and a catalogue in eight groups — chord tones: Ascending, Descending, Up and down, Up and down repeating the turn, Alberti, Root only, Root and fifth, Up to the octave, Down from the octave, Up over and down, Up and home, Leap up and step home, Down and up, Reverse Alberti, Rocking bass, Rocking bass with the 5th first, Ascending over two octaves, Descending over two octaves, Bass and treble roll, Bass and treble roll descending; fingerpicking: Travis picking, Travis picking with the treble descending, Alternating bass with a treble pair, Backward roll, Inside out, Outside in, Six-string sweep, Six-string sweep up and back; open voicings: Root and tenth, Root 5th and octave, Root 5th octave and 5th, Open triad, Open triad and back, Open ascent, Open ascent and back; drones: Drone above, Drone below, Chord root drone, Scale root drone, Scale root and octave, Scale 5th drone, Scale 5th above, Scale 5th below, Scale root and 5th, Tanpura, Scale 7th drone, Scale 7th above, Scale 7th below; pedal points: Scale up over a tonic pedal, Scale down over a tonic pedal, Scale up over a 5th pedal, Pedal every third note, Pedal every fourth note, Descending over a tonic pedal, Neighbour notes around the tonic, Tanpura cycle; scale walks: Scale up and Scale up and down, each in major, natural minor, major pentatonic, minor pentatonic and the Pattern's scale; repeated notes: Doubled up, Doubled down, Doubled up and back, Tripled, Four of each up and back, Tresillo groups, Octave pump, Octave pairs, Three and a move, Seven and a move, Root and 5th doubled, Pedal root riff, Chord root pedal below, Repeated 5th on top, Reciting on the 5th, Reciting on the 3rd, Upper neighbour on the 5th, Lower neighbour on the root, Upper neighbour on the 3rd, Neighbours around the root, Boogie; chromatic: Chromatic approach from below, Chromatic approach from above, Enclosure, Chromatic enclosure, Chromatic run up to the 5th, Chromatic run down from the octave, Line cliché, Walking into the next chord from below, Walking into the next chord from above — and is saved with the Pattern
    - **AC-2.6.6/2** — The deal runs continuously through the pass over every sounding Slot, restarting at the top of each pass and whenever the chord changes: four Slots a Measure under Ascending triads sound Root 3rd 5th Root, then 3rd 5th Root 3rd; under every-Measure changes each new chord starts on its Root
    - **AC-2.6.6/3** — Ascending deals the roles in order and repeats: over four roles, five sounding Slots take Root, 3rd, 5th, 7th, Root
    - **AC-2.6.6/4** — Alberti deals Root, 5th, 3rd, 5th; Descending deals from the highest role down; Up and down rises then falls without repeating the turn
    - **AC-2.6.6/5** — The roles dealt are the members the chord in force has, so a progression of triads deals Root, 3rd and 5th only, and a triad among seventh chords deals its three while each seventh chord deals its four
    - **AC-2.6.6/6** — The deal follows the rhythm: a Slot turned on or off re-deals the line, and no stored Pitch, Slot or Accent Level changes — each Slot keeps its own octave
    - **AC-2.6.6/7** — Setting the arpeggio to None returns every Slot to the Pitch it holds; while an arpeggio is set the degree chips are absent, the note bands are inert, and the pitch strip says the notes follow the arpeggio
    - **AC-2.6.6/8** — Changing the arpeggio on a shipped Pattern goes through the naming prompt
    - **AC-2.6.6/9** — A step is a chord tone at an octave, a drone, a scale step rooted on the chord, a scale neighbour of a chord tone, an interval above the chord's root, a chromatic neighbour of a chord tone, or a chromatic approach to the next chord: Up to the octave sounds Root 3rd 5th then the Root an octave up, Down from the octave the reverse, Up over and down rises through the octave Root and falls without repeating it, and Up and down repeating the turn sounds Root 3rd 5th 5th 3rd Root
    - **AC-2.6.6/10** — Drone above alternates rising chord tones with the Key's tonic an octave up whatever the chord — C C′ E C′ G C′ then F C′ A C′ C C′ — Drone below uses the tonic an octave down, and Chord root drone uses the chord's own root an octave up
    - **AC-2.6.6/11** — A scale walk steps up the chosen scale from the chord's root, one octave and round again: Scale up in major under F sounds F G A B♭ C D E then F; Scale up and down turns without repeating the turn; the Pattern's scale walks the scale the Pattern carries
    - **AC-2.6.6/12** — The note band names a dealt step by what it is — a chord tone with its octave mark, the tonic drone, a scale step, a scale neighbour, an interval above the root, a chromatic neighbour, or an approach to the next chord — beside the note it sounds
    - **AC-2.6.6/13** — A fingerpicking fill is a guitarist's right-hand pattern written as chord tones, the thumb's bass at the Slot's octave and the fingers' treble an octave up: Travis picking sounds Root 3rd↑ 5th Root↑; Travis picking with the treble descending sounds Root Root↑ 5th 3rd↑; Alternating bass with a treble pair sounds Root 3rd↑ 5th↑ 5th 3rd↑ 5th↑; Backward roll sounds Root Root↑ 5th 3rd; Inside out sounds Root 3rd Root↑ 5th; Outside in sounds Root Root↑ 3rd 5th; Six-string sweep sounds Root 5th Root↑ 3rd↑ 5th↑ Root↑↑; Six-string sweep up and back sounds Root 5th Root↑ 3rd↑ 5th↑ 3rd↑ Root↑ 5th — each over the chord in force, so a sus chord's suspended note takes its 3rd's place and an every-Measure change starts each shape again on the new chord
    - **AC-2.6.6/14** — A scale drone alternates rising chord tones with a degree of the Pattern's scale, fixed whatever the chord, and the note band marks it by that degree: in C major over C then F, Scale 5th above sounds C G′ E G′ G G′ then F G′ A G′ C G′; Scale root drone and Scale 5th drone sit at the Slot's own octave, Scale 5th below an octave down; Scale root and octave, Scale root and 5th, and Tanpura take two drones in turn — tonic then tonic above, tonic then 5th, 5th then tonic above; the Scale 7th drones sound the scale's own 7th — B in major, B♭ in natural minor — and a scale with no 7th takes it from the major or minor it stacks its chords from, as its chords do
    - **AC-2.6.6/15** — A pedal-point fill holds a note of the Key under a moving line, the pedal an octave below the Slot: Scale up over a tonic pedal walks the Pattern's scale up from the chord's root with the tonic between every step — under F in C, F C′ G C′ A C′ B♭ C′ C C′ D C′ E C′ with C an octave down — Scale down over a tonic pedal walks it down from the octave, and Scale up over a 5th pedal puts the scale's 5th under the walk; Pedal every third note and Pedal every fourth note open each run of two or three rising chord tones with the tonic; Descending over a tonic pedal deals the chord tones falling with the tonic between them; Neighbour notes around the tonic and Tanpura cycle ignore the chord — the tonic, the scale's 2nd, the tonic and the scale's 7th below; the scale's 5th below, the tonic twice and the tonic below
    - **AC-2.6.6/16** — A repeated-notes fill plays each chord tone several times before it moves: Doubled up sounds Root Root 3rd 3rd 5th 5th, Doubled down the same falling, Doubled up and back Root Root 3rd 3rd 5th 5th 3rd 3rd, Tripled each chord tone three times rising, and Four of each up and back each four times rising then falling without repeating the turn — all five through the 7th over a seventh-chord progression — while Tresillo groups sounds Root Root Root 3rd 3rd 3rd 5th 5th, the note changing on the 3+3+2
    - **AC-2.6.6/17** — A pumping, pedal or reciting fill keeps returning to one note: Octave pump sounds Root Root↑; Octave pairs Root Root Root↑ Root↑; Three and a move Root Root Root 5th; Seven and a move the Root seven times then the 5th; Root and 5th doubled Root Root 5th 5th; Pedal root riff Root Root 3rd Root Root 5th; Chord root pedal below sounds the Root an octave down before each rising chord tone; Repeated 5th on top sounds the 5th an octave up after each rising chord tone; Reciting on the 5th sounds 5th 5th 5th 3rd, and Reciting on the 3rd 3rd 3rd 3rd Root
    - **AC-2.6.6/18** — A neighbour-note fill steps from a chord tone to the next note of the Pattern's scale above or below it and back, the neighbour taken from the scale the chords stack from so it never leaves the Key: Upper neighbour on the 5th sounds 5th 5th, the scale note above, 5th — G G A G over C in C major, and B B C B over Em, never C♯; Lower neighbour on the root sounds Root Root, the scale note below, Root — C C B C, and C C B♭ C in natural minor; Upper neighbour on the 3rd sounds 3rd 3rd, the scale note above, 3rd — E E F E; Neighbours around the root sounds Root, the scale note above, Root, the scale note below; the note band marks a neighbour by its chord tone, + above and − below
    - **AC-2.6.6/19** — Boogie sounds Root 3rd 5th, then the major 6th and minor 7th above the chord's root, then 6th 5th 3rd — C E G A B♭ A G E over C whatever the scale, and D F A B C B A F over Dm — each chord taking its own 6th and ♭7 under an every-Measure change, and the note band marks the two 6 and ♭7
    - **AC-2.6.6/20** — A chromatic-approach fill reaches each rising chord tone from the semitone beside it, whatever the Key: Chromatic approach from below sounds B C E♭ E F♯ G over C, Chromatic approach from above D♭ C F E A♭ G; Enclosure sounds the Pattern's scale note above, the semitone below, then the chord tone — D B C F E♭ E A F♯ G over C in C major — and Chromatic enclosure takes the semitone above as well — D♭ B C F E♭ E A♭ F♯ G; the note band marks a chromatic neighbour by its chord tone, +½ above and −½ below
    - **AC-2.6.6/21** — A chromatic run moves by semitones above the chord's root, whatever the Key and the chord's quality: Chromatic run up to the 5th sounds C C♯ D E♭ E F F♯ G over C and D E♭ E F F♯ G A♭ A over Dm; Chromatic run down from the octave sounds C′ B B♭ A A♭ G
    - **AC-2.6.6/22** — Line cliché sounds the chord's root, then falls by semitones through the major 7th, minor 7th and major 6th an octave down — C B B♭ A over C, and the same four over Cm, where it is the minor line cliché — each chord taking its own under an every-Measure change
    - **AC-2.6.6/23** — Walking into the next chord deals the chord tones rising and makes the last sounding Slot before the chord changes a semitone below — or, from above, a semitone above — the next chord's bass: under an every-Measure change through C then F, four Slots a Measure from below sound C E G E then F A C B, the last aimed at C at the top of the next pass; from above, C E G F♯ then F A C D♭
    - **AC-2.6.6/24** — Under a once-a-pass change, walking into the next chord falls on the last sounding Slot of the pass, aimed at the chord the next pass opens on, and the last pass of the harmonic cycle aims back at its first chord
    - **AC-2.6.6/25** — Over a next chord with a bass chosen, the approach aims at that bass: walking into C/E from below sounds E♭
    - **AC-2.6.6/26** — The approach to the next chord is reckoned within the Pattern: a Pattern playing under a Chain aims its last approach at the chord the Pattern itself would play next, not at the next Chain's
    - **AC-2.6.6/27** — The note band marks an approach to the next chord →−½ from below and →+½ from above
    - **AC-2.6.6/28** — A close-position figure deals the bottom three positions of the stack within the Slot's octave, as Alberti does: Up and home sounds Root 3rd 5th Root; Leap up and step home Root 5th 3rd Root — F♯ D B F♯ over Bm/F♯, the figure asked for; Down and up 5th 3rd Root 3rd; Reverse Alberti 5th Root 3rd Root; Rocking bass Root 3rd Root 5th; Rocking bass with the 5th first Root 5th Root 3rd; Ascending over two octaves deals every role of the fullest chord rising, then again an octave up, and Descending over two octaves the same falling from the top; Bass and treble roll sounds Root Root↑ 3rd↑ 5th↑ and Bass and treble roll descending Root 5th↑ 3rd↑ Root↑ — each over the chord in force, so under an every-Measure change each new chord starts the figure again
    - **AC-2.6.6/29** — An open-voicing fill spreads the triad past an octave, the bass at the Slot's octave: Root and tenth sounds Root 3rd↑; Root 5th and octave sounds Root 5th Root↑; Root 5th octave and 5th sounds Root 5th Root↑ 5th; Open triad sounds Root 5th 3rd↑; Open triad and back Root 5th 3rd↑ 5th; Open ascent Root 5th Root↑ 3rd↑; Open ascent and back Root 5th Root↑ 3rd↑ Root↑ 5th — C G C′ E′ C′ G over C — each over the chord in force, so over Bm/F♯ Open triad sounds F♯ D B′ and a seventh chord's 7th is never dealt
  - *(/5 revised 2026-11-01 (T464). It read "the members of the progression's fullest chord", and a triad among seventh chords was dealt the 7th it lacks as a doubled note — Ascending over Bm among Em7s sounded F♯ B D F♯, labelled 7 — with the chromatic approaches then approaching the doubled note. The maintainer, offered the choice between keeping the doubled note so a four-step deal stays in phase with a four-Slot Beat and dealing a chord its own members only, chose the second: the chord in force is dealt the members it has, as a struck member already was (AC-2.16.2/1). A stamped degree the chord lacks still falls to its next-lower member (AC-2.6.4/2); that is a note the Composer wrote, not one a fill dealt.)*
  - *(/1 revised and /28–/29 added 2026-10-31 at the maintainer's request (T462): "I think I need more fill patterns. For example, if I am playing a Bm/F# and I want the progression to be F#4 D5 B4 F#4 I am not sure which fill pattern would achieve that?" Measured against the catalogue, nothing dealt bass, top, middle, bass: Alberti came closest and ended on the top. Asked to assess what else was missing, seventeen figures were offered and all chosen with their names. Ten close-position figures join the end of Chord tones — the two ways home from a rising and a leaping triad, the mirror of Up and down, the reverse Alberti, the two rocking basses, the two-octave sweeps and the bass-then-treble rolls — and seven open-position figures sit under an eighth heading, Open voicings, after Fingerpicking, because tenths, the 1–5–8–10 figure and the power-chord arpeggio are the sound of most pop and ballad accompaniment and nothing in the catalogue spread a triad past an octave without a fingerpicking bass-octave pair. Names are contours rather than roles where a role name would read wrongly over a chord with a bass chosen (AC-2.11.2/3); the fixed four-step shapes read the bottom three positions as Alberti does, so a 7th is dealt only by the two-octave figures. No new step kind. New ids only, so no saved Pattern, kept fill or Chain changes; the catalogue grows from 79 fills to 96 and the cycle (AC-2.7.2/3) runs through eight groups.)*
  - *(Note 2026-10-31 with US-2.15 (T454): a chord may carry a fill of its own, dealt in place of the arpeggio from the restart /2 already makes at that chord. Nothing here changes: the arpeggio is the fill every chord without one follows, /7's None still returns every Slot to its Pitch — and drops each chord's own fill with it — and /8's naming guard covers a chord's fill as it covers the arpeggio. The per-chord rules are AC-2.15.1–AC-2.15.3's.)*
  - *(/1, /9 and /12 revised and /20–/27 added 2026-10-25 (T439) at the maintainer's request: "among the fill patterns we don't have a chromatic fill concept. this would be something good to add." Measured, they were right: of seventy fills, Boogie's ♭7 was the only note any of them sounded outside the Key, and only because it was written as a fixed interval. Offered four families — approach notes, the bebop enclosure, chromatic runs with the line cliché, and approaching the next chord — the maintainer chose all four, the last with its wider reach named: a step had only ever seen the chord it sounds over, and walking into the next chord means looking ahead across the change, the end of the pass and the cycle's wrap. A step gains two kinds. A **chromatic neighbour** is the semitone above or below a chord tone, deliberately outside the Key, as /18's scale neighbour deliberately is not. A **chromatic approach** is the semitone beside the next chord's bass, filled in by the deal, which is the one place that knows where the chord changes; within a Song it is reckoned from the Pattern alone (/26), because a Chain does not know its successor and the alternative would make one Chain's notes depend on another's. Nine fills join under a seventh heading, Chromatic, at the end of the catalogue so the cycle (AC-2.7.2/3) reaches every existing fill in the order it did. The runs and the line cliché are built from /19's fixed interval, so a run over a diminished chord still lands on the perfect 5th. New ids only, so no saved Pattern, kept fill or Chain changes. Auto landing chosen by the maintainer.)*
  - *(/1, /9 and /12 revised and /18–/19 added 2026-10-18 (T390), the two candidates T388 set aside. A step gains two kinds. A **scale neighbour** is the next note of the Pattern's scale above or below a chord tone, counted from the Key rather than from the chord — the old scale step is rooted on the chord, so over iii in C the 6th above E would have been C♯ — and taken from the seven degrees the scale stacks its chords from, as the scale drones are (/14), so a pentatonic Pattern still has a neighbour one step away. An **interval above the chord's root** is fixed whatever the Key, because the boogie's ♭7 is a dominant colour: diatonically it would be B over C in C major, which is not a boogie. The maintainer chose the fixed 6 and ♭7 over a diatonic boogie, a dominant-only fill and dropping it, knowing it sits outside the Key over I in major — that is the sound. All five join the end of Repeated notes, so the cycle (AC-2.7.2/3) reaches every existing fill in the order it did, and are written as positions of the chord's stack (AC-2.11.2/3); the boogie's 6th and ♭7 sit above the root as it is voiced. Spill, grouping and Auto landing approved by the maintainer the same day. Fill ids are new, so no saved Pattern, kept fill or Chain changes; the catalogue grows from 65 fills to 70.)*
  - *(/1 revised and /16–/17 added 2026-10-18 at the maintainer's request (T388): "one of the things we don't have a lot of in terms of fill patterns are common patterns that use repetition … in a lot of popular music there is a lot of repetition of specific notes." Measured, they were right: of 49 fills only three ever sounded the same note twice running, and only Root only was built on it — the drones and pedals return to a note every *other* step, never back to back. Sixteen join under a sixth heading, Repeated notes, at the end of the catalogue so the cycle (AC-2.7.2/3) reaches every existing fill in the order it did: notes repeated then moved (the arpeggiator's note-repeat, 12/8 triplet piano, sixteenth tremolo, the tresillo's 3+3+2), the pumping bass (disco octaves, the rock and punk eighth-note pump and its pickup, the country two-beat doubled), pedal-tone riffs, a top note held over a moving voice, and the reciting tone a verse melody sits on. Lengths of four, eight and sixteen were chosen where the shape allows, because the deal restarts when the chord changes (/2) and a longer fill is cut off before it is heard. Every shape is written as positions of the chord's stack, like the other chord-tone fills, so under a chosen bass they deal from the bass (AC-2.11.2/3). Two candidates were named to the maintainer and left for a separate change: neighbour notes (G G A G), because a scale step is rooted on the chord in the Pattern's scale, which over iii in C spells the upper neighbour of B as C♯; and the boogie figure, whose ♭7 exists only on a dominant chord. The metal gallop is a rhythm rather than a fill — Root only on a gallop is one. Grouping and Auto landing chosen by the maintainer the same day. Fill ids are new, so no saved Pattern, kept fill or Chain changes; the catalogue grows from 49 fills to 65.)*
  - *(2026-10-31 with US-2.16: /4 and /13 name positions of a three-member stack. Over a progression whose chords have two members between them — power chords, or every chord struck to root and 5th — the shape's 3rd position falls to the bass and its 5th position is the chord's other member, AC-2.16.4/1; /5's fullest chord is counted after the members struck from each, and a chord is dealt no step for a member struck from it, AC-2.16.2/1.)*
  - *(2026-10-18 with US-2.11: /2–/4, /9 and /13 describe chords over their roots, where the roles in order are the stack from the bottom. With a bass chosen the fill deals the chord's stack in the same shape — Ascending from the bass up, Alberti bass, top, middle, top, the thumb of a fingerpicking fill on the bass — and each dealt step keeps the name of the role it is, so Ascending over C/E deals 3rd, 5th, Root (AC-2.11.2/3). /5 is unchanged: the roles dealt are still the fullest chord's, ordered by where they sit under the chord in force.)*
  - *(/1 revised and /14 added 2026-09-27 at the maintainer's request (T346): "drone patterns that are not based on the chord but instead the scale. so scale root, scale octave, scale 5th, scale 7th … add more options not less!" The tonic drones already held the scale root an octave either side; ten entries join them under Drones — the scale root at the Slot's own octave, the 5th and the 7th at, above and below it, and three two-drone shapes: root and octave, root and 5th (an open fifth) and the tanpura's 5th and upper tonic. The 5th and 7th are read from the degrees the scale stacks its chords from, so Locrian's is ♭5 and a pentatonic scale borrows its 7th from major or minor rather than having none. The 7th was named to the maintainer as mostly a tension exercise, and kept at their request. Existing ids and labels are unchanged, so no saved Pattern, kept fill or Chain changes; the catalogue grows from 31 fills to 41.)*
  - *(/15 added and /1 revised again 2026-09-27, the same day (T346), when the maintainer asked for "other good patterns for drone or pedal point based melodies" and chose all eight proposed: three scale walks over a pedal (the alternating open-string figure of bariolage), the pedal every third and every fourth note, falling chord tones over the tonic, neighbour notes around it, and the tanpura's four-note cycle. They sit under a fifth heading, Pedal points, between Drones and Scale walks. The pedal sits an octave below the Slot so the line above it is always heard as a line. The last two deal no chord tone at all — named to the maintainer as a pure drone bed, and chosen. The catalogue grows to 49.)*
  - *(/1 revised and /13 added 2026-09-20 at the maintainer's request (T332): "when you think of finger picking patterns on a guitar, they are basically arpeggios, and I want to make sure those are all covered." Read as a guitarist would, the chord-tones group already held the forward roll (Up to the octave), p‑i‑m‑i (Up and down), the 6/8 p‑i‑m‑a‑m‑i (Up over and down), p‑m‑i‑m (Alberti) and the thumb's alternating bass (Root and fifth), and held nothing that alternates a bass note with a treble note — Travis picking and its relatives — nor the backward roll, the inside-out and outside-in drills, nor the six-string spread of an open chord. Eight entries under a fourth heading, Fingerpicking, placed after Chord tones so the cycle (AC-2.7.2/3) reaches them beside the plain arpeggios; heading, placement and the eight chosen by the maintainer. Bass and treble are told apart by octave, since a guitar's treble strings sound the same chord tones an octave up. The pinch — thumb and finger sounding together — is deliberately absent: a Slot holds one Pitch (AC-2.2.1), and a fill that faked it would sound nothing a guitarist recognises. Fill ids are new, so no saved Pattern, kept fill or Chain changes; the catalogue grows from 23 fills to 31.)*
  - *(Clarified 2026-09-12 with US-2.7 on /8: cycling through the fills in cycle mode is not a change to the Pattern's arpeggio — the fill in force is a playback setting — so it never prompts. Choosing a fill by hand still does, AC-2.7.2/7.)*
  - *(/9–/12 added and /1–/2 revised 2026-09-12, the same day: "there's all kinds of cool fill patterns I wanna try" — the maintainer described a drone against the Key's tonic and scale walks from the chord root, neither of which is a chord-tone order. A pattern is now a sequence of steps of three kinds, and the deal restarts on every chord change so each chord starts on its own root, chosen by the maintainer.)*
  - *(Rewritten 2026-09-12. As first built this was a one-shot **Fill** action that stamped roles into the Slots. The maintainer, on trying it: "[it seems] I have to paint every individual note that I want … what I wanted was arpeggios … c e g c e g over and over." A stamped deal is easy to miss and stops at the Slots that existed when it ran; an arpeggio is a setting the notes follow. The deal was also per-Measure; it is now continuous through the pass, chosen by the maintainer the same day.)*

- **AC-2.6.7** — The progression is visible while playing
  - **Given** a Pattern with a progression, playing or at rest
  - **When** the Composer looks at the screen
  - **Then** the whole progression is on view above the grid with the chord in force and the one after it marked, so what to play next is never a matter of memory
  - **Cases**:
    - **AC-2.6.7/1** — A chord strip above the grid lists every chord of the progression in order, each with its numeral and its name in the Key
    - **AC-2.6.7/2** — The chord in force is marked Now and the chord that follows it Next, by a word as well as a colour, and the marks move as playback reaches each chord
    - **AC-2.6.7/3** — With the chord changing every Measure, each Measure's header names the chord it sounds in the pass being played
    - **AC-2.6.7/4** — At rest, the chord strip and the Measure headers show the first pass
    - **AC-2.6.7/5** — A chord-tone Slot's note band shows its role and the note it sounds under the chord governing it in the current pass, updating as the chord changes
    - **AC-2.6.7/6** — The chord strip is absent on a Pattern with no progression, and on a Percussive Pattern
    - **AC-2.6.7/7** — With an arpeggio set, each sounding Slot's note band shows the role dealt to it and the note it sounds under the chord in force
  - *(2026-10-18 with US-2.11: a chord's name in /1 and /3 is its slash name when a bass is chosen — G/B, numeral V/3 (AC-2.11.1/2, /3) — and the note a band names in /5 and /7 is the one the stack gives (AC-2.11.2).)*
  - *(Clarified 2026-09-12 with US-2.7 on /7: under cycle mode the arpeggio the bands show the deal of is the fill in force, AC-2.7.2/4.)*

- **AC-2.6.8** — The progression is saved with the Pattern
  - **Given** a Pattern with a progression
  - **When** it is saved, copied, appended, submitted or reopened
  - **Then** the progression travels with the Pattern as its own data, and a Pattern without one is untouched by this story
  - **Cases**:
    - **AC-2.6.8/1** — A progression, its chord edits, the change setting and the arpeggio survive closing and reopening the Pattern
    - **AC-2.6.8/2** — A Pattern with no progression behaves exactly as before, and stored Patterns need no migration
    - **AC-2.6.8/3** — Switching to Percussive keeps the progression with the Key, scale and Pitch data, unused, and switching back to Melodic restores them
    - **AC-2.6.8/4** — Make Copy and Duplicate carry the progression; Append keeps the first Pattern's progression and the second's chord tones resolve against it
    - **AC-2.6.8/5** — A submission carries the progression, so the maintainer receives the melody as authored
  - *(/3 revised 2026-10-31 with AC-2.1.4 (T450): it said switching to Percussive removes the progression with the Key, scale and Pitch data. They now stay, unused, and come back with the melody.)*

- **AC-2.6.9** — Duplicate detection sees the progression
  - **Given** two Melodic Patterns identical in rhythm and in every Slot's Pitch
  - **When** they are compared for duplication
  - **Then** the comparison includes each Pattern's progression and change setting
  - **Cases**:
    - **AC-2.6.9/1** — Two Patterns identical in rhythm and roles but differing in progression, in one chord's quality, in the change setting, in the arpeggio, or in one chord's own fill are not duplicates
    - **AC-2.6.9/2** — Two Patterns identical in all of those are duplicates, and Family detection is unchanged: the same rhythm under different harmony is the same Family
  - *(2026-10-18 with US-2.11: a chord's bass is part of the progression /1 compares, so two Patterns alike but for one chord's bass are not duplicates (AC-2.11.4/3).)*
  - *(/1 revised 2026-10-31 with US-2.15 (T454): a chord's own fill is Pattern content that changes what the chord sounds, so it joins the progression, quality, change and arpeggio the identity already compares.)*

- **AC-2.6.10** — MIDI export carries the whole progression
  - **Given** a Pattern with a progression
  - **When** it is exported as MIDI
  - **Then** the file spans the harmonic cycle rather than one pass
  - **Cases**:
    - **AC-2.6.10/1** — The file holds as many passes as the progression needs to return to its first chord at Measure 1: four passes for I–IV–V–I changing every pass, and three for the twelve-bar blues over eight Measures changing every Measure
    - **AC-2.6.10/2** — Each pass's notes are the notes playback sounds in that pass, from the one timeline
    - **AC-2.6.10/3** — A Pattern with no progression exports one pass, as before
  - *(Clarified 2026-09-12 with US-2.7: the file carries the Pattern's own arpeggio, never the fill cycle mode has in force, AC-2.7.3/2.)*

- **AC-2.6.11** — The picker says which songs use the chosen progression
  - **Given** a Melodic Pattern
  - **When** the Composer chooses a catalogue progression
  - **Then** a Heard in line under the picker names the songs credited with it, by artist, each with the section that uses it
  - **Cases**:
    - **AC-2.6.11/1** — A progression songs are credited to shows a Heard in line under the picker naming each artist once, followed by their songs and the section each uses it in: I–III–IV–iv reads Radiohead, Creep (verse and chorus)
    - **AC-2.6.11/2** — A progression no song is credited to, None, and Custom chords show no Heard in line
    - **AC-2.6.11/3** — Every song credit names a catalogue entry, and every song progression is credited to at least one song
  - *(Added 2026-09-24 with AC-2.6.1/18. The maintainer asked to see "which bands or which songs use those progressions", and chose a line under the picker over song names in the picker's labels: songs share loops across artists — I–iii–vi–V is both The National's Sorrow and Coldplay's Fix You — and a native dropdown's labels cannot hold a list. A song entry's label still names the first song credited with it, as Creep and Wonderwall already did.)*

---

### User Story 39 - View and print a Pattern as sheet music

*Traceability: `US-12.2` — View and print a Pattern as sheet music*

**As** the Composer, **I want** to switch the grid to standard notation of the same Pattern, with the count written under every note, and print it or save it as a PDF, **so that** I can read what I built the way it is written on a stand, hand it to another musician, and trust that every note sits where it belongs.

*(Added 2026-09-12 at the maintainer's request: "take the grid that is displayed with the pattern and actually show me a sheet music version of it with annotations for the beat counting … it has to be really accurate because the notes have to be either on the lines or between the lines … a toggle view … download the sheet music as a PDF, but it needs to be accurate." The score is a second rendering of the one Pattern, never a second model: it is read-only, computed from the same Pattern and transport position the grid renders from (FR-013), and prints from the identical drawing. Decisions taken with the maintainer the same day: a single-line rhythm staff for Percussive, a treble staff with a key signature and inline accidentals for Melodic, the whole harmonic cycle written out one pass per line under a progression, and the browser's own print dialog as the PDF route.)*

**Independent Test**: Build a Pattern in the grid, switch to Sheet, and assert that every sounding Slot is a note of the right value at the right staff position, every off Slot a rest, every Slot position labelled in the active counting system, and that printing shows the score and nothing else.

**Acceptance Scenarios**:

- **AC-12.2.1** — The grid and the score are two views of one Pattern
  - **Given** any Pattern is loaded
  - **When** the Composer switches between Grid and Sheet
  - **Then** the same Pattern is shown either way, in the grid's place, and nothing about the Pattern changes by looking at it — the fixed section order of AC-15.1.8 is untouched
  - **Cases**:
    - **AC-12.2.1/1** — A Grid | Sheet toggle sits at the head of the grid section; the choice is remembered as an app preference across loads, and a first load shows Grid
    - **AC-12.2.1/2** — Choosing Sheet replaces the grid with the score in the same place in the main panel; every other section keeps its position
    - **AC-12.2.1/3** — Choosing Grid brings the grid back, with the Pattern exactly as it was
    - **AC-12.2.1/4** — The score is read-only: it offers no way to change a Slot, an accent, a Recipe or a Pitch, and tapping a note changes nothing
    - **AC-12.2.1/5** — The score always shows the current Pattern: an edit made in the grid is written in the score the next time Sheet is chosen, and a Pattern opened from the library while Sheet is showing is written at once

- **AC-12.2.2** — The score's head names what the Pattern is
  - **Given** a Pattern shown as Sheet
  - **When** the score is read from the top
  - **Then** it carries the Pattern's name, its tempo, its meter and, for Melodic, its Key and scale
  - *(Clarified 2026-09-12 with US-2.7: while cycle mode is on the head also names the fill in force, AC-2.7.3/1. Off, nothing here changes.)*
  - **Cases**:
    - **AC-12.2.2/1** — The Pattern's name is the title
    - **AC-12.2.2/2** — The tempo mark is ♩ = tempo when the Pattern's tempo unit is a quarter note and ♪ = tempo when it is an eighth note, since the unit is what the tempo counts (AC-4.2.7)
    - **AC-12.2.2/3** — The Time Signature is written at the start of the first Measure and again at the start of any Measure whose meter differs from the one before, never on a Measure that repeats it
    - **AC-12.2.2/4** — A Melodic Pattern's head says its Key and scale by name, E♭ Aeolian (Natural Minor); a Percussive Pattern's head says neither
    - **AC-12.2.2/5** — When any swing amount is above zero the head says "Swing" beneath the tempo mark, and the notes are still written straight, as swing is a feel and not a rhythm
  - *(AC-12.2.2/2 revised 2026-10-18 with AC-4.2.7: the mark followed the first Measure's Beat because tempo counted Beats. It now follows the tempo unit, which for a Pattern that states none is that same first Measure's Beat.)*

- **AC-12.2.3** — A Percussive Pattern is written on a single-line rhythm staff
  - **Given** a Percussive Pattern shown as Sheet
  - **When** its staff is drawn
  - **Then** it is one line with a percussion clef, no key signature, and every notehead centred on the line with its stem up

- **AC-12.2.4** — Every Slot is written at its exact time and value
  - **Given** any Pattern shown as Sheet
  - **When** a Beat's Slots are turned into notes and rests
  - **Then** each sounding Slot is a note whose written value is the time until the next sounding Slot or the end of the Beat, each Slot before the first sounding one is a rest, and each lands at the horizontal position of its own time
  - **Cases**:
    - **AC-12.2.4/1** — A Beat occupies a quarter note in a /4 Measure and an eighth note in a /8 Measure, and its Recipe divides it as written: Straight 8ths into two eighths, Straight 16ths into four sixteenths, Triplet 8ths into three eighths under a 3, Undivided into one eighth, and Straight 16ths on an eighth-note Beat into two sixteenths
    - **AC-12.2.4/2** — A mixed Recipe is written as its two halves: two sixteenths and three sixteenths under a 3, in the order the Recipe names
    - **AC-12.2.4/3** — A sounding Slot's value runs to the next sounding Slot in the Beat or the Beat's end: the first Slot alone of Straight 8ths is a quarter note; Straight 16ths on–off–off–on is a dotted eighth then a sixteenth; Triplet 8ths on–off–on is a quarter then an eighth under the 3
    - **AC-12.2.4/4** — A value that would cross the boundary between a mixed Recipe's two halves is written as two notes tied together, one in each half, never as one note spanning a tuplet boundary
    - **AC-12.2.4/5** — Off Slots before the first sounding Slot are rests written largest first and never dotted: three leading sixteenths are an eighth rest then a sixteenth rest; a leading triplet eighth is an eighth rest under the 3
    - **AC-12.2.4/6** — A Beat with no sounding Slot is one rest of the Beat's value, and a Measure with no sounding Slot is a single whole-measure rest
    - **AC-12.2.4/7** — The notes of one Beat shorter than a quarter are beamed together, a rest breaks the beam, and a tuplet carries its 3 above or below the group
    - **AC-12.2.4/8** — Within a Measure, horizontal position is proportional to time: the three notes of a triplet are equally spaced, a sixteenth sits a quarter of the way through its Beat, and the two halves of a mixed Beat are the same width
    - **AC-12.2.4/9** — Measures are written in order with a bar line between each and a final bar line after the last, and a Measure's notes and rests always total its meter exactly

- **AC-12.2.5** — A Melodic Pattern is written on a treble or bass staff with a key signature
  - **Given** a Melodic Pattern shown as Sheet
  - **When** its staff is drawn
  - **Then** it carries the clef where most of its notes lie (AC-12.2.5/8) and the key signature of its Key and scale (spelled by the rule AC-2.6.1/4 spells chords), every note sits on the line or space of its letter and octave as the pitch strip names it (AC-2.2.3), a chord tone or a dealt step is written at the note it sounds (AC-2.6.4, AC-2.6.6), and an accidental appears exactly where a musician would write one
  - **Cases**:
    - **AC-12.2.5/1** — The key signature is the one whose notes are the scale's: C Ionian none, C Aeolian three flats, D Dorian none, E♭ Ionian three flats, D Lydian three sharps; a scale that is not a church mode takes the parallel Ionian's, or Aeolian's when the scale has ♭3 and no 3, as the chords are spelled; a mode whose signature would need more than seven accidentals takes the Key's Ionian signature instead
    - **AC-12.2.5/2** — On a treble staff, every notehead sits at the staff position of its letter and octave, as the pitch strip names it: middle C — degree 1, Key C, octave 4 — on the first ledger line below the staff; E4 on the bottom line; B4 on the middle line; F5 on the top line; A5 on the first ledger line above; ledger lines drawn for every position outside the staff
    - **AC-12.2.5/3** — A note's spelling is the pitch strip's: ♭3 in C is E♭, never D♯; 3 in D♭ is F and ♭3 in D♭ is F♭, so every degree keeps its own letter
    - **AC-12.2.5/4** — An accidental is written before a note when its letter is not already at that alteration — by the key signature or by an earlier accidental in the same Measure on the same letter and octave — and a natural is written when the note undoes one; an accidental holds to the end of its Measure and no further
    - **AC-12.2.5/5** — A chord-tone Pitch is written at the note it sounds in that pass through the chord in force: the Root under I–IV–V in C is C in pass 1, F in pass 2 and G in pass 3
    - **AC-12.2.5/6** — Under an arpeggio, every sounding Slot is written at the step it is dealt in that pass, so the score is the melody the Pattern plays
    - **AC-12.2.5/7** — A note below the middle line has its stem up and a note on or above it has its stem down; a beamed group takes the direction of its note farthest from the middle line
    - **AC-12.2.5/8** — The clef is chosen from the notes the score writes: bass when more of them are written below middle C than on it or above, treble otherwise, so a tie or a Pattern with no note yet is treble; one clef holds for the whole score, every pass and every line
    - **AC-12.2.5/9** — On a bass staff, every notehead sits at the staff position of its letter and octave: G2 on the bottom line; D3 on the middle line; A3 on the top line; middle C on the first ledger line above; E2 on the first ledger line below; and the key signature is written one line lower than the treble's, its F♯ on the fourth line and its B♭ on the second
  - *(Revised 2026-11-15 at the maintainer's request (T510): "I would like the tool to pick either the treble clef or the bass clef for a pattern based on where most of the notes are for that pattern." A Melodic score was always treble, so a bass line sat under a stack of ledger lines. The clef is now chosen per score by a majority against middle C (/8; the rule chosen by the maintainer over fewest ledger lines), /2 is qualified to the treble staff, and /9 gives the bass staff's positions. A note's written letter and octave decide its side, not its sound, so the count is of where notes sit on the page. Nothing else moves: stems still turn at the middle line (/7), each line still repeats its clef (AC-12.2.10/3), print draws the same score (AC-12.2.11/3), Note aids work on either staff (AC-12.3), and a Percussive Pattern keeps its single line (AC-12.2.3).)*

- **AC-12.2.6** — A Strong accent is written as an accent mark
  - **Given** a Pattern shown as Sheet
  - **When** its notes are drawn
  - **Then** every note whose effective Accent Level is Strong (AC-3.1.1) carries an accent mark, and a Medium or Weak note carries none — so with default accents in 4/4 only the first note of each Measure is marked, and an override shows exactly where it was set

- **AC-12.2.7** — The count is written under every Slot position
  - **Given** a Pattern shown as Sheet and a counting system chosen (US-5.6)
  - **When** the score is read below the staff
  - **Then** each Slot position carries its label in that system (the grid's own labels, AC-5.6.1 and AC-5.6.2), under the horizontal position of its time
  - **Cases**:
    - **AC-12.2.7/1** — Every Slot position is labelled, in the active counting system's vocabulary for that Recipe, exactly as the grid labels it
    - **AC-12.2.7/2** — A sounding Slot's label is written plainly; the label of an off Slot, or of one absorbed into a held note, is written in parentheses, so the count is complete and the attacks stand out
    - **AC-12.2.7/3** — A Pattern containing a mixed Recipe is labelled Numbered whatever the preference, as the grid is, and the preference is not changed by it
    - **AC-12.2.7/4** — Changing the counting system while Sheet is showing relabels the score at once

- **AC-12.2.8** — A progression is written out as its whole harmonic cycle
  - **Given** a Melodic Pattern with a progression shown as Sheet
  - **When** the score is laid out
  - **Then** it holds every pass of the harmonic cycle (as many as the MIDI file, AC-2.6.10/1), each starting its own line, with the chord in force named above the staff wherever it changes (named as the chord strip names it, AC-2.6.7/1)
  - **Cases**:
    - **AC-12.2.8/1** — The score holds as many passes as the MIDI file does, each beginning a new line, labelled "Pass 1", "Pass 2", … at its left when there is more than one
    - **AC-12.2.8/2** — The chord in force is named above the first note of Measure 1 of every pass and above the first note of every Measure where it changes, by the name the chord strip gives it; under a progression changing every Measure that is every Measure, and under one changing every pass it is Measure 1 alone
    - **AC-12.2.8/3** — A Pattern without a progression is one pass, with no pass label and no chord names

- **AC-12.2.9** — The score follows playback
  - **Given** a Pattern shown as Sheet
  - **When** it is playing
  - **Then** the note or rest at the transport position is marked, in the pass being played, and the mark leaves when playback stops
  - **Cases**:
    - **AC-12.2.9/1** — While playing, exactly one note or rest is marked as current, and it is the one at the transport position's Measure, Beat and Slot, in the line of the pass being played
    - **AC-12.2.9/2** — When playback stops no note or rest is marked

- **AC-12.2.10** — The score fits the width it is given
  - **Given** a Pattern shown as Sheet at any viewport width (US-15.1)
  - **When** its lines are laid out
  - **Then** each line holds as many whole Measures as fit the width, lines break only at Measure boundaries, and nothing scrolls sideways
  - **Cases**:
    - **AC-12.2.10/1** — A line holds as many whole Measures as fit; the next Measure starts the next line, and a pass always starts a new line
    - **AC-12.2.10/2** — A single Measure wider than the line is scaled down to fit it rather than cut or scrolled, so a 7/4 Measure of Straight 16ths is legible in full at 390px
    - **AC-12.2.10/3** — A line carries its own clef and key signature, and a line beginning with a Measure whose meter is the previous Measure's repeats no Time Signature

- **AC-12.2.11** — The score prints, and saves as PDF, exactly as written
  - **Given** a Pattern shown as Sheet
  - **When** the Composer chooses Print / PDF
  - **Then** the browser's print dialog opens on a page holding only the score, from which it is printed or saved as a PDF
  - **Cases**:
    - **AC-12.2.11/1** — A Print / PDF control sits with the Grid | Sheet toggle, present only while Sheet is showing, and choosing it opens the browser's print dialog
    - **AC-12.2.11/2** — The printed page carries the score alone — head, staves, chord names, pass labels and counting labels — and none of the grid, controls, library, pinned bar or navigation
    - **AC-12.2.11/3** — The printed notation is identical to the screen's: the same notes, values, staff positions, accidentals, accents and labels; only the line breaks may differ, laid out to the page's width
    - **AC-12.2.11/4** — A line is never split across two pages
    - **AC-12.2.11/5** — The document's title while printing is the Pattern's name, so a PDF saved from the dialog is named after the Pattern by default

---

### User Story 40 - Cycle through the fill patterns while practising

*Traceability: `US-2.7` — Cycle through the fill patterns while practising*

**As** the Practicing Musician, **I want** playback to step through the fill patterns one by one — each one repeated a number of times, four by default, before the next takes over — **so that** I can practise a progression through every arpeggio, drone and scale walk without stopping to pick each one.

*(Added 2026-09-12 at the maintainer's request: "I love how now we have all these fill patterns. What I wanna be able to do is cycle through the fill patterns one by one … have the fill pattern repeat a certain number of times … default it to four times, and then have it cycle to the next one … a toggle switch that lets you do that." Decisions taken with the maintainer the same day: one repeat is one harmonic cycle, the number of passes the MIDI file holds; the cycle runs through all twenty-three fills in catalogue order (thirty-one since 2026-09-20, AC-2.6.6/13; forty-nine since 2026-09-27, AC-2.6.6/14 and /15; sixty-five since 2026-10-18, AC-2.6.6/16 and /17; seventy the same day, AC-2.6.6/18 and /19); the fill in force is a playback setting that is never written into the Pattern; Print / PDF stays available and prints the fill in force. Cycle mode is a practice setting like the metronome, not Pattern data: what the Pattern says its arpeggio is does not change while the musician cycles through the others.)*

**Independent Test**: Turn cycle mode on over a progression with the repeat count at 1, press Play, and assert that the fill in force advances through the catalogue at every harmonic cycle without a restart, that the picker, the note bands and the score follow it, and that the Pattern's own arpeggio, its auto-save and the MIDI file are untouched.

**Acceptance Scenarios**:

- **AC-2.7.1** — Cycle mode is a playback setting in the Melody group
  - **Given** a Melodic Pattern with a progression
  - **When** the Practicing Musician looks at the Melody group
  - **Then** a Cycle toggle and a repeat count sit there beside the Arpeggio picker whose catalogue they step through, and turning the toggle on puts a fill in force without changing the Pattern
  - **Cases**:
    - **AC-2.7.1/1** — A Cycle toggle and a Repeats count, 1 to 16 and 4 by default, sit in the Melody group beside the Arpeggio picker, and are absent, like the picker, on a Pattern without a progression
    - **AC-2.7.1/2** — The Repeats count is remembered as an app preference across loads; cycle mode itself is off on every load
    - **AC-2.7.1/3** — Under All, turning cycle mode on with the arpeggio at None puts the first fill of the catalogue in force at once; with a fill set, that fill stays in force and the cycle begins from it
    - **AC-2.7.1/4** — The fill in force is a playback setting: the Pattern's own arpeggio is not changed, nothing auto-saves, and a shipped Pattern is never prompted for a name by cycling
    - **AC-2.7.1/5** — Turning cycle mode off returns the Pattern's own arpeggio, from the next pass while playing and at once otherwise
  - *(Case /3 revised 2026-10-18 with US-2.12 (T394): it now says it describes All. Under My list the cycle begins from the Pattern's own fill when it is listed and otherwise from the first listed fill after it (AC-2.12.3/2).)*
  - *(Revised 2026-09-13 with T272. The toggle sat beside the Arpeggio picker because it steps through that picker's catalogue; but it is a practice setting — it changes nothing on the Pattern (/4) — and the usability review found it the one playback control outside the playback group. It now sits with tempo, swing and counting.)*
  - *(Revised again 2026-09-13 with US-2.8 (T282): back beside the Arpeggio picker. The maintainer, using it, found cycling is not practice but audition — "the melody tab is almost like where you're experimenting with chord progressions and fills" — and a Keep control (AC-2.8.1) now sits with it there; a fill is kept while it is in force, so the control that puts it in force and the control that keeps it belong together. Every other clause of this criterion is unchanged: it is still a playback setting that writes nothing into the Pattern.)*

- **AC-2.7.2** — Playback steps through the catalogue
  - **Given** cycle mode on and a Pattern playing
  - **When** the fill in force has played its repeats
  - **Then** the next fill in the catalogue is in force from the next pass, and playback never stops, restarts or jumps
  - **Cases**:
    - **AC-2.7.2/1** — One repeat is one harmonic cycle — the passes the progression needs to return to its first chord at Measure 1 — so with the count at 4 under I–IV–V a fill is in force for twelve passes, and under the twelve-bar blues over eight Measures for twelve passes of eight Measures
    - **AC-2.7.2/2** — At the boundary the next fill is in force from the very next pass, the loop counter keeps counting, and nothing stops or restarts
    - **AC-2.7.2/3** — Under All the order is the catalogue's, through all eight groups, wrapping from the last fill to the first; None is never in the cycle
    - **AC-2.7.2/4** — The picker shows the fill in force, the note bands show its deal and the pitch strip says the notes follow it, and the score shows it — every view follows the fill in force, not the Pattern's own arpeggio
    - **AC-2.7.2/5** — Changing the Repeats count while playing applies without a restart: the fill in force keeps its place and plays the new count from the pass it is on before the cycle moves on
    - **AC-2.7.2/6** — Stopping holds the fill in force where it is: every view keeps showing it, the next Play carries the cycle on from it with its repeats counted afresh, and turning cycle mode off is what returns the Pattern's own fill
    - **AC-2.7.2/7** — Choosing a fill in the picker while cycling is the ordinary edit of the Pattern's arpeggio, and the cycle begins again from that fill with its repeats counted afresh; choosing None hands the notes back to the stamped Pitches, which turns cycle mode off
    - **AC-2.7.2/8** — While stopped under cycle mode the pinned bar shows a Stop beside Play, and pressing it begins the cycle again where turning cycle mode on would, with cycle mode still on, every view following that fill, the Pattern's own arpeggio untouched and a shipped Pattern never prompted; the next Play runs the cycle from there
  - *(Note 2026-10-31 with US-2.15 (T454): the fill in force deals every chord, a chord's own fill suspended while it lasts — each chord's Fill reads As above meanwhile — so /4 holds on a Pattern whose chords carry fills of their own; what returns when the cycle ends is the arpeggio and each chord's own fill together (AC-2.15.3/1). The maintainer's ruling the same day: the fill being auditioned must always be heard.)*
  - *(Cases /3 and /8 revised 2026-10-18 with US-2.12 (T394): the cycle can step through the musician's own list of fills rather than the whole catalogue (AC-2.12.3). /3 now says it describes All; /8 resets to wherever turning cycle mode on would begin — the Pattern's own fill under All, or the first listed fill from it under My list — rather than naming the Pattern's own outright, which a list might not hold. Nothing else about either Case changes.)*
  - *(Case /8 added 2026-09-20 (T334), the same day /6 was reversed. Holding the fill on Stop left no gesture for the other thing a Stop can mean — "that is enough of these, take me back to the start" — short of turning cycle mode off and on, which the maintainer did not find: "I basically seem to have to go and pick the fill by myself, and then it always prompts me to create a new pattern, which I don't necessarily want to do; I just want to cycle through different fills." Picking a fill by hand is an edit, and an edit is what rightly asks a shipped Pattern for a name (AC-2.7.2/7). So the second Stop is the reset, the way a tape deck or a DAW returns to the start when Stop is pressed twice: the first Stop holds, the second begins again. Chosen with the maintainer the same day: the reset goes back to the Pattern's own fill, exactly what turning cycle mode on gives (AC-2.7.1/3), not to the catalogue's first; it is a Stop that stays beside Play while stopped, not a separately named Reset and not a double press while playing; and it resets Cycle progressions too when that is on (AC-2.10.2/8). It is only there while a cycle is on and the transport is stopped, so a Pattern that is not cycling never has two transport gestures.)*
  - *(Case /3 revised 2026-10-31 with AC-2.6.6/28–/29 (T462): ten chord-tone figures joined the end of Chord tones and an Open voicings group joined after Fingerpicking, so the cycle runs through eight groups of ninety-six fills. Unlike the earlier additions the new fills are not all last — the fills after Up over and down each sit seventeen places later in the cycle — but the order is still the catalogue's, and no fill's id changes.)*
  - *(Revised 2026-10-25 with AC-2.6.6/20–/27 (T439): nine chromatic fills joined under a seventh heading at the end of the catalogue, so the cycle runs through seven groups of seventy-nine fills. The new fills are last, so every existing fill keeps its place in the cycle.)*
  - *(Count revised 2026-10-18 with AC-2.6.6/18–/19 (T390): five fills joined the end of Repeated notes, so the cycle still runs through six groups, now of seventy fills. The new fills are last, so every existing fill keeps its place in the cycle. The Case's wording is unchanged.)*
  - *(Case /3 revised 2026-10-18 with AC-2.6.6/16–/17 (T388): a Repeated notes group joined after Scale walks, so the cycle runs through six groups and sixty-five fills. The new group is last, so every existing fill keeps its place in the cycle. Nothing else about the cycle changes.)*
  - *(Case /3 revised 2026-09-27 with AC-2.6.6/15 (T346): a Pedal points group joined between Drones and Scale walks, so the cycle runs through five groups and forty-nine fills. Nothing else about the cycle changes.)*
  - *(Case /3 revised 2026-09-20 with AC-2.6.6/13 (T332): the catalogue gained a Fingerpicking group between Chord tones and Drones, so the cycle runs through four groups and thirty-one fills rather than three and twenty-three. Nothing else about the cycle changes — order is still the catalogue's, and None is still never in it.)*
  - *(Case /6 reversed 2026-09-20 (T323): it used to say Stopping **returns** the fill in force to the starting fill, so every Play began the cycle from the same place. The maintainer, cycling to audition, found that exactly backwards — Stop is the gesture you make when something catches your ear and you want to sit with it, and discarding the fill in force at that moment threw away the one piece of information the Stop was for. Holding it commits nothing: the fill in force is a playback setting that writes nothing into the Pattern and never asks a shipped Pattern for a name (AC-2.7.1/4). Turning cycle mode off is the way back to the Pattern's own, as it always was. "Every Play begins the cycle from the same place" was the thing being protected, and it was not worth protecting: a cycle carried on from where it left off is the practice loop, and a cycle begun again from the start is what turning cycle mode off and on already gives.)*
  - *(Cross-reference added 2026-09-14 with AC-4.1.5/AC-4.1.6's revision: "Stopping" in /6 is unchanged and still means a transport that has actually gone to stopped — the musician's own Stop, or a suspension AC-4.1.6/2 could not recover. A recoverable suspension (AC-4.1.6/1) no longer stops the transport at all — it pauses and resumes the same run — so it never reaches this Case; the fill in force carries straight through a recoverable suspension exactly as it does through any other silent moment in a running pass.)*

- **AC-2.7.3** — The score names the fill in force and the MIDI file keeps the Pattern's own
  - **Given** cycle mode on
  - **When** the Pattern is shown as Sheet or exported as MIDI
  - **Then** the score is the fill in force, named in its head, and the MIDI file is the Pattern as saved
  - **Cases**:
    - **AC-2.7.3/1** — While cycle mode is on the score's head carries a Fill line naming the fill in force, and the notes are that fill's; Print / PDF prints the same score
    - **AC-2.7.3/2** — MIDI export carries the Pattern's own arpeggio, never the fill in force: the file is the Pattern's data, and cycling is practice

---

### User Story 41 - Condense a Pattern to its simplest subdivision

*Traceability: `US-10.2` — Condense a Pattern to its simplest subdivision*

**As** the Composer, **I want** a Pattern written in more Measures than its rhythm needs — four Measures of quarter notes, say, or two of eighths — condensed into the fewest Measures that hold the same sequence of events at a finer subdivision, **so that** the library's Patterns are written at their lowest common denominator and I can practise the same figure as sixteenths without retyping it.

*(Added 2026-09-12 at the maintainer's request: "a lowest common denominator type feature … a lot of the rhythms in my library are just using quarter notes, or quarter notes and eighth notes, and as a result they end up being four measures, but really they could be one measure with sixteenth notes … I want a button to do that, and that should detect if it's even possible." Decisions taken with the maintainer the same day: one press condenses as far as it can rather than one halving at a time; the result lands the way Double Length lands — in place on an owned Pattern, through the naming prompt on a shipped one; the Time Signature is kept, so a halving needs an even number of Measures; per-Group swing overrides are dropped and the Pattern-wide swing kept; Pitches and harmony travel across unchanged; tempo is unchanged, so the condensed Pattern plays the same events denser. The opposite direction — stretching every Slot to twice its length — is a follow-up, not part of this Story.)*

*(Extended 2026-10-18 at the maintainer's request: "I want to be able to create groupings of 3/4 and 2/4 to create the pattern but at the end I want to be able to condense it all into a 4/4 measure with 16th notes." A Pattern whose Measures differ in meter is regrouped into a Time Signature the Composer picks — 4/4 first — and then halved as before (AC-10.2.6). Every Slot now keeps the Accent it sounded with, so the grouping is still heard once the barlines are gone (AC-10.2.1/4 revised). A Pattern of one meter condenses in that meter, as before, and one whose Measures pair up by meter can still be halved as written. Triplets travel unchanged when regrouping and still stop a halving; a 16th-triplet Recipe is a follow-up. Decisions taken with the maintainer the same day.)*

**Independent Test**: Load four 4/4 Measures of Straight 8ths with only the first Slot of every Beat on, press Condense, and assert one Measure of Straight 16ths with every Slot on; then assert the control is disabled for an odd Measure count, a triplet Recipe, and a sixteenth that is on.

**Acceptance Scenarios**:

- **AC-10.2.1** — One halving packs each pair of Measures into one at twice the subdivision
  - **Given** a Pattern whose Measure count is even and whose every Beat is halvable
  - **When** one halving is applied
  - **Then** consecutive Beats pack in pairs into one Beat holding both in order, and consecutive Measures pack in pairs into one Measure of the same Time Signature
  - **Cases**:
    - **AC-10.2.1/1** — Two 4/4 Measures of Straight 8ths become one 4/4 Measure of Straight 16ths: new Beat 1 holds old Beat 1 then old Beat 2, new Beat 2 holds old Beats 3 and 4, and so on through the eighth old Beat
    - **AC-10.2.1/2** — A quarter-note Straight 16ths Beat whose second and fourth Slots are off is halvable, and contributes its first and third Slots
    - **AC-10.2.1/3** — On an eighth-note Beat, Undivided Beats pack in pairs into Straight 16ths, and a Straight 16ths Beat whose second Slot is off counts as Undivided
    - **AC-10.2.1/4** — Every Slot's on state, the Accent it sounded with and its Pitch travel with it to its new position; the Accent is stored as an override only where it differs from the new position's computed default
    - **AC-10.2.1/5** — Per-Group swing overrides are dropped; the Pattern's name, id, tempo, Sound Mode, Key, scale, Pattern-wide swing amount and feel, harmony, Tags and rating are unchanged
  - *(AC-10.2.1/4 revised 2026-10-18: Accent defaults were recomputed for the new positions, so condensing a 3+3+2 grouping into one 4/4 bar accented Beats 1–4 and erased the grouping. The maintainer chose to keep each Slot's Accent, for every Condense.)*

- **AC-10.2.2** — Condense halves as far as it can in one press
  - **Given** four 4/4 Measures of Straight 8ths with only the first Slot of every Beat on
  - **When** the Composer presses Condense
  - **Then** the result is one 4/4 Measure of Straight 16ths with every Slot on — two halvings in one press — and a Pattern that cannot be halved is returned unchanged

- **AC-10.2.3** — Condense is available only when a halving is possible
  - **Given** a Pattern loaded in the editor
  - **When** the Composer looks at the Condense control beside Double Length
  - **Then** it is enabled exactly when one halving is possible, or — when the Measures differ in Time Signature — when at least one Time Signature can regroup them (AC-10.2.6)
  - **Cases**:
    - **AC-10.2.3/1** — Enabled for two 4/4 Measures of Straight 8ths
    - **AC-10.2.3/2** — Disabled for an odd number of Measures, a single Measure included
    - **AC-10.2.3/3** — Disabled when any Beat carries a triplet or split Recipe
    - **AC-10.2.3/4** — Disabled when any quarter-note Straight 16ths Beat has its second or fourth Slot on, or any eighth-note Straight 16ths Beat its second
    - **AC-10.2.3/5** — When the Measures differ in Time Signature, enabled exactly when they can be halved as written or some Time Signature can regroup them, and disabled for a 3/8 Measure followed by a 4/4 one, which neither can
  - *(AC-10.2.3 and AC-10.2.3/5 revised 2026-10-18 with AC-10.2.6: mixed meters disabled Condense outright.)*

- **AC-10.2.4** — Condense on an owned Pattern auto-saves
  - **Given** an owned Pattern of two Measures of Straight 8ths is loaded
  - **When** the Composer presses Condense
  - **Then** the one-Measure result auto-saves into that Pattern immediately, per US-7.2, and the grid shows one Measure

- **AC-10.2.5** — Condense on a shipped Pattern triggers the naming prompt first
  - **Given** a shipped Pattern that can be condensed is loaded
  - **When** the Composer presses Condense
  - **Then** the naming prompt from US-7.3 appears before anything is applied, and cancelling it leaves the shipped Pattern untouched

- **AC-10.2.6** — Condense regroups mixed meters into the Time Signature the Composer picks
  - **Given** a Pattern whose Measures differ in Time Signature
  - **When** the Composer presses Condense and picks a Time Signature
  - **Then** every Beat is taken in order as one sequence, regardless of barlines, written into Measures of the picked Time Signature, and halved as far as it can be (AC-10.2.2)
  - **Cases**:
    - **AC-10.2.6/1** — Condense asks which Time Signature to land in, listing only those that fit, 4/4 first when it fits, and — when the Measures can be halved as written — an option to keep each Measure's meter; cancelling leaves the Pattern untouched
    - **AC-10.2.6/2** — 3/4, 3/4, 3/4, 3/4, 2/4, 2/4 of Straight 8ths with only each Measure's first Slot on become one 4/4 Measure of Straight 16ths with Slots 1, 4, 7, 10, 13 and 15 on
    - **AC-10.2.6/3** — With the first Slot of every Beat on instead, every Slot of the result is on and Slots 1, 4, 7, 10, 13 and 15 are Strong, so the 3+3+3+3+2+2 grouping is still accented
    - **AC-10.2.6/4** — Eighth-note Beats pair into quarter-note Beats: two Undivided Beats into Straight 8ths, otherwise into Straight 16ths with an Undivided Beat contributing its Slot then an off one — so 3/8 then 5/8 become one 4/4 Measure, and 4/4, 3/8, 5/8 become two before any halving
    - **AC-10.2.6/5** — Into an eighth-note meter a quarter-note Beat splits in two: Straight 8ths into two Undivided Beats, Straight 16ths into two Straight 16ths Beats
    - **AC-10.2.6/6** — A Time Signature fits only when the Beats fill whole Measures of it, every run of eighth-note Beats pairs evenly between quarter-note Beats, no triplet or split Beat must split, and the result holds fewer Measures than the Pattern did — so 3/4 then 2/4 offer 5/4 and not 4/4, and 4/4, 4/4, 2/4, 2/4, 2/4 offer no 2/4, which would make seven
    - **AC-10.2.6/7** — Triplet and split Beats travel unchanged into a quarter-note meter: 3/4 then 1/4 holding a Triplet 8ths Beat become one 4/4 Measure holding it, and halving stops there, as a triplet Beat always stops it
  - *(Added 2026-10-18 at the maintainer's request; see the Story's dated note.)*

---

---

### User Story 42 - Keep the fills worth composing with

*Traceability: `US-2.8` — Keep the fills worth composing with*

**As** the Composer, **I want** to mark a fill as kept while I audition fills over a progression, **so that** the ones I liked are waiting for me when I compose, without my having to remember which of twenty-three (seventy-nine since 2026-10-25, AC-2.6.6/13–/27) they were.

*(Added 2026-09-13 at the maintainer's request: "if I'm gonna be listening to a bunch of fill patterns, I wanna be able to tag them somehow as I listen to them. It's like, oh, I like these ones. And then when I compose, I figure out how I wanna chain them together." Decisions taken with the maintainer the same day: judging and sequencing are different states of mind, so they are different groups — the Melody group is where fills are auditioned and kept, and cycle mode (US-2.7) moves there from Practice for that reason; a Keep is a mark on the Pattern in the Musician's own records, beside its Rating and added Tags, never Pattern content; it is implicitly per progression, since the progression is the Pattern's — a fill that works over I–IV–V–I may not over I–♭VII–IV, and re-auditioning after a progression change is right.)*

**Independent Test**: On a Melodic Pattern with a progression, turn cycle mode on, press Keep on two fills as they come round, and assert that both show as kept in the Arpeggio picker, that the marks survive a reload and are absent on a different Pattern, that the Pattern's own data and its auto-save are untouched, and that a shipped Pattern was not prompted for a name.

**Acceptance Scenarios**:

- **AC-2.8.1** — Keep marks a fill for this Pattern
  - **Given** a Melodic Pattern with a progression
  - **When** the Composer presses Keep with a fill in force — the one cycling has reached, or the one chosen in the Arpeggio picker
  - **Then** that fill is kept for this Pattern: marked in the picker, remembered across loads, and written into none of the Pattern's own data
  - **Cases**:
    - **AC-2.8.1/1** — A Keep control sits in the Melody group beside the Arpeggio picker and the cycle controls, names the fill it would keep, and is absent, like the picker, on a Pattern without a progression or with the arpeggio at None
    - **AC-2.8.1/2** — Pressing Keep on a kept fill unkeeps it, and the control reads which it will do
    - **AC-2.8.1/3** — The Arpeggio picker marks every kept fill, so the shortlist is visible without cycling
    - **AC-2.8.1/4** — Keeps are per Pattern, shipped and custom alike, and survive a reload; a different Pattern shows its own keeps and none of this one's
    - **AC-2.8.1/5** — A Keep is not Pattern content: the Pattern's own arpeggio is unchanged, nothing auto-saves, a shipped Pattern is never prompted for a name, and no export carries it
    - **AC-2.8.1/6** — Nothing clears a Keep but the Composer: cycling on, changing the Key, editing the grid, changing the progression and stopping playback all leave every Keep as it was

- **AC-2.8.2** — Keeping does not interrupt the audition
  - **Given** cycle mode on and the Pattern playing
  - **When** the Composer presses Keep
  - **Then** the fill in force is kept and playback and the cycle continue exactly as they were
  - **Cases**:
    - **AC-2.8.2/1** — Keep is reachable while playing, and pressing it stops, restarts and reorders nothing — the loop counter keeps counting and the cycle keeps its place
    - **AC-2.8.2/2** — The Melody group says how many fills are kept for this Pattern, so the Composer knows when there is something to compose with

---

### User Story 43 - Compose a Chain from kept fills

*Traceability: `US-18.1` — Compose a Chain from kept fills*

**As** the Composer, **I want** to chain the fills I kept into an ordered Chain — each for a number of cycles — over the Pattern's progression, play it end to end, save it under a name and export it as one MIDI file, **so that** a rhythm I like and a progression I like become the bed of a song rather than a loop I listen to.

*(Added 2026-09-13 at the maintainer's request: "one fill may run for, let's say, four bars, and then you tweak it to using a different fill on top of the same progression … I wanna be able to chain the fills into one long set, and I wanna retain that chain and … export it." Decisions taken with the maintainer the same day: the first deliverable is a **Chain** — one Pattern, one progression, a sequence of fills with repeat counts — not a multi-layer arrangement, which they do not want ("I would be building a polyphonic sounding layer for this entire tool. I don't think I wanna go there yet"). The nouns are **Song** and **Chain**; "Arrangement" is not used, and the earlier "multi-section Arrangements" scope exclusion is narrowed accordingly (Assumptions). *(2026-11-12: "Arrangement" is now the name of US-19.11's layered set — a composition with library Patterns sounding under it. A Song is unchanged: one Pattern, one progression, a chain of fills.)* A repeat is one harmonic cycle, the unit AC-2.7.2/1 already defines. A Song records which Pattern each Chain plays over from the first version, so that a later Chain on a different progression — verse to chorus — is a change to what the Compose group offers, not to what a Song is; this version's Compose group keeps every Chain on the Pattern that is open. The progression is set in the Melody group and shown, not edited, in Compose: one place to change it. Compose is a fourth workbench group rather than a mode inside Melody, because a mode is remembered state the musician has to find, and the 2026-09-13 usability review (T272) was about exactly that.)*

**Independent Test**: With three fills kept on a Melodic Pattern under I–IV–V, add two of them to the Chain at 2 and 1 repeats, press Play chain, and assert that the first fill is in force for six passes and the second for three, that the switch happens at a pass boundary with no stop, that the list loops, that Save under a name stores the Chain apart from the Pattern and it is offered again when the Pattern is next opened, that deleting the Pattern is refused naming the Chain, and that Export Chain MIDI writes nine passes in order while the Pattern's own MIDI export is unchanged.

*(Renamed 2026-11-15 at the maintainer's request, T493: what this story called a Section is a **Chain** — the maintainer's first word for it, "chain the fills into one long set" — because Section now names the Composer's saved set of layers (US-19.11). Only the word changed. A stored Song keeps its list under the name `sections`, nothing saved is rewritten, and the dated notes above and below keep the word they were written with.)*

*(Renamed again 2026-11-15 at the maintainer's request, T506: what this story called a **Song** — the Chain once saved under a name — is a Chain too, saved or not, so that Arrangement (the feature the maintainer asked for the same day: Sections and Patterns laid out in sequence) is the only word for a whole piece. Asked what the saved thing should be called, the maintainer chose "Chain". Play song is Play chain, Save as Song is Save as Chain, Export Song MIDI is Export Chain MIDI. Only the words changed: saved Chains stay in the store named `rm.songs.v1` with their `song_` ids, nothing saved is rewritten, and the dated notes above and below keep the word they were written with. The Tag named Song, and the songs the songbook credits, are other things and keep their name. AC-18.1.6 was added in the same change: "When I create a chain I would like for it to be available as a section as well and available in the Composer for me to tweak it. Of course if I tweak it, it is no longer the chain and needs to be renamed", and, of how: "write the Chain itself out as a new pattern that can be opened in Composer so it will always be created as a new pattern.")*

**Acceptance Scenarios**:

- **AC-18.1.1** — The Compose group
  - **Given** a Melodic Pattern with a progression
  - **When** the Composer opens the Compose group
  - **Then** it shows the Pattern's progression, the fills kept for this Pattern as a palette, and the Chain being built
  - **Cases**:
    - **AC-18.1.1/1** — Compose is a fourth workbench group, after Practice, tabbed on mobile with the others, and present only on a Melodic Pattern with a progression
    - **AC-18.1.1/2** — The progression is shown as the chord strip names it and is not editable here; the group says it is set in Melody
    - **AC-18.1.1/3** — The palette lists the kept fills for this Pattern in catalogue order, and says so, naming Keep, when none are kept

- **AC-18.1.2** — Building the Chain
  - **Given** the Compose group with kept fills
  - **When** the Composer taps a fill in the palette
  - **Then** it is appended to the Chain as an entry with a repeat count
  - **Cases**:
    - **AC-18.1.2/1** — Tapping a palette fill appends an entry whose repeats are the cycle Repeats setting at that moment
    - **AC-18.1.2/2** — Each entry's repeats can be set from 1 to 16 in place
    - **AC-18.1.2/3** — An entry can be moved up, moved down and removed; the same fill may appear in the Chain more than once
    - **AC-18.1.2/4** — The Chain is shown as an ordered list naming each fill and its repeats, with the total number of passes it plays, and says when it is empty
    - **AC-18.1.2/5** — Unkeeping a fill leaves every entry that uses it in the Chain; the palette is a shortlist, not the Chain's source of truth

- **AC-18.1.3** — Playing the Chain
  - **Given** a Chain with at least one entry
  - **When** the Composer presses Play chain
  - **Then** the entries play in order, each for its repeats, and the Chain loops
  - **Cases**:
    - **AC-18.1.3/1** — Each entry is in force for its repeats, one repeat being one harmonic cycle, and the next entry takes over from the very next pass with nothing stopped or restarted, the loop counter still counting
    - **AC-18.1.3/2** — After the last entry the first is in force again; the Chain loops until stopped
    - **AC-18.1.3/3** — Every view follows the fill in force exactly as under cycle mode, and the Compose group marks the entry playing
    - **AC-18.1.3/4** — Play chain is unavailable while the Chain is empty, and the ordinary Play is unchanged: it loops the Pattern with its own arpeggio as it always has
    - **AC-18.1.3/5** — Stop returns the Pattern's own arpeggio, exactly as stopping cycle mode does
    - **AC-18.1.3/6** — Play chain and cycle mode are exclusive: starting either ends the other, and neither writes anything into the Pattern
    - **AC-18.1.3/7** — Editing the Chain while it plays — repeats, order, an added or removed entry — takes effect from the next pass without a restart, the entry in force keeping its place where it still exists
  - *(Note 2026-10-31 with US-2.15 (T454): an entry's fill deals every chord, a chord's own fill suspended while the Chain plays, exactly as under cycle mode (/3), and Stop returns the arpeggio and each chord's own fill together (AC-2.15.3/2).)*

- **AC-18.1.4** — Saving a Chain
  - **Given** a Chain with at least one entry
  - **When** the Composer presses Save and gives a name
  - **Then** the Chain is stored under that name, apart from the Pattern, and is offered again whenever the Pattern is open
  - **Cases**:
    - **AC-18.1.4/1** — Save asks for a name, and a Chain is stored with its name, its Pattern and its entries in order; the Compose group lists this Pattern's Chains and choosing one loads it
    - **AC-18.1.4/2** — A saved Chain survives a reload and is listed only on the Pattern it was composed over
    - **AC-18.1.4/3** — A Chain can be renamed and deleted from the Compose group, deletion asking first
    - **AC-18.1.4/4** — Edits to a loaded Chain are not saved until Save is pressed again, which updates it in place; Compose says when the loaded Chain has unsaved changes
    - **AC-18.1.4/5** — Deleting a Pattern that a Chain is composed over is refused with a message naming the Chain or Chains, until they are deleted
    - **AC-18.1.4/6** — A Chain is not Pattern content: saving one changes nothing on the Pattern, auto-saves nothing, prompts a shipped Pattern for no name, and is barred from every Pattern export and submission
    - **AC-18.1.4/7** — Chains are stored separately from Patterns, ratings, added Tags and Keeps, so nothing that happens to those stores can lose a Chain
  - *(Note 2026-11-20 with US-20.1: a Chain an Arrangement uses cannot be deleted while the Arrangement does (AC-20.1.4/5). /3 stands for every other Chain.)*

- **AC-18.1.5** — Exporting a Chain as MIDI
  - **Given** a Chain with at least one entry
  - **When** the Composer presses Export Chain MIDI
  - **Then** one MIDI file holds the Chain end to end, once through
  - **Cases**:
    - **AC-18.1.5/1** — The file holds every entry's passes in order — each entry for its repeats, at the tempo, swing and Key in effect — and nothing more: the Chain once through, not looped
    - **AC-18.1.5/2** — The file is named after the Chain when it has been saved, and after the Pattern otherwise
    - **AC-18.1.5/3** — The Pattern's own MIDI export is unchanged: it carries the Pattern's own arpeggio and never the Chain
    - **AC-18.1.5/4** — Export Chain MIDI is unavailable while the Chain is empty
  - *(Note 2026-11-20 with US-12.5, T527: a Chain's file follows the note-length choice as every MIDI export does; on Staccato it is the file it always was.)*

- **AC-18.1.6** — Writing a Chain out as a Pattern
  - **Given** a Chain with at least one entry
  - **When** the Composer presses Write out as Pattern
  - **Then** a name is asked, and a new Melodic Pattern holding the notes the Chain sounds end to end is saved to the library and opened in the Composer, the Chain and the Pattern it plays over untouched
  - **Cases**:
    - **AC-18.1.6/1** — Write out as Pattern asks a name, pre-filled and unique in the library, and cancelling it changes nothing
    - **AC-18.1.6/2** — The new Pattern holds as stored notes every pass of the Chain in order, each entry for its repeats, one Measure for each Measure of each pass, with no progression and no Register, in the Key, scale, tempo and swing of the Pattern the Chain plays over
    - **AC-18.1.6/3** — The new Pattern is saved to the library as one of the Composer's own and opened in the Composer, and the Chain and the Pattern it plays over are unchanged
    - **AC-18.1.6/4** — A Chain that would need more than 32 Measures is refused with the number it needs, and Write out as Pattern is unavailable while the Chain is empty

### User Story 44 - Place the melody in a register

*Traceability: `US-2.9` — Place the melody in a register*

**As** the Composer, **I want** to put a whole Pattern in a low or high register without re-stamping a single note, **so that** the same progression can be practised as a bass line one day and a keyboard fill the next.

*(Added 2026-09-13. Reported by the maintainer: "I would think the key and the octave should apply to the corresponding chord progression that I pick, but it doesn't seem to be working that way … I'm still hearing the same progression no matter what. And this is where I kinda want to do things like write a bass line versus writing like a keyboard fill." The Key does already apply to everything, because it resolves at play time (AC-2.3.2). The octave stepper never did and was never meant to: it arms what the next stamp gives a Slot (AC-2.2.3), so with a progression and an arpeggio dealing the notes, there is nothing for it to move. What was missing is a Pattern-level register — one setting that places everything the Pattern sounds, stamped Pitches and dealt steps alike, without editing a single stored Pitch.)*

**Independent Test**: Give a Melodic Pattern a progression and an arpeggio, set the Register to Bass, and assert every note sounds two octaves below the same Pattern at Normal, that no stored Pitch changed, and that the Register survives a reload and reaches the MIDI file.

**Acceptance Scenarios**:

- **AC-2.9.1** — The Register is chosen on the pitch strip
  - **Given** a Melodic Pattern open
  - **When** the Composer looks for the Register
  - **Then** the Register picker is on the pitch strip beside the Key and the scale, offering five steps — Bass (−2 octaves), Low (−1), Normal, High (+1) and Lead (+2) — with Normal the value of a Pattern that has never set one
  - **Cases**:
    - **AC-2.9.1/1** — The Register picker renders on the pitch strip beside the Key and scale pickers, offering exactly Bass, Low, Normal, High and Lead, and a Pattern with no stored Register shows Normal
    - **AC-2.9.1/2** — The Register is Pattern content: it is saved with the Pattern and survives a reload
    - **AC-2.9.1/3** — Changing the Register on a shipped Pattern asks for a name first, through the same guarded copy flow a scale change goes through
    - **AC-2.9.1/4** — In Percussive mode there is no Register picker anywhere, the pitch strip included (consistent with AC-2.3.3's treatment of Key)
  - *(Case /4's cross-reference corrected 2026-10-31 (T448): it cited AC-2.1.2, which is the Percussive default; Key's treatment in Percussive mode is AC-2.3.3's.)*

- **AC-2.9.2** — A Register moves every sounding note by whole octaves
  - **Given** a Melodic Pattern, with or without a progression and an arpeggio
  - **When** its Register is other than Normal
  - **Then** every note it sounds moves by that many octaves — a stamped Pitch, a chord tone and an arpeggio's dealt step alike — and nothing stored on any Slot changes
  - **Cases**:
    - **AC-2.9.2/1** — At Low every sounding note is twelve semitones below the same Pattern at Normal, and at High twelve above; Bass and Lead are twenty-four either way
    - **AC-2.9.2/2** — A dealt arpeggio step and a chord-tone Pitch move with the Register exactly as a stamped degree does
    - **AC-2.9.2/3** — Setting a Register rewrites no stored Pitch: every Slot keeps the degree and `octaveOffset` it held, so returning to Normal sounds exactly as it did before
    - **AC-2.9.2/4** — A Slot's own octave and the Register sum to the octave it sounds in, and that sum is held inside the octave range the stepper allows, 1 to 7 (AC-2.2.3) — so a Slot already at octave 7 does not rise past it at Lead, and one at octave 1 does not fall below it at Bass
    - **AC-2.9.2/5** — The MIDI export of a Pattern carries its notes at the Register, since it consumes the one timeline playback does (SC-003)

- **AC-2.9.3** — The grid and the score agree with what sounds
  - **Given** a Melodic Pattern whose Register is other than Normal
  - **When** the Composer looks at a note band or at the sheet music
  - **Then** each names and writes the note at the octave it actually sounds, not the octave stored on the Slot
  - **Cases**:
    - **AC-2.9.3/1** — A note band names the note the Slot sounds at the current Register
    - **AC-2.9.3/2** — The score writes each note at the octave the Register sounds it in

- **AC-2.9.4** — The Register and the octave stepper are different controls
  - **Given** a Melodic Pattern with notes already stamped
  - **When** the Composer steps the octave, and then changes the Register
  - **Then** the stepper changes nothing already on the grid — it arms what the next stamp gives a Slot (AC-2.2.3) — while the Register moves the whole line with no stamp at all
  - **Cases**:
    - **AC-2.9.4/1** — Stepping the octave changes no note already on the grid, and no note that sounds
    - **AC-2.9.4/2** — Changing the Register moves every sounding note without the Composer stamping a Slot

- **AC-2.9.5** — The octave stepper stands down once the Register can move the same note
  - **Given** a Melodic Pattern open
  - **When** the Composer looks at the pitch strip
  - **Then** the Register picker is always present — it moves every sounding note whether or not there is a progression (AC-2.9.2) — while the octave stepper is present only on a Pattern with no progression, since a progression routes every sounding note through the Register and the arpeggio instead, leaving the stepper nothing of its own left to arm
  - **Cases**:
    - **AC-2.9.5/1** — A Pattern with a progression — with or without an arpeggio — shows the Register picker and hides the octave stepper; this holds even with the arpeggio set to None, where the degree chips still stamp fixed notes but always at octave-offset 0, since there is no control on the strip to arm any other octave
    - **AC-2.9.5/2** — A Pattern with no progression shows both the Register picker and the octave stepper: the stepper arms the octave a new stamp gets, and the Register then moves the whole finished line by octaves without re-stamping anything (AC-2.9.4)
    - **AC-2.9.5/3** — Adding a Pattern's first chord hides the octave stepper on that render, leaving the Register in place; removing its last chord brings the stepper back — no reload needed
  - *(Added 2026-09-13, revised the same day. The maintainer, painting individual notes: "the Octave mode doesn't really make any sense... when I'm using a chord progression. I have to use the Register. But when I'm painting individual notes, then I should use the Octaves." First drafted as hiding the Register whenever there was no progression, which contradicted AC-2.9.2 — the Register already, deliberately, moves a plain melody with no progression at all, e.g. to hear it as a bass line without touching a stored Pitch. Asked to reconcile the two, the maintainer confirmed the controls are not redundant even without a progression: the octave stepper decides what octave each new stamp gets while composing, the Register then shifts the whole finished shape as one block, preserving the relative octaves between notes. So only the octave stepper is mode-exclusive; the Register stays on every Melodic Pattern. Mode is read from whether the Pattern has a progression at all (`hasHarmony`), not from the arpeggio alone — chosen because a progression with the arpeggio set to None still resolves every sounding note through the Register, AC-2.9.2, leaving the octave stepper with nothing to move even though the degree chips remain tappable. A fixed note stamped in that state now always lands at octave-offset 0; there was no control left to ask for anything else, and the maintainer confirmed that trade-off directly rather than have the octave stepper reappear for one sub-case.)*

---

### User Story 45 - Cycle through chord progressions while practising

*Traceability: `US-2.10` — Cycle through chord progressions while practising*

**As** the Practicing Musician, **I want** playback to step through the progression catalogue one by one — each one repeated a number of harmonic cycles, on the same Repeats setting Cycle fills already uses — **so that** I can hear a rhythm and its fills against many chord progressions in one run, without stopping to pick each one by hand.

*(Added 2026-09-14 at the maintainer's request, mirroring US-2.7: cycling through fills one by one for practice was already there for the arpeggio catalogue; the same idea against the progression catalogue lets a rhythm be auditioned against I–IV–V, then ii–V–I, then the twelve-bar blues, and on through the whole list, unattended. Decisions taken with the maintainer the same day: Cycle progressions is a second, independent toggle beside Cycle fills — not a merge of the two into one control — because the two catalogues are different things to audition and either may be wanted alone; it shares Cycle fills' existing Repeats count rather than a Repeats box of its own, with both catalogues stepping forward on that same cadence independently of each other when both are on, never coupled into a single combined step; and there is no "kept" or favourite-progressions concept here — Keep (US-2.8) stays a fills-only feature. *(Reversed 2026-10-18 by US-2.12 at the maintainer's request: with 226 progressions the whole catalogue was too long to audition, so each cycle can now step through a list the musician picks. Keep is still fills-only and per Pattern; the cycle list is a separate, app-wide setting.)* Everything US-2.7 already decided about a playback overlay that never touches Pattern data carries over unchanged: nothing here is stored, nothing auto-saves, and a shipped Pattern is never prompted for a name by cycling.)*

**Independent Test**: Turn Cycle progressions on over a Pattern with a progression, with the repeat count at 1, press Play, and assert that the progression in force advances through the catalogue at every harmonic cycle without a restart, that the picker, the note bands, the pitch strip and the score follow it, and that the Pattern's own progression, its auto-save and the MIDI file are untouched. Turn Cycle fills on at the same time and assert each catalogue advances on its own.

**Acceptance Scenarios**:

- **AC-2.10.1** — Progression cycling is a playback setting in the Melody group, independent of Cycle fills
  - **Given** a Melodic Pattern with a progression
  - **When** the Practicing Musician looks at the Melody group
  - **Then** a Cycle progressions toggle sits beside Cycle fills, sharing its Repeats count, and turning it on puts a progression in force without changing the Pattern
  - **Cases**:
    - **AC-2.10.1/1** — A Cycle progressions toggle sits in the fill-cycle row beside Cycle fills, sharing the same Repeats count (1–16, 4 by default) rather than a Repeats box of its own, and is absent, like the progression picker, on a Pattern without a progression
    - **AC-2.10.1/2** — Cycle fills and Cycle progressions are independent controls: either can be on with the other off, both can be on together, and turning one on or off never changes the other's state
    - **AC-2.10.1/3** — Under All, turning progression cycling on puts the Pattern's own progression in force at once and begins the cycle from it — matched from the Pattern's own chords, or the first catalogue entry when they match none
    - **AC-2.10.1/4** — The progression in force is a playback setting: the Pattern's own progression is not changed, nothing auto-saves, and a shipped Pattern is never prompted for a name by cycling
    - **AC-2.10.1/5** — Turning progression cycling off returns the Pattern's own progression, from the next pass while playing and at once otherwise
  - *(Case /3 revised 2026-10-18 with US-2.12 (T394): it now says it describes All. Under My list the cycle begins from the Pattern's own progression when it is listed, and otherwise from the first listed after it (AC-2.12.3/2).)*
  - *(2026-10-18 with US-2.11: the progression put in force by cycling is voiced Closest, as a progression chosen from the catalogue is (AC-2.11.3/7); still an overlay, so /4 holds.)*

- **AC-2.10.2** — Playback steps through the progression catalogue on the shared Repeats cadence
  - **Given** progression cycling on and a Pattern playing
  - **When** the progression in force has played its Repeats count of harmonic cycles
  - **Then** the next progression in the catalogue is in force from the next pass, and playback never stops, restarts or jumps
  - **Cases**:
    - **AC-2.10.2/1** — One repeat is one harmonic cycle of the Pattern's own progression, counted exactly as Cycle fills counts its own; with Cycle fills also on, each catalogue steps forward independently on the shared repeats-count cadence rather than being coupled into one combined step
    - **AC-2.10.2/2** — At the boundary the next progression is in force from the very next pass, the loop counter keeps counting, and nothing stops or restarts
    - **AC-2.10.2/3** — Under All the order is the catalogue's declared order — Three chords and repeats, Pop, Minor, Jazz, Blues, Modal and rock, Classical and folk, Indie and alt, Sus and open chords — wrapping from the last entry back to the first
    - **AC-2.10.2/4** — The picker shows the progression in force, the note bands and the pitch strip follow its chords, and the score shows it — every view follows the progression in force, not the Pattern's own
    - **AC-2.10.2/5** — Changing the shared Repeats count while playing applies without a restart, to whichever of Cycle fills and Cycle progressions is on
    - **AC-2.10.2/6** — Stopping holds the progression in force where it is: every view keeps showing it, the next Play carries the cycle on from it with its repeats counted afresh, and turning progression cycling off is what returns the Pattern's own progression
    - **AC-2.10.2/7** — Choosing a progression in the picker while cycling is the ordinary edit of the Pattern's progression, and the cycle begins again from that choice with its repeats counted afresh; choosing None hands the notes back to the stamped Pitches and turns progression cycling off
    - **AC-2.10.2/8** — While stopped under progression cycling the pinned bar shows a Stop beside Play, and pressing it begins the cycle again where turning progression cycling on would, with progression cycling still on, every view following it and the Pattern's own chords untouched; the one Stop resets Cycle fills and Cycle progressions together, whichever are on
  - *(Cases /3 and /8 revised 2026-10-18 with US-2.12 (T394), as AC-2.7.2/3 and /8 were: /3 describes All, and the second Stop begins again where turning progression cycling on would — under My list, the first listed progression from the Pattern's own (AC-2.12.3/2).)*
  - *(Case /8 added 2026-09-20 (T334) with AC-2.7.2/8, for the same reason and mirroring it as the rest of this Story mirrors US-2.7: once Stop holds the progression in force, a second Stop is the way back to the Pattern's own with the cycle still running. Decided with the maintainer the same day that the one Stop resets both cycles rather than fills alone, so the two toggles keep behaving as one pair.)*
  - *(Case /6 reversed 2026-09-20 (T323), and AC-2.7.2/6 with it, for the same reason and in the same words: Stopping used to return the progression in force to the starting progression. The maintainer asked for it directly — "when I hit stop, so that I can maybe experiment with that progression more, it immediately switches back to the original progression, and then I don't always remember what was the progression on the screen before I hit stop". The app cannot tell whether a Stop means "I like this one" or just "stop", so it should do the thing that discards nothing: hold what was sounding. Nothing is committed by holding it — the progression in force is a playback setting that changes no Pattern data and never prompts a shipped Pattern (AC-2.10.1/4). Editing is still what asks the shipped-Pattern question, and that is the moment the app genuinely does know what the musician wants.)*
  - *(Case /7 added 2026-09-14, discovered while testing this Story: without it, choosing a different progression in the picker while cycling had no visible effect at all — the cycle's overlay immediately substituted the progression in force straight back over the picker's choice, since nothing told the cycle a new choice had been made. Mirroring AC-2.7.2/7 exactly, as the rest of this Story already does, resolves it the same way fills already resolve it. Two further cross-references, kept out of the Case wording above to keep each Case's own criterion distinct from another AC's: Case /1's harmonic-cycle counting is exactly AC-2.7.2/1's for the fill catalogue; Case /3's declared order is AC-2.6.1/1's group listing; and Case /6's "Stopping" carries the same distinction AC-2.7.2/6 draws — a recoverable audio suspension (AC-4.1.6/1) is not stopping and does not reach this Case.)*

- **AC-2.10.3** — The score follows the progression in force and the MIDI file keeps the Pattern's own
  - **Given** progression cycling on
  - **When** the Pattern is shown as Sheet or exported as MIDI
  - **Then** the score's chords are the progression in force, and the MIDI file is the Pattern as saved
  - **Cases**:
    - **AC-2.10.3/1** — While progression cycling is on the score's chord chips, chord names and numerals are the progression in force's; Print / PDF prints the same score
    - **AC-2.10.3/2** — MIDI export carries the Pattern's own progression, never the one in force while cycling: the file is the Pattern's data, and cycling is practice

### User Story 46 - Choose a goal

*Traceability: `US-14.1` — Choose a goal*

**As** the New User, **I want** to say what I came to do — play a rhythm, clap it, put a melody over it, compose one — and be shown only the controls that job needs, with a rhythm at my level handed to me when I ask, **so that** I can practise on the first day without learning the whole cockpit first; **and as** the Composer who built the cockpit, **I want** a Lab that keeps every control on screen and is remembered, **so that** the goals screen costs me nothing.

*(Added 2026-09-20 at the maintainer's request. Their own words: "right now the Rhythm Master is really designed for a power user who really knows a lot of music theory … unless you kind of know how the tool works, it can be pretty confusing"; "it would be useful to have the tool be more task driven … some controls only make sense together, even though everything is kind of shown at once"; "there's so many controls in the cockpit of an airplane. And for me, that's fine because I designed the whole thing, but for a new user they just don't know what the heck to do." Decisions taken with the maintainer the same day: the cockpit stays, as one goal among the others, named **Lab** ("the cockpit should be one of the options, which is like experimenting"), and once chosen it is remembered and the app opens straight into it ("once you're in cockpit mode, it should just remember … you probably want to jump around and do a bunch of different things"); there is always a way back to the goals screen ("there needs to be a way to get back to the original goal list"); the practice goals hand out a rhythm by level or let the musician pick ("it just gives you one based on what level you're at or you actually pick from the library"), the levels being the library's own `Beginner`, `Intermediate` and `Advanced` Tags, which T325 put on every shipped Pattern for exactly this. The seven goals are the Personas table made visible: the practice goals are the Practicing Musician's stories, the compose goals the Composer's. One rule, not a matrix: a goal decides which workbench groups are offered, and never hides a control inside a group — beginner, intermediate and advanced are levels of rhythm, not of interface. *(Revised 2026-09-20, the same day, after the maintainer used it: "the first three goals, as far as I could tell, have all the same controls … you have more controls on the screen than what just that first goal is … I wouldn't want to be able to change accents and things like that when you're in practice mode. You're really just practicing it." The rule above had given every practice goal the whole Practice group and an editable grid and header — the cockpit with two tabs missing. So the practice goals are now **read-only playback** (AC-14.1.5): no workbench, no edit, one panel of only the playback settings that goal is about. Tweaking, accents included, is what the compose goals are for. Four practice goals kept, each with its own panel, chosen by the maintainer over two or one.)* The New User persona, dropped from an earlier draft with the tutorial epic, returns for this story; a step-by-step walkthrough stays out of scope (Assumptions). Help content lives in Lab as a toggle, since Lab is where every control is and so where a description of each is worth having.)*

*(Direction set 2026-10-23, research.md D-018: this story's rule — a goal decides which groups are offered and never hides a control inside a group — is being reversed. A goal becomes a screen that names its own controls inside one shared frame; the four practice goals become one; the Composer (US-19.1) becomes a goal rather than a mode. The criteria below are revised phase by phase as each screen lands, not ahead of it, so that each revision ships with its test; until a criterion is revised it still describes the app as built.)*

*(Revised 2026-10-24, research.md D-018 phase 2 (T410). **A goal is a screen**: every goal opens inside one shared frame (AC-15.1.20) — the pinned bar, a goal strip of the goal's own quick controls, the rhythm band and one work surface — and names its own controls there. The maintainer's reasons, from D-018: "It is like this huge mishmash of different features and then the controls are hidden in different places all of which interrupts flow … we need an inventory of controls and what goals need which controls and then based on the goal we create a tailored view … ideally there is some overall consistency across tailored views so the user is not feeling like they are using 10 different apps." The four practice goals of 2026-09-20 become **one, Practise a rhythm**: they differed only in which settings sat on the panel and which half of the library opened — the maintainer, 2026-10-19, "if so not sure if we need four boxes" — so its rail holds all of those settings and the library shows every rhythm, Percussive and Melodic being ordinary filter chips. The goals screen's groups and order follow storyboard board 1: Hear it and practise it; Make something, as the stages the app grew in — Build a rhythm, Make it melodic, Combine patterns, Play it in; Keep it — Share and tidy up; Everything at once — Lab. In this phase Practise a rhythm and Lab have their screens; the making goals ride along inside the frame with the controls they have today and each gets its own screen in a later phase — Play it in, the Composer as a goal rather than a mode, in phase 6, so until then it opens the Composer and keeps the Practice | Composer switch in its strip. The 2026-09-20 rule — "a goal decides which workbench groups are offered, and never hides a control inside a group" — is reversed, as D-018 records; the 2026-09-20 rule that the practice goal is read-only playback stands.)*

**Independent Test**: On a first launch, assert the goals screen is shown in place of the main panel in board 1's four groups; choose Practise a rhythm and assert the frame shows no tab bar, that Beginner is the level, that Give me one loads a shipped Pattern tagged Beginner other than the one open, and that Pick from the library opens the library filtered to Beginner. Reload and assert the goals screen returns with Practise a rhythm marked. Choose Lab and assert every group, Pattern actions and the family members are offered in its work surface as AC-15.1.7 and AC-15.1.8 describe; reload and assert the app opens straight into Lab; press Goals and assert the screen returns with Lab marked.

**Acceptance Scenarios**:

- **AC-14.1.1** — The goals screen
  - **Given** the app is launched
  - **When** no goal has been chosen, or the remembered goal is not Lab
  - **Then** a goals screen is shown in place of the main panel and the library, naming each goal with a line on what it is for in the four groups of storyboard board 1, and choosing one opens the main panel
  - **Cases**:
    - **AC-14.1.1/1** — On a first launch the goals screen is shown in place of the main panel and the library, and choosing a goal opens the main panel
    - **AC-14.1.1/2** — The screen names every goal with a one-line description, in four groups: Hear it and practise it holds Practise a rhythm; Make something holds Build a rhythm, Make it melodic, Combine patterns and Play it in, numbered as stages; Keep it holds Share and tidy up; Everything at once holds Lab
    - **AC-14.1.1/3** — A Goals control in the pinned bar returns to the goals screen from any goal, Lab included, with the current goal marked
    - **AC-14.1.1/4** — The app opens on the goals screen on every launch unless the remembered goal is Lab, and the remembered goal is marked as current
  - *(Revised 2026-10-24 with T410: Case /2 names board 1's four groups and the seven goals in them, one practice goal where there were four. A goal id remembered from before — `play`, `vocalise`, `groove`, `melody`, `compose-rhythm`, `add-melody` — is read as the goal it became, so nobody's remembered goal is lost.)*

- **AC-14.1.2** — A goal offers its own controls
  - **Given** a goal is chosen
  - **When** the frame is shown
  - **Then** under a making goal the work surface's tab bar offers only the workbench groups that goal is for, the rest absent, and Pattern actions and the family members likewise absent where the goal has no use for them; under Practise a rhythm there is no workbench at all (AC-14.1.5)
  - **Cases**:
    - **AC-14.1.2/1** — The tab bar offers exactly the groups the chosen goal names, in the main panel's fixed order, and the group on screen is the first of them that applies to the Pattern
    - **AC-14.1.2/2** — Practise a rhythm offers no workbench group: the tab bar is absent, and its settings rail stands in the work surface's place
    - **AC-14.1.2/3** — Build a rhythm offers Rhythm and Practice with Pattern actions and the grid's accent brush; Make it melodic offers Melody and Practice with Pattern actions; Combine patterns offers Melody, Practice and Compose with Pattern actions; Share and tidy up offers Practice with Pattern actions and the family members
    - **AC-14.1.2/4** — Pattern actions and the family members are absent under Practise a rhythm
    - **AC-14.1.2/5** — The chosen goal is remembered as an app preference, applied on the next launch, and changes nothing on any Pattern
    - **AC-14.1.2/6** — Choosing Play it in opens the Composer in the work surface, with the Practice | Composer switch in its goal strip to step out of it; on its Practice side it offers what Lab offers, until its own screen lands
  - *(Revised 2026-10-24 with T410, D-018 phase 2: the goals are renamed and regrouped to board 1 — Compose a rhythm is Build a rhythm, Add a melody to it is split into Make it melodic and Combine patterns, Keep and share is Share and tidy up — and each rides along inside the frame with the controls it has today until its own phase draws its screen; /2 and /4 name the one Practise goal; /6 is added for Play it in, which is the Composer as a goal (D-016 reversed) and lands as a screen in phase 6. Nothing a making goal offered on 2026-10-23 is taken away here.)*
  - *(Revised 2026-09-20 with T330: Cases /2 and /3 rewritten — the practice goals no longer offer a Practice group but a read-only panel of their own (AC-14.1.5), and accents are named as Compose a rhythm's. See the story's parenthetical.)*

- **AC-14.1.3** — Lab
  - **Given** Lab is chosen
  - **When** the main panel is shown
  - **Then** every workbench group, Pattern actions and the family members are offered exactly as before goals existed, the app opens straight into Lab on every later launch, and a Help toggle describes the controls
  - **Cases**:
    - **AC-14.1.3/1** — Lab offers every workbench group, Pattern actions and the family members, exactly as the tabbed workbench and the main panel's fixed order already describe
    - **AC-14.1.3/2** — Once Lab is chosen the app opens straight into it on every later launch, until another goal is chosen from the goals screen
    - **AC-14.1.3/3** — A Help toggle in the goal strip, present in Lab alone, puts a ? beside each control in the group on screen and in the pinned bar that pops up its one-line description when tapped, takes the ?s away again, and is remembered
  - *(Revised 2026-10-24 with T410, D-018 phase 2: Lab keeps today's cockpit — the four tabs, Pattern actions, the family members — inside the frame's work surface, under the shared pinned bar and the rhythm band; the maintainer's storyboard, board 10, "Lab keeps today's cockpit, four tabs and all, inside the new frame … It is the one goal that changes nothing in substance." Its Help toggle moves from the goal bar to the goal strip that replaces it (/3); what the ?s describe is unchanged.)*
  - *(Revised 2026-10-03 with T352, from the maintainer the same day: on a Melodic Pattern in Lab "there's a lot of help text on the right panel and it seems to overlap the controls … I'd rather be like pop outs where I click like a … little question mark." The descriptions were laid out as a block at the head of each group and a second block in the pinned bar, which pushed the controls down and, pinned, sat over the content as it scrolled. The toggle stays, so Help is still off by default and one tap away; what it shows is a ? per control instead of the text, and the text is a pop-up that sits over the page until it is dismissed, taking no room while closed. Pop-up style chosen by the maintainer the same day.)*

- **AC-14.1.5** — Practise a rhythm is read-only
  - **Given** Practise a rhythm
  - **When** the frame is shown
  - **Then** nothing on it can write to a Pattern: the grid is looked at and played, the header shows and does not edit, and the goal strip and one settings rail hold only playback settings
  - **Cases**:
    - **AC-14.1.5/1** — Under Practise a rhythm the grid takes no edit: tapping a Slot, a note band or a Time Signature changes nothing and prompts nothing, and the brush line is absent
    - **AC-14.1.5/2** — The header offers no Sound Mode switch, rename, tag editing or Undo; the name, Rating, Tags and meter are shown, and the Rating still works
    - **AC-14.1.5/3** — The workbench tab bar, its groups, Pattern actions and the family members are absent; in their place the goal strip holds Click and Count-in and one settings rail holds the other playback settings, and the library offers no New Pattern
    - **AC-14.1.5/4** — The strip holds Click and Count-in; the rail holds Tempo, Counting and Swing, and on a Melodic rhythm with a chord progression Cycle fills, Cycle progressions and Repeats, without Keep
    - **AC-14.1.5/5** — Every setting in the strip and the rail is a playback setting that writes nothing to the Pattern: a shipped Pattern is never asked for a name under Practise a rhythm, and the Pattern store is unchanged by any of them
  - *(Revised 2026-10-24 with T410, D-018 phase 2: one practice goal in the Playback layout (AC-15.1.20/5), so the four panels of 2026-09-20 become one rail holding every setting they held between them, with Click and Count-in in the goal strip as the storyboard's board 2 draws them. Read-only stands exactly as the maintainer set it on 2026-09-20.)*
  - *(2026-10-18 with US-2.12: the cycling row in Play melodies over it's panel carries what each cycle steps through — All or My list, and Choose (AC-2.12.1/1). Both are playback settings that write nothing to a Pattern, so /5 holds and /4's list of settings is unchanged.)*
  - *(Added 2026-09-20 with T330. Tempo, click, count-in, counting and swing are already app or overlay settings (AC-4.2.4, AC-4.4.6, AC-5.6.1), and fill and progression cycling are practice settings that never touch Pattern data (AC-2.7.1/4, AC-2.10.1/4) — which is exactly why these, and nothing else, can be on a panel that promises to edit nothing.)*

- **AC-14.1.4** — A rhythm at your level
  - **Given** Practise a rhythm
  - **When** the Practicing Musician sets a level and asks for a rhythm
  - **Then** the goal strip offers Beginner, Intermediate, Advanced and Any level; Give me one — the dice — loads a shipped Pattern carrying that level's Tag, or any at Any level, in either Mode; Pick from the library opens the library filtered to it; and Prev and Next step through the same rhythms
  - **Cases**:
    - **AC-14.1.4/1** — The goal strip offers the three levels and Any level under Practise a rhythm alone, Beginner to begin with, and the level is remembered as an app preference
    - **AC-14.1.4/2** — Give me one loads a shipped Pattern carrying the level's Tag other than the one open, Percussive or Melodic, exactly as opening it from the library would
    - **AC-14.1.4/3** — Pick from the library opens the library filtered to the level's Tag alone, and the filter can be changed or cleared as any other, the Mode Tags among them
    - **AC-14.1.4/4** — Give me one draws from the whole level: fed every position in turn it reaches every shipped Pattern at that level and never the one open, and yields nothing when the level has no other
    - **AC-14.1.4/5** — Under Any level the dice draws from every shipped Pattern, whatever its level or Mode, and Pick from the library filters to nothing
    - **AC-14.1.4/6** — Under Practise a rhythm Prev and Next step through the rhythms the dice draws from — the level's Tag, within whatever filter the library already has — in the library's order; under Any level, and under the other goals, they step through the library as filtered, as before
  - *(Revised 2026-10-24 with T410, D-018 phase 2: one Practise goal has no Mode of its own, so the dice, Pick from the library and Prev/Next range over both Modes, and Percussive and Melodic are filter chips in the library like any other Tag — the maintainer's ruling on the storyboard, 2026-10-19. Cases /2, /3, /5 and /6 lose their Mode clauses; /1 names the goal strip, which replaces the goal bar; /4 is unchanged.)*
  - *(Revised 2026-09-20 with T328, from the maintainer the same day: "being able to easily cycle through the different rhythms or also being able to randomly pick rhythms, like having a dice … ideally you can choose whether to do it in the level you set … or you could do it across all levels if you want, just to give yourself a chance to see how hard things might be." Give me one wears the dice and keeps its name; Any level joins the level choice; and Prev/Next, already pinned beside it, are the cycling — narrowed to the level under a practice goal rather than doubled, since two Nexts that disagree about what is next would be worse than one that follows the level set.)*

---

### User Story 47 - Back up and restore the whole library

*Traceability: `US-7.6` — Back up and restore the whole library*

**As** the Composer, **I want** to save everything the app holds for me — my Patterns, Chains, ratings, Tags, Keeps, settings and its bookkeeping — to one file, and to restore the app from that file, **so that** clearing the browser, losing a phone or moving to another device does not cost me my library.

*(Added 2026-10-03 at the maintainer's request: "a backup and restore feature where you can just … store the whole file, like the whole library on a file and then restore it from that file … It should have all the stuff that's in the local storage … whatever you've configured, everything." Decisions taken with the maintainer the same day: Local Metadata is included, which Constitution 3.6.0 permits for this file alone (FR-006); and restore **replaces** — the app afterwards holds exactly what the backup did, after a confirmation — rather than merging, since a restore that half-keeps the current library is not a restore. Shipped Patterns are not copied: they ship with the app, and what the musician added to them lives in the overlays, which are. The file is local and the musician's own; nothing is sent anywhere (Principle V).)*

**Independent Test**: With a custom Pattern, a rating on a shipped Pattern, a Chain, a Section, a changed setting and a submission mark stored, press Back up library and assert one JSON file downloads holding all six stores as stored. Change the library, choose Restore library with that file, confirm, and assert the app reloads holding exactly the backed-up library and nothing from after it. Choose a file that is not a backup and assert a message says so and nothing changed.

**Acceptance Scenarios**:

- **AC-7.6.1** — Back up writes the whole library to one file
  - **Given** a library with custom Patterns, Chains, ratings, added Tags and Keeps, settings and Local Metadata
  - **When** the Composer presses Back up library
  - **Then** one JSON file downloads holding every store the app keeps, exactly as stored, naming its format and carrying a `schemaVersion`; nothing in the app changes
  - **Cases**:
    - **AC-7.6.1/1** — A Back up library control in the library panel, offered under every goal, downloads one JSON file named for the day it was made
    - **AC-7.6.1/2** — The file holds every store the app keeps — Patterns, overlays, Chains, Sections, Arrangements, settings and Local Metadata — each exactly as stored, and a store never written is absent
    - **AC-7.6.1/3** — The file names its format and carries its own schemaVersion and the time it was made
    - **AC-7.6.1/4** — Shipped Patterns are not in the file; the ratings, added Tags and Keeps on them are, in the overlays
  - *(/2 revised 2026-11-20 with US-20.1, T519: Arrangements, `rm.arrangements.v2`, joined the stores it names. The store is not `rm.arrangements.v1`: that key is where Sections were kept while they were called Arrangements, and whatever is found under it is still moved into Sections (AC-19.11.4/8).)*
  - *(Revised 2026-11-12 with US-19.11: /2 listed the stores by name, and Arrangements, `rm.arrangements.v1`, joined them; the backup copies every store, so the list names it. Nothing else in the criterion changed.)*

- **AC-7.6.2** — Restore replaces the library with the file's
  - **Given** a backup file
  - **When** the Composer chooses Restore library, picks the file and confirms
  - **Then** every store is replaced by the file's, a store the file lacks is cleared, and the app reopens holding exactly the backed-up library
  - **Cases**:
    - **AC-7.6.2/1** — A Restore library control beside Back up library opens a file picker; once a file is picked, a prompt says the current library will be replaced, and Cancel changes nothing
    - **AC-7.6.2/2** — Confirmed, every store in the file is written and every store the file lacks is cleared, so the stores afterwards are exactly the backup's
    - **AC-7.6.2/3** — After restoring, the app shows the backed-up library — its custom Patterns, ratings, Chains and settings — and nothing added since the backup
    - **AC-7.6.2/4** — Backing up and restoring round-trips: a backup restored into an emptied app gives back every store unchanged

- **AC-7.6.3** — A file that cannot be restored changes nothing
  - **Given** a file that is not a usable backup
  - **When** the Composer picks it to restore
  - **Then** it is refused with a message saying why, before anything is written, and every store is as it was
  - **Cases**:
    - **AC-7.6.3/1** — A file that is not JSON, or not a Rhythm Master backup, is refused with a message and leaves the library as it was
    - **AC-7.6.3/2** — A backup, or any store in it, at a schemaVersion newer than this build understands is refused rather than downgraded, and nothing is written
    - **AC-7.6.3/3** — A backup with a malformed store — Patterns or Chains not a list, an entry without an id, two entries sharing one, an unknown store — is refused and nothing is written

### User Story 48 - Voice each chord

*Traceability: `US-2.11` — Voice each chord*

**As** the Composer, **I want** to choose which member of each chord sits in the bass — by hand, chord by chord, or all at once by a voicing shape — **so that** a progression moves the way a player's hand does, with close voicings and a bass line that rises or falls, rather than every chord jumping to its root.

*(Added 2026-10-18 at the maintainer's request: "I'm assuming right now you're using always a root position for every chord, and that doesn't necessarily work … I want to be able to pick the inversion to use for every single chord … every chord may have a different number of inversions … I could play just a C major chord, and there would be only three inversions of that, but a C7 might have a fourth note … we should be able to pick what the root is of every chord as well, so you could have slash chords … there are patterns for how we use inversions, common musical practices … you pick something that's close, or you pick a shape, ascending or descending." Decisions taken with the maintainer the same day: the bass is limited to the chord's own members, so a slash chord here is an inversion and a chord offers as many basses as it has members; one Bass picker per chord is the inversion control — with E in the bass of C, G and then C follow above it by construction; Closest is the default for every catalogue progression, and the shipped library is re-voiced Closest as a data change; saved custom Patterns are left exactly as they are, a chord naming no bass being root position, so nothing in anyone's browser is rewritten; chord names take the plain slash form, C/E, and numerals name the member in the bass, I/3. The app never sounds a block chord — a chord is heard one note at a time through a fill — so what an inversion changes is where the chord's members sit, and so what the fill deals and in what order.)*

**Independent Test**: Give a Pattern I–IV–V, put the V over its 3rd, and assert that the chord reads G/B, that Ascending deals B D G′ under it, that the bass survives a reload, and that choosing Closest voices the three chords C, F/C, G/D.

**Acceptance Scenarios**:

- **AC-2.11.1** — Each chord's bass is chosen from its own members
  - **Given** a Pattern with a progression
  - **When** the Composer opens a chord's Bass picker in the chord editor
  - **Then** it offers that chord's own members and no other note, as many as the chord has, and choosing one puts it in the bass and names the chord accordingly
  - **Cases**:
    - **AC-2.11.1/1** — The Bass picker lists the chord's members by note name, the root first and as many as the chord has: C major offers C, E and G; C7 offers C, E, G and B♭; C9 offers C, E, G, B♭ and D
    - **AC-2.11.1/2** — Choosing a bass changes that chord alone, and its name takes the slash form: I–IV–V in C with the V over its 3rd reads C, F, G/B
    - **AC-2.11.1/3** — A chord over its root is named without a slash and its numeral is unchanged; an inverted chord's numeral names the member in the bass: G/B reads V/3 and C7 over its 7th reads I7/7
    - **AC-2.11.1/4** — Changing a chord's root or quality keeps its bass member where the new chord has one, and returns it to the root otherwise: Cmaj7 over its 7th made a triad sits over C, and G/B moved to A sits over C♯
    - **AC-2.11.1/5** — Choosing a bass on a shipped Pattern goes through the naming prompt, as the Key does
  - *(2026-10-31 with US-2.16: a member left out of the chord is not among the members /1 offers, and striking the member in the bass returns the chord to its root as /4 does for a quality change, AC-2.16.1/5. The members a chord has are its quality's less those struck, everywhere in this story.)*

- **AC-2.11.2** — A chord sounds from its bass upward
  - **Given** a chord with a bass chosen
  - **When** a role resolves through it — a fill's dealt step or a stored chord-tone Pitch
  - **Then** the bass sits in the armed octave and the other members stack above it in the chord's own order, the members below the bass lifted an octave, so every reading of the chord agrees
  - **Cases**:
    - **AC-2.11.2/1** — The members below the bass are lifted an octave, keeping the chord's order: under C/E at octave 4 the 3rd sounds E4, the 5th G4 and the Root C5; under C7/B♭ the 7th sounds B♭4, the Root C5, the 3rd E5 and the 5th G5
    - **AC-2.11.2/2** — The bass sits in the armed octave whatever the chord's root: in C at octave 4, G/D sounds D4, G4 and B4, and G/B sounds B4, D5 and G5
    - **AC-2.11.2/3** — A fill deals the stack from the bass up, each step keeping its role's name: Ascending over C/E sounds E G C′ as 3rd, 5th, Root; Descending C′ G E; Alberti E C′ G C′; Root only E; Up to the octave E G C′ E′; Travis picking E G′ C′ E′
    - **AC-2.11.2/4** — A stored chord-tone Pitch resolves through the same stack as a fill, in playback, on the score and in the MIDI file alike: a Root under C/E sounds C5
    - **AC-2.11.2/5** — Drones and scale walks are unmoved by the bass: Chord root drone over C/E still sounds the chord's root C′ between the stack's notes, and Scale up still starts on C
    - **AC-2.11.2/6** — A chord with no bass chosen sounds as it always has — its root in the armed octave, the members above — so a Pattern saved before voicings existed is unchanged
    - **AC-2.11.2/7** — The armed octave is the same C-to-B octave in every Key, for the bass and for the shapes that choose it: in G at octave 4, Bm/F♯ sounds F♯4 B4 D5 and D/F♯ sounds F♯4 A4 D5, and Closest measures each candidate where it would sound in that octave
  - *(/7 added 2026-11-01 with AC-2.6.4/7: the armed octave is the octave its number names, not the octave up from the tonic. A Voicing shape measures its candidates there too, so Closest no longer prefers a stack a seventh above the chord before to one a step below it; the shipped library is re-voiced accordingly, and a saved Pattern keeps the basses it has, reading as Custom where the shape would now choose otherwise.)*

- **AC-2.11.3** — A voicing shape chooses every chord's bass at once
  - **Given** a Pattern with a progression
  - **When** the Composer chooses a Voicing
  - **Then** every chord's bass is set by that shape, the first chord always over its root; and a progression newly chosen from the catalogue, or put in force by progression cycling, is voiced Closest without being asked
  - **Cases**:
    - **AC-2.11.3/1** — The Voicing picker offers Root position, Closest, Rising bass, Falling bass and Rising then falling, and names the shape the chords match, or Custom when they match none
    - **AC-2.11.3/2** — Root position puts every chord over its root
    - **AC-2.11.3/3** — Closest keeps the first chord over its root and gives each chord after it the bass under which its notes move least from the chord before: I–IV–V in C voices C, F/C, G/D and I–V–vi–IV voices C, G/D, Am/E, F
    - **AC-2.11.3/4** — Rising bass gives each chord the lowest bass above the one before, starting again from the bottom of the octave when none is higher, and Falling bass the mirror: I–V–vi–IV in C rises C, G/D, Am/E, F and falls C, G/B, Am, F
    - **AC-2.11.3/5** — Rising then falling rises to the middle chord and falls after it: I–V–vi–IV in C voices C, G/D, Am/E, F/C
    - **AC-2.11.3/6** — Choosing a shape re-voices every chord at once, and a bass chosen by hand afterwards turns the picker to Custom
    - **AC-2.11.3/7** — Choosing a catalogue progression voices it Closest, and progression cycling puts each catalogue entry in force voiced Closest
    - **AC-2.11.3/8** — Choosing a Voicing on a shipped Pattern goes through the naming prompt, as the Key does

- **AC-2.11.4** — A bass travels with the Pattern, and nothing already saved is rewritten
  - **Given** a chord with a bass chosen
  - **When** the Pattern is saved, reopened, compared for duplication or shipped
  - **Then** the bass travels as the chord's own data, and a Pattern whose chords name no bass is in root position exactly as it was before voicings existed
  - **Cases**:
    - **AC-2.11.4/1** — A chord's bass is saved with the Pattern and is there after a reload
    - **AC-2.11.4/2** — A saved Pattern whose chords name no bass loads in root position with nothing rewritten: no migration runs and the stores keep their schemaVersion
    - **AC-2.11.4/3** — Two Patterns alike but for one chord's bass are not duplicates
    - **AC-2.11.4/4** — Every shipped Pattern with a progression is voiced Closest in the library file


---

### User Story 49 - Read the score with note names and colours

*Traceability: `US-12.3` — Read the score with note names and colours*

**As** the Practicing Musician, **I want** the melodic score to name each note above its head and to colour the notes of each degree alike, switched on when I want the help and off when I want plain notation, **so that** I can find a note on my instrument from the page and see the shape of a melody — where it returns to the tonic, where it leaves the scale — at a glance.

*(Added 2026-10-18 at the maintainer's request: "when i am in sheet music mode for a melodic pattern i want additional visual aids for sheet music. first - i want note labels for each note and i also want notes that are the same value to be colour coded. you can use the colour coding scheme that is in fret-navigator. for notes that are out of key you will need to choose different colours that are not in the scheme. the ability to have additional visual aids should be a toggle setting only when i am displaying melodic sheet music." Decisions taken with the maintainer the same day: the name is the note's — E♭, as the pitch strip spells it — not its degree; it sits above the note; a degree outside the scale has a colour of its own, from a second set none of whose colours is in the scheme; one toggle covers both aids; and the change lands Auto. The scheme colours by degree above the root, as fret-navigator does, so the tonic is one colour in every Key. research.md D-015 holds the two palettes and why the second set is tints ringed in black.)*

**Independent Test**: Show a Melodic Pattern in C Ionian as Sheet with notes on 1, 3, 5 and ♭2, turn Note aids on, and assert that every note carries its name above it, that both 1s share one fill and the 3 another, that the ♭2 is filled from the second set with its name on a tinted ground, that the toggle is absent for a Percussive Pattern and in Grid, and that turning it off leaves the plain score.

**Acceptance Scenarios**:

- **AC-12.3.1** — Note aids are a toggle of the melodic score alone
  - **Given** a Pattern shown as Sheet
  - **When** the Practicing Musician looks for the Note aids control
  - **Then** it is there for a Melodic Pattern and nowhere else, its choice is remembered, and off it changes nothing
  - **Cases**:
    - **AC-12.3.1/1** — A Note aids toggle sits with the Grid | Sheet toggle and Print / PDF, shown only while Sheet is showing a Melodic Pattern; it is hidden while Grid is showing and hidden for a Percussive Pattern
    - **AC-12.3.1/2** — The choice is remembered as an app preference across loads, and a first load has it off
    - **AC-12.3.1/3** — With Note aids off the score is written as it was before this story: every notehead in the staff's black and no note names
    - **AC-12.3.1/4** — Switching a Melodic Pattern to Percussive while Note aids is on hides the toggle and writes the plain rhythm staff; the preference is kept, and switching back to Melodic shows the aids again

- **AC-12.3.2** — Every note is named above its head
  - **Given** a Melodic Pattern shown as Sheet with Note aids on
  - **When** the notes are written
  - **Then** each carries its name above it, and nothing else on the page moves
  - **Cases**:
    - **AC-12.3.2/1** — Every note carries its name above it, spelled as the pitch strip spells it: ♭3 in C reads E♭, 3 in D♭ reads F, ♯4 in C reads F♯
    - **AC-12.3.2/2** — The name sits above the note's stem end, beam or accent mark, whichever is highest, and above its tuplet numeral; the staff, counting labels and chord names are where they were without it
    - **AC-12.3.2/3** — The second note of a tie carries no name, as it is the same note held; a rest carries no name
    - **AC-12.3.2/4** — A note's name is written in the same colour as its notehead

- **AC-12.3.3** — Notes of one degree share one colour
  - **Given** a Melodic Pattern shown as Sheet with Note aids on
  - **When** the noteheads are filled
  - **Then** every note of one degree above the Key is filled alike, in any octave, from a fixed scheme for the scale's degrees and from a second set for degrees outside it
  - **Cases**:
    - **AC-12.3.3/1** — A note's notehead and name take the colour of its degree above the Key, so every 1 in a Pattern is one colour and every 5 another whatever the octave; the colour follows the degree, not the letter, so 1 in C and 1 in E♭ are one colour
    - **AC-12.3.3/2** — A degree in the Pattern's scale takes its colour from the twelve-colour degree scheme of the maintainer's fret-navigator: 1 `#c62828`, ♭2 `#b3541e`, 2 `#8a6d00`, ♭3 `#66790a`, 3 `#2e7d32`, 4 `#00795c`, ♯4/♭5 `#00707e`, 5 `#0b69b7`, ♭6 `#3f51b5`, 6 `#673ab7`, ♭7 `#8e24aa`, 7 `#c2185b`
    - **AC-12.3.3/3** — A degree outside the Pattern's scale takes its colour from a second set of twelve, none of which is in the scheme — 1 `#ff8a80`, ♭2 `#ffab40`, 2 `#ffe57f`, ♭3 `#ccff90`, 3 `#a5d6a7`, 4 `#80cbc4`, ♯4/♭5 `#84ffff`, 5 `#82b1ff`, ♭6 `#9fa8da`, 6 `#b39ddb`, ♭7 `#ea80fc`, 7 `#f48fb1` — with its notehead ringed in the staff's black and its name on a ground of the same tint; so ♭2 in C Ionian is coloured from the second set and ♭3 in C Aeolian from the scheme
    - **AC-12.3.3/4** — The second note of a tie takes the colour of the note it holds
    - **AC-12.3.3/5** — While playing, the current note's mark (AC-12.2.9) shows over its colour, so the position is never lost among the colours

- **AC-12.3.4** — The aids print as they show
  - **Given** a Melodic Pattern shown as Sheet
  - **When** the Practicing Musician chooses Print / PDF
  - **Then** the printed score carries exactly the aids the screen shows
  - **Cases**:
    - **AC-12.3.4/1** — With Note aids on, the printed page carries every note's name and colour as the screen does
    - **AC-12.3.4/2** — With Note aids off, the printed page carries neither

---

### User Story 50 - Compose on an instrument

*Traceability: `US-19.1` — Compose on an instrument*

**As** the Composer, **I want** a Composer mode of its own, where a rhythm from the library sits under a guitar fretboard or a piano keyboard, **so that** I can write a melody by playing it onto the rhythm, note by note, on the instrument I think in — rather than arming degrees on a strip and stamping them.

*(Added 2026-10-18 at the maintainer's request: "what we can do right now is individually pick notes and paint them on the rhythm pattern, or I can pick a chord progression and a fill pattern … but these are still a bit awkward and I want a guitar composer view and a piano composer view … the first thing the user must do is pick a rhythm from the library." Decisions taken with the maintainer the same day: the Composer is a separate mode beside Practice rather than a fifth workbench tab, because the fretboard or keyboard would otherwise compete with the grid for the one panel; the guitar sounds as fret-navigator's does — the FluidR3 steel-string samples, reinstated for this one voice (US-19.7, Constitution 3.7.0) — and the piano is the melodic voice the app already has; which instrument is shown is a Composer setting and never travels with the saved Pattern; a composition is saved by hand the first time, once every syllable has a note, and auto-saves on every change after that while it stays complete (US-19.9). The maintainer added, the same day: tapping the instrument sounds the note at any time — at rest, while recording, while the melody plays — and playback in this mode is a story of its own (US-19.6). US-18.1's Compose group — sequencing kept fills into a Chain — keeps its name and its tab; this epic is the Composer, the view, and its stories say which they mean.)*

**Independent Test**: With a percussive Pattern open, switch to Composer and assert that Pattern is offered by name, decline and assert the empty state with the library opened, open a Pattern from the library, assert the instrument view, record bar and composing grid stand in for the Pattern pane and workbench, switch Guitar to Piano and back and assert no note changes, switch back to Practice and assert the panes return unchanged.

**Acceptance Scenarios**:

- **AC-19.1.1** — The Composer is a mode of its own, beside Practice
  - **Given** Lab, at any viewport width
  - **When** the Composer looks at the pinned bar
  - **Then** a Practice | Composer | Arrange switch sits in it, and choosing Composer puts the Composer's own panel — the instrument view, the record bar, the composing grid and the Composer's controls — in place of the Pattern pane and the workbench, the library sidebar and its toggle staying where they are; choosing Practice puts the panes back exactly as they were
  - **Cases**:
    - **AC-19.1.1/1** — A Practice | Composer | Arrange switch sits in the pinned bar at every width, marking the mode in force, and is absent under a practice goal
    - **AC-19.1.1/2** — Choosing Composer shows the Composer's panel — instrument view, record bar, composing grid, controls — in place of the Pattern pane and the workbench, while the library sidebar and its toggle stay
    - **AC-19.1.1/3** — Choosing Practice shows the Pattern pane and the workbench again, with the open Pattern as it was
    - **AC-19.1.1/4** — The mode is a within-session position, not a stored preference: a reload opens in Practice
  - *(/1 and the Then revised 2026-11-20 with US-20.1, T519: the switch gained a third mode, Arrange, which has its own panel as the Composer has (AC-20.1.1). What Practice and Composer do is unchanged.)*
  - *(Clarified 2026-11-01 (T464) on /3, from the maintainer's Pattern — Em7(no3), Em7(no3), Bm/F♯ in G, with Leap up and step home on the Bm: the 7th that only the Em7 chords have was sorted into Bm's stack beside the 5th it falls back to (AC-2.6.4/2) and took the stack's second position, so every positional fill read the wrong members — F♯ B F♯ F♯ instead of F♯ D B F♯, and Alberti F♯ B F♯ B. The stack a fill deals is the chord's own members from the bass up; a role of the fullest chord that this chord never had is dealt no step at all (AC-2.6.6/5 and AC-2.16.2/1 as revised the same day). Root-position triads were unaffected only because the fallback happened to sort behind the member it fell to.)*
  - *(Clarified 2026-10-24 with T410, D-018 phase 2: the switch sits in the goal strip, the pinned bar's second row, under every goal but Practise a rhythm (AC-15.1.20/2); "the Pattern pane and the workbench" are the frame's rhythm band and work surface (AC-15.1.20/4), which the Composer's panel still stands in for. The mode goes altogether when Play it in becomes the Composer's own screen in phase 6 (AC-14.1.2/6); until then this criterion describes the app as built.)*

- **AC-19.1.2** — The Composer starts from the Pattern already open, or one chosen in the library
  - **Given** the Composer mode entered — by the switch, or by choosing Play it in (AC-14.1.2/6)
  - **When** the Composer looks at the panel
  - **Then** the Pattern open in Practice is offered as the composition through US-19.8's own rules — an owned melody opened for editing directly, with no ask; every other kind through its naming prompt — so a rhythm just practised is composed on without choosing it again; declining the prompt leaves the Composer empty, the library opened to choose from, Record and Save disabled; a composition already made from the open Pattern is simply kept; and opening a Pattern from the library while in Composer loads it into the Composer (US-19.8) rather than into Practice
  - *(Revised 2026-10-24: entering the Composer used to start empty, demanding a library pick every time. The maintainer: "sometimes i practice a pattern and then want to switch to composer … I think it should maintain that pattern." The loading rules are unchanged — they are US-19.8's, applied to the open Pattern on entry: a melody edits directly where owned and copies under a name where shipped (US-7.3), a percussive one becomes a new composition, a progression is baked. The old /1 — the empty state with the library opened — survives as the declined prompt's outcome, /3.)*
  - **Cases**:
    - **AC-19.1.2/1** — Entering the Composer opens the Pattern open in Practice as the composition: an owned melody directly, as a saved composition with no ask
    - **AC-19.1.2/2** — A percussive, progression-carrying or shipped Pattern open in Practice is offered through its US-19.8 naming prompt on entry, exactly as if opened from the library
    - **AC-19.1.2/3** — Declining the prompt leaves no composition: the grid's place shows a prompt to choose a rhythm from the library, the library is opened, and Record and Save are disabled
    - **AC-19.1.2/4** — Re-entering the Composer while the composition is the open Pattern keeps it: no prompt, no reload
    - **AC-19.1.2/5** — Opening a library Pattern while in Composer loads it into the Composer, and the Pattern open in Practice is left alone until a composition is saved

- **AC-19.1.3** — An instrument for the part on screen, switched at any time
  - **Given** the Composer mode
  - **When** the Composer looks at the record bar
  - **Then** an instrument switch chooses the instrument of the part on screen — its voice, and with it the instrument view: the fretboard for Guitar and Electric guitar, the keyboard for every other (AC-19.12.1) — Guitar on first use; switching never changes a note of the composition; and the choice is remembered across reloads
  - *(Title, Then, /1 and /2 revised 2026-11-15 with US-19.12. It read "Guitar or piano, switched at any time": a two-way switch that chose a view and, by the view, a voice. The switch now chooses among seven instruments and the view follows the instrument.)*
  - **Cases**:
    - **AC-19.1.3/1** — An instrument switch sits in the record bar offering Piano, Synth, Guitar, Electric guitar, Bass, Sax, Trumpet, Flute and Drums, Guitar in force on first use
    - **AC-19.1.3/2** — Switching between a fretboard instrument and a keyboard instrument shows the other instrument view, and no switch changes a recorded note
    - **AC-19.1.3/3** — The instrument chosen is remembered in `rm.settings.v1` and is in force after a reload

- **AC-19.1.4** — Leaving the Composer with unsaved work asks first
  - **Given** a composition holding work that is not in the library — never saved, or saved and since given a syllable without a note
  - **When** the Composer chooses Practice, or opens another Pattern from the library
  - **Then** a confirmation names what would be lost, and cancelling it leaves the composition open while confirming discards it
  - **Cases**:
    - **AC-19.1.4/1** — Choosing Practice, or opening another library Pattern, with unsaved work puts up a confirmation naming the unsaved composition
    - **AC-19.1.4/2** — Cancelling keeps the composition open and the mode unchanged; confirming discards the unsaved work and proceeds
    - **AC-19.1.4/3** — With nothing unsaved — no composition, or a saved composition with every syllable pitched — no confirmation is asked

---

### User Story 51 - The guitar view

*Traceability: `US-19.2` — The guitar view*

**As** the Composer, **I want** the fretboard I know from fret-navigator inside the Composer — standard tuning, absolute fret numbers, the notes of the key coloured by degree — with the scale root, scale, label mode, capo and visible frets to hand, **so that** the melody I record is the one I would play, found where I would find it on the neck.

*(Added 2026-10-18. The maintainer asked for "the guitar fretboard view we have in the fret-navigator app … a subset of controls: scale root, scale mode, label mode, capo, visible frets. Some controls will be fixed and you don't need to show these controls: tuning = standard, fret reference = absolute. The fret labels should also be colour coded just like in the fret-navigator app." The board's geometry and its twelve degree-role colours are ported from fret-navigator (research.md D-016); its names and degrees are spelled by this app's own `core/pitch.js` and `core/scales.js`, so the fretboard and the composing grid can never disagree about what a note is called.)*

**Independent Test**: In Guitar view, assert six strings and frets 0–24 with the inlay dots at the marker frets, that every in-scale note carries its degree-role colour and the root its ring, set a capo at 3 and assert frets 0–2 are muted and the lower bound of the visible range follows, narrow the visible frets to 5–12 and assert the board redraws to that range, and tap a fret at rest and during playback and assert it sounds.

**Acceptance Scenarios**:

- **AC-19.2.1** — The fretboard is fret-navigator's, fixed to standard tuning and absolute fret numbers
  - **Given** the Composer in Guitar view
  - **When** the fretboard is shown
  - **Then** it is the fret-navigator board — six strings, high E on top, an open-string column and frets 1–24, the nut, fret wires, inlay dots at the marker frets and fret numbers above and below them — in standard tuning with no tuning control, and numbered by physical fret with no fret-reference control
  - **Cases**:
    - **AC-19.2.1/1** — Six strings, high E at the top and low E at the bottom, an open-string column and frets 1 to 24, with single inlay dots at frets 3, 5, 7, 9, 15, 17, 19 and 21 and double dots at 12 and 24
    - **AC-19.2.1/2** — The strings sound standard tuning — E4 B3 G3 D3 A2 E2 from the top — and no tuning control is shown
    - **AC-19.2.1/3** — Fret numbers and note names are always absolute: fret 5 is fret 5 whatever the capo, and no fret-reference control is shown

- **AC-19.2.2** — The guitar controls: scale root, scale, label mode, capo and visible frets
  - **Given** the Composer in Guitar view
  - **When** the Composer looks for the fretboard's controls
  - **Then** the scale root and scale are the composition's own Key and scale, the label mode chooses what in-scale notes are labelled with, the capo mutes the frets below it and draws its bar, and the visible frets bound the range the board redraws to
  - **Cases**:
    - **AC-19.2.2/1** — The scale root picker offers the twelve Keys and the scale picker the scale catalogue, and choosing either sets the composition's Key or scale — the same values the saved Pattern carries
    - **AC-19.2.2/2** — The label mode offers Notes, Degrees and Intervals: an in-scale note is labelled with its note name, its scale degree or its interval from the root accordingly, and an out-of-scale note always with its name
    - **AC-19.2.2/3** — The capo takes 0 to 12: the frets below it are drawn muted and are inert, a capo bar is drawn at the end of the capo fret's cell, distinct from the nut, and the lower bound of the visible frets follows the capo up
    - **AC-19.2.2/4** — The visible frets are a lower and an upper bound, 0 to 24, and the board redraws to the range at its full width, so fewer frets are wider
    - **AC-19.2.2/5** — The label mode, capo and visible frets are remembered in `rm.settings.v1` and are in force after a reload

- **AC-19.2.3** — Notes are colour-coded by scale degree, as in fret-navigator
  - **Given** a composition with a Key and scale, in Guitar view
  - **When** the Composer reads the board
  - **Then** every in-scale note is filled with the degree-role colour of its semitone from the root — the twelve fret-navigator colours — with the root ringed, an out-of-scale note is a plain label with no marker, and changing the Key or scale recolours every note at once
  - **Cases**:
    - **AC-19.2.3/1** — An in-scale note is filled with the degree-role colour of its semitone above the root, one colour per chromatic degree, and the root carries its ring
    - **AC-19.2.3/2** — An out-of-scale note is a plain label with no marker behind it
    - **AC-19.2.3/3** — Changing the Key or the scale recolours and relabels every note at once, with nothing stored on the Pattern beyond the Key and scale themselves

- **AC-19.2.4** — Tapping a fret sounds its note at any time
  - **Given** the Composer in Guitar view, at rest, while the composition plays, or while recording
  - **When** the Composer taps a playable fret
  - **Then** that fret's note sounds with the guitar voice, whatever else is going on; a fret muted by the capo is inert
  - **Cases**:
    - **AC-19.2.4/1** — A tap on a playable fret sounds that note with the guitar voice at rest, while the composition plays, and while recording
    - **AC-19.2.4/2** — A fret below the capo is inert: no sound, no note recorded

---

### User Story 52 - The piano view

*Traceability: `US-19.3` — The piano view*

**As** the Composer, **I want** a piano keyboard in the Composer, sized by how many keys I want around middle C and coloured by scale degree like the fretboard, **so that** a melody I think of on the keys can be played onto the rhythm the same way.

*(Added 2026-10-18. The maintainer asked for "a similar piano composer view … you will be able to show the number of keys and the number of keys will be relative to middle C (unless that does not work math wise). If you need to use two rows of keys to make this fit for 88-key keyboards that is fine … colour code the keys based on the scale and key just like we do in fret-navigator." Where a count cannot be centred on middle C — 37, 61, 76 and 88 keys — it takes the range such a keyboard actually has.)*

**Independent Test**: In Piano view at 49 keys, assert the keyboard runs C2 to C6 with middle C marked, that every in-scale key carries its degree-role colour, switch to 88 keys in a narrow panel and assert two rows split at C4 with no sideways scroll, and tap a key at rest and during playback and assert it sounds.

**Acceptance Scenarios**:

- **AC-19.3.1** — A keyboard sized by key count around middle C
  - **Given** the Composer in Piano view
  - **When** the Composer chooses a key count
  - **Then** the keyboard shows that many keys over the range such a keyboard has — centred on middle C where the count allows — with middle C marked, and the count is remembered
  - **Cases**:
    - **AC-19.3.1/1** — The key count control offers 25, 37, 49, 61, 76 and 88 keys, 49 on first use
    - **AC-19.3.1/2** — Each count spans its range: 25 keys C3–C5 and 49 keys C2–C6, centred on middle C; 37 keys C3–C6, 61 keys C2–C7, 76 keys E1–G7 and 88 keys A0–C8, as such keyboards are built; every range contains middle C, which is marked C4
    - **AC-19.3.1/3** — The key count is remembered in `rm.settings.v1` and is in force after a reload

- **AC-19.3.2** — Two rows when the keys do not fit
  - **Given** a key count whose white keys would be narrower than 18 CSS pixels in the panel's width
  - **When** the keyboard is laid out
  - **Then** it splits into two rows at the C nearest its middle, the lower half above the upper, each row keeping its black keys in place, and the panel never scrolls sideways
  - **Cases**:
    - **AC-19.3.2/1** — When one row would make a white key narrower than 18 CSS pixels, the keyboard is laid out as two rows, split at the C nearest the middle of the range, the lower half in the upper row
    - **AC-19.3.2/2** — Each row keeps its black keys between the white keys they belong to, and the keyboard never scrolls sideways at any width

- **AC-19.3.3** — Keys are colour-coded by scale degree, as the fretboard is
  - **Given** a composition with a Key and scale, in Piano view
  - **When** the Composer reads the keyboard
  - **Then** every in-scale key, white or black, is filled with its degree-role colour and labelled by the label mode, the root marked, out-of-scale keys stay plain white and black with only the Cs named, and the scale root, scale and label mode are the very controls the guitar view uses
  - **Cases**:
    - **AC-19.3.3/1** — An in-scale key, white or black, is filled with the degree-role colour of its semitone above the root and the root key carries its mark
    - **AC-19.3.3/2** — An in-scale key is labelled by the label mode — note name, degree or interval — and an out-of-scale key is plain, white or black, with only each C carrying its name and octave
    - **AC-19.3.3/3** — The scale root, scale and label mode controls are shared with the guitar view, so a change made in one view is in force in the other

- **AC-19.3.4** — Tapping a key sounds its note at any time
  - **Given** the Composer in Piano view, at rest, while the composition plays, or while recording
  - **When** the Composer taps a key
  - **Then** that key's note sounds with the piano voice, whatever else is going on

---

### User Story 53 - Record notes onto the rhythm

*Traceability: `US-19.4` — Record notes onto the rhythm*

**As** the Composer, **I want** to press Record and play the melody onto the rhythm one syllable at a time — each tap on the fretboard or keyboard filling the highlighted syllable and moving to the next — **so that** writing a line is playing it, not addressing each note by hand.

*(Added 2026-10-18. The maintainer: "there will be a record button and it will highlight the first note in the rhythm pattern. When the user taps a note on the fretboard or the piano keyboard that note will be applied to the note in the rhythm pattern and the rhythm pattern will go to the next note … once they finish recording all the notes it will automatically go out of record mode … if you are on a highlighted note and you hit delete it will actually delete the note value on the previous note … and now the previous note whose value you deleted will be highlighted … if you go into record mode [with notes already recorded] it will highlight the first pattern syllable that does not have a note value assigned to it.")*

**Independent Test**: Load a four-syllable rhythm, press Record and assert the first syllable is the target, tap four frets and assert each lands on the next syllable and that record mode ends after the fourth, press Record again and assert it is disabled with every syllable pitched; then clear one note, record it back with Delete used once along the way, and assert the stored Pitch resolves to exactly the MIDI note tapped.

**Acceptance Scenarios**:

- **AC-19.4.1** — Record targets the first syllable without a note
  - **Given** a composition loaded in the Composer
  - **When** the Composer presses Record
  - **Then** the first sounding Slot without a note, in playing order, is marked as the target — a mark distinct from the playback cursor and from a selection — and with every sounding Slot already pitched Record is disabled, saying why
  - **Cases**:
    - **AC-19.4.1/1** — Pressing Record marks the first sounding Slot with no note, in playing order, as the target, shown in the composing grid by a mark that is neither the playback cursor nor the selection
    - **AC-19.4.1/2** — With every sounding Slot already pitched, Record is disabled and a hint says every syllable has a note
    - **AC-19.4.1/3** — With no composition loaded, Record is disabled

- **AC-19.4.2** — A tap on the instrument records the note and moves on
  - **Given** record mode, with a target
  - **When** the Composer taps a fret or a key
  - **Then** the target takes that note — stored as a Pitch of the composition's Key (AC-19.4.4), its name shown in the Slot — the note sounds, the target moves to the next sounding Slot without a note, and recording the last one leaves record mode on its own; pressing Record again meanwhile leaves record mode keeping what was recorded
  - **Cases**:
    - **AC-19.4.2/1** — A tap on a fret or key gives the target that note, shown in the Slot's note box, and sounds it with the instrument's voice
    - **AC-19.4.2/2** — The target then moves to the next sounding Slot after it that has no note, in playing order
    - **AC-19.4.2/3** — Recording the last sounding Slot without a note leaves record mode, with no target marked
    - **AC-19.4.2/4** — Pressing Record while recording leaves record mode and keeps every note recorded so far

- **AC-19.4.3** — Delete while recording steps back
  - **Given** record mode, with a target
  - **When** the Composer presses Delete — the control in the record bar, or the Delete or Backspace key
  - **Then** the nearest sounding Slot before the target loses its note and becomes the target, since the target itself holds nothing to delete; at the first sounding Slot nothing happens
  - **Cases**:
    - **AC-19.4.3/1** — Delete clears the note of the nearest sounding Slot before the target and makes that Slot the target
    - **AC-19.4.3/2** — With the target on the first sounding Slot, Delete changes nothing
    - **AC-19.4.3/3** — The Delete and Backspace keys do what the Delete control does, in and out of record mode

- **AC-19.4.4** — A recorded note is stored as the composition's Key hears it
  - **Given** a note tapped on the fretboard or keyboard, as a MIDI note number
  - **When** it is recorded onto a Slot
  - **Then** it is stored as a scale degree of the composition's Key with an octave offset that resolves back to exactly that MIDI note, spelled by the scale where the scale has a spelling for it and by the default chromatic token otherwise
  - **Cases**:
    - **AC-19.4.4/1** — For every fret of the board and every key of the keyboard, the stored Pitch resolves through `core/pitch.js` to exactly the MIDI note tapped — a round trip with no loss
    - **AC-19.4.4/2** — An in-scale note takes the scale's own degree token — `b5` in Locrian and `#4` in Lydian for the same semitone — and an out-of-scale note the default chromatic token of its semitone above the root

---

### User Story 54 - Edit a composition

*Traceability: `US-19.5` — Edit a composition*

**As** the Composer, **I want** the composing grid to show the notes first and the counting syllables under them, and to let me replace a note, clear it, add or remove syllables, double the length, and set tempo, swing and the counting system, **so that** a recorded line can be reworked in place without leaving the instrument.

*(Added 2026-10-18. The maintainer: "if you are not in record mode you can click on a note in the pattern that is a sounded syllable and it will highlight that note and then you can hit a note on the fretboard or piano keyboard and replace the note … you can also change the tempo and the swing values … you can duplicate the pattern — if you duplicate a pattern that already has notes then the duplicated syllables will sound as percussive until notes are assigned … you can also delete a syllable from the pattern and you can add a new syllable to the pattern by clicking on it just like you would when you compose a pattern … the pattern grid will show the note values in the big box at the top and the syllable counting system values in the smaller boxes below … you will need to show a counting system control for that." Measures and subdivisions are not edited here: a rhythm's shape is made in Practice and brought to the Composer; what the Composer edits is which syllables sound and what they sound.)*

*(Revised 2026-11-20 at the maintainer's request, T512. The closing sentence above no longer holds. Measures came to the Composer on 2026-11-13 (AC-19.11.7), and now subdivisions do: "the composer mode currently is stuck on 16th note subdivisions … I can toggle back to practice mode and change the subdivisions and switch back to composer mode and use them but I would like to be able to edit the subdivisions the same way I can in practice mode." AC-19.5.7 is Practice's own brush (AC-1.3.11) on the composing grid: a subdivision is armed on a strip and painted onto a Beat, under the same applicability and the same ask before a Beat with syllables is cleared (AC-1.3.4–AC-1.3.8). Decisions taken without asking: the strip sits among the Composer's controls, above the Measures row; what is armed is the one armed subdivision the app has, so it is still armed on crossing between Practice and the Composer; pressing Record disarms it, as arming a note does in Practice (AC-1.3.11/5), since Record is the Composer's note tool; and the strip is disabled in the Score view, where there is no Beat to tap.)*

**Independent Test**: Load a recorded composition, assert each sounding Slot shows its note above its syllable, select a Slot and tap a key and assert only that Slot's note changes, press Delete and assert it is cleared, tap a syllable box to turn a Slot on and assert it sounds percussively until recorded, press Double Length and assert the copy carries no notes and that Record starts on its first Slot.

**Acceptance Scenarios**:

- **AC-19.5.1** — The composing grid shows the note first and the syllable under it
  - **Given** a composition in the Composer
  - **When** the Composer reads the composing grid
  - **Then** each sounding Slot shows its note — name and degree — in the large upper box and its counting syllable in the smaller box below, a sounding Slot without a note shows an empty upper box, the counting system is chosen by a control among the Composer's, and the cursor, the record target and the selection are three distinct marks
  - **Cases**:
    - **AC-19.5.1/1** — A sounding Slot shows its note name and degree in the large upper box and its counting syllable in the smaller box below; a sounding Slot with no note shows the upper box empty, and a silent Slot shows neither
    - **AC-19.5.1/2** — A counting system control sits among the Composer's controls, and the syllables follow it exactly as the grid's do (US-5.6)
    - **AC-19.5.1/3** — The playback cursor, the record target and the selection are each marked differently, so all three can be read at once

- **AC-19.5.2** — Select a sounding Slot and replace its note
  - **Given** a composition, out of record mode
  - **When** the Composer taps a sounding Slot's note box
  - **Then** that Slot alone is selected; a tap on a fret or key replaces its note and sounds it, leaving it selected; Delete clears its note; and tapping it again, or a silent Slot, clears the selection
  - **Cases**:
    - **AC-19.5.2/1** — Tapping a sounding Slot's note box selects it, and only one Slot is selected at a time
    - **AC-19.5.2/2** — A tap on a fret or key replaces the selected Slot's note, sounds it, and leaves the Slot selected
    - **AC-19.5.2/3** — Delete clears the selected Slot's note, and the Slot sounds percussively until a note is recorded onto it again
    - **AC-19.5.2/4** — Tapping the selected Slot's note box again, or a silent Slot, clears the selection; pressing Record clears it too

- **AC-19.5.3** — Syllables are added and removed as in the grid
  - **Given** a composition in the Composer
  - **When** the Composer taps a Slot's syllable box
  - **Then** its Accent Level cycles exactly as a grid tap does (US-3.1): a silent Slot comes on with no note yet, sounding percussively until recorded, and a Slot cycled to off loses its note; out of record mode the tapped Slot also becomes the selection while it sounds, so the next note played lands on it, and a Slot tapped off leaves nothing selected; while recording nothing is selected and the record target is not drawn to the tapped Slot
  - *(Revised 2026-11-22: a tap here changed the accent and left the selection where it was, so the next note played re-pitched some other Slot. The maintainer: "if I click on a cell so that I'm adding or removing accents to it, so it becomes a sounded syllable, it should also become selected so I can just hit a key and assign a note to it … even though I'm changing the accent on the syllable, then I try to hit the note, it's actually still on another cell." Recording is left as it was, at the maintainer's choice: the target still walks the syllables without a note in playing order, US-19.4.)*
  - **Cases**:
    - **AC-19.5.3/1** — Tapping the syllable box cycles the Slot's Accent Level exactly as the grid does — off, its default, the other two levels, off
    - **AC-19.5.3/2** — A Slot turned on has no note until one is recorded onto it, and sounds percussively meanwhile
    - **AC-19.5.3/3** — A Slot cycled to off loses its note, and the count of syllables without a note follows
    - **AC-19.5.3/4** — Out of record mode, tapping the syllable box selects that Slot when the tap leaves it sounding, so the next fret or key gives it that note, and leaves nothing selected when the tap turns it off
    - **AC-19.5.3/5** — While recording, turning a Slot on by its syllable box selects nothing and leaves the record target where it was

- **AC-19.5.4** — Double Length asks whether the copy keeps the notes
  - **Given** a composition with notes
  - **When** the Composer presses Double Length
  - **Then** a prompt asks whether the appended Measures carry the same notes or start percussive: keeping the notes appends a copy of every Measure, notes and all; starting percussive appends the copy with every note cleared — the originals keep theirs — so it sounds percussively until recorded, Record then starting on the copy's first syllable; cancelling changes nothing; with no note recorded yet there is nothing to carry, so the copy is appended percussive with no ask; disabled when doubling would pass 32 Measures *(Revised 2026-10-23: was 8, following AC-1.1.3.)*
  - *(Revised 2026-10-24: the copy was always appended with its notes cleared. The maintainer: "When I hit double length it should ask me if the notes should be populated with what is already there in the existing pattern or if it wants the notes to be just percussive and I will fill them in from scratch." The percussive choice is exactly the old behaviour.)*
  - **Cases**:
    - **AC-19.5.4/1** — With a note recorded, Double Length asks whether the new Measures keep the notes or start percussive, and cancelling leaves the composition unchanged
    - **AC-19.5.4/2** — Starting percussive appends a copy of every Measure with its notes cleared, and the original Measures keep theirs
    - **AC-19.5.4/3** — After a percussive copy, Record targets the first sounding Slot of the copy
    - **AC-19.5.4/4** — Keeping the notes appends a copy of every Measure carrying the same notes as the originals
    - **AC-19.5.4/5** — With no note recorded yet, the copy is appended percussive with no ask
    - **AC-19.5.4/6** — Double Length is disabled when the result would exceed 32 Measures

- **AC-19.5.5** — Tempo and swing are the composition's own
  - **Given** a composition in the Composer
  - **When** the Composer sets the tempo or the swing
  - **Then** the composition's tempo, swing amount and swing feel change, as the Practice controls change them, and are saved with it
  - **Cases**:
    - **AC-19.5.5/1** — The tempo entry sets the composition's tempo, and playback follows it
    - **AC-19.5.5/2** — The swing amount and feel controls set the composition's swing, and playback follows them

- **AC-19.5.6** — Clear every note at once
  - **Given** a composition with at least one note recorded, out of record mode
  - **When** the Composer presses Clear notes in the record bar and confirms
  - **Then** every Slot loses its note and the rhythm stays exactly as it was — every syllable still sounding, percussively, until recorded again — the selection is dropped, and Record then starts on the first syllable; cancelling changes nothing; with no note recorded, or while recording, the control is disabled. Delete is untouched: it still clears one selected Slot *(Added 2026-10-25: the maintainer, finding that outside record mode every note had to be selected and deleted one at a time: "I can't delete until I select a note or go into record mode." Clear notes alone was chosen, over a Delete that advances, so that tweaking a single note stays exactly as it was.)*
  - **Cases**:
    - **AC-19.5.6/1** — Clear notes asks first, and cancelling leaves the composition unchanged
    - **AC-19.5.6/2** — Confirming clears every Slot's note and keeps every syllable sounding, so the count of notes missing is the count of syllables and Record targets the first
    - **AC-19.5.6/3** — Confirming drops the selection, and the cleared composition counts as an unsaved change
    - **AC-19.5.6/4** — Clear notes is disabled with no note recorded and while recording, and Delete still clears only the selected Slot

- **AC-19.5.7** — A subdivision is armed in the Composer and painted onto any Beat
  - **Given** a composition in the Composer, in the Grid view
  - **When** the Composer arms a subdivision on the Subdivision strip directly above the composing grid and taps anywhere within a Beat of the composing grid
  - **Then** that Beat of the part on screen takes the armed Recipe and is left silent — any Beat of any Measure — under the applicability rules of AC-1.3.4 and AC-1.3.5; a Beat with sounding syllables asks first, since its syllables and their notes are cleared, and an empty Beat changes with no ask; with nothing armed the composing grid selects and cycles exactly as before; a line under the composing grid names the armed subdivision; and pressing Record disarms it
  - *(Added 2026-11-20 at the maintainer's request, T512 — see this story's revision note.)*
  - *(Revised 2026-11-21 at the maintainer's request, T523: "move the subdivision strip directly above the grid". It had been put among the Composer's controls, above the Measures row, a placement taken without asking; the When clause and /1 said so and now say where it is. In the Score view it sits above the staves, disabled as before. Nothing else about the brush changes.)*
  - **Cases**:
    - **AC-19.5.7/1** — A Subdivision strip directly above the composing grid offers the Recipes the open meters can take, one armed at a time, tapping the armed chip disarms it, and every chip is disabled in the Score view
    - **AC-19.5.7/2** — With a subdivision armed, a tap on either box of any Slot gives that Beat alone the armed Recipe and stays armed, and with none armed the boxes select and cycle as before
    - **AC-19.5.7/3** — A Beat with sounding syllables asks before it is cleared, cancelling leaves the Beat and its notes as they were, and an empty Beat changes with no ask
    - **AC-19.5.7/4** — A Recipe the tapped Beat cannot take in its meter leaves that Beat unchanged
    - **AC-19.5.7/5** — A line under the composing grid names the armed subdivision while one is armed, and pressing Record disarms it
    - **AC-19.5.7/6** — A selection or record target on the changed Beat does not survive it: the selection is dropped and the target moves to the first syllable without a note
    - **AC-19.5.7/7** — The new Slots are turned on and recorded onto like any others, and a saved composition keeps the changed subdivision

---

### User Story 55 - Play the composition while composing

*Traceability: `US-19.6` — Play the composition while composing*

**As** the Composer, **I want** to play the composition at any point — the notes recorded so far on the instrument shown and the rest as percussive syllables — while I keep recording or editing, **so that** I hear the line take shape without stopping to switch modes.

*(Added 2026-10-18. The maintainer: "you can also play the pattern while you are recording, so while you record you can also hit a play button and it will play the notes you've entered and for the rest it will play percussive syllables … if you are using guitar mode then it should sound like guitar notes; if you are in piano mode it will use piano notes." And later the same day: "there needs to be a story for playing back the melody when it's in this mode.")*

**Independent Test**: Record two of four syllables, press Play and assert the two pitched events sound melodic and the two unpitched percussive, record a third while playing and assert it is heard from the next pass with the target untouched, switch Guitar to Piano and assert the voice changes from the next event.

**Acceptance Scenarios**:

- **AC-19.6.1** — Play sounds the notes recorded so far and the rest percussively
  - **Given** a composition in the Composer, some of its sounding Slots pitched
  - **When** the Composer presses Play in the pinned bar
  - **Then** the composition loops from the top with the cursor running in the composing grid: a pitched Slot sounds with the part's instrument (US-19.12) and an unpitched sounding Slot sounds as a percussive syllable at its Accent Level
  - **Cases**:
    - **AC-19.6.1/1** — Play loops the composition, with the playback cursor moving through the composing grid, and Stop stops it
    - **AC-19.6.1/2** — A pitched Slot sounds with the voice of the part's instrument, and an unpitched sounding Slot sounds percussively at its Accent Level
    - **AC-19.6.1/3** — Switching the instrument while playing changes the voice from the next event without a restart
  - *(/2 and /3 revised 2026-11-15 with US-19.12: they named "the instrument shown, guitar or piano" and a Guitar-to-Piano switch. The 2026-10-24 cross-reference, that the piano's voice followed the global melodic voice, is withdrawn with AC-2.13.3/2's old rule.)*

- **AC-19.6.2** — Recording and editing carry on under playback
  - **Given** the composition playing
  - **When** the Composer records a note, replaces one, clears one, or turns a syllable on or off
  - **Then** the change is heard from the next pass (AC-4.1.9), the record target and the selection are where they were, and playback neither stops nor restarts
  - **Cases**:
    - **AC-19.6.2/1** — A note recorded while playing is heard from the next pass, and the target moves on as it does at rest
    - **AC-19.6.2/2** — Tempo and swing changes while playing take effect as they do in Practice, and no other edit stops or restarts playback

- **AC-19.6.3** — A metronome toggle beside Play in the Composer
  - **Given** a composition in the Composer
  - **When** it is stopped or playing, with Record on or off
  - **Then** a Metronome toggle sits beside Play/Stop in the pinned bar and switches the app's one metronome click on or off, without stopping what is playing; the click sounds only while playing
  - **Cases**:
    - **AC-19.6.3/1** — In the Composer, stopped or playing, recording or not, a Metronome toggle sits beside Play/Stop in the pinned bar, marked on or off; switched on while stopped it sounds nothing until Play; it is absent in Practice
    - **AC-19.6.3/2** — The toggle is the app's one metronome setting: switched on in the Composer the click sounds on every Beat of the part on screen and is on in Practice afterwards, and switched off it is off in both
    - **AC-19.6.3/3** — Switching it while playing stops and restarts nothing: the click begins or ceases from the next Beat and every part carries on
  - *(/1 and the criterion revised 2026-11-21, T540: the toggle was "absent while stopped", so the click could only be set after Play. The maintainer: "i can't seem to turn the metronome on in composer mode until i hit play … i should be able to have a toggle on whether it is on or off independent of the play button. but it will only sound once the play mode has been engaged.")*
  - *(Added 2026-11-15 at the maintainer's request, T497: "I also notice there is no metronome button on the composer. It needs one. ideally just a toggle at the top that appears when it is in play or play and record mode." The click already sounded in the Composer when it was on in Practice; there was no control for it there. It stays the single app-wide setting US-4.3 makes it, so there is no second, Composer-only metronome. Decision taken without asking: in Practice the click's switch restarts the run, as every setting there does; here it does not, because a restart under Record would throw away the place.)*
  - *(AC-19.6.2/2 cites AC-4.2.2 and AC-4.4.5 for what "as they do in Practice" means; the IDs were taken out of the Case's title on 2026-10-18 so a test named for it does not read as claiming them.)*

- **AC-19.6.4** — The cursor passes through every Slot, silent ones included
  - **Given** the composition playing with the composing grid shown, some of its Slots holding no syllable
  - **When** playback reaches a Slot that does not sound
  - **Then** that Slot is marked as the cursor passes it, at the moment it would sound and until the next Slot's moment, and nothing sounds for it: the place in the loop can be followed through every rest without turning a syllable on to hear it
  - **Cases**:
    - **AC-19.6.4/1** — In the composing grid the cursor marks every Slot of the part on screen in turn, a silent Slot at the time it would sound, and a silent Slot sounds nothing
    - **AC-19.6.4/2** — Under layers the cursor walks every Slot of the part on screen through each of its repeats, and a silent Slot of any other part moves nothing
  - *(Added 2026-11-22 at the maintainer's request, T566: "I can't really tell where I am in the sequence because it only shows you the notes that are played … if I have no syllable on that particular subdivision … I don't want it to make a sound, certainly, but I actually do want a visual representation of where I am, because sometimes I'm laying out where the notes should be … so I have to then just turn on every syllable just to hear where it is, which … creates this constant drum rhythm … It just has to be accurate, obviously, too. And this is only for composer mode. Let's stick with that for now." The cursor was driven by the sounding events alone, so a Slot with no syllable was never given a position. The mark is the one AC-19.5.1/3 already gives the cursor. Scoped by the maintainer to the Composer's grid: Practice, the staff of AC-19.11.8, the MIDI file and the screen-off render are untouched, since the timeline they read still holds no event for a silent Slot unless one is asked for.)*

---

### User Story 56 - Hear a guitar

*Traceability: `US-19.7` — Hear a guitar*

**As** the Composer, **I want** the guitar view to sound like a guitar — the steel-string samples fret-navigator plays — and the piano view to sound like the melodic voice the app already has, **so that** what I hear while composing is the instrument I am looking at.

*(Added 2026-10-18. The maintainer chose the sampled guitar over a synthesised one, told that it reinstates sampled audio this project retired on 2026-08-17: "for guitar — use the one in fret-navigator." That is the FluidR3_GM steel-string guitar served from gleitz/midi-js-soundfonts through soundfont-player, CC BY 3.0, loaded on first need in the Composer's Guitar view and nowhere else, with the synthesised melodic voice standing in while it loads or when it cannot. Constitution 3.7.0 and research.md D-003 record the exception. The piano is the existing melodic voice; no second asset.)*

*(Revised 2026-10-24 with US-2.13, Constitution 3.9.0. The guitar is no longer confined to the Guitar view: Practice also plays it when Guitar is the chosen melodic voice, so AC-19.7.1 and its Case /1 now name that second place it may load. The Piano view's voice is now the sampled Salamander piano, or the synth when Synth is chosen (AC-2.13.3/2). AC-19.7.2/3, which said that view loads nothing, now says its piano falls back to the synth exactly as the guitar does.)*

**Independent Test**: Load the app and assert no sample is requested; enter Composer in Guitar view and assert the samples are requested once, a loading state is shown and a tapped fret still sounds; with the request failing assert a notice with Retry and that frets still sound; with it succeeding assert the sampled voice takes over.

**Acceptance Scenarios**:

- **AC-19.7.1** — The guitar voice is the sampled steel-string guitar fret-navigator plays
  - **Given** the Composer
  - **When** the Guitar view is first shown
  - **Then** the FluidR3_GM `acoustic_guitar_steel` samples are fetched through soundfont-player — then, or at the first melodic note in Practice with Guitar the chosen voice (AC-2.13.2/3), and never on page load, in the Composer while no part is on Guitar, or in Practice under another voice — and every guitar note, tapped or played back, sounds through them once they are ready
  - *(/1 revised 2026-11-15 with US-19.12: it named "the Piano view" and "Practice under Piano or Synth", which no longer list every place the guitar is not wanted. The four other fetched instruments load by AC-19.12.5.)*
  - **Cases**:
    - **AC-19.7.1/1** — No guitar sample is requested on page load, in the Composer while no part is on Guitar, or in Practice under another voice; the first showing of the Guitar view, or the first melodic note in Practice under Guitar, requests them once
    - **AC-19.7.1/2** — Once loaded, a tapped fret and a pitched Slot played back in Guitar view sound through the sampled guitar at the tapped or stored MIDI note
    - **AC-19.7.1/3** — The attribution — FluidR3_GM by Frank Wen via gleitz/midi-js-soundfonts, CC BY 3.0 — is shown in the Composer

- **AC-19.7.2** — Loading never blocks, and failing never silences
  - **Given** the Guitar view with its samples loading, or failed to load
  - **When** the Composer taps a fret or plays the composition
  - **Then** the note sounds through the melodic synth voice meanwhile, a loading state says the samples are on their way, and a failure shows a non-blocking notice with Retry, which requests them again
  - **Cases**:
    - **AC-19.7.2/1** — While the samples load, a loading state is shown and every guitar note sounds through the melodic synth voice rather than waiting
    - **AC-19.7.2/2** — A failed load shows a non-blocking notice with a Retry control, guitar notes keep sounding through the synth voice, and Retry requests the samples again
    - **AC-19.7.2/3** — The Piano view's sampled piano falls back the same way: while its recordings load, or when they cannot, each note sounds through the synth

---

### User Story 57 - Load a rhythm into the Composer

*Traceability: `US-19.8` — Load a rhythm into the Composer*

**As** the Composer, **I want** any Pattern in the library to open in the Composer as something I can record onto — a percussive rhythm as an empty line, a chord-progression Pattern with its fill baked into notes, a melody as itself — named as the rules of ownership require, **so that** every rhythm I have is a starting point.

*(Added 2026-10-18. The maintainer: "if you load a chord progression + fill based pattern from the library when you are in this feature the feature will convert it to a melodic pattern so you can edit it but it will need to be saved under a new name. If you load a melodic pattern it will ask if you want to edit it or save under a new name. If you load a percussive pattern or a chord progression pattern it will ask you what name you want to save it under." A shipped melodic Pattern can only be copied, as US-7.3 already requires. Nothing is written to the library at load time: the name is held for the first save (US-19.9).)*

**Independent Test**: In Composer, open a percussive Pattern and assert a name is asked and the composition opens unpitched in C Ionian with nothing saved; open a Pattern with a two-chord progression over one Measure and assert the composition has two Measures carrying the dealt notes and no progression; open an owned melodic Pattern and assert Edit and Save as new are offered; open a shipped melodic one and assert only a name is asked.

**Acceptance Scenarios**:

- **AC-19.8.1** — A percussive Pattern becomes a new composition under a new name
  - **Given** the Composer mode
  - **When** the Composer opens a percussive Pattern — shipped or owned — from the library
  - **Then** a name for the new composition is asked, unique in the library as every name is (AC-7.3.5), and on confirming the rhythm opens as a Melodic composition in C Ionian with every sounding Slot unpitched; nothing is written to the library until it is saved, and cancelling opens nothing
  - *(Revised 2026-10-18: the name box started empty. The maintainer: "please prepopulate the text box in advance so I do not have to enter it from scratch." Every name the Composer asks for when opening a library Pattern — here, AC-19.8.2/1, and Save as new and the shipped-melody copy in AC-19.8.3 — is now pre-filled with the Pattern's name followed by "melody" ("Bossa Nova melody"), the wording chosen by the maintainer the same day; when that name is already in the library, the first free of "… melody 2", "… melody 3" and so on. It is a suggestion only: it can be edited or replaced, and the uniqueness check is unchanged. The naming prompts outside the Composer, US-7.3 and US-7.4, are not changed.)*
  - **Cases**:
    - **AC-19.8.1/1** — Opening a percussive Pattern asks for a name, pre-filled with the Pattern's name and "melody" and numbered when that is taken, rejecting a name already in the library
    - **AC-19.8.1/2** — Confirming opens the rhythm as a composition in C Ionian with every sounding Slot unpitched and its accents kept, and the library is unchanged until the first save
    - **AC-19.8.1/3** — Cancelling the prompt opens nothing: whatever composition was open stays, and the original Pattern is untouched

- **AC-19.8.2** — A Pattern with a progression is baked into notes
  - **Given** the Composer mode
  - **When** the Composer opens a Melodic Pattern that carries a progression
  - **Then** a name is asked as for a percussive Pattern, and the composition carries as stored notes what the progression and its fill would sound — one Measure per Measure of each pass, the whole harmonic cycle unrolled when it fits within 32 Measures and the first pass alone otherwise, said so — with no progression on it; the original is untouched
  - **Cases**:
    - **AC-19.8.2/1** — Opening a Pattern with a progression asks for a name, as a percussive one does
    - **AC-19.8.2/2** — The composition's Slots carry, as stored degrees, the notes the progression and fill would have sounded, pass by pass, the harmonic cycle unrolled into Measures when it fits within 32 and the first pass alone otherwise, and a notice says which
    - **AC-19.8.2/3** — The composition carries no progression and no Register — every note is where it sounds — and the original Pattern is unchanged
  - *(Revised 2026-10-23: "within 8" became "within 32", following AC-1.1.3. A behaviour change, not a rewording — a one-Measure Pattern under the twelve-bar blues now bakes to its whole twelve-Measure cycle where it used to keep the first pass alone.)*

- **AC-19.8.3** — A melody is edited in place or copied
  - **Given** the Composer mode
  - **When** the Composer opens a Melodic Pattern without a progression
  - **Then** an owned one asks whether to edit it or save it as new — editing it opens it as the composition, already saved, and saving as new asks a name — while a shipped one asks a name only, since a shipped Pattern is never edited (US-7.3); a Register is folded into the notes so what is shown is what sounds
  - **Cases**:
    - **AC-19.8.3/1** — An owned melodic Pattern asks Edit or Save as new; Edit opens it as a saved composition that auto-saves (US-19.9), and Save as new asks a name, pre-filled as a percussive one's is, and opens a copy, unsaved
    - **AC-19.8.3/2** — A shipped melodic Pattern asks a name only, pre-filled as a percussive one's is, and opens a copy, unsaved
    - **AC-19.8.3/3** — A Pattern with a Register opens with the Register folded into each note's octave, so the grid, the instrument and playback agree, and the saved composition carries no Register

- **AC-19.8.4** — A saved composition is a melodic Pattern like any other
  - **Given** a composition saved from the Composer
  - **When** it is opened from the library in Practice
  - **Then** it is an ordinary Melodic Pattern — Key, scale, per-Slot degrees — played by the melodic voice, with no trace of the instrument it was composed on

---

### User Story 58 - Save a composition

*Traceability: `US-19.9` — Save a composition*

**As** the Composer, **I want** to save a composition once every syllable has a note, and have it auto-save on every change after that, **so that** the library only ever holds melodies that play, and I never lose a finished line.

*(Added 2026-10-18. The maintainer: "you will need to be able to save the composition and it will be added to the library … if you have not assigned notes to all values on the pattern it will not allow you to save it. If it was previously saved and you add a new syllable with no note yet, you will lose that syllable if you close the app." Asked how saving should work while incomplete, they chose: "Save once every note has a value and then auto-save after that on each change." A composition with a syllable that has no note is not a valid Melodic Pattern (data-model §7 rule 6 and the melodic-on-Slot rule), which is why it cannot be written — this is AC-7.2.1's auto-save with one precondition, not a second save model.)*

**Independent Test**: Record three of four syllables and assert Save is disabled saying one note is missing; record the fourth and assert Save is enabled, press it and assert the composition is in the library as an owned Melodic Pattern; change a note and assert it is saved at once; turn a new syllable on and assert the stored Pattern is unchanged and the Composer says it is unsaved; record it and assert it saves; reload and assert the library holds the last complete state.

**Acceptance Scenarios**:

- **AC-19.9.1** — Save is available only when every syllable has a note
  - **Given** a composition never yet saved
  - **When** the Composer looks at Save
  - **Then** it is disabled while any sounding Slot has no note, saying how many are missing, and enabled once none is; pressing it writes the composition to the library as an owned Melodic Pattern under the name chosen at load, and it becomes the open Pattern
  - **Cases**:
    - **AC-19.9.1/1** — Save is disabled while any sounding Slot has no note, with the number missing shown beside it
    - **AC-19.9.1/2** — With every sounding Slot pitched, Save is enabled, and pressing it adds the composition to the library as an owned Melodic Pattern under its name, carrying the `custom` Tag
    - **AC-19.9.1/3** — After saving, the composition is the open Pattern — Practice shows it, and Prev/Next count from it

- **AC-19.9.2** — After the first save, every change auto-saves while complete
  - **Given** a saved composition
  - **When** the Composer changes it
  - **Then** a change that leaves every sounding Slot pitched is saved at once, as AC-7.2.1 requires; a change that leaves a syllable without a note is not written — the stored Pattern keeps its last complete state and the Composer says it is unsaved — and recording the missing note saves again
  - **Cases**:
    - **AC-19.9.2/1** — Replacing a note, clearing and re-recording one, changing tempo, swing, Key or scale, or turning a syllable off saves immediately while every sounding Slot is pitched
    - **AC-19.9.2/2** — Turning a syllable on, clearing a note or doubling the length leaves the stored Pattern as it was, and an unsaved mark with the number of missing notes is shown
    - **AC-19.9.2/3** — Recording the missing notes saves the composition again, and the unsaved mark goes
  - *(Note 2026-11-15 with US-19.15, T501: a Key change over written notes is saved once its question is answered — kept or transposed, the composition is saved as it then is, and cancelled, nothing is written. /1 stands as worded.)*

- **AC-19.9.3** — Unsaved syllables do not survive a reload
  - **Given** a saved composition with a syllable added and not yet recorded
  - **When** the app is reloaded
  - **Then** it opens in Practice, and the composition in the library is exactly as it was last saved, without that syllable
  - *(Revised 2026-10-18, before the implementation landed: this read "opens in Practice on the Pattern as last saved". The app opens on the first owned Pattern (US-16.1), which need not be the composition; the criterion is about what the library holds, not which Pattern is open.)*

---

### User Story 59 - Choose what a cycle steps through

*Traceability: `US-2.12` — Choose what a cycle steps through*

**As** the Practicing Musician, **I want** each cycle — fills and progressions alike — to step either through its whole catalogue or through a list I have picked from it, **so that** I can audition the handful I care about against a rhythm without sitting through seventy fills and two hundred and twenty-six progressions to reach them.

*(Added 2026-10-18 at the maintainer's request: "When I am trying to come up with a melody using a rhythm pattern, chord progression, fill pattern and I am cycling through — there are just too many to cycle through at this point. So I want to have the option of either cycling through them all or creating a pick list of ones I include in my cycle through list. This is both for chord progressions and fill patterns." Decisions taken with the maintainer the same day: there is one fills list and one progressions list, the same on every Pattern, held as app preferences rather than per Pattern; the fills list is its own list, not the fills kept with Keep (US-2.8), because Keep is the per-Pattern shortlist for composing and this is what to audition; and the choice sits wherever the cycle toggles do, Play melodies over it's practice panel included, since it is a playback setting that writes nothing to a Pattern. This reverses US-2.10's "no kept or favourite-progressions concept" for progressions: Keep stays fills-only and per Pattern, and the cycle list is a separate, app-wide thing. A list plays in the catalogue's order, never in the order it was ticked in, so a list is a filter over the catalogue rather than a sequence — sequencing fills is what a Chain is for (US-18.1).)*

**Independent Test**: With a progression on a Melodic Pattern, press Choose for fills, tick three fills from different groups, and assert the fills cycle is now on My list naming three; turn Cycle fills on with Repeats at 1, press Play, and assert only those three are in force, in catalogue order, wrapping. Do the same for progressions with the search narrowing the checklist. Reload and assert both lists and both choices are remembered, the same on another Pattern, and that no Pattern changed.

**Acceptance Scenarios**:

- **AC-2.12.1** — Each cycle steps through All or My list
  - **Given** a Melodic Pattern with a progression
  - **When** the Practicing Musician looks at the cycle controls
  - **Then** Cycle fills and Cycle progressions each offer All or My list, and a Choose control that builds the list
  - **Cases**:
    - **AC-2.12.1/1** — Beside the cycle toggles, fills and progressions each have an All or My list choice and a Choose control, wherever Cycle fills and Cycle progressions are offered — the Melody group and Practise a rhythm's settings rail alike
    - **AC-2.12.1/2** — All is the default; My list names how many entries the list holds, and cannot be chosen while the list is empty
    - **AC-2.12.1/3** — Both lists and both choices are app preferences — one fills list and one progressions list, the same on every Pattern — remembered across loads; neither is Pattern content, nothing auto-saves, and a shipped Pattern is never prompted for a name
    - **AC-2.12.1/4** — When the catalogue re-spells a song progression or retires an entry for its four-chord form, its tick on My list moves to the entry that now holds that song's section or that form, so the list keeps the same music
  - *(/4 added 2026-10-24 with AC-2.6.1/19, which re-spelled every song progression and so changed their ids. The maintainer chose to carry ticks over rather than let them drop: a list is built by hand, and losing part of it silently is the one effect of a catalogue change no later fix can undo.)*
  - *(/4 revised 2026-10-25 with AC-2.6.1/20, which retired 24 three-chord entries of the headings' own for four-chord forms: a tick on a retired entry moves to the form that replaced it, as a re-spelled song's does.)*

- **AC-2.12.2** — Choose builds the list from a checklist of the catalogue
  - **Given** the cycle controls on screen
  - **When** the Practicing Musician presses Choose for fills or for progressions
  - **Then** a checklist of that whole catalogue opens, in the picker's groups and order, each entry ticked when it is on the list, and every tick changes the list at once
  - **Cases**:
    - **AC-2.12.2/1** — The checklist holds every entry of its catalogue under the picker's own group headings and in the picker's order, each with a tick that puts it on the list or takes it off at once, and says how many of how many are on the list
    - **AC-2.12.2/2** — Each group heading has All and None, which put every entry of that group on the list or take them all off
    - **AC-2.12.2/3** — The progressions checklist has a search that shows only the entries whose name, or a song credited to them, contains the text typed; entries the search hides keep their ticks
    - **AC-2.12.2/4** — Ticking the first entry onto an empty list switches that cycle to My list, and taking the last one off switches it back to All
    - **AC-2.12.2/5** — Done closes the checklist with the list as ticked, and the cycle controls show the new count

- **AC-2.12.3** — A cycle on My list steps through the list alone
  - **Given** a cycle on My list
  - **When** the Pattern plays
  - **Then** the cycle steps through the listed entries alone, in the catalogue's order, and everything else about the cycle is as US-2.7 and US-2.10 describe
  - **Cases**:
    - **AC-2.12.3/1** — Under My list the cycle steps through the listed entries alone, in the catalogue's order whatever order they were ticked in, wrapping from the last listed to the first; with one entry listed, that one stays in force
    - **AC-2.12.3/2** — Turning a cycle on, or the second Stop, begins it from the Pattern's own fill or progression when that is listed, and otherwise from the first listed entry after it in the catalogue's order, wrapping round
    - **AC-2.12.3/3** — A fill or progression chosen by hand in the picker while cycling is where the cycle begins again, listed or not; after its repeats the cycle moves on to the first listed entry after it
    - **AC-2.12.3/4** — Changing the list, or switching between All and My list, while playing applies without a restart: the entry in force keeps its place and plays its repeats from the pass it is on before the cycle moves on through what it now steps through
    - **AC-2.12.3/5** — What is rendered for the screen off is the whole cycle of the list: a cycle on My list repeats after as many entries as the list holds
  - *(Cross-references, kept out of the Case wording so each Case's criterion stays its own: /3 is the hand choice of AC-2.7.2/7 and AC-2.10.2/7, now able to land off the list; /5 is AC-4.1.15/4's whole cycle, counted over the list; AC-2.12.2/3's credited songs are AC-2.6.11's. AC-2.7.2/8 and AC-2.10.2/8's "where turning the cycle on would" is AC-2.7.1/3 and AC-2.10.1/3 under All and /2 here under My list.)*


---

### User Story 60 - Choose the melodic voice

*Traceability: `US-2.13` — Choose the melodic voice*

**As** the Practicing Musician, **I want** to choose whether melodic notes sound as a real piano, the synth, or the guitar, **so that** what I practise and compose against sounds like an instrument I want to hear, without losing the synth on days I prefer it.

*(Added 2026-10-24 at the maintainer's request: "I don't like the current synth sounds as the only option for piano. I would like a setting that lets me toggle the sound - real piano (look at what we did in fret-navigator project), synth and guitar … for the composer mode it will use the instrument displayed. but if i am in piano the setting will play piano or synth based on what the global setting is. if the global setting is guitar it will play piano." Before any work they were told what else this changes: it reverses the 2026-08-17 retirement of sampled piano audio (research.md D-003) and the 3.7.0 limit of one sampled voice, and it revises US-2.4 and US-19.7. They then decided four things. The piano is fret-navigator's Salamander Grand, **bundled** with the app rather than fetched, so it works offline and in the store builds. The choice applies in Practice as well as in the Composer. Piano is the default. The switch sits beside the Sound Mode switch. Constitution 3.9.0 records the second sampled voice.)*

**Independent Test**: Open a Melodic Pattern and assert the voice switch sits beside the Sound Mode switch with Piano pressed. Press Play and assert the piano's recordings are requested from the app's own origin, that the first notes sound through the synth if the recordings are not yet ready, and that later notes sound through the piano. Choose Synth while playing and assert the next note is synthesised, then Guitar and assert it is the guitar. Reload and assert the choice is remembered and that no Pattern changed. In the Composer, assert the Guitar view always plays the guitar, and that the Piano view plays the synth under Synth and the piano otherwise.

**Acceptance Scenarios**:

- **AC-2.13.1** — The voice switch offers every instrument beside the Sound Mode switch
  - **Given** a Melodic Pattern open in Practice
  - **When** the Practicing Musician looks at the Pattern header
  - **Then** beside the Sound Mode switch a voice switch offers Piano, Synth, Guitar, Electric guitar, Bass, Sax, Trumpet, Flute and Drums, with the voice in force pressed; the choice is an app preference, never Pattern content, and takes effect at once
  - *(Title, Then and /1 revised 2026-11-15 with US-19.12: the switch offered three voices. The maintainer, asked whether Practice should gain the four new instruments or keep its three, chose to offer them all, told the header control grows wider.)*
  - **Cases**:
    - **AC-2.13.1/1** — While the Pattern is Melodic, the Pattern header shows a voice switch — Piano, Synth, Guitar, Electric guitar, Bass, Sax, Trumpet, Flute, Drums — beside the Sound Mode switch, the voice in force pressed; while it is Percussive the switch is not shown
    - **AC-2.13.1/2** — Piano is the voice of a Pattern until another is chosen for it; the choice is remembered for that Pattern alone across loads, and is never Pattern content — choosing a voice never prompts on a shipped Pattern, never changes the Pattern, and no Pattern export carries it
    - **AC-2.13.1/3** — Choosing a voice while playing changes it from the next melodic note, with no restart
  - *(/2 revised 2026-11-15 at the maintainer's request, T504. It read: "Piano is the default; the choice is one app preference, the same on every Pattern and remembered across loads, and never Pattern content". The maintainer, asking for Arrangements: "if you change the instrument in practice mode it gets assigned to the pattern for next time you load that pattern", and, asked whether a choice should still carry to Patterns with none of their own: "The global default should be piano." So the one app-wide voice is retired: every Pattern is on Piano until a voice is chosen for it, and the choice is kept beside the Pattern in `rm.overlays.v1`, for owned and shipped Patterns alike, where a Pattern export never reaches. What `melodicVoice` held in `rm.settings.v1` is no longer read.)*

- **AC-2.13.2** — Practice plays the voice chosen
  - **Given** a Melodic Pattern in Practice
  - **When** a melodic note sounds — played back, or sounded at once
  - **Then** it sounds through the chosen voice, and nothing else about playback changes with it
  - **Cases**:
    - **AC-2.13.2/1** — Under Piano, a melodic note sounds through the Salamander Grand recording nearest its MIDI note, re-pitched to that note, louder at each stronger Accent Level
    - **AC-2.13.2/2** — Under Synth, a melodic note sounds through the ported synthesis chain
    - **AC-2.13.2/3** — Under Guitar, a melodic note sounds through the sampled guitar of US-19.7
    - **AC-2.13.2/4** — Percussive notes and the metronome click sound the same whatever the voice
    - **AC-2.13.2/5** — Under Electric guitar, Bass, Sax or Trumpet, a melodic note sounds through that instrument's samples, loaded as AC-19.12.5 says
    - **AC-2.13.2/6** — Under Flute, a melodic note sounds through the flute's samples, and under Drums it sounds the synthesised drum its MIDI note names (AC-19.13.1)
  - *(/5 added 2026-11-15 with US-19.12, and /6 the same day with US-19.13 /2's title lost its closing "of AC-2.4.1" the same day: a criterion's number inside another's title made every test named for /2 count as a misnamed test of AC-2.4.1. The chain /2 means is still AC-2.4.1's.)*

- **AC-2.13.3** — The Composer plays each part's own instrument
  - **Given** the Composer
  - **When** a melodic note sounds — tapped on the instrument, or played back
  - **Then** it sounds through the instrument chosen for its part (US-19.12), and the voice Practice has chosen decides nothing here
  - *(Revised 2026-11-15 with US-19.12, at the maintainer's request: "I have a synth as well but right now it's just a flavor of piano sound and it should actually be a selectable instrument." It read "The Composer plays the instrument on screen": the Guitar view sounded the guitar, and the Piano view the piano unless Synth was the voice chosen in Practice. That last rule is retired — Synth is an instrument a part is set to — and the instrument is now the part's, not the screen's. The maintainer approved the reversal before any work.)*
  - **Cases**:
    - **AC-2.13.3/1** — A part's melodic notes sound through the instrument chosen for that part, whatever voice Practice has chosen
    - **AC-2.13.3/2** — Synth is an instrument of its own: a part on Piano sounds the sampled piano and a part on Synth the synth, whatever voice Practice has chosen

- **AC-2.13.4** — The piano ships with the app, and loading it never blocks or silences
  - **Given** the piano is the voice a note would sound with
  - **When** its recordings have not been requested, are on their way, or have failed
  - **Then** they are requested from the app's own origin at the first moment the piano could sound and never on page load, every note sounds through the synth until its recording is ready, and a failure shows a notice with Retry
  - **Cases**:
    - **AC-2.13.4/1** — The recordings are served from the app's own origin, and none is requested on page load; the first moment the piano could sound — Play, a note sounded at once, or choosing Piano — requests them, each once
    - **AC-2.13.4/2** — While a note's recording is not ready, the note sounds through the synth instead, and the voice switch shows the piano loading
    - **AC-2.13.4/3** — A failed load shows a non-blocking notice with Retry beside the voice switch; notes keep sounding through the synth, and Retry requests the recordings again
    - **AC-2.13.4/4** — The piano's credit — Salamander Grand Piano by Alexander Holm, CC BY 3.0 — is shown in the Composer's attribution line beside the guitar's, and as the Piano option's description

- **AC-2.13.5** — The screen-off render plays the chosen voice
  - **Given** a Melodic Pattern playing, on a browser that renders the run ahead for a locked screen (AC-4.1.15)
  - **When** the run is rendered
  - **Then** its melodic notes sound through the voice the live transport is using, loaded on the render's own context, or through the synth when that voice's samples are not ready
  - **Cases**:
    - **AC-2.13.5/1** — With the piano in force and its recordings loaded, the render sounds its melodic notes through the piano; with them not loaded, through the synth
    - **AC-2.13.5/2** — With the guitar in force and its samples loaded, the render sounds its melodic notes through the guitar; with them not loaded, through the synth

---

### User Story 61 - Play a MIDI instrument into the Composer

*Traceability: `US-19.10` — Play a MIDI instrument into the Composer*

**As** the Composer, **I want** a MIDI keyboard or MIDI guitar connected to the computer to play the Composer's instrument view exactly as tapping it does, **so that** I can record a melody on the instrument in my hands instead of clicking each note on the screen — and still tap when that is quicker, with nothing to switch.

*(Added 2026-10-24 at the maintainer's request: "If I have a midi device connected, is it feasible for the keyboard or guitar in Compose mode … to actually take input from the midi device instead of me needing to click the note on the screen?" Decisions taken with the maintainer the same day: input is monophonic for now — every note-on is one note, and several voices in layers may come later; a MIDI note behaves exactly as a tap on that note, so it advances to the next syllable only in record mode; taps and MIDI work interchangeably with no setting; with several devices a picker chooses among them, disabled otherwise; a note the instrument on screen has no place for flashes "out of range"; the browser's MIDI permission is asked for on entering the Composer. Web first: Web MIDI exists in Chrome, Edge and Firefox but not in Safari or any iOS browser, so this story says what those browsers show, and the store builds' native MIDI is a later layer behind the same seam (research.md D-019).)*

**Independent Test**: With a fake MIDI device connected, enter the Composer and assert MIDI access was asked for once; load a four-syllable rhythm, press Record, and send four note-ons, asserting each lands on the next syllable exactly as a tap would, sounds, and lights its key or fret; send a note the keyboard does not have and assert nothing is recorded and the record bar says it is out of range; connect a second device and assert the picker is enabled offering All devices and both names, choose one and assert the other's notes are ignored; switch to Practice and assert MIDI notes do nothing; and with no Web MIDI at all assert the picker is disabled saying why while taps still record.

**Acceptance Scenarios**:

- **AC-19.10.1** — A MIDI note plays the Composer exactly as a tap does
  - **Given** the Composer, with a MIDI device connected and access allowed
  - **When** the device sends a note-on
  - **Then** that note is taken exactly as a tap on the instrument view's key or fret for it would be — heard at rest, while playing and while recording (AC-19.2.4, AC-19.3.4), recorded onto the target and moving on in record mode (AC-19.4.2), re-pitching the selection out of it (AC-19.5.2) — one note per note-on, with taps still working alongside and no setting between them; and in Practice a MIDI note does nothing
  - **Cases**:
    - **AC-19.10.1/1** — A note-on sounds that note with the instrument view's voice, at rest, while the composition plays and while recording, as a tap on it does
    - **AC-19.10.1/2** — In record mode a note-on gives the target that note and moves it to the next syllable without one, leaving record mode after the last; out of record mode it re-pitches the selected Slot and moves nothing
    - **AC-19.10.1/3** — Input is monophonic: each note-on is one note, notes played together are taken one after another in the order they arrive, a note-off or a note-on at velocity 0 does nothing, and how hard a key is struck does not change the note taken
    - **AC-19.10.1/4** — Taps and MIDI notes can be mixed freely in one recording, with no setting to change between them
    - **AC-19.10.1/5** — Outside the Composer a MIDI note does nothing: no sound, and no change to any Pattern

- **AC-19.10.2** — The instrument view shows where a MIDI note landed
  - **Given** a MIDI note taken by the Composer (AC-19.10.1)
  - **When** the Composer looks at the instrument view
  - **Then** the place that note is played lights briefly, so a note played without looking at the screen can be seen
  - **Cases**:
    - **AC-19.10.2/1** — In the Piano view the key for the note lights, and goes out again within a second
    - **AC-19.10.2/2** — In the Guitar view every visible, playable fret that sounds the note lights, and goes out again within a second

- **AC-19.10.3** — A note the instrument view has no place for is out of range
  - **Given** the Composer
  - **When** a MIDI note arrives that the instrument view on screen has no key or fret for
  - **Then** it is neither heard nor recorded — as a fret under the capo is inert (AC-19.2.4/2) — the target and the selection stay where they were, and the record bar flashes the note's name and that it is out of range
  - **Cases**:
    - **AC-19.10.3/1** — In the Piano view a note outside the key count's range is neither heard nor recorded, and the record bar shows its name, out of range for that many keys
    - **AC-19.10.3/2** — In the Guitar view a note with no visible, playable fret — below the capo, beyond the lowest or highest note of the board, or outside the visible frets — is neither heard nor recorded, and the record bar shows its name, not on the visible frets
    - **AC-19.10.3/3** — An out-of-range note leaves the target, the selection and every recorded note as they were, and the flash clears on its own

- **AC-19.10.4** — A device picker when there is more than one device
  - **Given** the Composer, with MIDI access allowed
  - **When** the Composer looks at the Composer's controls
  - **Then** a MIDI input picker sits among them: disabled with no device or one, saying which; enabled with two or more, offering All devices — the default — and each device by name; the choice remembered, and the list following devices as they are connected and disconnected
  - **Cases**:
    - **AC-19.10.4/1** — With no device connected the picker is disabled and says none is connected; with one it is disabled and names that device, whose notes are taken
    - **AC-19.10.4/2** — With two or more devices the picker is enabled, offering All devices and each device by name, All devices on first use; with one device chosen, notes from the others are ignored
    - **AC-19.10.4/3** — The choice is remembered in `rm.settings.v1` and is in force after a reload; while the chosen device is not connected, notes from every device are taken
    - **AC-19.10.4/4** — A device connected or disconnected while the Composer is open is added to or removed from the picker at once, with no reload

- **AC-19.10.5** — MIDI access is asked for on entering the Composer, and never blocks it
  - **Given** a browser
  - **When** the Composer is entered
  - **Then** MIDI access is asked for then, and only once in a page load; where the browser has no Web MIDI, or access is refused, the picker is disabled and says why, and the instrument view, taps and recording work exactly as without a device
  - **Cases**:
    - **AC-19.10.5/1** — Entering the Composer asks the browser for MIDI access, without system-exclusive messages; leaving and entering again in the same page load does not ask again
    - **AC-19.10.5/2** — Where the browser has no Web MIDI — Safari, and every browser on iPhone and iPad — the picker is disabled and says MIDI input needs Chrome, Edge or Firefox, and tapping records as before
    - **AC-19.10.5/3** — Where access is refused, the picker is disabled and says MIDI access was not allowed, and tapping records as before

---

### User Story 62 - Add a variation to a loop *(withdrawn 2026-10-31)*

*Traceability: `US-10.3` — withdrawn. No criteria are in force.*

*(Note 2026-11-01: the redesign is User Story 67, US-10.4 — Vary a loop.)*

*(Withdrawn 2026-10-31 at the maintainer's request (T446): "After playing with the feature, I don't like how it's implemented and I am going to need to redesign it." The story added an Add variation picker that appended a copy of a loop's phrase with one of 23 named devices applied, then a step to audition the copy before accepting it. It shipped in PR #145 and PR #149 and was taken out whole: the picker, its device catalogue, its Composer and Melody-group controls, the phrase length it remembered, and its 48 criteria. The redesign will be specified as a new story with new IDs rather than by reviving these, so nothing here constrains it. What was learnt is kept in research.md D-020. Two passages elsewhere changed with the withdrawal: AC-15.1.8 drops the Melody group's Measures row the story added, and US-2.14's rationale and D-021 note where the roll's `pick` now lives. A remembered phrase length already in a browser's Local Metadata is left there unread; it is not Pattern content and no export carries it.)*

---

### User Story 63 - Roll the dice across the Melody group

*Traceability: `US-2.14` — Roll the dice across the Melody group*

**As** the Composer, **I want** one Roll the dice button in the Melody group that re-picks every melodic setting at random — Key, Scale, Register, Progression, Chord changes, Fill and Voicing — except the ones I have marked No dice, **so that** I can hear a loop in a setting I would never have chosen, keeping the parts I have already decided on, without working seven pickers one at a time.

*(Note 2026-10-31: US-10.3, whose picker this request was made beside, has since been withdrawn (T446). Nothing in this story depended on it except the four-line `pick` its roll borrowed, which now lives in `core/dice.js` unchanged.)*

*(Added 2026-10-25 at the maintainer's request, made while reviewing US-10.3's picker: "it would be good to have a roll the dice button. Essentially for each control that could be randomized could have a roll the dice or locked toggle, so the dice roll only picks a random option for the controls that don't have a lock on them." They asked for the framing "No dice" rather than "lock". Deferred from US-10.3 under research.md D-020 and taken up the same day as its own story. Decisions taken with the maintainer the same day: all seven controls take part — Key, Scale, Register, Progression, Chord changes, Fill and Voicing — and a Pattern with no progression is given one, so its Fill, Voicing and Chord changes roll too; the chord editors, the octave stepper, the Fills and Progressions cycles and their Repeats never roll, and tempo and swing are Practice settings, not Melody; the button stands at the head of the Melody group, with a No dice toggle beside each control where it already sits; No dice holds for the session only, as the variation picker's group toggles do; Auto landing. Each setting rolls to a value other than the one in force, so a roll is always audible on every control it touches. Randomness comes from outside `core/`, as Give me one's does (US-14.1) and the variation picker's (AC-10.3.4/7): `core/dice.js` takes its random numbers from the caller (research.md D-021).)*

**Independent Test**: Under Lab, load an owned Melodic Pattern in C Ionian at Normal with no progression; with the page's random number fixed, press Roll the dice and assert the Key, Scale and Register each changed to a different value, the Pattern gained a progression from the catalogue with the default fill, every stored Pitch is as it was, the Pattern auto-saved, and one Undo takes all of it back; mark Key and Fill No dice, roll again and assert the Key and the fill are as they were while Scale, Register, Progression, Chord changes and Voicing changed; set the Fills cycle to a two-entry My list, mark everything else No dice, roll and assert the fill is the other entry on the list; reload and assert every No dice mark is cleared and nothing of them is in the Pattern's JSON; on a shipped Pattern assert the naming prompt comes first and cancelling it changes nothing; mark every control No dice and assert the button is disabled saying nothing is left to roll; switch to Percussive and assert the button is absent with the group; and under Make it melodic and Combine patterns assert the button stands at the head of the Melody group.

**Acceptance Scenarios**:

- **AC-2.14.1** — Roll the dice re-picks every Melody control not marked No dice
  - **Given** a Melodic Pattern with the Melody group on screen
  - **When** the Composer presses Roll the dice
  - **Then** every control taking part that is not marked No dice takes a value chosen at random from what it offers, as one edit that lands exactly as choosing those values by hand would; a control marked No dice keeps its value
  - **Cases**:
    - **AC-2.14.1/1** — Roll the dice stands at the head of the Melody group wherever the group is shown — Lab, Make it melodic and Combine patterns alike — and is absent with the group in Percussive mode
    - **AC-2.14.1/2** — One press gives every control not marked No dice a value different from the one in force, chosen at random from what that control offers, as one edit that one Undo takes back whole
    - **AC-2.14.1/3** — A control marked No dice keeps its value, whatever the roll gives the others
    - **AC-2.14.1/4** — Into an owned Pattern the result auto-saves at once (US-7.2); on a shipped Pattern the roll is the first edit and the naming prompt of US-7.3 comes before anything is rolled, cancelling it leaving the Pattern as it was
    - **AC-2.14.1/5** — With every control taking part marked No dice the button is disabled saying nothing is left to roll
    - **AC-2.14.1/6** — A rolled fill or progression is where its cycle begins again while that cycle is on, as choosing it in its picker is
  - *(Cross-references, kept out of the Case wording so each Case's criterion stays its own: /6's cycle restarts are AC-2.7.2/7's and AC-2.10.2/7's.)*

- **AC-2.14.2** — What each roll may land on
  - **Given** a roll of the dice
  - **When** a setting taking part is rolled
  - **Then** it lands on one of the values below, never the one already in force while another is offered; and a setting that exists only under a progression is rolled only where a progression is in force once the Progression's own roll is done
  - **Cases**:
    - **AC-2.14.2/1** — Key: one of the twelve Keys
    - **AC-2.14.2/2** — Scale: one of the catalogue's scales, every category together
    - **AC-2.14.2/3** — Register: one of Bass, Low, Normal, High and Lead
    - **AC-2.14.2/4** — Progression: one from the catalogue — My list when Cycle progressions is set to it, the whole catalogue otherwise — never None; a Pattern without a progression is given one, voiced Closest and with the default fill, exactly as choosing it would be
    - **AC-2.14.2/5** — Chord changes: the other of Every Measure and Every pass
    - **AC-2.14.2/6** — Fill: one from the catalogue — My list when the Fills cycle is set to it, the whole catalogue otherwise — never None
    - **AC-2.14.2/7** — Voicing: one of the named voicings, never Custom
    - **AC-2.14.2/8** — Nothing else is rolled: every stored Pitch is as it was, each chord's root, quality and bass are what the rolled Progression and Voicing give, and the armed octave, the Fills and Progressions cycles, their Repeats, the tempo and the swing are untouched
  - *(Cross-references, kept out of the Case wording: /4's voicing and default fill are AC-2.11.3/7's and AC-2.6.1/7's; /6's and /4's My list are AC-2.12.1's.)*
  - *(Note 2026-10-31 with US-2.15 (T454): /6's Fill roll also clears every chord's own fill, so the rolled fill is heard on every chord, and Fill marked No dice leaves them (AC-2.15.3/3); /8 is unchanged — a chord's own fill is neither a root, a quality nor a bass. The maintainer's ruling the same day.)*

- **AC-2.14.3** — No dice, per control
  - **Given** the Melody group
  - **When** the Composer looks at a control the roll can change
  - **Then** a No dice toggle stands beside it, pressed to keep that control out of the roll, and toggling it changes nothing else
  - **Cases**:
    - **AC-2.14.3/1** — Each of Key, Scale, Register, Progression, Chord changes, Fill and Voicing carries a No dice toggle beside it, shown with the control and pressed while the control is kept out of the roll; toggling it changes no Pattern content
    - **AC-2.14.3/2** — The marks hold for the session and a reload clears them; they are neither Pattern content nor a setting: nothing auto-saves, a shipped Pattern is never prompted for a name, and no export carries them
    - **AC-2.14.3/3** — The marks are the same on every Pattern in the session: a mark set on one Pattern holds when another is loaded

---

### User Story 64 - A fill for each chord of the progression

*Traceability: `US-2.15` — A fill for each chord of the progression*

**As** the Composer, **I want** any chord of the progression to carry a fill of its own in place of the Pattern's Arpeggio, **so that** a loop varies as it goes round — Ascending over the first three chords and Descending over the last — instead of dealing one shape over every chord.

*(Added 2026-10-31 at the maintainer's request, the first piece of the variations redesign that replaced US-10.3: "musical interest requires variation … Currently the fill pattern is fixed for the rhythm pattern — is applied on every measure or pass based on the configuration. But what I want to do is be able to select a top level pattern (what already exists) but also override it for each chord within the progression. So if there are 4 chords in the progression, the first three could use the top level Ascending fill and the last could use a descending fill. Let's start with building this feature and then we will leverage this for broader variations applications." Decisions taken with the maintainer the same day: a fill in force under Cycle fills or a Song deals every chord, each chord's own fill suspended until it ends, so the fill being auditioned is always heard; the Fill roll of Roll the dice sets the Arpeggio and clears every chord's own fill, so the roll is audible on every chord; a chord's own fill exists only under an Arpeggio — the picker is absent at None and setting None drops them — and the picker offers no "as stamped", so a stamped melody never mixes with a dealt chord in this story; a new progression's chords carry none. Auto landing. A chord's fill is Pattern content, which is what makes it the seed of the broader work: it is saved, exported, undone, compared and prompted for exactly as the chord's quality and bass are (AC-2.6.2, US-2.11), and the deal, which already restarts at every chord change (AC-2.6.6/2), takes the chord's fill at that restart — so playback, the note bands, the score and MIDI export follow from the one place they always have (research.md D-022).)*

**Independent Test**: Under Lab, load an owned Melodic Pattern with four sounding Slots a Measure, set I–IV–V–I changing every pass with the Arpeggio at Ascending, and assert each chord-editor row carries a Fill picker reading As above; set the fourth chord's picker to Descending and assert the Arpeggio picker still reads Ascending, the first three rows still read As above, the Pattern auto-saved, the grid's note bands and the score name the fourth pass's steps from the highest role down while the first three rise, the MIDI export's fourth pass carries those notes, and one Undo returns the row to As above; set the Arpeggio to None and assert every row's picker is gone, then back to Ascending and assert the fourth chord's fill did not return; choose Descending for chord four again, turn Cycle fills on and assert the note bands follow the cycled fill on every pass, then turn it off and assert the fourth pass is Descending again with the Pattern's JSON unchanged throughout; mark every control but Fill No dice, Roll the dice and assert the Arpeggio changed and every row reads As above, one Undo taking both back; on a shipped Pattern assert the naming prompt comes first and cancelling it changes nothing; and in the possible-duplicates view assert two Patterns differing only in one chord's fill are not listed as duplicates.

**Acceptance Scenarios**:

- **AC-2.15.1** — Each chord may carry its own fill
  - **Given** a Melodic Pattern with a progression and an Arpeggio set
  - **When** the Composer looks at the chord editor
  - **Then** each chord's row carries a Fill picker, reading As above until a fill is chosen for that chord, and choosing one changes that chord alone
  - **Cases**:
    - **AC-2.15.1/1** — Each chord-editor row carries a Fill picker after the bass, offering As above first and then the whole fill catalogue under its group headings; As above names the Pattern's Arpeggio, and a row reads As above until a fill is chosen for its chord
    - **AC-2.15.1/2** — The picker is absent from every row while the Arpeggio is None, and setting the Arpeggio to None drops every chord's own fill, so setting it again afterwards finds every row at As above
    - **AC-2.15.1/3** — Choosing a fill for one chord changes that chord alone: the Arpeggio picker still shows the Pattern's Arpeggio and every other row keeps As above or its own fill
    - **AC-2.15.1/4** — Changing the Arpeggio changes what As above deals and leaves each chord's own fill as it is
    - **AC-2.15.1/5** — A chord's fill is Pattern content: it is saved with the Pattern and survives a reload, auto-saves into an owned Pattern, is one Undo step, is carried by the Pattern's JSON export and its submission, and on a shipped Pattern goes through the naming prompt, cancelling it leaving the Pattern as it was
    - **AC-2.15.1/6** — Choosing a progression from the picker gives fresh chords with no fill of their own, a chord added with + Chord has none, editing a chord's root, quality or bass keeps its fill, and removing a chord takes its fill with it

- **AC-2.15.2** — The deal follows each chord's own fill
  - **Given** a Pattern in which a chord carries its own fill
  - **When** the Pattern plays
  - **Then** the deal, restarting at that chord as it always does, deals that chord's fill, and the Pattern's Arpeggio deals every chord without one
  - **Cases**:
    - **AC-2.15.2/1** — Under I–IV–V–I changing every pass with the Arpeggio at Ascending and the fourth chord at Descending, four sounding Slots a Measure deal Root 3rd 5th Root in the first three passes and 5th 3rd Root 5th in the fourth; under every-Measure changes the same holds Measure by Measure, each chord's span dealt from its own fill's first step
    - **AC-2.15.2/2** — Playback, the grid's note bands, the score and MIDI export all sound and show the chord's own fill, from the one timeline, and the pitch strip still says the notes follow the arpeggio
    - **AC-2.15.2/3** — A chord whose own fill walks into the next chord aims its approach at the next chord's bass exactly as that fill does as the Arpeggio, whatever fill the next chord carries
    - **AC-2.15.2/4** — Choosing Progression None bakes the first pass as it sounded, a chord's own fill included, so the first pass sounds exactly as before

- **AC-2.15.3** — A fill in force, and a roll of the dice, reach every chord
  - **Given** a Pattern in which a chord carries its own fill
  - **When** Cycle fills or a Chain puts a fill in force, or the Fill control is rolled
  - **Then** the fill in force deals every chord while it lasts, writing nothing, and the roll sets the Arpeggio and clears every chord's own fill, so what is being auditioned or rolled is heard on every chord
  - **Cases**:
    - **AC-2.15.3/1** — While Cycle fills has a fill in force it deals every chord, each chord's own fill suspended; turning cycle mode off, or stopping where stopping returns the Pattern's own fill, returns the Arpeggio and each chord's own fill together, and the Pattern's JSON is unchanged throughout
    - **AC-2.15.3/2** — While a Chain plays, its fill in force deals every chord the same way, and Stop returns the Arpeggio and each chord's own fill together
    - **AC-2.15.3/3** — Rolling the Fill control sets the Arpeggio to the rolled fill and clears every chord's own fill, as one edit that one Undo takes back whole; with Fill marked No dice each chord's own fill is as it was
  - *(Cross-references, kept out of the Case wording so each Case's criterion stays its own: /1's cycle is AC-2.7.1 and AC-2.7.2's, /2's Chain is AC-18.1.3's, /3's roll is AC-2.14.2/6's and its No dice AC-2.14.3's.)*

### User Story 65 - Chords with a member left out, and a wider chord catalogue

*Traceability: `US-2.16` — Chords with a member left out, and a wider chord catalogue*

**As** the Composer, **I want** to strike any member but the root from a chord, and to choose from the chords a chart actually names — power chords, 6/9, 7♭9, 13ths — **so that** a progression is voiced the way I would play it: Em7 as root, 5th and 7th with no 3rd, G6 with no 5th, a C13 with the 11th left out as every chart leaves it.

*(Added 2026-10-31 at the maintainer's request, the second piece of the variations work after US-2.15: "we need to beef up the available number of chords. There is a decent selection now but there are many variations of chords where you may not play a note. For example, if I play a Em7, I may choose to play just the root, 5th and 7th and not actually play the minor third. Or I could play the minor third and not play the 5th. Similar if I play a G6, I may not play the fifth or the third. There are a lot of options here for various chords and we need those options that add or subtract degrees in that chord." Decisions taken with the maintainer the same day: subtraction is a setting on the chord — an Omit toggle per member but the root — rather than a quality for every combination, so one control covers every chord in the catalogue including the new ones; addition is the catalogue widening from nineteen qualities to forty-one in eight groups, reaching 11th and 13th chords, which makes the 11th and 13th roles of the chord-tone model beside the 9th; a chord keeps at least two members, the root always one of them, and the root itself cannot be struck — it anchors the bass and every fill; Auto landing. An omitted member is gone from every reading of the chord — the fill deals the remaining members, the Bass picker offers them, the stack is built from them, the name says what is left out — and the fill deals that chord no step for the omitted member, while a role the chord never had still falls to its next-lower member (AC-2.6.4/2, AC-2.6.6/5) — *(so revised 2026-11-01; as first landed the omitted member's step fell to the next-lower member too, and the maintainer heard the doubled root, AC-2.16.2/1)*. An omission is Pattern content for the reason a bass is: it changes what the chord sounds, so it is saved, exported, undone, compared and prompted for as the quality and bass are (AC-2.6.2, US-2.11), and a Pattern whose chords omit nothing is unchanged (research.md D-023).)*

**Independent Test**: Under Lab, load an owned Melodic Pattern with four sounding Slots a Measure, set I–IV–V changing every pass with the Arpeggio at Ascending and the first chord at m7, and assert its chord-editor row carries Omit toggles 3, 5 and 7, none pressed; press 3 and assert the row's name reads Cm7(no3), the chord strip's numeral i7(no3), the Bass picker offers C, G and B♭, the Pattern auto-saved, the first pass's note bands read C4 C4 G4 B♭4 and the MIDI export's first pass carries those notes, and one Undo restores the 3rd; press 5 as well and assert the name reads Cm7(no3,5) and the 7 toggle is disabled; set the quality to minor and assert the name reads Cm with nothing omitted; set every chord to 5 and assert the note bands deal root and fifth alone; open the quality picker and assert its eight group headings and forty-one entries; set a chord to 13 and assert the Bass picker lists six members and the note bands can read 13; on a shipped Pattern assert the naming prompt comes first and cancelling it changes nothing; and in the possible-duplicates view assert two Patterns differing only in one chord's omission are not listed as duplicates.

**Acceptance Scenarios**:

- **AC-2.16.1** — Any member of a chord but its root can be left out
  - **Given** a Melodic Pattern with a progression
  - **When** the Composer looks at a chord's row in the chord editor
  - **Then** it carries an Omit toggle for each member of the chord but its root; pressing one strikes that member from that chord alone, the chord's name and numeral say what is left out, and at least two members always remain
  - **Cases**:
    - **AC-2.16.1/1** — Each chord-editor row carries, after the bass, one Omit toggle per member of the chord but its root, labelled as the member is — 3 and 5 on a triad; 3, 5 and 7 on a seventh chord; 2 or 4 in the 3rd's place on a sus chord and 6 in the 7th's on a sixth chord; 9, 11 and 13 as the chord has them — none pressed until a member is left out
    - **AC-2.16.1/2** — Pressing a toggle leaves that member out of that chord alone and pressing it again restores it, the name and numeral naming what is left out: Em7 with its 3rd struck is Em7(no3) and vi7(no3), with its 5th struck Em7(no5), with both Em7(no3,5); every other chord is unchanged
    - **AC-2.16.1/3** — At least two members always remain: a toggle whose press would leave one is disabled, so a triad can lose its 3rd or its 5th but not both, and a seventh chord can be left as its root and 7th
    - **AC-2.16.1/4** — Changing the chord's quality keeps every omission the new chord has a member for, and drops them all when together they would leave it fewer than two members; changing the root keeps them: G6(no5) made a 7 is G7(no5), Em7(no3) made minor is Em(no3), Em7(no3,5) made minor is Em
    - **AC-2.16.1/5** — The Bass picker offers the remaining members alone, and the bass stays on its member while the member remains and returns to the root when the member is struck: Em7/B with its 3rd struck is Em7(no3)/B and offers E, B and D; with its 5th struck instead it sits over E
    - **AC-2.16.1/6** — An omission is Pattern content: it is saved with the Pattern and survives a reload, auto-saves into an owned Pattern, is one Undo step, is carried by the Pattern's JSON export and its submission, tells two otherwise identical Patterns apart, and on a shipped Pattern goes through the naming prompt, cancelling it leaving the Pattern as it was; a Pattern whose chords leave nothing out is exactly as it was before
    - **AC-2.16.1/7** — Choosing a progression from the picker gives chords leaving nothing out, a chord added with + Chord copies the last chord's omissions with its quality, and removing a chord takes them with it

- **AC-2.16.2** — A member left out is gone from every reading of the chord
  - **Given** a chord with a member left out
  - **When** a fill deals it, a stored chord-tone Pitch resolves through it, or its bass is chosen
  - **Then** the chord is its remaining members: the fill deals them, the stack is built from them bass upward, a role naming the struck member falls to the chord's next-lower member, and playback, the grid's note bands, the score and MIDI export agree
  - **Cases**:
    - **AC-2.16.2/1** — A fill deals the remaining members and no step for a struck one: with every chord of I–IV–V struck to root and 5th, Ascending over four Slots a Measure deals Root 5th Root 5th — C4 G4 C4 G4 — and Cm7(no3) among triads deals Root 5th 7th Root, C4 G4 B♭4 C4, Descending over Em7(no3) D B E D; a member a chord never had is dealt no step either, so the G triad among sevenths under Descending deals D B G D
    - **AC-2.16.2/2** — The stack is the remaining members from the bass up and the bass is counted among them: Em7(no3) over its 5th in C at octave 4 sounds B4, D5, E5 as 5th, 7th, Root
    - **AC-2.16.2/3** — A stored chord-tone Pitch naming a struck member sounds the next-lower member, in playback, the note band, the score and the MIDI file alike: a 5th under C(no5) sounds E4 and its band reads 5 · E4
    - **AC-2.16.2/4** — Choosing Progression None bakes the first pass as it sounded, the struck members gone from it, so the first pass sounds exactly as before
  - *(Case /1 revised 2026-11-01 (T464): its last clause said a member a chord never had still falls to its next-lower member, which dealt a triad among seventh chords a doubled note; the maintainer chose to deal a chord its own members only, as a struck member already was. AC-2.6.6/5 and AC-2.16.3/3 revised with it.)*
  - *(/1 revised 2026-11-01, the day after it landed: as first written, a struck member's step fell to the chord's next-lower member when another chord of the progression still had the member, so Em7(no3) under Descending sounded D B E E. The maintainer, hearing it: "I would think it would do D B E D." A struck member now drops out of the roles that chord is dealt — the musician struck it, so no step is dealt for it — while a member a chord never had (a triad among sevenths) still falls to the next-lower member, so no Pattern saved before this story changes. A stored chord-tone Pitch naming a struck member still falls, /3 (T460).)*

- **AC-2.16.3** — The quality picker offers the chords a chart names, in groups
  - **Given** a Melodic Pattern with a progression
  - **When** the Composer opens a chord's quality picker
  - **Then** it offers forty-one qualities under eight group headings, each spelled as a chart spells it, with the 11th and 13th as roles of their own
  - **Cases**:
    - **AC-2.16.3/1** — The quality picker offers, under group headings: Triads — major, minor, diminished, augmented, 5; Suspended — sus2, sus4, 7sus4, 7sus2, 9sus4; Sixths — 6, m6, 6/9, m6/9; Sevenths — maj7, m7, 7, m7♭5, dim7, mMaj7, 7♭5, 7♯5, maj7♯5; Added — add9, madd9, add11, madd11; Ninths — 9, maj9, m9, 7♭9, 7♯9; Elevenths — 11, m11, maj7♯11, 7♯11, maj9♯11; Thirteenths — 13, maj13, m13, 7♭13
    - **AC-2.16.3/2** — Each new quality's members are its root and the intervals its name says, spelled from the root's letter: C5 is C G; C7sus2 is C D G B♭; C9sus4 is C F G B♭ D; C6/9 is C E G A D; Cm6/9 is C E♭ G A D; C7♭5 is C E G♭ B♭; C7♯5 is C E G♯ B♭; Cmaj7♯5 is C E G♯ B; Cmadd9 is C E♭ G D; Cadd11 is C E G F; Cmadd11 is C E♭ G F; C7♭9 is C E G B♭ D♭; C7♯9 is C E G B♭ D♯; C11 is C E G B♭ D F; Cm11 is C E♭ G B♭ D F; Cmaj7♯11 is C E G B F♯; C7♯11 is C E G B♭ F♯; Cmaj9♯11 is C E G B D F♯; C13 is C E G B♭ D A; Cmaj13 is C E G B D A; Cm13 is C E♭ G B♭ D A; C7♭13 is C E G B♭ A♭ — the 13ths leaving the 11th out as a chart does
    - **AC-2.16.3/3** — The 11th and 13th are roles beside the 9th: the Bass picker of C13 lists C, E, G, B♭, D and A, a dealt or stored 11th or 13th reads 11 or 13 in its note band, a stored one on a chord lacking the role falls to the next-lower member as the 9th does, and a fill deals a chord no step for a role it lacks
    - **AC-2.16.3/4** — Nothing already written changes: every catalogue progression spells the chords it did, a stored quality is unchanged, and the numeral is lowercase from a minor third as before — ii11 and I5
    - **AC-2.16.3/5** — Changing a chord's quality on a shipped Pattern still goes through the naming prompt, and a quality the picker gained can be chosen there as any other
  - *(Case /3 revised 2026-11-01 (T464) with AC-2.16.2/1: it said a dealt 11th or 13th on a chord lacking the role falls to the next-lower member, so Ascending over F among C13 sounded F A C C C C. Under the maintainer's ruling a fill deals a chord its own members only; a stored 11th or 13th still falls, as a stored 9th does (AC-2.6.4/2).)*

- **AC-2.16.4** — A fill takes its positions round a chord of two members
  - **Given** a progression whose chords have two members between them — power chords, or triads each struck to root and 5th
  - **When** a fill that names positions of the stack is dealt
  - **Then** a shape written for three members finds its 3rd's position on the bass and its 5th's on the chord's other member, so every fill in the catalogue still deals
  - **Cases**:
    - **AC-2.16.4/1** — Alberti over C5 deals Root 5th Root 5th, Root and fifth deals Root 5th, Travis picking deals Root Root↑ 5th Root↑, and Up and down deals Root 5th as it does over two roles
  - *(Clarified 2026-11-01 (T464) on /1: an audit of every fill over two-member chords found Repeated 5th on top and Upper neighbour on the 5th threw — they read the stack's third position directly, and over two members there is none — so playback over a power chord or a chord struck to two members stopped under either. They now take the 5th's position as the rest of the catalogue does: over C5 the 5th on top is G. No criterion changes.)*

### User Story 66 - Start a chord progression from scratch

*Traceability: `US-2.17` — Start a chord progression from scratch*

**As** the Composer, **I want** to start a chord progression from nothing — one chord that I add to and edit — **so that** I can write the chords I hear instead of finding the nearest catalogue entry and editing it away.

*(Added 2026-10-31 at the maintainer's report: "I don't see a way to build a custom progression. It seems I have to pick a progression and then just edit it." That was true as built: the chord editor appeared only once a catalogue entry was chosen, and Custom named edited chords after the fact without ever being something to choose. Decisions taken with the maintainer the same day: one permanent Custom entry, second after None, which both starts a progression and names chords that match no entry, rather than a second entry for starting; the chord it starts with is the tonic chord of the Key and scale, spelled as a catalogue pick is, not always a major triad; the Arpeggio follows AC-2.6.1/7; Auto landing. AC-2.6.1/1 is revised to place the entry. No data-model change: a progression of one chord was always valid (§7 rule 14).)*

**Independent Test**: Under Lab, load an owned Melodic Pattern in C Aeolian with four sounding Slots a Measure and no progression, choose Custom from the progression picker, and assert the Pattern holds one chord — Cm over its root, changing every pass — with the Arpeggio at Ascending, one chord-editor row, and the picker reading Custom; set the scale to Ionian, press + Chord twice, set the roots to 4 and 5, and assert the chord strip reads C, F, G and the picker reads I–IV–V; set the second root to ♭6 and assert the picker reads Custom again; Undo back past the start and assert the progression is gone; reload and assert the saved Pattern carries the chords; then load the Pattern as shipped, choose Custom, cancel the naming prompt and assert nothing changed.

**Acceptance Scenarios**:

- **AC-2.17.1** — A progression is started from one chord instead of a catalogue entry
  - **Given** a Melodic Pattern, with or without a progression
  - **When** the Composer chooses Custom from the progression picker
  - **Then** the Pattern takes a progression of one chord, the tonic chord of its Key and scale, and the chord editor opens on it
  - **Cases**:
    - **AC-2.17.1/1** — The picker offers Custom second, after None and before the first catalogue heading, whether or not a progression is in force
    - **AC-2.17.1/2** — Choosing Custom gives the Pattern one chord, the tonic of the Key spelled from the scale as a catalogue pick spells it, over its root: C in C Ionian, Cm in C Aeolian and under C Minor Pentatonic, D in D Mixolydian
    - **AC-2.17.1/3** — The Arpeggio already chosen stays and Ascending is set only when it is None, as a catalogue pick does; a progression begun with none in force changes every pass, and one begun over a progression keeps its change setting
    - **AC-2.17.1/4** — Choosing Custom while a catalogue progression is in force replaces its chords with the one chord, and every stored Pitch is left exactly as it was
    - **AC-2.17.1/5** — Under Cycle progressions, choosing Custom turns the cycle off, as None does, so the one chord is what sounds
    - **AC-2.17.1/6** — Starting from scratch is a Pattern edit: it is one Undo step, auto-saves into an owned Pattern, and on a shipped Pattern goes through the naming prompt, cancelling it leaving the Pattern as it was

- **AC-2.17.2** — The chords are built from the one chord, and the picker says what they are
  - **Given** a progression started from scratch
  - **When** the Composer builds it in the chord editor
  - **Then** + Chord, each chord's root, quality, Bass, Omit and Fill, and its removal work as they do on a catalogue progression, and the picker reads Custom until the chords match a catalogue entry
  - **Cases**:
    - **AC-2.17.2/1** — The chord editor opens with one row; + Chord adds a copy of the last chord, up to sixteen, and a chord is removed down to one, never to none
    - **AC-2.17.2/2** — The picker reads Custom while the chords match no catalogue entry and names the entry when they do: one chord built into C, F and G reads I–IV–V, and that progression with its second root set to ♭6 reads Custom again
    - **AC-2.17.2/3** — Chords begun from scratch are the Pattern's as a catalogue entry's are: saved with it and surviving a reload, dealt by the Arpeggio on the grid, and carried into the MIDI file

---

### User Story 67 - Vary a loop

*Traceability: `US-10.4` — Vary a loop*

**As** the Practicing Musician, **I want** to add variations of my Pattern that play one after another as the loop goes round — each built from several techniques at once, heard before it is written, or rolled for me — and to keep adding them from the same original, **so that** a loop I practise for ten minutes keeps changing instead of repeating one Measure until it is tiresome.

*(Added 2026-11-01 at the maintainer's request, the redesign that User Story 62's withdrawal promised: "looping the exact same pattern over and over becomes tiresome. So when I create a new rhythm pattern I can add variations that will play in each successive loop. When the last variation plays it will return playing from the first pattern … It's important that the variation can use multiple techniques. it would also be good to have a roll the dice feature … it's also important that the original pattern be remembered since the variations will be of the original pattern and if I have a 1 measure pattern then I create a variation it will be a 2 measure pattern. But if I add another variation it should now be a 3 measure pattern (different than duplicating)." Asked what was wrong with the October build, the maintainer said: "The options for generating variations were mostly not musically interesting. The limit of only one technique was very limiting." Decisions taken with the maintainer the same day: a variation's chord changes — a different bass, quality, fill or omitted member for one chord — live as per-Measure chord overrides, Pattern content that travels with the Measure, rather than as a variation list kept apart from the Measures, which the maintainer had declined in October (research.md D-020) and declined again; the first version carries the maintainer's eight techniques, the dynamics of October's build, Breathe, Omit a member, Octave up and down, Halve the Beat and Rotate; Auto landing. The original is the Pattern's first Measures, remembered per Pattern as Local Metadata as October's was, and every variation is built from it, never from the latest copy. The terms: the **original** is the first Measures of the Pattern up to the remembered length; a **technique** is one named, deterministic change; a **candidate** is a copy of the original with a stack of techniques applied, heard in the loop but not yet written; a **variation** is a candidate that has been accepted and appended. See research.md D-025.)*

**Independent Test**: Under Lab, load an owned one-Measure Melodic Pattern in 4/4 with Beats on Straight 8ths, five sounding Slots, a progression Em–C–G–D changing every pass and the Arpeggio at Ascending; open Add variation and assert the dialog names Measure 1 as the original and the loop keeps playing; add Change a chord's quality on Em with Em7 and assert the loop now plays two Measures, the second sounding Em7's seventh in its deal while Measure 1 still sounds Em, and the Pattern is unchanged in storage; add Sixteenth fill on Beat 4 and assert both changes are heard together in Measure 2; press Accept and assert the Pattern has two Measures, Measure 2 carries the quality override and the 16ths, Measure 1 is untouched, it auto-saved, and one Undo removes both; open Add variation again and assert the original is still Measure 1; press Roll the dice and assert a candidate of one to three techniques is listed, each with its choice, and heard as a third Measure; press Accept and assert three Measures, each of 2 and 3 a variation of Measure 1; remove the last Measure and assert its overrides went with it; export MIDI and assert the Em7 seventh sounds in Measure 2 and the file carries no technique name; and assert the Pattern's JSON carries the override and no phrase length.

**Acceptance Scenarios**:

- **AC-10.4.1** — Accept appends a variation of the original
  - **Given** a Pattern whose original is known (AC-10.4.2)
  - **When** the musician accepts a candidate in the Add variation dialog
  - **Then** a copy of the original with the candidate's techniques applied is appended after the Pattern's last Measure, the Measures already there are untouched, and the result is treated exactly as Double Length treats its own: an owned Pattern auto-saves, a shipped Pattern is asked for a name first
  - **Cases**:
    - **AC-10.4.1/1** — The appended Measures are as many as the original, and every Time Signature, Recipe, Accent Level, Pitch and chord in them is the original's except where a technique's rule says otherwise
    - **AC-10.4.1/2** — The Measures the Pattern already held are unchanged, however many variations it already has
    - **AC-10.4.1/3** — Every variation is built from the original, never from the latest copy: three accepted candidates on a one-Measure Pattern give four Measures, each of Measures 2, 3 and 4 differing from Measure 1 only by its own techniques
    - **AC-10.4.1/4** — Editing focus moves to the first Slot of the appended copy on Accept, as it does after Double Length
    - **AC-10.4.1/5** — Into an owned Pattern the result auto-saves at once as one Undo step; on a shipped Pattern Accept is the first edit and the naming prompt comes before anything is applied, cancelling it leaving the Pattern as it was
    - **AC-10.4.1/6** — Add variation is enabled only while the Pattern's length plus the original's length is within the 32-Measure cap, and says so when it is not
    - **AC-10.4.1/7** — In the Composer the variation keeps the draft's notes — there is no keep-or-start-percussive question, which belongs to Double Length — and a draft Slot that sounds without a Pitch is copied as it stands
  - *(Cross-references, kept out of the Case wording: /4 follows AC-10.1.2, /5 follows AC-10.1.5 and AC-10.1.6 with US-7.2 and US-7.3, /6's cap is AC-1.1.3's, /7's draft is US-19.1's.)*

- **AC-10.4.2** — The original is the Pattern's first Measures, and is remembered
  - **Given** a Pattern
  - **When** the Add variation dialog opens
  - **Then** it names the original — Measures 1 to N — and every candidate is built from those Measures; N is remembered for this Pattern as Local Metadata
  - **Cases**:
    - **AC-10.4.2/1** — The original's length is the length remembered for this Pattern, and the whole Pattern when none is remembered or the remembered length exceeds the Pattern's; it can be set to any number of Measures from 1 to the Pattern's length before a candidate is built, and changing it discards the candidate
    - **AC-10.4.2/2** — The length is remembered per Pattern in `rm.localMeta.v1` when a candidate is accepted, is in force after a reload, and like all Local Metadata is in no Pattern export or submission
    - **AC-10.4.2/3** — Under a progression that changes every Measure, the copy's Measures fall over the chords that follow the original's in the cycle, and the dialog says so; under one that changes every pass, every Measure of a pass shares its chord and the pass simply lengthens
    - **AC-10.4.2/4** — Removing Measures from the end past the original's length shortens the original to the Pattern's length, so the next candidate is built from what is left
  - *(Cross-references, kept out of the Case wording: /2's exclusion from exports is FR-006's; /3's chord in force is AC-2.6.3's; /4's removal is AC-1.1.9's.)*

- **AC-10.4.3** — A candidate stacks techniques, each with its choice offered
  - **Given** the Add variation dialog
  - **When** the musician adds techniques to the candidate
  - **Then** the candidate is the original with every technique in the stack applied in the order they were added, each technique carrying the choice it was made with — which Beat, Slot, chord, bass, quality, fill or member — offered from the options that technique allows and never guessed in silence
  - **Cases**:
    - **AC-10.4.3/1** — Adding a technique applies it to the candidate as the earlier techniques left it, so a syllable added on Beat 4 after Sixteenth fill on Beat 4 chooses among that Beat's 16th Slots
    - **AC-10.4.3/2** — Every technique carries a choice with a default, listed with the technique in the stack; changing the choice rebuilds the candidate from the original with the whole stack and is heard at once
    - **AC-10.4.3/3** — A technique can be removed from the stack, and the candidate is rebuilt from the remaining ones; a later technique whose rule no longer applies after the change is dropped from the stack, saying so
    - **AC-10.4.3/4** — The same technique can be in the stack more than once with different choices — two syllables added, two chords inverted
    - **AC-10.4.3/5** — Applying the same stack with the same choices to the same original gives the same Measures every time: nothing about a technique is random
    - **AC-10.4.3/6** — A technique whose rule would change nothing on the candidate as it stands, or that needs what the candidate lacks, is unavailable with its reason, and the Chord group says it needs a progression, the Pitch group that it needs a melody

- **AC-10.4.4** — A candidate is heard before it is written
  - **Given** a candidate in the Add variation dialog
  - **When** it is built, changed or rolled
  - **Then** the loop plays the Pattern with the candidate appended and the grid shows it, nothing is stored, and the Pattern, its length and what plays are exactly as before the dialog opened until Accept
  - **Cases**:
    - **AC-10.4.4/1** — While a candidate exists the loop plays the original Measures followed by the candidate's, through the playback overlay that cycle mode uses, which writes nothing; the Pattern's JSON is unchanged throughout
    - **AC-10.4.4/2** — The grid shows the candidate's Measures after the Pattern's own, marked as the candidate, and the playback cursor runs through them
    - **AC-10.4.4/3** — Changing, adding, removing or rolling replaces the candidate — one candidate at a time, never a second copy — and the change is heard from the next pass, the loop counter keeps counting and nothing stops or restarts
    - **AC-10.4.4/4** — When the transport was stopped, opening the dialog starts the loop, so the original is heard before anything is built and the candidate from its first pass; closing the dialog without accepting returns a transport the dialog started to stopped; when it was playing it plays on
    - **AC-10.4.4/5** — Accept appends the candidate and closes the dialog; Accept and vary again appends it and opens a fresh, empty candidate from the same original over the lengthened Pattern; Close or Escape discards the candidate
    - **AC-10.4.4/6** — A candidate's chord overrides are heard in the audition exactly as they will sound once accepted: the deal, the note bands, the score and the chord names follow them for the candidate's Measures
  - *(Cross-references, kept out of the Case wording: /1's overlay is AC-2.7.1/4's; /3's loop counter is AC-4.1.3's and its pass boundary AC-4.1.9's.)*
  - *(Revised 2026-11-01 with T468, from the maintainer's first use on a phone: /4 said the loop starts with the first technique, and nothing in the dialog said so — "are you supposed to hit play first before you even go into the variation menu?" An audition that needs a silent first step to be discovered is not one. The loop now starts on opening, so the original is heard as the baseline and each technique is heard against it from the next pass; the dialog's Play/Stop line (AC-10.4.8/2) says what plays. Close still returns a transport the dialog started to stopped, and leaves one the musician started alone.)*

- **AC-10.4.5** — The technique catalogue
  - **Given** a candidate
  - **When** a technique is applied to it with a choice
  - **Then** the candidate differs from what it was exactly as the technique's rule says. Positions are counted in phrase order — Measure, then Beat, then Slot. A technique's choice is offered from the options its rule allows, and its default is named with the rule; where a default names the last Beat or Slot, the ending is varied before anything else, which is how a phrase answers itself. Where a technique turns a Slot on in a Melodic Pattern, the Slot takes the Pitch of the nearest earlier sounding Slot in the candidate, or of the candidate's first note when nothing earlier sounds, or the tonic in the base octave when the candidate has no note; it never sounds without a Pitch. Where a technique turns a Slot on, the Slot sounds at its computed default accent with no override. Where a technique moves a Slot's sound, the accent override and Pitch move with it. A chord technique writes an override for the chosen chord that is in force for the candidate's Measures alone; the progression's chord list is never edited. The Rhythm, Dynamics and Chord techniques apply and are heard under a fill; while a fill is set the Pitch techniques are unavailable, naming the fill, since the fill deals the notes
  - **Cases**:
    - **AC-10.4.5/1** — Add a syllable (Rhythm): the chosen silent Slot turns on; offered are the candidate's silent Slots, the default the last silent Slot of the last Beat that has one; unavailable when every Slot sounds
    - **AC-10.4.5/2** — Remove a syllable (Rhythm): the chosen sounding Slot turns off, its override and Pitch discarded; offered are the candidate's sounding Slots, the default the last sounding Slot that is not the first Slot of a Measure, or the last sounding Slot when every one is; unavailable when nothing sounds
    - **AC-10.4.5/3** — Move a syllable (Rhythm): the chosen sounding Slot falls silent and the chosen silent Slot sounds in its place with its override and Pitch; offered are every sounding Slot and, for it, every silent Slot; the default moves the last sounding Slot one Slot earlier when that Slot is silent, else one Slot later; unavailable when nothing sounds or nothing is silent
    - **AC-10.4.5/4** — Two 8ths to a triplet (Rhythm): the chosen quarter-note Beat on Straight 8ths takes the Triplet 8ths Recipe, its first Slot's state, override and Pitch landing on the triplet's first Slot and its second on the triplet's third, the middle Slot silent; offered are the quarter-note Beats on Straight 8ths, the default the last; unavailable when there is none
    - **AC-10.4.5/5** — Sixteenth fill (Rhythm): the chosen Beat takes the Straight 16ths Recipe with every Slot sounding at its default accent, Pitches by the rule above; offered are the Beats not already on Straight 16ths with every Slot sounding, the default the last; unavailable when there is none
    - **AC-10.4.5/6** — Breathe (Rhythm): every Slot of the chosen Beat turns off; offered are the Beats with a sounding Slot, the default the last; unavailable when no Beat sounds
    - **AC-10.4.5/7** — Halve the Beat (Rhythm): the chosen Beat on Straight 16ths takes Straight 8ths on a quarter-note Beat, or Undivided on an eighth-note Beat, the Slots at even positions kept with their state, override and Pitch and the others dropped; offered are the Beats on Straight 16ths, the default the last; unavailable when there is none
    - **AC-10.4.5/8** — Rotate (Rhythm): in each Measure of the candidate, every Slot's state, override and Pitch move k Slots later in Measure order, the last Slots wrapping to the first; k is chosen from 1 to one less than the Measure's Slot count, the default 1; unavailable when no Measure has both a sounding and a silent Slot
    - **AC-10.4.5/9** — Lift (Dynamics): every sounding Slot one Accent Level louder, Strong staying Strong; unavailable when every sounding Slot is Strong
    - **AC-10.4.5/10** — Soften (Dynamics): every sounding Slot one Accent Level quieter, Weak staying Weak and nothing turned off; unavailable when every sounding Slot is Weak
    - **AC-10.4.5/11** — Shift the accent (Dynamics): in each Measure, the first Slot of the chosen Beat takes Strong and the first Slot of Beat 1 takes Weak, each where it sounds; offered are the Beats after Beat 1, the default Beat 2; unavailable when every Measure has one Beat or no Measure has a sounding first Slot on Beat 1 or the chosen Beat
    - **AC-10.4.5/12** — Invert a chord (Chord): the chosen chord takes the chosen member as its bass in the candidate's Measures; offered are the progression's chords and, for the chosen one, its members other than its current bass, the default the next member above the current bass; unavailable without a progression
    - **AC-10.4.5/13** — Change a chord's quality (Chord): the chosen chord takes the chosen quality in the candidate's Measures, its bass member and still-valid omitted members kept; offered first are the qualities whose members include every member of the current quality — the extensions — then the rest of the catalogue; the default is the first extension, the seventh of the chord's family on a triad; unavailable without a progression
    - **AC-10.4.5/14** — Change a chord's fill (Chord): the chosen chord deals the chosen fill in the candidate's Measures; offered are the catalogue's fills other than the one the chord deals now, the default the next in the catalogue after it; unavailable without a progression or while the Arpeggio is None
    - **AC-10.4.5/15** — Leave out a member (Chord): the chosen chord sounds without the chosen member in the candidate's Measures; offered are the chord's members that can be struck, the default the 5th where it can be; unavailable when no chord has a member that can be struck
    - **AC-10.4.5/16** — A chord override is in force for the candidate's Measures alone: when one of them plays the chosen chord, that chord's stack, deal, name and members follow the override, and when any other Measure plays it, the chord is as the progression holds it
    - **AC-10.4.5/17** — Octave up (Pitch): every note's octave raised by one, chord-tone Pitches keeping their roles; unavailable without a note or when any note is already in octave 7
    - **AC-10.4.5/18** — Octave down (Pitch): every note's octave lowered by one, likewise; unavailable without a note or when any note is already in octave 1
    - **AC-10.4.5/19** — Under a fill, Octave up and Octave down are unavailable, saying the fill deals the notes; every Rhythm, Dynamics and Chord technique applies and is heard under it
  - *(Cross-references, kept out of the Case wording: the Pitch rule for a turned-on Slot is AC-2.2.8's; the octave bounds are AC-2.2.3's; /12's bass options are AC-2.11.1's, /13's catalogue AC-2.16.1's, /14's fills AC-2.6.6's and AC-2.15.1's, /15's members AC-2.16.2's; the chord in force is AC-2.6.3's and the deal's restart at a chord change AC-2.6.6/2's.)*

- **AC-10.4.6** — Roll the dice builds a candidate
  - **Given** the Add variation dialog
  - **When** the musician rolls the dice
  - **Then** a candidate of one to three techniques is drawn at random from the groups not marked No dice, each with its choice drawn from the options its rule offers, applied in the order drawn, heard at once and listed as a stack the musician can change like any other
  - **Cases**:
    - **AC-10.4.6/1** — The roll draws how many techniques — one, two or three — then each technique from those available on the candidate as the earlier draws left it, in a group not marked No dice, and each technique's choice from the options its rule offers; a drawn technique that is unavailable at its turn is passed over
    - **AC-10.4.6/2** — The rolled candidate always differs from the original: every technique in it changed something, by its rule
    - **AC-10.4.6/3** — The rolled stack is listed with each technique's drawn choice, and can be added to, changed or trimmed exactly as a stack built by hand
    - **AC-10.4.6/4** — Rolling again replaces the whole candidate; the dice are disabled, saying so, when no technique is available outside the groups marked No dice
    - **AC-10.4.6/5** — Each technique group carries a No dice toggle that keeps the group out of the roll and changes nothing else; the toggles hold for the session and are not Pattern content
    - **AC-10.4.6/6** — The roll draws no random number of its own inside the musical rules: given the same draws it builds the same candidate
  - *(Cross-references, kept out of the Case wording: /5's No dice follows AC-2.14.3's framing; /6 follows research.md D-021, the dice outside the pure core.)*

- **AC-10.4.7** — A chord override is Pattern content that travels with its Measure
  - **Given** a Pattern in which a variation's Measures carry a chord override
  - **When** the Pattern is saved, edited, exported, compared or played
  - **Then** the override is saved and carried as the chord's own fields are, follows its Measure through every Measure edit, counts as a difference between Patterns, and is heard from the one timeline wherever the Pattern sounds
  - **Cases**:
    - **AC-10.4.7/1** — An override is saved with the Pattern and survives a reload, is carried by the Pattern's JSON export and its submission, and a Pattern saved before overrides existed loads unchanged, with none
    - **AC-10.4.7/2** — Removing a Measure drops that Measure’s overrides with it; inserting or moving one keeps every override with the Measure it was on; Double Length copies each Measure’s overrides onto its mirrored Measure; Condense and Append keep every override with the Measure it was on
    - **AC-10.4.7/3** — Two Patterns whose Measures are the same but whose overrides differ are not duplicates; they are the same Family, as two Patterns with one rhythm and different notes are
    - **AC-10.4.7/4** — Setting the Arpeggio to None drops every fill override as it drops every chord's own fill; removing a chord drops its overrides and the overrides of the chords after it move with their chords; editing a chord's root, quality, bass, omitted members or fill in the chord editor leaves its overrides in place, each read through the same bounds as the chord's own fields so none can name a member the chord lacks
    - **AC-10.4.7/5** — Playback, the grid's note bands and chord names, the score and MIDI export all follow the override for its Measures, from the one timeline; the MIDI file and the JSON carry no technique name, stack or original length
    - **AC-10.4.7/6** — Choosing Progression None bakes the first pass as it sounded, overrides included, and drops them with the progression
  - *(/2 revised 2026-11-21, T560: it read "Removing the last Measure"; a Measure can now be removed, inserted and moved anywhere (AC-1.1.9, AC-1.1.11, AC-1.1.12).)*
  - *(Cross-references, kept out of the Case wording: /2's edits are AC-1.1.9's, AC-1.1.11's, AC-1.1.12's, AC-10.1.1's, US-10.2's and AC-1.1.3's; /3 is US-11.1's and US-11.2's comparison; /4's Arpeggio rule is AC-2.15.1/2's; /5's one timeline is FR-013's; /6 follows AC-2.15.2/4.)*

- **AC-10.4.8** — The Add variation dialog
  - **Given** the grid editor or the Composer
  - **When** the musician looks at the Measures controls
  - **Then** Add variation sits beside Double Length, and opens a dialog that names the original, lists the candidate's stack with each technique's choice, and offers the techniques by group, each available one a button with one line saying what it does and each unavailable one disabled with its reason
  - **Cases**:
    - **AC-10.4.8/1** — Add variation sits beside Double Length in the grid editor's Measures row, in the Composer's Measures control, and on every making goal in a Measures row at the foot of the Melody group carrying Add variation and Double Length; disabled with the reason when the cap refuses it
    - **AC-10.4.8/2** — The dialog opens with a Play/Stop line saying what the loop plays — the original, then the candidate once there is one — then names the original as Measures 1 to N with a control to change N, then the candidate's stack — each technique with its choice as a control, and a remove control — then Roll the dice with its No dice toggles, then the techniques under the headings Rhythm, Dynamics, Chord and Pitch in the order of AC-10.4.5, each with its name and one line saying what it does
    - **AC-10.4.8/3** — Tapping a technique adds it to the stack with its default choice; an unavailable technique is shown disabled with its reason
    - **AC-10.4.8/4** — The dialog carries Accept, Accept and vary again, and Close; Accept and Accept and vary again are disabled while the stack is empty
    - **AC-10.4.8/5** — The dialog is a named dialog that takes focus on opening, returns it to Add variation on closing, and whose techniques, choices and reasons are read by assistive technology as buttons and selects with their descriptions
    - **AC-10.4.8/6** — On a phone the dialog fills the width within the mobile breakpoint with the groups stacked, each technique a full-width row; on desktop and tablet it is a dialog over the editor
    - **AC-10.4.8/7** — Help gains an entry for Add variation naming the original, the stack, the dice and the chord override
  - *(Cross-references, kept out of the Case wording: /1 restores the Melody-group row AC-15.1.8 lost on 2026-10-31; /6's breakpoint is AC-15.1.1's; /7's Help is US-14.1's.)*
  - *(Revised 2026-11-01 with T468, from the maintainer's first use on a phone: /1 placed the Melody group's Measures row only on the goals with no Rhythm group, so on Lab and Play it in a Melodic Pattern offered Add variation in the Rhythm group alone — "I had to go to rhythm in order to actually find it, which I don't know why I would have to go to rhythm." Varying a loop is melodic work far more often than percussive, so the row is now at the foot of the Melody group on every making goal, Double Length with it, which repeats Double Length in two groups on Lab and Play it in; D-018's ruling that Double Length is on every making goal is kept either way. /2 gains the Play/Stop line that AC-10.4.4/4's revision calls for, at the head of the dialog where the transport is looked for.)*

### User Story 68 - Layer Patterns under the composition

*Traceability: `US-19.11` — Layer Patterns under the composition*

**As** the Composer, **I want** to put Patterns from the library under the composition I am recording — a percussive groove, a melody, a chord progression with its fill and its variations — each kept as a distinct layer that repeats to fill the longest, and hear them all together while I pick the next note, **so that** I write a line over a Section rather than over a click, and two notes that fall together are heard together.

*(Added 2026-11-12 at the maintainer's request: "take an existing layer or an existing pattern, which could be either percussive or melodic, and then create another pattern on top of that … there'll be really distinct layers … like an arrangement you're basically creating … while the first layer is playing back … I go through and pick the notes for that layer. And then I can hear them both together. And if there's 2 notes that sound at the same time, it would actually become polyphonic … if one layer was only 1 measure and one layer was 4 measures, then that first measure would actually repeat 4 times … I also want to be able to pick … the layers that I've composed that are just based on chord progressions and fills … that may have variations in them." This reverses the 2026-09-13 ruling under US-18.1 that kept "a polyphonic sounding layer" out, and the Assumptions' exclusion of two Patterns sounding at once; both are revised the same day. Decisions taken with the maintainer the same day: a layer is a library Pattern, shipped or owned, of any kind — a Song is not a layer in this version; a layer with a progression counts one harmonic cycle as its length, the unit a Song's repeat already is (AC-2.7.2/1), so the combined loop is a whole number of chord cycles; the layered set is saved under a name as an **Arrangement** in a store of its own, `rm.arrangements.v1`, as Songs are; Auto landing. Decisions taken without asking: every layer plays at the composition's tempo, tempo unit, swing and Key, since a layer in its own tempo is not a layer; the composition sounds with the instrument shown and a melodic layer with the voice Practice would use, so the line being written is told from its bed; the composing grid, the record target and the cursor are the part on screen's; a layer is muted rather than soloed. *(2026-11-13: the first build showed only the first part. The maintainer, on using it: "I can see the name of the additional layer but I don't see the notes for it … I need to be able to edit just the notes of the new layer and see them while the whole composition of layers is playing back", and "The tempo and swing are constant for the composition." AC-19.11.6 makes any part the one on screen.)* MIDI export of an Arrangement was added the same day as AC-19.11.5, one file per layer in one ZIP. The one timeline stands (Constitution Principle III, research.md D-011): the layers are merged in `core/` into one list of events per combined pass, which is what the transport, the cursor and the screen-off handover all consume, and polyphony is two events sharing an instant.)*

**Independent Test**: Record two of four syllables on a one-Measure composition, add a shipped four-Measure percussive Pattern and an owned one-Measure melody as layers, press Play and assert that the combined loop is four passes of the composition, that the percussive layer's events and the melody's and the composition's all appear in one timeline with the composition's repeated four times, that two events at one instant are both scheduled, that the composition's pitched notes sound with the instrument shown and the melody's with the Practice voice, mute the melody and assert its events go from the next pass while the loop length holds, add a 7/8 Pattern and assert eight repeats against seven, try a Pattern needing more than 32 repeats and assert it is refused; save the composition, save the Section under a name, reload, load it and assert the composition opens with the same layers and mutes; assert deleting a layered Pattern is refused naming the Section, and that the composition's JSON and MIDI exports carry nothing of it.

*(Renamed 2026-11-15 at the maintainer's request, T493: "what I call an Arrangement right now in the composer should be called a 'Section' instead. This is because I will be creating a new Arrangement feature." Every criterion of this story, of US-19.12 and US-19.13, and AC-7.6.1/2 now says Section; the controls read Save section and Export section MIDI, and a Pattern's line reads In sections. Decisions taken with the maintainer the same day: the rename goes all the way down, so the store moves from `rm.arrangements.v1` to `rm.sections.v1` on load and the old name is left free (AC-19.11.4/8); and US-18.1's Section, the chain of kept fills, becomes a Chain so that one word does not name two things. The dated notes in this story keep the word they were written with: where one says Arrangement, read Section.)*

**Acceptance Scenarios**:

- **AC-19.11.1** — The Layers section
  - **Given** a composition in the Composer
  - **When** the Composer looks under the composing grid
  - **Then** a Layers section lists the composition first and each layer beneath it, offers Add layer from the library, and lets a layer be muted or removed
  - *(Revised 2026-11-13: the first build offered a tick list of the whole library. The maintainer: "the pick list of rhythms is not good… it's just a plain list and I have way too many patterns. It would be better to redisplay the entire library as a selector." The library pane already has the search and the Tag filters, so Add layer now borrows it.)*
  - **Cases**:
    - **AC-19.11.1/1** — A Layers section under the composing grid lists the composition first, then each layer in the order added, naming each and its kind — rhythm, melody or chords — and says when there are no layers
    - **AC-19.11.1/2** — Add layer opens the library, with its search and Tag filters as they are, and asks for a Pattern; choosing one — shipped or owned, percussive, melodic or carrying a progression — adds it as the last layer and closes the library, a Pattern already among the parts is refused with a message, and Cancel leaves the list as it was
    - **AC-19.11.1/3** — Remove takes a layer out; the same Pattern is never layered twice; at most 8 layers, Add layer saying so at the cap
    - **AC-19.11.1/4** — Mute silences a layer without removing it or changing the loop, and Unmute brings it back
    - **AC-19.11.1/5** — Without a composition there is no Layers section, a saved Section being opened from the library pane (AC-19.11.9); the layers go when another rhythm is opened into the Composer

- **AC-19.11.2** — Layers sound together
  - **Given** a composition with layers
  - **When** the Composer presses Play
  - **Then** the composition and every unmuted layer sound together from one timeline, each part on its own instrument (US-19.12), and the Composer carries on recording and editing under them
  - *(Revised 2026-11-15, /5: "heard from the next pass" was read as the next pass of the combined loop, so under an 8-bar layer an edit to a 1-bar part waited up to eight bars. The maintainer, on the live build: "once I added a second measure while it's still playing and added a syllable … I could not hear the added syllables when it cycles until I hit stop and restart the playback." The pass meant is the part's own, as it is with no layers (AC-19.6.2/1); /5 now says so. Adding, muting or removing a layer is unchanged, /4.)*
  - *(/2 revised 2026-11-15 with US-19.12, at the maintainer's request: "I want to be able to choose which instrument each layer uses. So I could have one layer be guitar and another be piano." It read: the composition with the instrument shown, a melodic layer with the melodic voice Practice would use.)*
  - *(/3 revised 2026-11-15 with US-19.13: a part on Drums is exempt from the Key, since a transposed kick is a different drum. It read: every layer plays at the composition's Key, a percussive layer taking none.)*
  - **Cases**:
    - **AC-19.11.2/1** — Play sounds the composition and every unmuted layer at once, from one timeline: two notes falling on the same instant both sound
    - **AC-19.11.2/2** — Each part's pitched notes sound with that part's own instrument, on screen or not; a percussive layer, and an unpitched syllable in any part, sounds percussively at its Accent Level
    - **AC-19.11.2/3** — Every layer plays at the composition's tempo, tempo unit, swing and Key, whatever its own; a percussive layer takes no Key, and a layer on Drums keeps the notes it was written with
    - **AC-19.11.2/4** — Adding, removing, muting or unmuting a layer while playing is heard from the next pass of the combined loop, with nothing stopped or restarted
    - **AC-19.11.2/5** — Recording and editing carry on under layers as they do without: the target, the selection and the cursor in the composing grid are the part on screen's, and a note recorded, a syllable turned on or off, or a Measure added or removed on that part is heard from its own next pass, not the combined loop's, every layer carrying on where it is
    - **AC-19.11.2/6** — The screen-off handover renders the combined loop with every unmuted layer, as the transport plays it

- **AC-19.11.3** — The combined loop
  - **Given** a composition and layers of different lengths
  - **When** they play
  - **Then** the loop is the shortest length in which the composition and every layer, each counted as one harmonic cycle, play a whole number of times, and each repeats to fill it
  - **Cases**:
    - **AC-19.11.3/1** — The combined loop is the shortest length in which the composition and every layer each play a whole number of times, a layer with a progression counting one harmonic cycle as its length, and a muted layer counting as an unmuted one
    - **AC-19.11.3/2** — A one-Measure layer under a four-Measure composition plays four times in each loop, and a four-Measure layer under a one-Measure composition makes the composition play four times
    - **AC-19.11.3/3** — Layers in different meters fit by time: a Measure of 7/8 against a Measure of 4/4 gives a loop of seven Measures of 4/4 in which the 7/8 plays eight times
    - **AC-19.11.3/4** — A layer that would need more than 32 repeats in the loop, or would make the composition or another layer need more, is refused with a message, and nothing is added
    - **AC-19.11.3/5** — The Layers section states the loop's length in passes of the composition and each layer's repeats in it
    - **AC-19.11.3/6** — The cursor runs through the composing grid once per pass of the composition, as many times per combined loop as the composition repeats

- **AC-19.11.4** — Saving a Section
  - **Given** a composition in the Composer, with layers or without
  - **When** the Composer presses Save section
  - **Then** a name is asked and a Section — the composition and its layers in order, with which are muted — is stored apart from Patterns and Chains, listed in the library pane, and loaded from there
  - *(Revised 2026-11-21, T564, /2, /3 and AC-19.11.1/5: the Layers section also listed every saved Section, each with Load, Rename and Delete. The maintainer, on the live build: "… other saved sections … It doesn't make sense because you already have that in the library. And there's also a delete … there, which makes me nervous that I might accidentally delete a section … I also want to make sure when you do delete a section, you don't delete all of the parts the section was made of." The list is gone: a Section is found and opened in the library pane (AC-19.11.9), which already listed them. Ruled with the maintainer the same day: Delete is on the Section line, for the Section in hand alone, so a Section is opened before it can be deleted, as an Arrangement is. Deleting a Section never deleted a Pattern; /3 now says so and the confirmation does too.)*
  - *(Revised 2026-11-21 with AC-19.11.10, T562, /1 and /4: Save section was "unavailable until every part is saved to the library and there is a layer", so a Section could not be named until work was already under way, and a Section of one part could not exist. The maintainer: "there doesn't seem to be a way to name the section when i switch to composer mode". A Section may now hold the composition alone, and may be named before its parts are in the library — the name is held and the Section stored once they are. In /4, taking the last layer out of a saved Section now saves it as a Section of one part, where it used to leave the stored Section with that layer; and the part a Section waits on is named on the Section line (AC-19.11.10), where the name and the saved mark now are, rather than in the Layers section. Approved by the maintainer the same day, before the work.)*
  - *(Revised 2026-11-13 with AC-19.11.6: which part the Composer is working in joined what is stored, and "the composition is saved" became "every part is saved", since any part may now be an unsaved composition.)*
  - *(Revised 2026-11-15, /4: a loaded Arrangement used to change only when Save arrangement was pressed again. The maintainer, on the live build: "although the piece says 'saved' at the top — if I actually reload the arrangement the third layer is missing." The top bar's Saved is the Pattern of the part being composed, and the Arrangement's small "unsaved changes" mark went unseen. Decision the same day: once named, an Arrangement saves every change on its own, as a composition does after its first save (US-19.9); the first save still asks the name.)*
  - **Cases**:
    - **AC-19.11.4/1** — Save section asks a name, pre-filled with the composition's name and "section", unique among Sections, and stores the composition's id, its layers in order, which are muted, each part's instrument and volume (AC-19.12.4), and which part is on screen; a Section may hold the composition alone; and while a part is not yet in the library the name is held and the Section is stored as soon as every part is saved
    - **AC-19.11.4/2** — A saved Section survives a reload and is listed in the library pane; choosing one opens its composition in the Composer — asking first when unsaved work would be lost — and sets its layers and mutes
    - **AC-19.11.4/3** — The Section in hand can be renamed and deleted from the Section line, deletion asking first and saying its parts stay in the library; deleting a Section deletes no Pattern, and its layers stay on screen
    - **AC-19.11.4/4** — Once a Section is saved, every change to its parts — a part added, removed, muted or unmuted, put on screen, or made with New layer — saves it in place at once, as a saved composition saves; while a part is not yet in the library the Section waits, the Section line naming the part, and saves as soon as that part is saved
    - **AC-19.11.4/5** — Deleting a Pattern that a Section uses, as its composition or as a layer, is refused with a message naming the Section or Sections, until they are deleted
    - **AC-19.11.4/6** — A Section is not Pattern content: saving one changes nothing on any Pattern, and the composition's JSON and MIDI exports and its submission carry nothing of it
    - **AC-19.11.4/7** — Sections are stored in `rm.sections.v1`, apart from Patterns, overlays, Chains, settings and Local Metadata, and the whole-library backup carries the store as it does every other
    - **AC-19.11.4/8** — What was saved under `rm.arrangements.v1` is moved to `rm.sections.v1` on load with every entry kept as it was and the old store cleared, and a backup made before the move restores its entries as Sections
  - *(Note 2026-11-20 with US-20.1: a Section an Arrangement uses cannot be deleted while the Arrangement does (AC-20.1.4/5). /3 stands for every other Section.)*
  - *(/8 added 2026-11-15 with the rename, T493. A migration of this kind rewrites saved work and cannot be taken back by a later change, which the maintainer was told before choosing it. An entry is never dropped: one whose id the new store already uses is given the next free id.)*

- **AC-19.11.5** — Exporting a Section as MIDI
  - **Given** a composition, alone or with layers
  - **When** the Composer presses Export section MIDI
  - **Then** one ZIP downloads holding one MIDI file per layer, the composition first, each file one combined loop long, so the files line up when laid side by side in a DAW
  - *(Added 2026-11-12, the same day as the story, at the maintainer's request: "make sure you can export the layered arrangement in MIDI … ideally separate MIDI files, one for each layer." Decisions the same day: one ZIP rather than several downloads, since a browser blocks a click that starts more than one; every file one combined loop long, the shorter layers repeated to fill it, so they line up. The exporter still consumes `buildTimeline` of one Pattern per file — each layer is a Pattern under the composition's settings — so what each file holds is what that layer plays.)*
  - *(Revised 2026-12-18, T570, /4: it read "Export section MIDI is unavailable without a layer", written when a Section could not exist without one. AC-19.11.4 was revised on 2026-11-21 to let a Section hold the composition alone, and this Case was left behind, so a saved Section of one part could not be exported until a second part was added. The maintainer, on meeting it: "no export midi option showed up. it was only after i added a second layer that the export option showed up". The export is now offered whenever there is a composition, saved as a Section or not, as it already was with layers; with one part the ZIP holds one file.)*
  - **Cases**:
    - **AC-19.11.5/1** — Export section MIDI downloads one ZIP holding one `.mid` per layer, the composition first and the rest in their order, each named with its position and the Pattern's name; muted layers are included
    - **AC-19.11.5/2** — Each file spans one combined loop: the layer's own timeline for each of its repeats, a progression walking its chords across them, at the composition's tempo, tempo unit, swing and Key, so every file in the archive has the same length
    - **AC-19.11.5/3** — The archive is named after the Section once it has been saved, and after the composition otherwise
    - **AC-19.11.5/4** — Export section MIDI is available for a composition alone, its ZIP holding that one part's file, and the Pattern's own MIDI export and a Chain's are unchanged
    - **AC-19.11.5/5** — A part on Drums is written on the General MIDI drum channel, at the note numbers its keys name, so a DAW opens it as a drum kit; every other pitched part stays on channel 1
  - *(Note 2026-11-20 with US-12.5, T527: each file of the archive follows the note-length choice, a part lengthened by its own instrument; on Staccato the archive is what it always was.)*
  - *(/5 added 2026-11-15 with US-19.13. The maintainer, told that a drum part on channel 1 opens in Logic as low piano notes, chose the drum channel. This is the one thing of a part's instrument the export carries; volumes and the other instruments are still not in it.)*

- **AC-19.11.6** — Any part can be the one on screen
  - **Given** a composition with layers
  - **When** the Composer chooses a part in the Layers section
  - **Then** that part is the one in the composing grid — its notes shown, Record and the instrument writing onto it, the cursor following it — while every other part, the one just left included, keeps sounding beneath
  - *(Added 2026-11-13 at the maintainer's request, after using the first build: "I can see the name of the additional layer but I don't see the notes for it. If I click on the layer name it doesn't show me that layer … I need to be able to edit just the notes of the new layer and see them while the whole composition of layers is playing back." And: "The tempo and swing are constant for the composition." Decisions taken without asking: the part on screen carries the arrangement's tempo, tempo unit, swing and Key, and a part made the one on screen takes them from the part it replaces, so switching changes nothing heard; a part left keeps its notes in memory, saved or not, and comes back as it was; a shipped or percussive part opens through US-19.8's rules, as a new composition under a name, which then takes that part's place.)*
  - *(/4 revised 2026-11-21 with AC-4.2.7, T540: it read "the Composer's controls show and set them"; the tempo unit is now shown and no longer set.)*
  - *(/3 revised 2026-11-15 with US-19.12: it had the part now on screen take the instrument shown and the one left take the Practice voice. A part now keeps its instrument wherever it is, AC-19.12.2/4.)*
  - *(Note 2026-11-15 with US-19.13: /4 stands as written for a part on Drums — it takes the arrangement's Key as any part does, and nothing heard changes, because its notes are re-spelled in that Key rather than moved, AC-19.13.3.)*
  - **Cases**:
    - **AC-19.11.6/1** — Choosing a part in the Layers section puts it in the composing grid: its notes in the Slots, its name in the record bar, the record target and the selection its own, Record and a tap on the instrument writing onto it; the part left keeps its notes, saved or not, and is listed as a layer
    - **AC-19.11.6/2** — An owned melody opens directly; a shipped, percussive or progression-carrying part opens through US-19.8's rules — a name asked, pre-filled — and the new composition takes that part's place in the list; cancelling the prompt changes nothing
    - **AC-19.11.6/3** — Switching while playing stops and restarts nothing: every part goes on sounding on its own instrument, the one left and the one now on screen included, and the cursor follows the part on screen
    - **AC-19.11.6/4** — Tempo, tempo unit, swing and Key are the Section's, carried by the part on screen: the Composer's controls show them, and set the tempo, swing and Key, whichever part that is, a part made the one on screen takes them from the part it replaces, and nothing heard changes at the switch
    - **AC-19.11.6/5** — The part on screen is marked in the Layers section and cannot be muted or removed there; each part's repeats in the loop are unchanged by which part is on screen, the loop readout counting in passes of that part
    - **AC-19.11.6/6** — Leaving the Composer, or opening another rhythm, with any part unsaved asks first, naming every unsaved part; a saved Section remembers which part was on screen and opens on it

- **AC-19.11.7** — A new part from nothing, shaped in the Composer
  - **Given** a composition in the Composer
  - **When** the Composer presses New layer
  - **Then** a blank Pattern is created and saved under a name, put on screen as a part, and shaped there — Measures added and removed, each Measure's Time Signature set — as a new Pattern is shaped in Practice
  - *(Added 2026-11-13 at the maintainer's request: "I also want to be able to just create a new pattern as a layer. And when I do that I need to be able to do things like edit the number of measures in it, just like I would be if I am creating a new pattern in the practice view." Decisions taken without asking: the new part is saved at once, as a new Pattern in Practice is (AC-7.1.2), so an Arrangement can name it; it starts silent and one Measure long in the arrangement's meter, tempo, swing and Key; the Measure controls are the Composer's own, for any part on screen, and a part is still the open Pattern in Practice, so whatever Practice offers applies there and comes back.)*
  - **Cases**:
    - **AC-19.11.7/1** — New layer asks a name, pre-filled with the part on screen's name and "layer", creates a one-Measure Pattern in that part's meter, tempo, swing and Key with every Slot silent, saves it to the library, and puts it on screen as the last part, the part it replaces going among the layers
    - **AC-19.11.7/2** — The Composer's Measures row selects a Measure, adds one before or after it in its meter up to the cap, removes it down to one and moves it, as Practice's does; tapping a Measure's meter in the composing grid sets its Time Signature, the first Measure offering Apply to all as Practice does; every change is to the part on screen and heard from the next pass
    - **AC-19.11.7/3** — A saved part on screen is the open Pattern in Practice: Measures, meter and anything else changed there are on screen again on returning to the Composer, the layers kept
  - *(AC-19.11.7/2 revised 2026-11-21 at the maintainer's request, T560: it read "adds a Measure after the last, in its meter, up to the cap, and removes the last down to one". The maintainer asked for insert, remove and move "globally - the composer and the practice mode" (AC-1.1.9–AC-1.1.12). A Measure's recorded notes are its Slots' Pitches, so they travel with it. Ruled with the maintainer the same day: the change is to the part on screen alone, as every Measure change there is, so moving or inserting a Measure in one part can put it out of line with the other layers.)*

- **AC-19.11.8** — The Section as sheet music
  - **Given** a composition with layers
  - **When** the Composer chooses Score in the record bar
  - **Then** every part is engraved as its own staff, in the parts' order, each one combined loop long, the part on screen marked and the cursor running in its staff
  - *(Added 2026-11-13 at the maintainer's request: "I also need to be able to do things like see sheet music that shows both layers when I open the pattern that consists of multiple layers." Decisions taken without asking: the staves are stacked, one per part, each engraved by the engraver Practice's sheet view uses (US-12.2, US-12.3) and handed the part's passes in the combined loop, so a short part is written out as many times as it plays and a progression walks its chords; the record target is the grid's and is not drawn on the score; printing the arrangement is not in this version.)*
  - **Cases**:
    - **AC-19.11.8/1** — A Grid | Score switch sits in the record bar, Grid on first use; Score puts one staff per part in the composing grid's place, in the parts' order, each headed by the part's name, the part on screen marked and a muted part marked, each staff one combined loop long with the part repeated as it plays and a progression walking its chords
    - **AC-19.11.8/2** — While playing, the cursor runs in the part on screen's staff and nowhere else, following the loop through every repeat
    - **AC-19.11.8/3** — Grid puts the composing grid back; the choice is remembered in `rm.settings.v1` and is in force after a reload; the score follows every change — a note recorded, a Measure added, a part added, muted, removed or switched to — on the next render

- **AC-19.11.9** — Finding a Section again, and a Pattern in many
  - **Given** saved Sections
  - **When** the Composer is anywhere in the app
  - **Then** the library pane lists every Section, a Pattern names the Sections it is a part of, and either opens the Composer on that Section; a Pattern may be a part of any number of Sections
  - *(Added 2026-11-13 at the maintainer's question: "if I go elsewhere in the app and come back how do I find that arrangement again? I should be able to use the same pattern or layer in multiple arrangements." Arrangements were listed in the Composer's Layers section alone. Decisions taken with the maintainer the same day: a section at the head of the library pane, searchable with the Patterns; and a line on a Pattern in Practice naming the Arrangements it is in. A Pattern is referenced by id and never copied into an Arrangement, so it can be a part of as many as wanted.)*
  - **Cases**:
    - **AC-19.11.9/1** — The library pane opens with a Sections group ahead of the Patterns, each Section named with the names of its parts in order; the library's search narrows it by a Section's name or any part's; the group is absent while there are none
    - **AC-19.11.9/2** — Choosing a Section in the library pane, from Practice or from the Composer, opens the Composer on it — the part it was saved on in the composing grid, its layers beneath — asking first when unsaved work would be lost, and closes the pane as opening a Pattern does
    - **AC-19.11.9/3** — In Practice, under a making goal, a Pattern that is a part of any Section shows In sections naming each, and a tap on a name opens the Composer on that Section; the line is absent on a Pattern in none, and under a practice goal
    - **AC-19.11.9/4** — A Pattern may be a part of any number of Sections and is never copied into one: an edit to the Pattern is heard in every Section it is in, and every Section it is in refuses its deletion

- **AC-19.11.10** — The Section in hand is named at the top of the Composer
  - **Given** a composition in the Composer
  - **When** the Composer looks under the record bar
  - **Then** a Section line says which saved Section is in hand, or that it is a new one, and offers to name it, to start a new one, and to add the part on screen to a saved one
  - *(Added 2026-11-21 at the maintainer's request, T562: "when i switch to composer mode, it's not clear to me what section i am editing. even though i am working on a new idea it seems to be showing the section I was previously editing. this is not good because that section is for a different song. so i want to be able to create a new pattern and associate it with a new section … or load a section and add my pattern composition to that section." The Section's name sat in the Layers section under the composing grid, nothing said when there was none, and Clear layers was the only way to a new one. Decisions taken with the maintainer the same day: the line is at the top; Save section and New section move to it from the Layers section, New section being what Clear layers was; a Section may be named with one part (AC-19.11.4/1); and entering the Composer still keeps the Section in hand without asking (AC-19.1.2/4 stands), since the line now shows it and New section is one tap. Decision taken without asking, shown to the maintainer in the draft: /6, because a Pattern is shared by id (AC-19.11.9/4), so a new idea written on a part of another Section changes that Section too, and nothing said so.)*
  - **Cases**:
    - **AC-19.11.10/1** — A Section line under the record bar names the saved Section in hand and says it is saved, and reads New section, not saved, when there is none
    - **AC-19.11.10/2** — Save section on the line asks a name, unique among Sections, and stores the Section; on a named Section, Rename changes its name in place
    - **AC-19.11.10/3** — New section takes every layer out and leaves the part on screen in a new, unnamed Section, the saved Section unchanged, asking first only when layers never saved would be lost
    - **AC-19.11.10/4** — Add to section lists the saved Sections, and choosing one adds the part on screen as its last layer and opens that Section with the part still on screen
    - **AC-19.11.10/5** — Add to section is unavailable, saying why, while the part on screen is not saved to the library, while the Section in hand has layers or a name, and while no Section is saved; a Section that already holds the Pattern, is at 8 layers or whose loop the part does not fit is refused with a message
    - **AC-19.11.10/6** — With a new Section in hand, a part on screen that is a part of saved Sections names each on the line, saying an edit to it is heard in them

---

### User Story 69 - An instrument and a volume for each part

*Traceability: `US-19.12` — An instrument and a volume for each part*

**As** the Composer, **I want** to choose the instrument each part of a Section plays — a piano under a guitar, a bass under both, a sax or a trumpet on the line — and to set how loud each part is, **so that** a Section sounds like a band rather than one instrument stacked on itself, and the part I am writing sits where I want it against the rest.

*(Added 2026-11-15 at the maintainer's request: "When I am in the Composer, I want to be able to choose which instrument each layer uses. So I could have one layer be guitar and another be piano. I also want to add a few other instruments … a brass instrument like a sax or a trumpet (or both if it's easy). I want a bass guitar. I want an electric guitar that has some sustain on the sound. I also want the synth selectable. The electric guitar will use the guitar fretboard for input. Everything else will use piano." And, while it was being read: "I have a synth as well but right now it's just a flavor of piano sound and it should actually be a selectable instrument", and "each layer needs its own relative volume control. It should have a slider knob and a text setting. 1 to 100. Pick a reasonable default based on what the total output decibals would be." Before any work the maintainer was told what else this changes and approved it: a layer stops playing the Practice voice and the part on screen stops playing "the instrument shown" (AC-19.11.2/2, AC-19.11.6/3); the Guitar | Piano switch becomes an instrument switch whose view follows the instrument (AC-19.1.3); the rule that the Piano view plays the synth when Practice is set to Synth is retired (AC-2.13.3/2); Arrangements store an instrument and a volume per part (AC-19.11.4/1); and Constitution Principle V's "no third sampled voice" needs amending. They then chose: the four new instruments are **sampled**, from the FluidR3_GM set the guitar already comes from, fetched on first need (Constitution 3.10.0); Practice's voice switch offers all seven too (AC-2.13.1); Auto landing. Decisions taken without asking, each the smallest that keeps the request whole: both sax and trumpet, since sampled they cost the same; the electric guitar is FluidR3's overdriven guitar, the one in the set that sustains; the existing steel-string guitar keeps the fretboard, as the electric takes it; an instrument and a volume belong to the Arrangement and never to a Pattern, as the melodic voice never has (AC-2.13.1/2); a note sounds at the pitch written on every instrument, the bass included; the volume is a taper in decibels, 0.4 dB a step with 100 the full level, and its default is 80 — 8 dB under full — because parts that do not move together add by power, six of them adding about 8 dB, so an arrangement of up to six parts at the default lands at about the level of one part at full instead of leaning on the compressor, and there are twenty steps left to bring a part forward (research.md D-028). The per-part MIDI export (AC-19.11.5) is unchanged: it carries notes, not instruments or volumes.)*

**Independent Test**: Record a line in the Composer and assert the record bar's instrument switch offers the seven instruments, that choosing Sax shows the keyboard and choosing Electric guitar the fretboard with no note changed; add a melody layer and a percussive layer and assert the melody's row carries an instrument picker on the voice Practice has chosen, the percussive row none, and every row a volume slider and number box at 80; set the layer to Bass and its volume to 50, press Play and assert the layer's notes are sounded as Bass at −20 dB while the part on screen sounds on its own instrument at 80; put the layer on screen and assert both parts sound as they did; save the Section, reload, open it and assert the instruments and volumes return; assert no Pattern export carries either.

**Acceptance Scenarios**:

- **AC-19.12.1** — Nine instruments, each played on the fretboard or the keyboard
  - **Given** the instruments a part may be set to
  - **When** the Composer chooses one
  - *(Title, Then and /1 revised 2026-11-15, before this story landed: Flute and Drums joined the seven at the maintainer's request, US-19.13.)*
  - **Then** it is one of Piano, Synth, Guitar, Electric guitar, Bass, Sax, Trumpet, Flute and Drums, and the instrument decides where its notes are played: the fretboard for the two guitars, the keyboard for the rest
  - **Cases**:
    - **AC-19.12.1/1** — The instruments are Piano, Synth, Guitar, Electric guitar, Bass, Sax, Trumpet, Flute and Drums, in that order
    - **AC-19.12.1/2** — Guitar and Electric guitar are played on the fretboard, and every other instrument on the keyboard

- **AC-19.12.2** — Each part has its own instrument
  - **Given** a composition in the Composer, with or without layers
  - **When** the Composer looks at the Layers section
  - **Then** every part that can sound a pitched note carries an instrument picker, the choice is that part's alone and is heard at once, and a part keeps its instrument whether or not it is the one on screen
  - **Cases**:
    - **AC-19.12.2/1** — In the Layers section every part that can sound a pitched note carries an instrument picker showing its instrument, and a percussive layer carries none
    - **AC-19.12.2/2** — Choosing an instrument for a part changes that part alone, and is heard from its next note with nothing stopped or restarted
    - **AC-19.12.2/3** — The picker of the part on screen and the record bar's instrument switch are one choice: setting either shows in the other, and the instrument view follows it
    - **AC-19.12.2/4** — A part keeps its instrument when it is put on screen and when it leaves: the part left sounds as it did, and the instrument view becomes the one the part now on screen is played on
    - **AC-19.12.2/5** — A layer newly added starts on the voice Practice remembers for its Pattern, and on Piano when there is none
    - **AC-19.12.2/6** — A percussive layer has no instrument of its own, and put on screen it takes the instrument of the part it replaces
  - *(/5 revised 2026-11-15 with AC-2.13.1/2, T504: it read "A layer newly added starts on the voice Practice has chosen", and Practice no longer has one voice to give — each Pattern has its own, Piano until chosen.)*

- **AC-19.12.3** — Each part has its own volume
  - **Given** a composition in the Composer, with or without layers
  - **When** the Composer looks at the Layers section
  - **Then** every part carries a volume from 1 to 100, set by a slider or typed as a number, 80 until it is changed, which scales that part's loudness and no other's
  - **Cases**:
    - **AC-19.12.3/1** — In the Layers section every part, a percussive layer included, carries a volume slider and a number box showing the same value, from 1 to 100, 80 until it is changed
    - **AC-19.12.3/2** — Moving the slider or typing a number sets both, and a typed number outside 1 to 100 is held to the nearest end
    - **AC-19.12.3/3** — A volume scales the loudness of every note of its part by 0.4 dB a step: 100 is the full level, 80 is 8 dB under it and 1 is 39.6 dB under it
    - **AC-19.12.3/4** — A volume changed while playing is heard from that part's next note with nothing stopped or restarted, on that part alone, and Mute silences a part whatever its volume

- **AC-19.12.4** — Instruments and volumes are the Section's, never a Pattern's
  - **Given** parts with instruments and volumes chosen
  - **When** the Composer saves the Section, opens it again, or exports a Pattern
  - **Then** the Section carries each part's instrument and volume and restores them, and no Pattern is touched by either
  - *(/2 revised 2026-11-15 before this landed: it had a changed instrument or volume wait for Save arrangement to be pressed again. The same day the maintainer had a saved Arrangement save every change on its own (AC-19.11.4/4, T485), and an instrument or a volume is a change to its parts like any other.)*
  - **Cases**:
    - **AC-19.12.4/1** — Save section stores each part's instrument and volume, and opening the Section restores them
    - **AC-19.12.4/2** — Changing an instrument or a volume in a saved Section saves it in place at once, as every other change to its parts does
    - **AC-19.12.4/3** — A Section saved before parts had instruments or volumes opens with the part on screen on the Composer's remembered instrument, every other part on the voice Practice remembers for its Pattern or on Piano when there is none, and every volume at 80
    - **AC-19.12.4/4** — Choosing an instrument or a volume changes no Pattern, and no Pattern export carries either
  - *(/3 revised 2026-11-15 with AC-2.13.1/2, T504: "every other part on the voice Practice has chosen" became the voice remembered for that part's Pattern, else Piano. /4 stands: an instrument chosen in the Composer is the Section's and is not what Practice remembers for the Pattern.)*

- **AC-19.12.5** — The fetched instruments load on first need, never block and never silence
  - **Given** a part in the Composer, or the chosen voice in Practice, on Electric guitar, Bass, Sax or Trumpet
  - **When** that instrument is first wanted, and whenever one of its notes sounds
  - **Then** its FluidR3_GM samples are fetched through soundfont-player once, and never on page load; its notes sound through the synth while the samples load or when they cannot, with the loading and the failure shown; and a held instrument's note lasts until the next
  - **Cases**:
    - **AC-19.12.5/1** — Electric guitar, Bass, Sax and Trumpet are the FluidR3_GM `overdriven_guitar`, `electric_bass_finger`, `alto_sax` and `trumpet` samples, each requested once, when a part in the Composer is first set to it or at the first melodic note in Practice under it, and never on page load
    - **AC-19.12.5/2** — While an instrument's samples load, or when they cannot, its notes sound through the synth; the record bar in the Composer and the voice switch in Practice say which instrument is loading, and a failure shows a non-blocking notice with Retry, which requests the samples again
    - **AC-19.12.5/3** — On Electric guitar, Bass, Sax and Trumpet a note is held until that part's next note begins or its recording ends; Piano, Synth and Guitar ring as they did
    - **AC-19.12.5/4** — The screen-off render sounds every part through its own instrument at its own volume, and through the synth where an instrument's samples are not ready
    - **AC-19.12.5/5** — Flute is the FluidR3_GM `flute` samples, requested, held and falling back exactly as the four above are

---

### User Story 70 - A drum part, played on the keyboard

*Traceability: `US-19.13` — A drum part, played on the keyboard*

**As** the Composer, **I want** Drums as an instrument a part can be set to — played on the keyboard, each key the drum Logic puts there, with the drum's name written on the key — and as many drum parts as I need, **so that** I can write a kick and snare line, put the hi-hats on a part of their own over it, and take the lot into Logic with every note already on the right drum.

*(Added 2026-11-15 at the maintainer's request, the same day as US-19.12 and before it landed: "One more instrument I want to add is drums. I want it to use the piano for input and I want the notes to correspond to the midi mappings that logic uses for drums. Also the piano keys should have labels for the drum part names on it. I would suggest writing the names vertically. also keep the note labels that are there. It will be possible to add multiple drum parts as well since hi hats may need their own track because they are played concurrently with other drum parts. Also add flute as another instrument." Before any work the maintainer was told what else this changes and approved it: a composed note is stored as a degree of the Key, and every layer takes the arrangement's Key (AC-19.11.2/3), so a Key change would turn a kick into another drum — a part on Drums is therefore exempt; Flute and Drums join every instrument list, Practice's voice switch included (AC-2.13.1, AC-19.1.3, AC-19.12.1); the FluidR3_GM set the other instruments come from holds a flute but no drum kit. They then chose: the drums are **synthesised** in Web Audio — no asset, nothing to load, no Constitution change, and a drum machine's sound rather than an acoustic kit's; a Drums part is exported on the General MIDI drum channel (AC-19.11.5/5); the work joins US-19.12's pull request, Auto landing. Flute is a fifth fetched FluidR3_GM voice, named in Constitution 3.10.0 with the other four. Decisions taken without asking: the map is General MIDI's percussion key map, MIDI 35 to 81, which is what Logic's Drum Kit Designer plays — Kick on 36, the key Logic calls C1, Snare on 38, Closed hat on 42; the keyboard's default 49 keys already begin on 36; the keys keep this app's own note names, which call that key C2 where Logic says C1; a closed or pedal hat cuts off an open hat ringing in the same part, as a real hi-hat does, and not one in another part; several drum parts need nothing new, since any number of parts may be set to one instrument; the Score view draws a drum part as the low notes it is stored as, not in drum notation. research.md D-029.)*

**Independent Test**: Set the part on screen to Drums and assert the keyboard is shown, that the key for MIDI 36 reads Kick and the one for 42 Closed hat with the names written up the keys, that the in-scale keys keep their labels and colours and each C its name, and that no audio file is requested; tap 36 and assert a drum is synthesised at once; record a kick and a snare, change the Key and assert both notes are still MIDI 36 and 38 while a melody layer has moved with the Key; add two more parts on Drums and assert all three sound together; export the Section and assert the drum parts' files are on channel 10 at notes 36 and 38; set a part to Flute and assert the `flute` samples are requested once.

**Acceptance Scenarios**:

- **AC-19.13.1** — Drums are synthesised, on the keys Logic gives them
  - **Given** a part on Drums
  - **When** one of its notes sounds
  - **Then** the drum General MIDI's percussion key map gives that note is synthesised in Web Audio, at once and with nothing loaded
  - **Cases**:
    - **AC-19.13.1/1** — Each MIDI note from 35 to 81 is the drum General MIDI's percussion key map gives it, as Logic's Drum Kit Designer plays them: Kick on 36, Rim on 37, Snare on 38, Clap on 39, Closed hat on 42, Pedal hat on 44, Open hat on 46, Crash on 49, Ride on 51
    - **AC-19.13.1/2** — Every drum is Web Audio synthesis: choosing Drums requests no audio file, and a drum sounds at once
    - **AC-19.13.1/3** — A note below 35 or above 81 has no drum and is silent
    - **AC-19.13.1/4** — A drum is louder at each stronger Accent Level and scaled by its part's volume, and a closed or pedal hat cuts off an open hat still ringing in the same part and in no other

- **AC-19.13.2** — The keyboard names each drum
  - **Given** the Composer with the part on screen on Drums
  - **When** the Composer looks at the keyboard
  - **Then** every key that has a drum carries that drum's name, written vertically up the key, and the note labels are as they were
  - **Cases**:
    - **AC-19.13.2/1** — While the part on screen is on Drums, every key with a drum carries its drum's name written vertically up the key, on white keys and black, and under any other instrument no key carries one
    - **AC-19.13.2/2** — The note labels stay as they are: an in-scale key keeps its label and its colour, and each C its name
    - **AC-19.13.2/3** — A key's accessible name says its drum

- **AC-19.13.3** — A drum part keeps its drums whatever the Key
  - **Given** a part on Drums with notes recorded
  - **When** the Key changes, or the part goes on or off the screen
  - **Then** every one of its notes is still the drum it was, while the other parts follow the Key
  - **Cases**:
    - **AC-19.13.3/1** — Changing the Key with a Drums part on screen leaves each of its notes on the same MIDI note, while every other pitched part moves with the Key
    - **AC-19.13.3/2** — A Drums part that is not on screen sounds the MIDI notes it was written with, whatever the Section's Key
    - **AC-19.13.3/3** — Putting a Drums part on screen, and taking it off again, changes none of its MIDI notes

- **AC-19.13.4** — As many drum parts as are wanted
  - **Given** a Section
  - **When** the Composer sets more than one part to Drums
  - **Then** each is a line of its own and they sound together
  - **Cases**:
    - **AC-19.13.4/1** — Several parts may be on Drums at once, each sounding its own notes, so two drums written at the same instant in different parts are both heard

---


### User Story 71 - Shift a part by an octave

*Traceability: `US-19.14` — Shift a part by an octave*

**As** the Composer, **I want** to move every note of a part up or down an octave with one button, and to be asked each time whether to change the Pattern or make a copy of it, **so that** I can put a line where it sits best against the other parts, and keep the same Pattern in two octaves when I want both.

*(Added 2026-11-15 at the maintainer's request, T499: "Sometimes I want to pitch an entire layer up or down an entire octave. I would like to have a button that lets me do this for the whole layer at once. It should also ask if I want to create a new copy of the layer (which is a pattern) when I do this in case I want separate versions of the same pattern in different octaves." Told before any work, and not objected to: the buttons are on every pitched part's row in the Layers section; a part on Drums has none, since a kick moved an octave is another drum; shifting in place changes the Pattern wherever it is used, as any edit to it does (AC-19.11.9/4), which is what the copy is for; a shipped Pattern cannot be edited and so offers the copy alone; and a shift that would take a note outside octaves 1 to 7 is refused rather than squashed, since a squashed line could not be shifted back. Decisions taken without asking: a part never saved to the library has no Pattern to keep apart, so it is asked only to confirm; the copy takes the part's place in this Section and nowhere else; the shift moves each note's stored octave and nothing else, so a chord layer's roles move with their chords as they did.)*

**Independent Test**: Record a line in the Composer in octave 4, add an owned melody and a percussive Pattern as layers, and assert the composition and the melody each carry Octave down and Octave up and the percussive layer neither; press Octave up on the composition, choose Shift this Pattern and assert every note is one octave higher with every degree, syllable and Accent Level as it was, and that the library's Pattern is shifted too; press Octave down on the melody layer, choose Make a copy, accept the name and assert the layer is now the copy an octave lower with the layer's instrument and volume, the original unchanged in the library; press Octave up until a note is in octave 7 and assert Octave up is disabled saying why; set a part to Drums and assert its buttons are gone.

**Acceptance Scenarios**:

- **AC-19.14.1** — Octave down and Octave up on every part with notes to move
  - **Given** a composition in the Composer, with or without layers
  - **When** the Composer looks at the Layers section
  - **Then** every part that can sound a pitched note, other than one on Drums, carries Octave down and Octave up, each disabled when the shift has nowhere to go
  - **Cases**:
    - **AC-19.14.1/1** — In the Layers section every part that can sound a pitched note carries Octave down and Octave up, and a percussive layer and a part on Drums carry neither
    - **AC-19.14.1/2** — Octave up is disabled, saying why, when any note of the part is already in octave 7, Octave down when any is in octave 1, and both on a part with no note

- **AC-19.14.2** — A shift asks whether to change the Pattern or make a copy
  - **Given** a part with Octave down and Octave up
  - **When** the Composer presses either
  - **Then** nothing moves until a question is answered: change this Pattern, make a copy, or leave it
  - **Cases**:
    - **AC-19.14.2/1** — Pressing either asks first, naming the part and the direction, and offers Shift this Pattern, Make a copy and Cancel; Cancel changes nothing
    - **AC-19.14.2/2** — A part that is a shipped Pattern offers Make a copy and Cancel alone, saying the Pattern is built in
    - **AC-19.14.2/3** — A part not yet saved to the library offers Shift and Cancel alone

- **AC-19.14.3** — Shift this Pattern moves every note one octave
  - **Given** the question of AC-19.14.2
  - **When** the Composer chooses to shift the Pattern
  - **Then** every note of the part moves one octave the way pressed, nothing else about it changes, and the Pattern is saved as it now is
  - **Cases**:
    - **AC-19.14.3/1** — Every note of the part moves one octave in the direction pressed, and no degree, syllable, Accent Level or other setting changes
    - **AC-19.14.3/2** — A part saved to the library is saved shifted at once, so the Pattern is shifted in Practice and in every Section it is a part of
    - **AC-19.14.3/3** — A shift made while playing is heard from the next pass with nothing stopped or restarted

- **AC-19.14.4** — Make a copy leaves the Pattern as it was
  - **Given** the question of AC-19.14.2
  - **When** the Composer chooses to make a copy
  - **Then** a name is asked, and a new Pattern with every note shifted takes the part's place while the Pattern it came from is untouched
  - **Cases**:
    - **AC-19.14.4/1** — Make a copy asks a name, pre-filled with the Pattern's name followed by octave up or octave down and unique in the library, and cancelling it changes nothing
    - **AC-19.14.4/2** — The copy holds every note shifted and takes the part's place in the parts' order with its instrument, volume and mute, on screen if the part was; the Pattern it was copied from is unchanged and still in the library
    - **AC-19.14.4/3** — A copy with a note on every syllable is saved to the library at once, and one with a syllable still without a note is an unsaved composition as any other

---

### User Story 72 - Choose what a Key change does to the notes

*Traceability: `US-19.15` — Choose what a Key change does to the notes*

**As** the Composer, **I want** to be asked what a change of Key should do to the notes I have already written — leave them where they sound, or move them up or down to the new root — **so that** naming the Key I was in all along does not move my line, and moving a line to another Key puts it in the octave I mean.

*(Added 2026-11-15 at the maintainer's request, T501: "sometimes I have not picked the key when I start composing. And then when I decide the key it automatically transposes everything I have written. I would like it to ask me whether to transpose or not … I may be writing something in what I think is C but then I add an F# and realize it's probably in G. So in that case I don't want to transpose … But when I do transpose it should also give me the option to transpose either up or down to the key since there are two possibilities octave wise. So three options there: no transpose, transpose up to X or transpose down to X - in both cases X is the root of the key. All intervals are retained including chromatics." Decisions the same day: the question is the Composer's alone, and Practice's Key picker transposes as it always has (AC-2.3.2); a part with no note yet, and a part on Drums, are not asked, since there is nothing to choose; under layers the question is about the part on screen, and the other parts follow the Key as AC-19.11.2/3 has them do. Until this story a Key change in the Composer always moved the notes, which is what Transpose up or Transpose down now does, whichever of the two keeps each stored octave.)*

**Independent Test**: Record C4 E4 F#4 G4 in the Composer in C, choose G as the scale root and assert a question offers Keep the notes, Transpose up to G, Transpose down to G and Cancel; cancel and assert the Key is C and no note moved; choose G again with Keep the notes and assert the Key is G and the four MIDI notes are what they were, the F# now the seventh degree; go back to C with Transpose down to C and assert every note is seven semitones lower with its degree unchanged; clear the notes and assert a Key change asks nothing.

**Acceptance Scenarios**:

- **AC-19.15.1** — A Key change over written notes asks first
  - **Given** the Composer with a part on screen
  - **When** another scale root is chosen
  - **Then** a part with a note is not changed until a question is answered, and a part with nothing to choose about takes the Key at once
  - **Cases**:
    - **AC-19.15.1/1** — Choosing another scale root while the part on screen has a note asks first, naming the new Key, and offers Keep the notes, Transpose up, Transpose down and Cancel; Cancel leaves the Key and every note as they were
    - **AC-19.15.1/2** — A part with no note yet takes the new Key with no question
    - **AC-19.15.1/3** — A part on Drums takes the new Key with no question and keeps its drums
    - **AC-19.15.1/4** — With layers under the composition the question says that the other parts follow the Key

- **AC-19.15.2** — Keep the notes changes the Key and no pitch
  - **Given** the question of AC-19.15.1
  - **When** the Composer chooses Keep the notes
  - **Then** the Key is the new one and every note sounds the MIDI note it did, stored as the degree the new Key gives it
  - **Cases**:
    - **AC-19.15.2/1** — Choosing Keep the notes sets the Key and leaves every note on the MIDI note it sounded, shown as its degree in the new Key
    - **AC-19.15.2/2** — For every pair of Keys the kept notes resolve to the MIDI notes they did, and a note outside the scale of the new Key is stored as a chromatic degree of it

- **AC-19.15.3** — Transposing moves every note by one interval, up or down
  - **Given** the question of AC-19.15.1
  - **When** the Composer chooses Transpose up or Transpose down
  - **Then** the Key is the new one and every note has moved by the same interval, up to the new root or down to it, with every degree as it was
  - **Cases**:
    - **AC-19.15.3/1** — Transposing up moves every note up by the interval from the old root to the new root above it, from one to eleven semitones, and transposing down moves every note down to the new root below it, the two results an octave apart
    - **AC-19.15.3/2** — After a transposition every degree, chromatic ones included, every syllable and every Accent Level is as it was
    - **AC-19.15.3/3** — A direction that would carry a note past the lowest or highest octave a note can be stored in is refused with the reason, and nothing is squashed to fit
    - **AC-19.15.3/4** — Choosing Transpose up or Transpose down sets the Key and moves the notes on screen, a saved composition is saved as it now is, and a direction that is refused is not offered, the question saying why

---

### User Story 73 - Hear a Percussive Pattern on a drum kit

*Traceability: `US-2.18` — Hear a Percussive Pattern on a drum kit*

**As** a Learner, **I want** to hear a Percussive Pattern either as the accent tones it has always had or on a drum kit that picks the drum from the accent, **so that** a rhythm I am practising can sound like a drummer playing it without my writing a drum part.

*(Added 2026-11-15 at the maintainer's request, T504: "when I pick a percussive pattern I have the option of hearing it in the existing percussive accents mode or I can use an auto-drum based pattern - the drum instrument choices will be based on the accent level. I am thinking strong accent is always kick and medium is snare and low is floor tom." The second of the pieces the Arrangements request was split into. Decisions the same day: the drums are the synthesised kit a Drums part already plays (US-19.13), so nothing is loaded and no Constitution amendment is needed; the choice is remembered beside each Pattern as its voice now is (AC-2.13.1/2), never on it; this story is Practice alone — a percussive layer of a Section still sounds its accent tones, and a Percussive Pattern exports to MIDI as it did, both left for the pieces that follow.)*

**Independent Test**: Open a Percussive Pattern and assert the header shows Accents and Drum kit with Accents pressed and no voice switch; press Play and assert its notes sound as accent tones; choose Drum kit and assert the next notes are the Kick on Strong, the Snare on Medium and the Floor tom on Weak with nothing fetched and the run not restarted; reload and assert Drum kit is still pressed for this Pattern and Accents for another; switch the Pattern to Melodic and assert the percussion switch is gone.

**Acceptance Scenarios**:

- **AC-2.18.1** — A Percussive Pattern offers Accents or Drum kit
  - **Given** a Percussive Pattern in Practice
  - **When** the Learner looks at the Pattern header
  - **Then** a percussion switch offers Accents and Drum kit, the choice is that Pattern's alone and is heard at once
  - **Cases**:
    - **AC-2.18.1/1** — While the Pattern is Percussive, the Pattern header shows a percussion switch, Accents and Drum kit, beside the Sound Mode switch, Accents pressed until Drum kit is chosen; while it is Melodic the switch is not shown
    - **AC-2.18.1/2** — The choice is remembered for that Pattern alone across loads, and is never Pattern content: choosing never prompts on a shipped Pattern, never changes the Pattern, and no Pattern export carries it
    - **AC-2.18.1/3** — Choosing Accents or Drum kit while playing changes the sound from the next note, with no restart

- **AC-2.18.2** — Drum kit plays a drum for each Accent Level
  - **Given** a Percussive Pattern on Drum kit
  - **When** one of its notes sounds
  - **Then** the drum its Accent Level names is synthesised, and nothing else about the Pattern or the click changes
  - **Cases**:
    - **AC-2.18.2/1** — A Strong note is the Kick on MIDI note 36, a Medium note the Snare on 38 and a Weak note the Floor tom on 43
    - **AC-2.18.2/2** — On Drum kit every note of a Percussive Pattern sounds its drum through the synthesised kit of AC-19.13.1 with no audio file requested, and on Accents every note sounds its accent tone as it always has
    - **AC-2.18.2/3** — The metronome click is the same on Accents and on Drum kit
    - **AC-2.18.2/4** — The offline render of a Percussive Pattern on Drum kit sounds the drums, and on Accents the accent tones

---

### User Story 74 - Filter the library by type

*Traceability: `US-5.7` — Filter the library by type*

**As** the Practicing Musician, **I want** the library to tell apart the kinds of thing it holds — a rhythm, a melody I wrote, a chord progression, a Chain, a Section — and to show me only the kinds I pick, **so that** I can find the Section or the progression I am after without reading past two hundred rhythms.

*(Added 2026-11-15 at the maintainer's request, T516: "it is worth tagging different types of compositions based on what their structure is: Percussive, Melodic Composition, Melodic Chord Progress, Melodic Chain, Percussive Chain (does that exist?), Section, Arrangement. So ideally the library is also organized with all these filters and I can pick what I want." Told the same day: a Percussive Chain does not exist, since a Chain is fills over a chord progression; Arrangement joins the types when Arrangements are built. Shown both, the maintainer chose type pills that filter over splitting the Patterns into a group for each type, so the Patterns keep their one alphabetical order and Prev/Next step through them as they did (AC-5.1.4, AC-5.5.1). A type is worked out from what the entry is and never stored: a Pattern that gains a progression becomes a Chord progression at once, as its automatic Tags follow it (AC-5.3.1).)*

**Independent Test**: With a Section and a Chain saved, open the library and assert a row of type pills — All, Percussive, Melodic composition, Chord progression, Chain, Section — with All pressed, and the groups Sections, Chains and Patterns in that order; choose Chord progression and assert the Patterns listed are exactly the Melodic Patterns that carry a progression and that the Sections and Chains groups show none; add Section and assert the Sections return; choose All and assert everything is back; choose the Chain in the Chains group and assert its Pattern opens with the Chain loaded.

**Acceptance Scenarios**:

- **AC-5.7.1** — Type pills narrow the library
  - **Given** the library pane
  - **When** the Practicing Musician chooses one or more types
  - **Then** the library shows only entries of the types chosen, in every group, together with whatever the search and the other filters leave
  - **Cases**:
    - **AC-5.7.1/1** — The library shows a row of type pills — All, Percussive, Melodic composition, Chord progression, Chain, Section and Arrangement — above the rating and Tag filters, with All pressed while no type is chosen
    - **AC-5.7.1/2** — Choosing a type shows only the entries of that type in every group, choosing another adds its entries, choosing a pressed one takes its entries away again, and All clears the choice
    - **AC-5.7.1/3** — The type choice narrows together with the search, the rating filter and the Tag filters, and Prev/Next step through the Patterns it leaves
    - **AC-5.7.1/4** — A Percussive Pattern is of the type Percussive, a Melodic Pattern that carries a progression is a Chord progression, and a Melodic Pattern without one is a Melodic composition
  - *(/1 revised 2026-11-20 with US-20.1, T519: Arrangement joined the types, as US-5.7 said it would when Arrangements were built (AC-20.1.5/2).)*

- **AC-5.7.2** — Chains are in the library
  - **Given** a saved Chain
  - **When** the Practicing Musician opens the library in Practice
  - **Then** the Chain is listed in a group of its own, found by its name or its Pattern's, and choosing it opens it
  - **Cases**:
    - **AC-5.7.2/1** — Saved Chains are a group of the library between Sections and Patterns, under a heading with its count that folds as the other groups do, and the group is not shown in the Composer
    - **AC-5.7.2/2** — A Chain is listed by its name with the name of the Pattern it plays over, and the search matches either
    - **AC-5.7.2/3** — Choosing a Chain opens the Pattern it plays over with the Chain loaded in the Compose group

---

### User Story 75 - Lay Sections and Patterns out as an Arrangement

*Traceability: `US-20.1` — Lay Sections and Patterns out as an Arrangement*

**As** the Composer, **I want** to gather the Sections, Patterns and Chains a piece is made of into a palette, lay them out one after another — each for a number of repeats and under a name of its own — and save the result under a name, **so that** the parts I have composed become a whole piece with an intro, verses and choruses rather than loops I open one at a time.

*(Added 2026-11-15 at the maintainer's request, T519: "an arrangement is a collection of sections. A section could just be a single pattern or multiple layers that are played simultaneously … An arrangement will be laying out sections in sequence. Each section added to the arrangement can be either a pattern or an actual saved section. So I need to pick the patterns and sections from the library when I start creating the arrangement. I want an interface that lets me add sections and patterns to a 'bucket' - we can use a better name like palette … And then what I do is lay out stuff in the palette out in sequence … I can also specify how many times to repeat that section. I can also give the section a name in the arrangement … I need to be able to save arrangements by name. They can also be picked from the library and I need the ability to create a new arrangement." Later the same day: "when I am creating an arrangement I want to be able to quickly edit a section (whether it is a pattern or section). This will always open it in Composer", and a saved Chain may go in the palette too. Rulings on 2026-11-20, each put to the maintainer: Arrange is a third mode beside Practice and Composer, shown as a sketch and chosen over a panel inside the Composer; an Arrangement has one tempo of its own; the builder lands in two changes, this one — building, saving, the library and Edit — and then playing it while it is built, with its tempo. Until that second change lands an Arrangement cannot be heard, and AC-20.1.1/4 says so on screen. Its MIDI export is the change after that.)*

**Independent Test**: With a Section saved, choose Arrange and assert the panel shows an empty palette and an empty sequence; press Add from library and choose the Section, then a Percussive Pattern, and assert both are in the palette, the Pattern marked as playing on the drum kit; tap each to lay it in the sequence, name the first Intro and set the second to four repeats, move the second above the first, and assert the sequence reads so; press Save, name it, reload, and assert the library lists the Arrangement in a group of its own ahead of Sections and that choosing it opens it in Arrange as it was saved; press Edit on the Section in the palette and assert the Composer opens on it, and that going back to Arrange finds the Arrangement as it was left.

**Acceptance Scenarios**:

- **AC-20.1.1** — Arrange is a mode of its own, beside Practice and Composer
  - **Given** Lab, at any viewport width
  - **When** the Composer chooses Arrange on the mode switch
  - **Then** the Arrangement panel stands in for the rhythm band and the work surface, as the Composer's panel does in its mode, and the other two modes are as they were when they are chosen again
  - **Cases**:
    - **AC-20.1.1/1** — Choosing Arrange shows the Arrangement panel — its name, the palette and the sequence — in place of the rhythm band and the work surface, while the library sidebar and its toggle stay
    - **AC-20.1.1/2** — Choosing Practice or Composer puts that mode back as it was, and the Arrangement being built is kept for the session
    - **AC-20.1.1/3** — The mode is a within-session position, not a stored preference: a reload opens in Practice
    - **AC-20.1.1/4** — Play is unavailable in Arrange while the sequence is empty, and says that there is nothing to play yet
  - *(/4 revised 2026-11-20 with US-20.2, T521, the second of the two changes the builder was split into: it read "Play is unavailable in Arrange, and says that an Arrangement cannot be played yet", which was true only until this change. Play now plays the sequence (AC-20.2.1), and is unavailable only when there is nothing in it.)*

- **AC-20.1.2** — The palette is filled from the library
  - **Given** the Arrangement panel
  - **When** the Composer presses Add from library and chooses an entry
  - **Then** the Pattern, Section or Chain chosen joins the palette, which names each entry and its type and lets it be edited or taken out
  - **Cases**:
    - **AC-20.1.2/1** — Add from library opens the library to choose from, and choosing a Pattern, a Section or a Chain puts it in the palette and ends the choosing
    - **AC-20.1.2/2** — A palette entry shows its name and its type, a Percussive Pattern saying that it plays on the drum kit, and nothing is in the palette twice
    - **AC-20.1.2/3** — Remove takes an entry out of the palette and leaves every sequence entry made from it
    - **AC-20.1.2/4** — Edit on a Pattern or a Section in the palette opens it in the Composer, and a Chain has no Edit, saying it is written out as a Pattern first

- **AC-20.1.3** — The sequence is laid out from the palette
  - **Given** a palette with at least one entry
  - **When** the Composer taps a palette entry
  - **Then** it is appended to the sequence as an entry with a name and a number of repeats, which can be renamed, repeated, reordered and removed
  - **Cases**:
    - **AC-20.1.3/1** — Tapping a palette entry appends it to the sequence as an entry named after it, played once
    - **AC-20.1.3/2** — The name of a sequence entry can be changed in place, and its repeats set from 1 to 16
    - **AC-20.1.3/3** — A sequence entry can be moved up, moved down and removed, and the same palette entry may be in the sequence more than once
    - **AC-20.1.3/4** — The sequence is an ordered, numbered list showing each entry by its name, what it plays and its repeats, and says when it is empty

- **AC-20.1.4** — Saving an Arrangement
  - **Given** an Arrangement with at least one sequence entry
  - **When** the Composer presses Save and gives a name
  - **Then** the Arrangement is stored under that name, apart from everything it is made of, and saves its own changes from then on
  - **Cases**:
    - **AC-20.1.4/1** — Save asks a name, unique among Arrangements, and stores the name, the palette and the sequence in order; it is unavailable while the sequence is empty
    - **AC-20.1.4/2** — Once an Arrangement is saved, every change to its palette or its sequence saves it in place at once
    - **AC-20.1.4/3** — A saved Arrangement survives a reload, and can be renamed and deleted, deletion asking first
    - **AC-20.1.4/4** — New starts an empty Arrangement, asking first when the one on screen has never been saved and is not empty
    - **AC-20.1.4/5** — Deleting a Pattern, a Section or a Chain that an Arrangement uses is refused with a message naming the Arrangement or Arrangements, until they no longer use it
    - **AC-20.1.4/6** — Arrangements are stored in `rm.arrangements.v2`, apart from every other store, and an Arrangement holds the ids of what it is made of and never a copy

- **AC-20.1.5** — Arrangements are in the library
  - **Given** a saved Arrangement
  - **When** the Composer opens the library
  - **Then** the Arrangement is listed in a group of its own, counted among the types, and choosing it opens it
  - **Cases**:
    - **AC-20.1.5/1** — Saved Arrangements are the first group of the library, ahead of Sections, under a heading with its count that folds as the other groups do, each listed with how many entries its sequence has
    - **AC-20.1.5/2** — Arrangement is the last of the type pills, and choosing it shows the Arrangements and hides the entries of every type not chosen
    - **AC-20.1.5/3** — Choosing an Arrangement in the library opens it in Arrange as it was saved, asking first when an Arrangement never saved would be lost

---

### User Story 76 - Hear an Arrangement while it is built

*Traceability: `US-20.2` — Hear an Arrangement while it is built*

**As** the Composer, **I want** to press Play in Arrange and hear the sequence from its first entry to its last — every Section on the instruments I gave its parts, every Pattern on its own voice, every rhythm on the drum kit — at one tempo I can change, and to go on adding to it while it plays, **so that** I am arranging by ear rather than by reading a list.

*(Added 2026-11-15 at the maintainer's request, T521: "keep in mind the arrangement builder needs to be able to play while I am adding the arrangement. I should also be able to toggle the tempo." And of how it sounds: "The instrument used for all the instruments in a section will be what was assigned to them in composer. If the section is just a pattern then the instrument is whatever was assigned in practice mode as well. If there is nothing assigned just use piano", and "If I add a percussive pattern it will automatically be treated as an auto-drum pattern". Ruling on 2026-11-20, put to the maintainer: an Arrangement has one tempo of its own, starting from its first entry's, and every entry plays at it; nothing on a Section or a Pattern changes. Decisions taken without asking, each the least surprising reading: the tempo counts quarter notes; each entry keeps its own Key, swing and time signature; one repeat is once through what the entry plays — a Pattern once, or one harmonic cycle when it carries a progression, a Section's combined loop once, a Chain once through — and a progression starts from its first chord each time an entry begins; the sequence loops, as the Pattern does in Practice; a Percussive Pattern laid in the sequence by itself is on the drum kit whatever Practice remembers for it, while a percussive part inside a Section sounds as it does in the Composer; an entry whose Pattern, Section or Chain is no longer in the library is passed over.)*

**Independent Test**: With an Arrangement of a Percussive Pattern twice and then a Section once, press Play and assert the first two passes sound drums chosen by accent and no accent tone, the third sounds the Section's parts each on its own instrument at its own volume, and the fourth is the first entry again; assert the entry sounding is marked in the sequence; set the tempo to 140 and assert every entry plays at 140 while the Pattern and the Section keep the tempos they had; add an entry while it plays and assert nothing stops and the new entry is heard in its turn.

**Acceptance Scenarios**:

- **AC-20.2.1** — Play plays the sequence in order
  - **Given** an Arrangement with at least one sequence entry, in Arrange
  - **When** the Composer presses Play
  - **Then** the entries sound one after another, each for its repeats, and the sequence loops until stopped
  - **Cases**:
    - **AC-20.2.1/1** — Play sounds every sequence entry in order, each for its repeats, the next taking over at a pass boundary with nothing stopped, and after the last entry the first sounds again
    - **AC-20.2.1/2** — One repeat is once through what the entry plays: a Pattern once, or one harmonic cycle when it carries a progression; a Section once through its combined loop; a Chain once through its entries
    - **AC-20.2.1/3** — A progression starts from its first chord each time an entry begins, whatever was sounding before it
    - **AC-20.2.1/4** — The sequence entry sounding is marked in the sequence, and the mark is gone when it stops
    - **AC-20.2.1/5** — Changing the sequence while it plays — an entry added, removed, moved or its repeats — is heard from the next pass with nothing stopped or restarted
    - **AC-20.2.1/6** — An entry whose Pattern, Section or Chain is no longer in the library is passed over, and the rest of the sequence plays

- **AC-20.2.2** — Each entry sounds as it was composed
  - **Given** an Arrangement playing
  - **When** an entry sounds
  - **Then** a Section sounds as it does in the Composer, a Pattern on the voice Practice remembers for it, and a rhythm on the drum kit
  - **Cases**:
    - **AC-20.2.2/1** — A Section sounds every unmuted part together, each on the instrument and at the volume the Section holds for it, and a muted part is silent
    - **AC-20.2.2/2** — A Melodic Pattern sounds on the voice Practice remembers for it, and on Piano when there is none
    - **AC-20.2.2/3** — A Percussive Pattern laid in the sequence sounds on the drum kit, the drum chosen by each Accent Level as Drum kit chooses it in Practice, whatever Practice remembers for the Pattern
    - **AC-20.2.2/4** — A Chain sounds its fills in order over its Pattern, on the voice Practice remembers for that Pattern

- **AC-20.2.3** — One tempo for the whole Arrangement
  - **Given** an Arrangement
  - **When** the Composer plays it, or changes its tempo
  - **Then** every entry plays at the Arrangement's own tempo, which is stored with it and changes nothing it is made of
  - **Cases**:
    - **AC-20.2.3/1** — An Arrangement takes its tempo, in quarter notes a minute, from the first entry laid in its sequence, and from then on the tempo is its own
    - **AC-20.2.3/2** — In Arrange the tempo entry beside Play shows and sets the tempo of the Arrangement, from 18 to 300, and not the tempo of the Pattern open in Practice
    - **AC-20.2.3/3** — Every entry plays at the tempo of the Arrangement whatever its own, and no Pattern, Section or Chain is changed by it
    - **AC-20.2.3/4** — The tempo is stored with the Arrangement and is in force when it is opened again, and changing it while playing restarts the sequence from its first entry at the new tempo

---

### User Story 77 - Choose how long exported notes last

*Traceability: `US-12.5` — Choose how long exported notes last*

**As** the Composer, **I want** to choose, when I export MIDI, between the short notes the file has always had and notes lengthened to ring into one another as they do in the app, **so that** what I open in my DAW feels like what I heard while writing it.

*(Added 2026-11-15 at the maintainer's request, T527: "the instruments I have (at least guitar and piano) have a lot of reverb so even though when I export a midi right now it creates a 32 note sound - but in the app it plays much longer because of the instrument choices in the app. The instrument choices in the app give a much more legato feel with a lot of resonance overlap between notes … when I export I would like to be able to choose if it's a legato feel or more of the staccato that the midi export currently generates. If it is legato then you need to lengthen all the notes. You need to come up with a good formula for lengthening them. Ideally it sounds as close to what is in the app already and you have to consider the tempo." Rulings: the choice is on every MIDI export, Staccato the default (2026-11-15); the formula, proposed to the maintainer and accepted on 2026-11-20 — "go ahead with that legato formula" — is that each note lasts until its part's next note and then for its instrument's ring, the ring turned from seconds into ticks at the file's tempo, cut short only where the same pitch is struck again. Decided without asking: the choice is one remembered setting shown beside each export, so a file is one press as before; nothing in the app sounds any different; research.md D-030 records the formula and the ring each instrument is given.)*

**Independent Test**: Export a Melodic Pattern on Staccato and assert every note is sixty ticks long, as it always was; choose Legato beside the export and assert that each note now ends its instrument's ring after the next note begins, that a note whose pitch is struck again ends a tick before it, that no note runs past the end of the file, that every note's start, pitch and velocity are unchanged, and that a Percussive Pattern's file is the same either way; reload and assert Legato is still chosen, beside the Chain's, the Section's and the Arrangement's export too.

**Acceptance Scenarios**:

- **AC-12.5.1** — Every MIDI export offers Staccato or Legato
  - **Given** any MIDI export — a Pattern's, a Chain's, a Section's or an Arrangement's
  - **When** the Composer looks beside it
  - **Then** a note-length choice offers Staccato and Legato, one setting for all of them, and Staccato writes the file as it has always been written
  - **Cases**:
    - **AC-12.5.1/1** — Beside each MIDI export — of a Pattern, a Chain, a Section and an Arrangement — a note-length choice offers Staccato and Legato, with Staccato chosen until Legato is
    - **AC-12.5.1/2** — The note-length choice is one setting for every export, remembered in `rm.settings.v1` and in force after a reload
    - **AC-12.5.1/3** — On Staccato every exported note is a thirty-second note long, sixty ticks, and the file is byte for byte what it was before the choice existed

- **AC-12.5.2** — Legato lengthens each pitched note by its instrument
  - **Given** Legato chosen
  - **When** a file is exported
  - **Then** every pitched note lasts until the next note of its part and then for its instrument's ring, and nothing else about the file changes
  - **Cases**:
    - **AC-12.5.2/1** — On Legato a pitched note lasts until the next note of its part begins and then for the ring of its instrument, the ring turned from seconds into ticks at the tempo of the file
    - **AC-12.5.2/2** — A note ends one tick before the same pitch is struck again in its part, the last note of a part lasts to the end of the file and then its ring, and no note runs past the end of the file
    - **AC-12.5.2/3** — The ring is the instrument's own by Accent Level — the piano's hold, the guitar's and the synth's decay — and nothing for an instrument the app holds until its next note: electric guitar, bass, sax, trumpet and flute
    - **AC-12.5.2/4** — Percussive notes and parts on Drums are the same length on Legato as on Staccato
    - **AC-12.5.2/5** — Legato changes no note's start, pitch, velocity or channel
    - **AC-12.5.2/6** — A Pattern and a Chain are lengthened by the voice Practice remembers for the Pattern, Piano when there is none, and each part of a Section or an Arrangement by its own instrument

---

### User Story 78 - Export an Arrangement as one multi-track MIDI file

*Traceability: `US-20.3` — Export an Arrangement as one multi-track MIDI file*

**As** the Composer, **I want** to export an Arrangement as a single MIDI file with a track for each part, **so that** I can open the whole piece in my DAW with every part on its own track, ready to give an instrument.

*(Added 2026-11-15 at the maintainer's request, T527: "I also want to be able to export an arrangement when I export I want it to create a multi-part midi file which I can import directly into my DAW." Decided without asking, each the reading a DAW makes most useful: a Format 1 file, tempo and time signatures in a first track; one track for each thing that sounds — a Pattern laid in the sequence, each part of a Section, a Chain — carrying its notes wherever in the sequence they fall, so a verse used three times is one track with three regions of notes rather than three tracks; each pitched track on its own channel with the General MIDI program nearest its instrument, so the file plays recognisably before any instrument is chosen; rhythms on the drum channel as the drums the Arrangement plays; a muted part left out, since the file is what Play sounds. The file is built from the very passes the transport is handed, so it cannot disagree with what is heard (Constitution Principle III).)*

**Independent Test**: With an Arrangement of a Percussive Pattern twice, a Section of two parts once and the Percussive Pattern once more, press Export MIDI and assert one `.mid` named after the Arrangement downloads; that it is Format 1 with four tracks — the tempo track, the rhythm, and the Section's two parts; that the rhythm's track holds its notes in the first two passes and the fourth and none in the third, as Kick, Snare and Floor tom on the drum channel; that each Section part is on its own channel with its instrument's program; and that the file is as long as the sequence once through at the Arrangement's tempo.

**Acceptance Scenarios**:

- **AC-20.3.1** — One file, with a track for each part
  - **Given** an Arrangement with something in its sequence that can play
  - **When** the Composer presses Export MIDI in Arrange
  - **Then** one multi-track MIDI file downloads holding the sequence once through, each part on a track of its own
  - **Cases**:
    - **AC-20.3.1/1** — Export MIDI in Arrange downloads one MIDI file named after the Arrangement, and is unavailable while nothing in the sequence can play
    - **AC-20.3.1/2** — The file is a Format 1 file holding the sequence once through, every entry for its repeats, at the tempo of the Arrangement, with the tempo and the time signature of every Measure in a first track of their own
    - **AC-20.3.1/3** — Each Pattern laid in the sequence, each part of each Section and each Chain has one track named for it, carrying its notes wherever in the sequence it sounds, so a Pattern laid twice is one track
    - **AC-20.3.1/4** — Each pitched track is on a channel of its own with the General MIDI program of its instrument, and a rhythm, a percussive part and a part on Drums are on the drum channel
    - **AC-20.3.1/5** — A Percussive Pattern laid in the sequence is written as the drums it plays — Kick, Snare and Floor tom by Accent Level — and a muted part of a Section is left out
    - **AC-20.3.1/6** — The notes of the file are the notes Play sounds, pass for pass, and the file follows the note-length choice as every MIDI export does

---

### User Story 79 - The app notices a newer build and moves to it

*Traceability: `US-21.1` — The app notices a newer build and moves to it*

**As** the Practicing Musician, **I want** the app to notice when a newer build of itself has been published and to move to it, **so that** what I open is what was last shipped, and a change I was told is live is in front of me rather than hidden behind a stale copy of the page.

*(Added 2026-11-21 at the maintainer's request, T533. Several changes had merged within minutes of each other and the maintainer, on the live site, reported one of them gone: "it looks like you may have wiped out pr 184 as i don't see the functionality anymore". Nothing had been lost. The host keeps a copy of the page for ten minutes, each build's page names its own script, and a reload had been handed the copy from before the change. Since T531 a build is published within a minute of its merge, so builds now change faster than that copy expires. Decisions taken with the maintainer before the work: the app moves by itself only on opening, before anything has been touched, and after that only offers; it never moves to an older build; the store builds are left to their stores. research.md D-031.)*

**Independent Test**: Serve the app, and answer its request for a fresh copy of its own page with a page stamped one hour later. Open the app and assert it lands on the later build without a click. Then, in a session already open, answer the next check with a later build still and assert the app stays where it is, shows "A newer version is available" with Reload and Dismiss, keeps playing, and loads the later build only when Reload is pressed.

**Acceptance Scenarios**:

- **AC-21.1.1** — On opening, the app moves to a newer build by itself
  - **Given** the app is being opened and a later build has been published than the one the browser was handed
  - **When** the app starts
  - **Then** it loads the later build at once, before the musician has done anything, and does so once only
  - **Cases**:
    - **AC-21.1.1/1** — On opening, the app asks its own address for a fresh copy of its page, past any kept copy, and when that copy is a newer build the app loads it without being asked
    - **AC-21.1.1/2** — The app moves by itself once per opening: a page loaded for a newer build does not move again by itself, and a build newer still is offered in the notice instead
    - **AC-21.1.1/3** — When the musician has already pressed a key or a button before the answer arrives, the newer build is offered in the notice instead of loaded

- **AC-21.1.2** — While the app is open, a newer build is offered and never taken
  - **Given** the app is open and has been used
  - **When** a later build is published
  - **Then** the app says so in a notice and waits to be told
  - **Cases**:
    - **AC-21.1.2/1** — The app checks again each time its tab is shown again, and every five minutes while it stays shown
    - **AC-21.1.2/2** — A newer build found after opening shows the notice "A newer version is available" with Reload and Dismiss, and nothing loads until Reload is pressed
    - **AC-21.1.2/3** — The notice stops nothing: playback goes on while it shows, and the controls of the screen stay in use
    - **AC-21.1.2/4** — Dismiss hides the notice for that build, a build newer still shows it again, and nothing about it is stored

- **AC-21.1.3** — Reload moves to the newer build, and asks before work is lost
  - **Given** the notice is showing
  - **When** the musician presses Reload
  - **Then** the newer build loads, unless there is unsaved work and the musician would rather keep it
  - **Cases**:
    - **AC-21.1.3/1** — Reload loads an address that carries the commit of the newer build, so a kept copy of the page cannot be handed over again, and the address is tidied once the build has loaded
    - **AC-21.1.3/2** — With unsaved work in the Composer, Reload asks first with the question leaving the Composer asks, and declining keeps the work, the build and the notice as they were
    - **AC-21.1.3/3** — With an Arrangement that has never been saved, Reload asks first, and declining keeps the Arrangement, the build and the notice as they were

- **AC-21.1.4** — The app only ever moves forwards
  - **Given** a copy of the page fetched for comparison
  - **When** its build stamp is compared with the running one
  - **Then** only a later build time counts as newer
  - **Cases**:
    - **AC-21.1.4/1** — A build stamp is a build time in UTC and a commit, and a build is newer only when its build time is later
    - **AC-21.1.4/2** — The same build time, an earlier build time, and a stamp that cannot be read are none of them newer
    - **AC-21.1.4/3** — A fetched copy that is the same build, or an older one, loads nothing and shows no notice

- **AC-21.1.5** — When the app cannot check, it says nothing
  - **Given** the app cannot learn whether a newer build exists
  - **When** it would have checked
  - **Then** it carries on as it is, with nothing shown and nothing broken
  - **Cases**:
    - **AC-21.1.5/1** — When the request fails, as it does offline, no notice shows, no error is raised, and the app works as before
    - **AC-21.1.5/2** — A page that carries no build stamp, as a development server serves it, makes no request at all
    - **AC-21.1.5/3** — Inside the store shell no request is made: a store build is updated by its store

---


## Requirements *(mandatory)*

### Functional Requirements

These are cross-cutting requirements that hold across all user stories. Story-specific behaviour is
specified in the Acceptance Scenarios above.

- **FR-001**: All meter, beat, subdivision, accent, swing, and pitch calculations MUST derive from a
  single canonical module implemented as pure, deterministic functions — never duplicated or
  hardcoded per view or per component.
- **FR-002**: Beat count MUST always equal the Time Signature's numerator, for every supported
  meter (including 1/4, whose Measure holds a single Beat), with no assumed sub-grouping applied anywhere in authoring, playback, display, or export.
- **FR-003**: A Slot's default Accent Level MUST be computed from its metric position on demand and
  MUST NOT be stored; only user overrides are persisted.
- **FR-004**: The system MUST persist all user-created data in browser-local storage only, with no
  backend, no user accounts, and no remote sync.
- **FR-005**: Every persisted store and every exported or submitted payload MUST carry a schema
  version field, and format changes MUST ship a migration that upgrades prior data rather than
  discarding it.
- **FR-006**: Local Metadata — submission history, resolved-duplicate-prompt state, and similar
  operational bookkeeping — MUST be stored separately from Pattern definitions, keyed by Pattern
  identity, and MUST NOT appear in any Pattern export or submission payload. The whole-library
  backup (US-7.6) is the one file that carries it, as its own store, never merged into a Pattern.
  *(Revised 2026-10-03 with Constitution 3.6.0 and US-7.6: "any export" became "any Pattern
  export". The maintainer asked for a backup holding "everything" and chose to include Local
  Metadata, so a restored library does not re-ask duplicate prompts or forget what was submitted.)*
- **FR-007**: Patterns shipped with the app MUST NOT be mutated in place; editing one MUST produce a
  new user-owned Pattern. Provenance MUST be a durable property, not derived from mutable state.
- **FR-008**: No API key, token, or secret may appear in client code. Third-party write operations
  MUST be designed around user-authenticated flows on the third party's own domain.
- **FR-009**: Playback scheduling MUST be driven by the audio clock via a lookahead scheduler.
  Wall-clock timers MUST NOT determine when a note sounds, and event times MUST be computed from an
  absolute origin rather than accumulated.
- **FR-010**: Audio MUST NOT play on page load, Pattern load, or any state change — only on direct
  user interaction with a transport control.
- **FR-011**: The audio context MUST be created or resumed inside a user-gesture handler and MUST
  recover from being suspended by the browser or OS on the next user gesture.
- **FR-012**: Every piece of musical information — Slot on/off, Accent Level, straight vs. triplet
  feel, and active playback position — MUST remain reliably distinguishable to users with common
  color vision deficiencies (deuteranopia, protanopia, tritanopia). Whether that is achieved by
  palette choice alone or by an additional visual channel is a design decision.
- **FR-013**: Rendering MUST be a pure function of the Pattern object plus transport position; no
  component may hold authoritative display state outside it.
- **FR-014**: Every Acceptance Criterion in this specification MUST have at least one automated test
  referencing its AC ID, and the suite MUST be able to report coverage per AC ID.

### Key Entities

- **Pattern**: A rhythmic and optionally melodic idea, built from one or more Measures. The unit
  that lives in the Library and is rated, tagged, played, and exported. Carries a Sound Mode, an
  optional Key, Tags, and a Rating.
- **Measure**: One instance of a Time Signature at a position in a Pattern. A Pattern is an ordered
  sequence of Measures, each carrying its own Time Signature, capped at 6 per Pattern.
- **Time Signature**: One of fourteen supported values — 1/4, 2/4, 3/4, 4/4, 5/4, 6/4, 7/4, 2/8, 3/8,
  5/8, 6/8, 7/8, 9/8, 12/8. A per-Measure property. Determines Beat count (the numerator) and each Beat's note-value
  (the denominator).
- **Beat**: One pulse within a Measure, one note-value long.
- **Recipe**: A named subdivision template applied to a Beat, defining its Slot count and the feel
  of each Subdivision Group. Quarter-note Beats offer five Recipes including two mixed-feel splits;
  eighth-note Beats offer two.
- **Subdivision Group**: A contiguous run of Slots within a Beat sharing one rhythmic feel. Carries
  its own swing amount when straight-feel. A Beat has more than one only under a mixed-feel Recipe.
- **Slot**: The smallest addressable rhythmic unit — an Accent Level and, in Melodic Patterns, a
  Pitch. Belongs to exactly one Subdivision Group.
- **Accent Level**: Integer 0–3 (off, weak, medium, strong) per Slot, defaulting to a value computed
  from metric position and overridable by tap-cycling.
- **Pitch**: In a Melodic Pattern, a single scale degree plus octave assigned to a Slot. Exactly one
  per Slot; no chords.
- **Tag**: A label on a Pattern. User-typed Tags are free-form; four system Tags (`custom`,
  `melodic`, `percussive`, `swing`) are applied automatically from the Pattern's own configuration
  and are not user-removable.
- **Pattern Family**: A set of Patterns sharing identical rhythm content but differing in Sound Mode
  or Pitch. A discovery relationship only — members are fully independent.
- **Local Metadata**: App-local bookkeeping about a Pattern, stored separately from it and never
  included in a Pattern's portable payload; the whole-library backup (US-7.6) carries it as its own
  store.
- **Keep**: The Composer's mark that a fill is worth composing with over a Pattern. Lives with the
  Pattern's Rating and added Tags in the Composer's own records, never in the Pattern, and is
  cleared only by the Composer.
- **Chain**: A named, ordered run of fills over a Pattern's progression that the Composer has saved
  (US-18.1): which Pattern it plays over, and an ordered list of entries, each a fill and the number of
  harmonic cycles it is in force for. Stored apart from Patterns; a Pattern a Chain plays over cannot be
  deleted while the Chain exists. *(Until 2026-11-15 a saved Chain was called a Song; T506.)*

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: **The tool is genuinely useful for practice.** A musician can sit down with an
  instrument and run a real practice session against it — choosing material, setting a tempo they
  can actually play at, and drilling it — without the tool getting in the way or needing to be
  restarted.
- **SC-002**: **It survives a long session.** A 30-minute continuous practice run holds time from
  start to finish, with no audible drift between click, pattern, and cursor, and no degradation,
  stall, or need to reload.
- **SC-003**: **What you author is what you hear.** Every Pattern plays back at the beat count,
  subdivision, accent, pitch, and octave it was written at — in the app and in any export.
- **SC-004**: **Entering a rhythm is faster than the alternatives.** Transcribing a rhythm the
  musician already has in their head takes meaningfully less effort here than notating it by hand
  or building it in a DAW — including rhythms that shift meter or mix subdivisions, which those
  alternatives handle badly.
- **SC-005**: **Nothing is ever lost.** Authored work survives closing the app, reloading, and
  returning days later. No session ends with work the musician has to redo.
- **SC-006**: **The library stays worth returning to.** As it grows past a hundred Patterns, the
  musician can still find the one they want quickly, and can tell their own variations apart.
- **SC-007**: **Every feature is actually usable where practice happens.** The full authoring and
  practice workflow works on a phone propped on a music stand, not only at a desk.

## Assumptions

- **Single user, single device.** No accounts, no authentication, no cross-device sync. A user's
  custom Patterns live in one browser's local storage; the only path to another device is
  submitting a Pattern upstream and having it merged into the shipped library (US-13.1).
- **Modern browser with Web Audio support.** Sample-accurate scheduling against an audio clock and
  asynchronous sample loading are both assumed available.
- **Local storage is sufficient and available.** Capacity limits are assumed adequate for a personal
  Pattern library; behaviour when storage is full or disabled is not specified in this version.
- **Sampled piano is an accepted dependency.** Synthesised approximation was evaluated and rejected
  as insufficiently musical for melodic practice. This is a documented standing exception to the
  constitution's dependency-minimalism principle.
- **Solo maintainer.** Test verification is developer-run rather than enforced by a CI pipeline.
- **Web first; the store build and a plugin build are layers.** *(Added 2026-10-23 with research.md
  D-018.)* The free web app is the product being designed. The App Store / Google Play build and its
  paywall (US-17.1) exist in the code and are kept working but are not part of the goal-screens
  redesign; a VST plugin build does not exist yet. Both are expected to be layered onto the web app
  later rather than designed alongside it, so their absence from the redesign's screens is deliberate,
  not a dropped requirement.
- The following values are reasonable defaults chosen without external validation and may be revised:
  default counting system on first load (Takadimi); user Tag limits (30 characters, 20 per Pattern);
  octave range 1–7 and degree strip span 1–8 extending to 15; timing tolerances of 10 ms audio drift
  and 20 ms audio-to-visual sync.
- The following are carried over from the predecessor application and assumed still correct: the
  swing timing formula including its 0.95 cap; MIDI velocity mapping of 50/80/110 for
  weak/medium/strong; the 8,000-character threshold before bulk submission falls back to clipboard.
- **The seeded library is curated, not frozen.** The 110 Patterns it launched with are converted
  mechanically from the predecessor application; their musical content is assumed correct as
  authored and is not re-evaluated here. That figure is a record of the conversion, not a size the
  library holds to — it grows by appending to `data/seed-patterns.json` (AC-16.1.1).
- **Out of scope for this version**: a Chain whose entries play over different Patterns (US-18.1
  stores which Pattern each Chain plays over so that this can come later without changing what a
  Chain is); a guided tutorial system; layering two Patterns by merging their accents; and cloud
  sync, or any export/import beyond MIDI, the per-layer MIDI archive of a Section (AC-19.11.5)
  and the whole-library backup file (US-7.6). *(Revised 2026-11-12: "multi-layer Sections — two Patterns sounding at once" was
  excluded here, on the maintainer's 2026-09-13 ruling. The maintainer asked for exactly that on
  2026-11-12 — distinct layers heard together, polyphonic where they coincide, the shorter repeating
  to fill the longer — and US-19.11 admits it as layers under the Composer's composition, saved as
  a Section. Merging accents stays out, as does a Chain over several Patterns.)* *(Revised 2026-10-03: the backup file is in scope —
  a local file the musician saves and restores, not a sync service (Constitution Principle V).)* *(Revised 2026-11-20: laying several Patterns and Sections out one after another is in scope as an Arrangement (US-20.1). A Chain is still fills over one Pattern.)*
  *(Revised 2026-09-20: "a guided tutorial system" stays excluded as a walkthrough; what Epic 14 delivers instead is US-14.1, a goals screen that shows each job its own controls.)* *(Revised 2026-09-13: "multi-section Arrangements" was excluded outright; US-18.1 admits a
  single-layer Song of Chains over one Pattern, which is the maintainer's songwriting workflow, and
  keeps the polyphonic case out.)*
