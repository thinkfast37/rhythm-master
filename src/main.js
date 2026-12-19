/**
 * Composition root and app state container.
 *
 * FR-013: rendering is a pure function of (pattern, transportPosition). This
 * module owns the only mutable references in the app; every change goes through
 * `apply`, which routes mutations through core/pattern.js and re-renders. No
 * view holds authoritative state of its own.
 */
import {
  create,
  addMeasure,
  insertMeasure,
  removeMeasure,
  moveMeasure,
  movedIndex,
  selectedMeasure,
  setTimeSignature,
  setTimeSignatureAll,
  setRecipe,
  cycleAccent,
  countActiveSlots,
  setSwingAmount,
  setSwingFeel,
  withoutTempoUnit,
  setPitch,
  append,
  duplicate,
  tagRefusal,
} from './core/pattern.js';
import { TIME_SIGNATURES, beatNoteValue, quarterSeconds, tempoUnitOf } from './core/meter.js';
import { isOffered } from './core/recipes.js';
import { DEFAULT_SCALE } from './core/scales.js';
import { MAX_MEASURES, DEFAULT_TEMPO } from './core/pattern.js';
import { canCondense, canHalve, condense, condenseTargets } from './core/condense.js';
import { buildTimeline, buildBeatGrid, loopDurationSeconds } from './core/timeline.js';
import {
  hasHarmony,
  setProgression,
  startProgression,
  clearHarmony,
  setChange,
  setChordQuality,
  setChordDegree,
  setChordBass,
  setChordFill,
  setChordOmit,
  setVoicing,
  addChord,
  removeChord,
  setArpeggio,
  DEFAULT_ARPEGGIO,
  matchProgression,
} from './core/harmony.js';
import { carriedPlaybackFor, playbackInEffect } from './core/playback-defaults.js';
import { playClick, accentVoice, playPercussive } from './audio/voices.js';
import * as patternStore from './storage/patterns.js';
import { rawOf } from './storage/keyValue.js';
import * as settingsStore from './storage/settings.js';
import * as seedStore from './storage/seed.js';
import * as overlayStore from './storage/overlays.js';
import * as chainStore from './storage/chains.js';
import * as sectionStore from './storage/sections.js';
import { layered, arranged, underComposition, usesPattern, timelineOf, loopDurationOf, refusal as layerRefusal, layerKind, createSection, addLayer, joinRefusal, removeLayer, setLayerMuted, setLayerSound, soundOf, validateSection, MAX_LAYERS } from './core/section.js';
import {
  createChain,
  addEntry,
  removeEntry,
  moveEntry,
  setEntryRepeats,
  entryPasses,
  entryAt,
  validateChain,
} from './core/chain.js';
import { downloadChainMidi, chainMidiFilename, downloadSectionMidi, sectionZipFilename, downloadArrangementMidi } from './export/midi.js';
import { normaliseArticulation } from './core/articulation.js';
import { renderGrid, moveCursor } from './ui/grid.js';
import {
  phraseLengthOf,
  canAddVariation,
  freshCandidate,
  buildCandidate,
  appendVariation,
  availability as variationAvailability,
  groupReason as variationGroupReason,
  rollStack,
  canRoll as canRollVariation,
  fieldsFor,
  defaultChoice,
  settleChoice,
  techniqueById,
  GROUPS as VARIATION_GROUPS,
} from './core/variations.js';
import { openVariationDialog, updateVariationDialog, updateVariationTransport, closeVariationDialog } from './ui/variations.js';
import { LAB, ANY_LEVEL, pickAtLevel, libraryTagsFor, isPracticeGoal, goalById, LEGACY_GOALS, LEVELS } from './core/goals.js';
import { buildEntries, neighbours, toggleTag, UNRATED } from './ui/library.js';
import { downloadMidi } from './export/midi.js';
import { buildScore } from './core/notation.js';
import {
  ARPEGGIOS,
  PROGRESSIONS,
  PROGRESSION_GROUPS,
  fillIndexOf,
  fillIndexFor,
  withArpeggio,
  progressionIndexOf,
  progressionIndexFor,
  withProgression,
  cycleOrder,
  cycleStart,
  cyclePasses as harmonicPasses,
} from './core/harmony.js';
import * as mediaSession from './audio/mediaSession.js';
import * as keepAlive from './audio/keepAlive.js';
import { renderCycle } from './audio/backgroundRender.js';
import { printScore } from './ui/score.js';
import {
  buildSubmission,
  selectForBulk,
  submissionDigest,
  readSubmittedPatterns,
} from './export/submit.js';
import { findDuplicates, findFamily, isDuplicate, duplicateGroups, shippedIdentity, newlyShipped } from './core/similarity.js';
import * as localMetaStore from './storage/localMeta.js';
import * as backupStore from './storage/backup.js';
import { backupFilename } from './core/backup.js';
import { downloadBackup } from './export/backup.js';
import {
  ask,
  askForText,
  confirm,
  confirmRecipeChange,
  askApplyToAllMeasures,
  askMoveMeasure,
  askNewPatternName,
  showDuplicates,
  showSubmission,
  copyToClipboard,
  chooseCycleList,
} from './ui/dialogs.js';
import { rollMelody, canRoll } from './core/dice.js';
import { heardIn } from './core/songbook.js';
import { createTransport } from './audio/scheduler.js';
import * as melodic from './audio/melodic.js';
import * as guitar from './audio/guitar.js';
import * as piano from './audio/pianoSamples.js';
import { resolveVoice, normaliseVoice, viewOf, FETCHED, DEFAULT_INSTRUMENT, normaliseVolume, volumeGain, hasFixedNotes } from './core/voice.js';
import * as instruments from './audio/instruments.js';
import { playDrum } from './audio/drums.js';
import { autoDrumNote, normalisePercussion } from './core/drums.js';
import { toggleType, patternType, LIBRARY_TYPES } from './core/libraryTypes.js';
import {
  createArrangement,
  addToPalette,
  removeFromPalette,
  addEntry as addArrangementEntry,
  removeEntry as removeArrangementEntry,
  moveEntry as moveArrangementEntry,
  setEntryRepeats as setArrangementRepeats,
  setEntryName as setArrangementEntryName,
  isEmpty as arrangementIsEmpty,
  setTempo as setArrangementTempo,
  normaliseTempo,
  entryAtPass,
} from './core/arrangement.js';
import { totalPasses as chainTotalPasses, playingAt as chainPlayingAt } from './core/chain.js';
import * as arrangementStore from './storage/arrangements.js';
import { getContext, resume as resumeAudio, replace as replaceAudio, clockIsRunning } from './audio/context.js';
import { midiToFrequency } from './core/pitch.js';
import {
  recordTarget,
  nextTarget,
  previousSounding,
  recordNote,
  clearNote,
  cycleSyllable,
  duplicateUnpitched,
  clearAllNotes,
  hasAnyNote,
  canDuplicate,
  isComplete,
  sameSlot,
  slotAt,
  loadKind,
  fromPercussive,
  bakeHarmony,
  chainWriteOutRefusal,
  chainAsPattern,
  foldRegister,
  copyMelody,
  retune,
  octaveShiftRefusal,
  shiftOctave,
  keyChangeRefusal,
  transposeToKey,
  octaveCopy,
} from './core/composer.js';
import { rangeAfterCapo, clampRange, clampCapo } from './core/fretboard.js';
import { composerUnsaved } from './ui/composer.js';
import { sectionUnsaved } from './ui/layers.js';
import { addToSectionRefusal } from './ui/sectionLine.js';
import { placeFor, acceptsFrom, ALL_DEVICES } from './core/midi.js';
import { createMidiInput } from './midi/input.js';
import { mountShell } from './ui/shell.js';
import { deriveEntitlement, isEntitled } from './core/entitlement.js';
import { hasStoreSync, isNativeShell, selectBillingAdapter } from './billing/index.js';
import { parseBuildStamp, reloadAddress, tidyAddress, cameForBuild } from './core/buildVersion.js';
import { createBuildCheck, fetchFreshPage, watchForNewerBuild } from './update/buildCheck.js';
import { showUpdateNotice, hideUpdateNotice } from './ui/updateNotice.js';
import { showPaywall, hidePaywall, showPurchases } from './ui/paywall.js';

/** AC-4.1.16/3: what Reset audio says when no page code can bring sound back. */
const STUCK_AUDIO_NOTICE = "Audio is stuck in Safari for this app. Quit the app (⌘Q) and reopen it — reloading won't fix it.";

const state = {
  pattern: create(),
  transportPosition: null,
  /** Provenance: true when the Pattern came from the user's own store (data-model §5). */
  isOwned: false,
  /** The Measure the musician chose, `{ id, index }`, or null for the last (AC-1.1.10/3). Never Pattern data. */
  measureSelection: null,
  isPlaying: false,
  /** Reset audio's verdict when the replacement's clock is not moving (AC-4.1.16/3), else null. */
  audioNotice: null,
  loop: 0,
  /**
   * Cycle mode (US-2.7): step through the fill catalogue while practising. A
   * practice setting, never Pattern data — the fill in force is derived from
   * the loop count and substituted into the Pattern handed to the transport
   * and the views (`playing`), so the stored Pattern, its auto-save and the
   * MIDI file never see it (AC-2.7.1/4, AC-2.7.3/2). `start` is the catalogue
   * index the cycle counts from, `baseLoop` the pass it counts from.
   */
  fillCycle: { on: false, start: 0, baseLoop: 0 },
  /**
   * Progression cycling (US-2.10): step through the progression catalogue
   * while practising, the same shape as `fillCycle` and independent of it —
   * either can be on with the other off, or both together, each stepping its
   * own catalogue on the shared Repeats cadence (AC-2.10.1/2, AC-2.10.2/1). A
   * practice setting, never Pattern data (AC-2.10.1/4).
   */
  progressionCycle: { on: false, start: 0, baseLoop: 0 },
  /**
   * The Melody controls marked No dice (US-2.14): kept out of Roll the dice.
   * Session state — one set for every Pattern, cleared by a reload, never
   * stored and never Pattern content (AC-2.14.3/2, /3).
   */
  noDice: new Set(),
  /**
   * The Add variation dialog (US-10.4): the original's length, the stack of
   * techniques with their choices, the candidate they build, and whether the
   * dialog started playback for the audition. Session state; the candidate
   * plays through the overlay seam and is never Pattern content until Accept
   * (AC-10.4.4). `phraseLength` beside it is the open Pattern's remembered
   * original length, read from Local Metadata for the Measures rows.
   */
  variation: null,
  phraseLength: null,
  /**
   * The Compose group (US-18.1): the Chain being built over the open
   * Pattern, the saved Chain it came from (for the unsaved mark), and whether
   * Play chain is driving the fill in force — through the same pass-boundary
   * seam as cycle mode, counting from `baseLoop`. Never Pattern data.
   */
  compose: { chain: null, saved: null, on: false, baseLoop: 0 },
  /** The Composer's records for the open Pattern, refreshed when they change, never per render. */
  keptFills: [],
  chains: [],
  chainEntryInForce: null,
  /**
   * The pitch strip's armed value, stamped onto a Slot by tapping its note band
   * (US-2.2). Strip state, not Pattern data: it outlives a stamp and a Pattern
   * switch, and a reload starts it back at the root (AC-2.2.2).
   */
  armedPitch: { degree: '1', octaveOffset: 0 },
  /**
   * The Recipe strip's armed value, painted onto a Beat by tapping it (AC-1.3.11).
   *
   * null means unarmed, and unarmed is the resting state — while a Recipe is armed
   * a tap in the grid changes a Beat's subdivision instead of cycling a Slot's
   * accent, which is the app's only mode. It is not persisted: a reload starts
   * unarmed, so the grid never comes back in a state the musician did not choose.
   */
  armedRecipe: null,
  /**
   * The workbench tab the musician chose on a phone (AC-15.1.7), or null for the
   * Mode's own — Melody on a Melodic Pattern, Rhythm on a Percussive one. Reset
   * on every load and Mode change, so a Pattern always opens on the group its
   * Mode is about. Above mobile every group is on screen and this is unused.
   */
  workbenchTab: null,
  soundStatus: melodic.getStatus(),
  /**
   * Whether the goals screen stands in for the main panel (US-14.1). Open on
   * launch unless the remembered goal is Lab (AC-14.1.1/4), and again from the
   * Goals control (AC-14.1.1/3). Not stored: what is remembered is the goal.
   */
  goalsOpen: false,
  /** Library view state: search text, Tag and rating filters, and what is open. */
  view: { query: '', tags: [], types: [], minRating: 0, currentId: null },
  settings: settingsStore.DEFAULTS,
  /**
   * The Composer mode (US-19.1–US-19.9, research.md D-016). `mode` is a
   * within-session position, never stored (AC-19.1.1/4). `draft` is the
   * composition: a Melodic Pattern that may hold sounding Slots with no Pitch,
   * held here and written to the store only when complete — `savedId` names
   * the Pattern it is saved as, or null before the first Save. `target` is
   * where Record points, `selected` the Slot a tap chose to re-pitch. None of
   * it is Pattern data.
   */
  composer: {
    mode: 'practice',
    draft: null,
    savedId: null,
    recording: false,
    target: null,
    selected: null,
    /** The Measure chosen on the part on screen, `{ id, index }`, or null for the last (AC-1.1.10/3, AC-19.11.7/2). */
    measureSelection: null,
    notice: null,
    guitar: guitar.getStatus(),
    widthPx: 0,
    /** The MIDI note just played, lit on the instrument view for a moment (AC-19.10.2). */
    midiLit: null,
    /** A MIDI note the instrument view has no place for, flashed in the record bar (AC-19.10.3). */
    midiFlash: null,
    /** Library Patterns sounding under the composition (US-19.11): `{ patternId, muted }`, in order. */
    layers: [],
    /** The instrument and volume of the part on screen (US-19.12); null is the remembered instrument, and 80. */
    instrument: null,
    volume: null,
    /**
     * Where the part on screen — `draft` — sits among the parts, in their order
     * (AC-19.11.6): 0 is the first part, n the nth; `layers` are the others.
     */
    activeIndex: 0,
    /** Add layer is waiting on the library for a Pattern (AC-19.11.1/2). */
    pickingLayer: false,
    /** The Section the layers were loaded from or saved as, with the parts as saved (AC-19.11.4/4). */
    section: { id: null, name: '', saved: null },
  },
  /** Every saved Section, read from its store only when it changes (US-19.11). */
  sections: [],
  /**
   * Arrange mode (US-20.1): the Arrangement on screen — saved once it has an
   * id, and saving its own changes from then on — and whether Add from library
   * is waiting on the library for something to put in the palette. Held for
   * the session, so the other modes can be visited and come back to it
   * (AC-20.1.1/2).
   */
  arrange: { arrangement: createArrangement(), picking: false },
  /** The Sections the open Pattern is a part of (AC-19.11.9/3). */
  inSections: [],
  /**
   * MIDI input (US-19.10): whether the browser allowed it, and the devices
   * connected. Never stored; the device chosen is a setting (AC-19.10.4/3).
   */
  midi: { status: 'idle', devices: [] },
  /** The piano's recordings: idle, loading, ready or error (AC-2.13.4). */
  pianoStatus: piano.getStatus(),
  /** Each fetched instrument's samples: idle, loading, ready or error (AC-19.12.5/2). */
  samples: Object.fromEntries(FETCHED.map((id) => [id, instruments.statusOf(id)])),
  /**
   * The store build's entitlement (US-17.1). `hasStore` is false on the web, where
   * the app is free and none of this exists. Entitlement is re-derived from the
   * store's own answer on every launch and after every purchase, never read back
   * from anything this app stored (AC-17.1.6).
   */
  store: { hasStore: false, entitlement: { level: 'lifetime', until: null } },
};

// What the Pattern header's two sound switches show. Derived from the open
// Pattern at every read rather than stored, so no path that opens a Pattern
// can leave them behind (AC-2.13.1/2, AC-2.18.1/2).
Object.defineProperties(state, {
  voice: { enumerable: true, get: () => practiceVoice() },
  percussion: { enumerable: true, get: () => practicePercussion() },
});

const listeners = new Set();

/** How long a MIDI note stays lit, and an out-of-range flash stays up (AC-19.10.2, AC-19.10.3/3). */
const MIDI_LIT_MS = 350;
const MIDI_FLASH_MS = 2000;
let midiSeq = 0;

/** Clear a transient MIDI mark, unless a later note has replaced it meanwhile. */
function clearMidiMarkLater(field, ms) {
  const seq = state.composer[field]?.seq;
  setTimeout(() => {
    if (state.composer[field]?.seq !== seq) return;
    state.composer = { ...state.composer, [field]: null };
    render();
  }, ms);
}

/** The instrument view on screen, as `core/midi.placeFor` reads it. */
function currentInstrumentView() {
  const s = state.settings;
  return viewOf(activeInstrument()) === 'piano'
    ? { instrument: 'piano', count: s.composerKeys ?? 49 }
    : { instrument: 'guitar', capo: s.composerCapo ?? 0, range: s.composerFretRange ?? [0, 24] };
}

const midiInput = createMidiInput({
  onNote: (midi, deviceName) => handlers.onMidiNote(midi, deviceName),
  onChange: (status, devices) => {
    state.midi = { status, devices };
    render();
  },
});

/**
 * Undo history. A bounded stack of previous Pattern states.
 *
 * A meter change clears a whole Measure and a Recipe change clears a Beat, so
 * these are the destructive edits undo exists for (AC-1.1.7). Each entry is one
 * complete Pattern, which makes an undo a single atomic revert rather than a
 * replay of inverse operations.
 */
/** The Condense prompt's choice to halve each Measure in its own meter (AC-10.2.6/1). */
const AS_WRITTEN = 'as-written';

const HISTORY_LIMIT = 50;
const history = [];

function pushHistory(pattern) {
  history.push(structuredClone(pattern));
  if (history.length > HISTORY_LIMIT) history.shift();
}

export function canUndo() {
  return history.length > 0;
}

export function undo() {
  const previous = history.pop();
  if (!previous) return false;
  state.pattern = previous;
  if (state.isOwned) patternStore.upsert(state.pattern);
  rebuildVariation();
  syncTransport();
  render();
  return true;
}

/**
 * A content edit made while playing reaches the transport at the next pass
 * boundary (AC-4.1.9) — unlike tempo, swing and settings changes, which restart
 * from the top (AC-4.2.2). A stopped transport reads state at the next Play.
 */
/** Whether cycle mode has a fill in force: on, and a progression to deal through. */
/** Whether the Composer mode is in force with a composition to play (US-19.6). */
function composerActive() {
  return state.composer.mode === 'composer' && Boolean(state.composer.draft);
}

function cycling() {
  if (composerActive()) return false;
  return state.fillCycle.on && state.pattern.soundMode === 'melodic' && hasHarmony(state.pattern);
}

/**
 * The catalogue index of the fill in force for a pass, or null outside cycle mode.
 *
 * A re-based cycle (`rebaseCycle`) starts from the pass the transport has
 * SCHEDULED, which runs up to its lookahead ahead of the pass being HEARD; a
 * pass before the new base was handed to the transport under the cycle as it
 * was, and is read under that cycle still, so the views name the fill that is
 * actually sounding (AC-2.12.3/4, AC-4.1.9).
 */
function fillIndexAt(loop) {
  if (!cycling()) return null;
  const previous = state.fillCycle.previous;
  if (previous && loop < state.fillCycle.baseLoop) return fillIndexFor(state.pattern, previous, loop);
  return fillIndexFor(
    state.pattern,
    { ...state.fillCycle, repeats: state.settings.fillCycleRepeats, order: fillOrder() },
    loop
  );
}

/** The catalogue indices Cycle fills steps through: all, or the list alone (AC-2.12.3/1). */
function fillOrder() {
  return cycleOrder(ARPEGGIOS, { from: state.settings.fillCycleFrom, list: state.settings.fillCycleList });
}

/** As `fillOrder`, for Cycle progressions. */
function progressionOrder() {
  return cycleOrder(PROGRESSIONS, { from: state.settings.progressionCycleFrom, list: state.settings.progressionCycleList });
}

/** Whether progression cycling has a progression in force: on, over a Melodic Pattern with one (US-2.10). */
function progressionCycling() {
  if (composerActive()) return false;
  return state.progressionCycle.on && state.pattern.soundMode === 'melodic' && hasHarmony(state.pattern);
}

/** The catalogue index of the progression in force for a pass, or null outside progression cycling. */
function progressionIndexAt(loop) {
  if (!progressionCycling()) return null;
  const previous = state.progressionCycle.previous;
  if (previous && loop < state.progressionCycle.baseLoop) return progressionIndexFor(state.pattern, previous, loop);
  return progressionIndexFor(
    state.pattern,
    { ...state.progressionCycle, repeats: state.settings.fillCycleRepeats, order: progressionOrder() },
    loop
  );
}

/** The progression in force for a pass, as its catalogue id, or null when the Pattern's own sounds. */
function progressionIdAt(loop) {
  const index = progressionIndexAt(loop);
  return index === null ? null : PROGRESSIONS[index].id;
}

/**
 * How many passes until everything in force repeats (AC-4.1.15/4).
 *
 * Counted in passes. The Pattern itself repeats after one harmonic cycle of
 * its own progression — I, IV, V changing every pass is three — and a cycle's
 * Repeats and a Chain entry's repeats are harmonic cycles (AC-2.7.2/1,
 * AC-18.1.3/1), so each counts that many passes per repeat (T396). Each
 * overlay cycles independently over its own catalogue at the shared Repeats
 * setting, and a progression in force turns its own chords over by the pass,
 * so the run repeats at the least common multiple of all of those.
 */
function cyclePasses() {
  if (composerActive()) return 1;
  // An Arrangement repeats after its whole sequence (AC-20.2.1/1).
  if (arranging()) return Math.max(1, arrangePasses());
  const repeats = Math.max(1, state.settings.fillCycleRepeats ?? 4);
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const harmonic = (p) => (p.soundMode === 'melodic' && hasHarmony(p) ? harmonicPasses(p) : 1);

  const own = harmonic(state.pattern);
  let passes = own;
  // Under My list a catalogue's period is the list's (AC-2.12.3/5).
  if (cycling()) passes = lcm(passes, fillOrder().length * repeats * own);
  if (progressionCycling()) {
    const order = progressionOrder();
    passes = lcm(passes, order.length * repeats * own);
    for (const i of order) passes = lcm(passes, harmonic(withProgression(state.pattern, PROGRESSIONS[i].id)));
  }
  // A Chain plays through once per cycle rather than repeating a
  // catalogue, so its own length is its period.
  if (chainPlaying()) {
    const entries = state.compose.chain?.sections[0]?.entries ?? [];
    const chainPasses = entries.reduce((n, e) => n + Math.max(1, e.repeats ?? 1) * own, 0);
    if (chainPasses > 0) passes = lcm(passes, chainPasses);
  }
  return passes;
}

/** The rendered cycle currently loaded into the keep-alive element, or null. */
let rendered = null;

/** How long the screen-off render waits for a sampled voice still loading. */
const VOICE_WAIT_MS = 3000;

/** Every instrument that sounds in the run as it stands: the live voice, and in the Composer each layer's. */
function instrumentsInUse() {
  // Every voice the Arrangement's entries sound with (AC-20.2.2).
  if (arranging()) return arrangeVoices();
  const used = new Set([currentVoice()]);
  if (composerActive()) for (const sound of layerSounds()) used.add(sound.instrument);
  return [...used];
}

/** Whether a sampled instrument in use is still loading its samples. */
function sampledVoiceLoading() {
  return instrumentsInUse().some((id) => instruments.statusOf(id).status === 'loading');
}

/**
 * The voices the screen-off render sounds melodic notes with: each part's own
 * instrument, loaded on the render's context once its samples are ready on
 * the live one, and the synth until then (AC-2.13.5, AC-19.12.5/4). `voice`
 * reports the live voice's, as it always has.
 */
function renderVoice() {
  const live = currentVoice();
  const used = instrumentsInUse();
  return async (ctx) => {
    const players = {};
    for (const id of used) players[id] = await instruments.prepare(id, ctx);
    if (used.every((id) => !players[id])) return null;
    return {
      voice: players[live] ? live : 'synth',
      voices: used.filter((id) => players[id]),
      play: (c, d, event, when) => (players[instrumentFor(event)] ?? melodic.playMelodic)(c, d, event, when),
    };
  };
}

/**
 * Render the run as it now stands, for the element to carry when the screen
 * goes off (AC-4.1.15/1). Called at Play and whenever what is heard changes.
 *
 * Deliberately not awaited by anything: a render that has not finished when
 * the screen locks simply means no handover for that lock, which is exactly
 * where this app stood before AC-4.1.15.
 */
let renderToken = 0;
async function refreshBackgroundAudio() {
  const token = (renderToken += 1);
  if (!state.isPlaying) {
    if (rendered) URL.revokeObjectURL(rendered.url);
    rendered = null;
    return;
  }
  // While the voice's samples are on their way, give them a moment: their
  // arrival renders again at once (the status listeners below), superseding
  // this one, so a quick load costs one render rather than the synth's and
  // then the whole cycle again — minutes of audio scheduled on the main
  // thread. A slow load still gets the synth render it is owed (AC-2.13.5).
  if (sampledVoiceLoading()) {
    await new Promise((resolve) => setTimeout(resolve, VOICE_WAIT_MS));
    if (token !== renderToken || !state.isPlaying) return;
  }
  const next = await renderCycle({
    patternAt: (pass) => playingAt(pass),
    passes: cyclePasses(),
    settings: state.settings,
    sampleRate: 44100,
    prepareMelodic: renderVoice(),
    playUnpitched: (ctx, destination, event, when, level) => soundUnpitched(ctx, destination, event, when, level, 'render'),
    gainOf,
  });
  // A later render started while this one ran: that one owns the element.
  if (token !== renderToken || !next) {
    if (next) URL.revokeObjectURL(next.url);
    return;
  }
  if (rendered) URL.revokeObjectURL(rendered.url);
  rendered = next;
  keepAlive.setRendered(next.url);
}

/**
 * The Composer's records for the open Pattern — kept fills (AC-2.8.1) and
 * Chains (AC-18.1.4) — read from their stores only when one of them changes.
 * Render runs on every position tick and must not parse a store each time.
 */
function refreshComposeRecords() {
  refreshSections();
  const id = state.pattern.id;
  state.keptFills = id ? overlayStore.keptFillsFor(id) : [];
  state.chains = id ? chainStore.forPattern(id) : [];
}

/** A Pattern by id, the open one first so an unsaved edit is what a Chain plays over. */
function patternById(id) {
  if (id === state.pattern.id) return state.pattern;
  return patternStore.findById(id) ?? seedStore.findById(id) ?? null;
}

/**
 * A library Pattern as it plays: an owned one as stored, a shipped one with
 * the musician's playback choices applied, as the library opens it.
 */
function libraryPattern(id) {
  const owned = patternStore.findById(id);
  if (owned) return owned;
  const shipped = seedStore.findById(id);
  return shipped ? overlayStore.applyPlaybackTo(overlayStore.applyTo(shipped)) : null;
}

/**
 * A part not on screen, as it plays: the draft it kept from its time on screen
 * (AC-19.11.6/1), else its Pattern from the library.
 */
function layerPattern(layer) {
  return layer.draft ?? (layer.patternId ? libraryPattern(layer.patternId) : null);
}

/** The Composer's layers with their Patterns, those that still resolve (US-19.11). */
function resolvedLayers() {
  return (state.composer.layers ?? [])
    .map((l) => ({ ...l, pattern: layerPattern(l), instrument: layerInstrument(l), volume: normaliseVolume(l.volume) }))
    .filter((l) => l.pattern);
}

/** The instrument of the part on screen (AC-19.1.3): the Composer's own choice, else the one remembered. */
function activeInstrument() {
  return normaliseVoice(state.composer.instrument ?? state.settings.composerInstrument, DEFAULT_INSTRUMENT);
}

/**
 * A layer's instrument: its own, or — for one that names none, as every layer
 * saved before US-19.12 — the voice Practice has chosen (AC-19.12.4/3).
 */
function layerInstrument(layer) {
  return normaliseVoice(layer.instrument ?? (layer.patternId ? overlayStore.voiceFor(layer.patternId) : undefined));
}

/**
 * The voice Practice plays the open Pattern's melodic notes with: the one
 * chosen for this Pattern, and Piano until one is (AC-2.13.1/2).
 */
function practiceVoice() {
  const id = state.pattern?.id;
  return normaliseVoice(id ? overlayStore.voiceFor(id) : undefined);
}

/** How the open Percussive Pattern sounds in Practice: Accents until Drum kit is chosen (AC-2.18.1). */
function practicePercussion() {
  const id = state.pattern?.id;
  return normalisePercussion(id ? overlayStore.percussionFor(id) : undefined);
}

/**
 * Each sounding layer's instrument and volume, in the order the layered set
 * holds them, read as they stand NOW — so a change is heard from the part's
 * next note rather than its next pass (AC-19.12.2/2, AC-19.12.3/4). Kept
 * until the layers or the Practice voice change: this is read at every note.
 */
let soundsMemo = { layers: null, voices: null, sounds: [] };
function layerSounds() {
  const layers = state.composer.layers ?? [];
  // A layer that names no instrument takes the voice remembered for its Pattern,
  // so the memo is as old as that store too.
  const voices = overlayStore.loadAll();
  if (soundsMemo.layers !== layers || soundsMemo.voices !== voices) {
    soundsMemo = { layers, voices, sounds: resolvedLayers().map((l) => ({ instrument: l.instrument, volume: l.volume })) };
  }
  return soundsMemo.sounds;
}

/** The instrument an event sounds with: its part's own (AC-19.11.2/2, AC-2.13.3). */
function instrumentFor(event) {
  // An Arrangement's event says how it sounds: its part's instrument in a
  // Section, the Pattern's remembered voice otherwise (AC-20.2.2).
  if (event.arranged) return normaliseVoice(event.instrument ?? event.voice);
  if (event.composition !== false) return currentVoice();
  const live = layerSounds()[event.layer - 1];
  return normaliseVoice(live?.instrument ?? event.instrument);
}

/** The multiplier an event's part puts on its level: 1 in Practice, the part's volume in the Composer (AC-19.12.3/3). */
function gainOf(event) {
  // In an Arrangement a Section's part plays at the volume the Section holds
  // for it, and a bare Pattern at the level a part starts on, so the two sit
  // together (AC-20.2.2/1).
  if (event.arranged) return volumeGain(event.layer === undefined ? undefined : event.composition !== false ? event.ownVolume : event.volume);
  if (!composerActive()) return 1;
  if (event.composition !== false) return volumeGain(state.composer.volume);
  return volumeGain(layerSounds()[event.layer - 1]?.volume ?? event.volume);
}

/**
 * Every part in order, the one on screen among them (AC-19.11.6): each with
 * its Pattern as it plays, its library id where it has one, and `active`.
 */
function parts() {
  const c = state.composer;
  // `instrument` and `volume` are as stored, unset included; `sounds` and
  // `level` are what the part plays with (US-19.12).
  const others = (c.layers ?? []).map((l) => ({ ...l, pattern: layerPattern(l), active: false, id: l.patternId, sounds: layerInstrument(l), level: normaliseVolume(l.volume) }));
  const own = {
    pattern: c.draft,
    draft: c.draft,
    savedId: c.savedId,
    patternId: c.savedId ?? null,
    id: c.savedId,
    muted: false,
    active: true,
    instrument: c.instrument ?? undefined,
    volume: c.volume ?? undefined,
    sounds: activeInstrument(),
    level: normaliseVolume(c.volume),
  };
  const at = Math.min(Math.max(0, c.activeIndex ?? 0), others.length);
  return [...others.slice(0, at), own, ...others.slice(at)];
}

/** A part that has work the library does not: never saved, or saved and since given a syllable without a note. */
function partUnsaved(part) {
  const draft = part.draft;
  if (!draft) return false;
  return !part.savedId || !isComplete(draft);
}

function refreshSections() {
  state.sections = sectionStore.loadAll();
  const id = state.pattern?.id;
  state.inSections = id ? state.sections.filter((a) => usesPattern(a, id)).map((a) => ({ id: a.id, name: a.name })) : [];
}

/** Every Section with its parts' names in order, for the library pane (AC-19.11.9/1). */
function sectionList() {
  return (state.sections ?? []).map((a) => ({
    id: a.id,
    name: a.name,
    parts: [a.compositionId, ...a.layers.map((l) => l.patternId)].map((id) => libraryPattern(id)?.name ?? 'Missing Pattern'),
  }));
}

/* --- Arrange mode (US-20.1) --------------------------------------------------- */

const TYPE_LABEL = Object.fromEntries(LIBRARY_TYPES.map((t) => [t.id, t.label]));

/** What a palette or sequence entry names, as the library has it now: its name and its type, or that it is gone. */
function arrangementItem({ kind, id }) {
  if (kind === 'section') {
    const section = sectionStore.findById(id);
    return section ? { name: section.name, typeLabel: 'Section', missing: false } : { name: 'Missing Section', typeLabel: 'Section', missing: true };
  }
  if (kind === 'chain') {
    const chain = chainStore.findById(id);
    return chain ? { name: chain.name, typeLabel: 'Chain', missing: false } : { name: 'Missing Chain', typeLabel: 'Chain', missing: true };
  }
  const pattern = libraryPattern(id);
  if (!pattern) return { name: 'Missing Pattern', typeLabel: 'Pattern', missing: true };
  const type = patternType(pattern);
  // A rhythm in an Arrangement is played on the kit, the drum chosen by the accent (AC-20.1.2/2, US-2.18).
  return { name: pattern.name, typeLabel: type === 'percussive' ? `${TYPE_LABEL[type]} · drum kit` : TYPE_LABEL[type], missing: false };
}

/** The Arrangement on screen as the panel draws it: every entry already named (ui/arrange.js). */
function arrangeView() {
  const { arrangement, picking } = state.arrange;
  return {
    id: arrangement.id,
    name: arrangement.name,
    saved: Boolean(arrangement.id),
    empty: arrangementIsEmpty(arrangement),
    picking,
    tempo: arrangeTempo(),
    canPlay: arrangePasses() > 0,
    // The entry sounding, while it plays (AC-20.2.1/4).
    playingIndex: state.isPlaying && arranging() ? (arrangeAt(state.transportPosition?.loop ?? state.loop)?.index ?? null) : null,
    palette: arrangement.palette.map((p) => ({ ...p, ...arrangementItem(p) })),
    entries: arrangement.entries.map((e) => {
      const item = arrangementItem(e);
      return { ...e, sourceName: item.name, typeLabel: item.typeLabel, missing: item.missing };
    }),
  };
}

/** Change the Arrangement on screen; one already saved is saved as it now is, at once (AC-20.1.4/2). */
function applyArrangement(mutator, ...args) {
  const next = mutator(state.arrange.arrangement, ...args);
  state.arrange = { ...state.arrange, arrangement: next.id ? arrangementStore.upsert(next) : next };
  // Heard from the next pass, with nothing stopped (AC-20.2.1/5); a sequence
  // left with nothing to play stops.
  if (state.isPlaying && arranging()) {
    if (arrangePasses() > 0) syncTransport();
    else transport.stop();
  }
  render();
  return next;
}

/** Put a library entry in the palette and end the choosing (AC-20.1.2/1). */
function addToArrangement(kind, id) {
  state.arrange = { ...state.arrange, picking: false };
  applyArrangement(addToPalette, kind, id);
  ui?.hideLibrary();
}

const arranging = () => state.composer.mode === 'arrange';

/** The Arrangement's tempo, in quarter notes a minute; a new one with nothing laid yet counts as Practice does. */
const arrangeTempo = () => state.arrange.arrangement.tempo ?? DEFAULT_TEMPO;

/** A Pattern at the Arrangement's tempo, counted in quarters whatever it counts in itself (AC-20.2.3/3). */
const atArrangeTempo = (pattern) => ({ ...pattern, tempo: arrangeTempo(), tempoUnit: 'quarter' });

/** The tempo an item brings to a new Arrangement, in quarter notes a minute (AC-20.2.3/1). */
function itemQuarterTempo({ kind, id }) {
  const pattern =
    kind === 'section' ? libraryPattern(sectionStore.findById(id)?.compositionId) : kind === 'chain' ? libraryPattern(chainStore.findById(id)?.sections?.[0]?.patternId) : libraryPattern(id);
  if (!pattern) return DEFAULT_TEMPO;
  return normaliseTempo(60 / quarterSeconds(pattern.tempo, tempoUnitOf(pattern)));
}

/**
 * What one sequence entry plays (US-20.2): how many passes once through it is,
 * the Pattern or layered set for each of those passes, and the voices it needs
 * — or null when what it names is gone (AC-20.2.1/6).
 */
function arrangePlayable(entry) {
  if (entry.kind === 'section') {
    const section = sectionStore.findById(entry.id);
    const composition = section && libraryPattern(section.compositionId);
    if (!composition) return null;
    const own = normaliseVoice(section.instrument ?? overlayStore.voiceFor(section.compositionId));
    const layers = section.layers
      .map((l) => ({ pattern: libraryPattern(l.patternId), muted: Boolean(l.muted), instrument: normaliseVoice(l.instrument ?? overlayStore.voiceFor(l.patternId)), volume: normaliseVolume(l.volume) }))
      .filter((l) => l.pattern);
    const sounding = atArrangeTempo(composition);
    const set = layers.length > 0 ? layered(sounding, layers, { instrument: own }) : sounding;
    // The export's tracks, one for each part that sounds, in the set's own order (AC-20.3.1/3).
    const tracks = [
      { key: `section:${section.id}:${composition.id}`, name: `${section.name} — ${composition.name}`, voice: own },
      ...layers.map((l) => ({ key: `section:${section.id}:${l.pattern.id}`, name: `${section.name} — ${l.pattern.name}`, voice: l.instrument })),
    ];
    const mark = { voice: own, ownVolume: normaliseVolume(section.volume), tracks };
    // Once through a Section is its combined loop (AC-20.2.1/2).
    return { passes: 1, at: (pass) => arranged(set, pass, mark), voices: [own, ...layers.map((l) => l.instrument)] };
  }
  if (entry.kind === 'chain') {
    const chain = chainStore.findById(entry.id);
    const base = chain && libraryPattern(chain.sections?.[0]?.patternId);
    if (!base) return null;
    const sounding = atArrangeTempo(base);
    const byId = (id) => (id === base.id ? sounding : null);
    const passes = chainTotalPasses(chain, byId);
    const voice = normaliseVoice(overlayStore.voiceFor(base.id));
    // Each fill for its repeats, its progression from the first chord (AC-20.2.2/4).
    const mark = { voice, tracks: [{ key: `chain:${chain.id}`, name: chain.name, voice }] };
    return { passes, at: (pass) => arranged(chainPlayingAt(chain, byId, pass), entryAt(chain, byId, pass).passInEntry, mark), voices: [voice] };
  }
  const pattern = libraryPattern(entry.id);
  if (!pattern) return null;
  const sounding = atArrangeTempo(pattern);
  const voice = normaliseVoice(overlayStore.voiceFor(entry.id));
  const kit = patternType(pattern) === 'percussive';
  const mark = { voice, kit, tracks: [{ key: `pattern:${pattern.id}`, name: pattern.name, voice, kit }] };
  // Once through a Pattern, or one harmonic cycle of its progression (AC-20.2.1/2).
  return { passes: harmonicPasses(pattern), at: (pass) => arranged(sounding, pass, mark), voices: [mark.voice] };
}

/**
 * Every sequence entry as it plays, built once for the Arrangement as it now
 * stands and again when it changes or Play is pressed — what it names is read
 * from the library then, and this is asked for at every pass.
 */
let playablesMemo = { arrangement: null, list: [] };
function arrangePlayables() {
  const { arrangement } = state.arrange;
  if (playablesMemo.arrangement !== arrangement) playablesMemo = { arrangement, list: arrangement.entries.map(arrangePlayable) };
  return playablesMemo.list;
}

/** The sequence entry sounding on pass `loop`, and what it plays there; null when nothing in the sequence can play. */
function arrangeAt(loop) {
  const list = arrangePlayables();
  const at = entryAtPass(state.arrange.arrangement.entries, (_, i) => list[i]?.passes ?? 0, loop);
  return at ? { ...at, playing: list[at.index].at(at.passInEntry) } : null;
}

/** How many passes the sequence is, once through — its period (AC-20.2.1/1). */
function arrangePasses() {
  const list = arrangePlayables();
  return state.arrange.arrangement.entries.reduce((sum, e, i) => sum + (list[i]?.passes ?? 0) * e.repeats, 0);
}

/** Every voice the sequence's entries sound with. */
function arrangeVoices() {
  return [...new Set(arrangePlayables().flatMap((p) => p?.voices ?? []))];
}

/**
 * What a Pattern's or a Chain's MIDI export is written with (US-12.5): the
 * note-length choice, and the voice Practice remembers for the open Pattern,
 * which is the instrument Legato lengthens by (AC-12.5.2/6).
 */
function exportOptions() {
  return { articulation: normaliseArticulation(state.settings.midiArticulation), voice: practiceVoice() };
}

/** An Arrangement never saved that holds something: what leaving it would lose (AC-20.1.4/4, AC-20.1.5/3). */
const arrangementUnsaved = () => !state.arrange.arrangement.id && !arrangementIsEmpty(state.arrange.arrangement);

/** "X" or "X and Y" or "X, Y and Z", each quoted, for a refusal that names what is in the way. */
function quotedList(names) {
  const quoted = names.map((n) => `"${n}"`);
  return quoted.length < 2 ? quoted.join('') : `${quoted.slice(0, -1).join(', ')} and ${quoted.at(-1)}`;
}

/** Refuse a deletion that an Arrangement stands in the way of, naming it; true when refused (AC-20.1.4/5). */
async function refusedByArrangement(kind, id, what) {
  const using = arrangementStore.referencing(kind, id);
  if (using.length === 0) return false;
  await ask({
    message: `${what} can't be deleted: the Arrangement${using.length > 1 ? 's' : ''} ${quotedList(using)} use${using.length > 1 ? '' : 's'} it. Take it out of ${using.length > 1 ? 'them' : 'it'} first, in Arrange.`,
    options: [{ label: 'OK', value: true, primary: true }],
  });
  render();
  return true;
}

/** The Chain under construction for the open Pattern, created on first touch. */
function composeChain() {
  if (!state.compose.chain || state.compose.chain.sections[0]?.patternId !== state.pattern.id) {
    state.compose.chain = createChain('', state.pattern.id);
    state.compose.saved = null;
  }
  return state.compose.chain;
}

/** Whether Play chain has a fill in force: on, with entries to play (AC-18.1.3). */
function chainPlaying() {
  if (composerActive()) return false;
  return (
    state.compose.on &&
    state.pattern.soundMode === 'melodic' &&
    hasHarmony(state.pattern) &&
    (state.compose.chain?.sections[0]?.entries.length ?? 0) > 0
  );
}

/** The Chain entry in force for a pass, or null outside Play chain. */
function chainEntryAt(loop) {
  if (!chainPlaying()) return null;
  return entryAt(state.compose.chain, patternById, Math.max(0, loop - state.compose.baseLoop));
}

/** The fill in force for a pass, as its catalogue id, or null when the Pattern's own sounds. */
function fillIdAt(loop) {
  const entry = chainEntryAt(loop);
  if (entry) return entry.fill;
  const index = fillIndexAt(loop);
  return index === null ? null : ARPEGGIOS[index].id;
}

/**
 * The Pattern as it plays in pass `loop`: the progression in force substituted
 * first, then the fill in force (US-2.7, US-2.10, US-18.1) — independent
 * overlays, so either, neither, or both apply without disturbing the other.
 */
function playingAt(loop) {
  // In Arrange the transport plays the sequence, one entry's pass at a time (US-20.2).
  if (arranging()) return arrangeAt(loop)?.playing ?? state.pattern;
  // In the Composer the transport plays the draft as it stands — pitched Slots
  // melodic, unpitched ones percussive — with no overlay (AC-19.6.1), except a
  // candidate variation being auditioned (AC-10.4.4/1).
  if (composerActive()) {
    const draft = withCandidate(state.composer.draft);
    // Layers under it, merged into one timeline per combined pass (US-19.11, D-026).
    const layers = resolvedLayers();
    return layers.length > 0 ? layered(draft, layers) : draft;
  }
  let sounding = state.pattern;
  const progressionId = progressionIdAt(loop);
  if (progressionId !== null) sounding = withProgression(sounding, progressionId);
  const fillId = fillIdAt(loop);
  if (fillId !== null) sounding = withArpeggio(sounding, fillId);
  // A candidate variation plays after the Pattern's own Measures, written
  // nowhere (AC-10.4.4/1): the same seam cycle mode uses (AC-2.7.1/4).
  return withCandidate(sounding);
}

/** The Pattern with the candidate being auditioned appended, or as it is. */
function withCandidate(pattern) {
  const candidate = state.variation?.candidate;
  if (!candidate) return pattern;
  try {
    return appendVariation(pattern, candidate);
  } catch {
    // Over the cap under an overlay that lengthened the Pattern: the candidate is simply not heard.
    return pattern;
  }
}

/**
 * Count the Chain afresh so the entry in force keeps its place after an
 * edit (AC-18.1.3/7): the pass it is on becomes that entry's same pass, or its
 * last where the new count is shorter; an entry that is gone hands over to the
 * one now at its index.
 */
function rebaseChain(before) {
  if (!before || !state.isPlaying) return;
  const chain = state.compose.chain;
  const entries = chain.sections[0].entries;
  const index = Math.min(before.entryIndex, entries.length - 1);
  if (index < 0) return;
  let passes = 0;
  for (let i = 0; i < index; i++) passes += entryPasses(state.pattern, entries[i]);
  const within = Math.min(before.passInEntry, entryPasses(state.pattern, entries[index]) - 1);
  state.compose.baseLoop = state.loop - (passes + within);
}

/** The Pattern the views render: the pass on screen, or the top when stopped. */
function playing() {
  return playingAt(state.isPlaying ? (state.transportPosition?.loop ?? state.loop) : 0);
}

/** The Pattern the transport schedules next: the pass it is on. */
function scheduled() {
  return playingAt(state.isPlaying ? state.loop : 0);
}

/** The label of the fill in force, for the score's head (AC-2.7.3/1), or null. */
function fillLabel() {
  const id = fillIdAt(state.isPlaying ? (state.transportPosition?.loop ?? state.loop) : 0);
  return id === null ? null : (ARPEGGIOS.find((a) => a.id === id)?.label ?? null);
}

/**
 * Count the cycle afresh from the fill in force now, so a restart or a
 * changed count continues from where the musician is rather than jumping.
 */
function rebaseCycle() {
  const index = fillIndexAt(state.isPlaying ? state.loop : 0);
  // The cycle as it was, for the passes already scheduled under it (see `fillIndexAt`).
  const previous = state.isPlaying ? generationOf(state.fillCycle, state.settings.fillCycleRepeats, fillOrder()) : null;
  state.fillCycle.start = index ?? fillIndexOf(state.pattern);
  state.fillCycle.baseLoop = state.isPlaying ? state.loop : 0;
  if (previous) state.fillCycle.previous = previous;
  else delete state.fillCycle.previous;
}

/** A cycle's counting rule frozen as it stands: what a pass scheduled under it is read with. */
function generationOf(cycle, repeats, order) {
  return { start: cycle.start, baseLoop: cycle.baseLoop, repeats, order, previous: cycle.previous ?? null };
}

/** As `rebaseCycle`, for progression cycling (US-2.10). */
function rebaseProgressionCycle() {
  const index = progressionIndexAt(state.isPlaying ? state.loop : 0);
  const previous = state.isPlaying ? generationOf(state.progressionCycle, state.settings.fillCycleRepeats, progressionOrder()) : null;
  state.progressionCycle.start = index ?? progressionIndexOf(state.pattern);
  state.progressionCycle.baseLoop = state.isPlaying ? state.loop : 0;
  if (previous) state.progressionCycle.previous = previous;
  else delete state.progressionCycle.previous;
}

/** A cycle without its previous rule: a run that counts from 0 again has no pass scheduled under one. */
function fresh(cycle) {
  const rest = { ...cycle };
  delete rest.previous;
  return rest;
}

/**
 * Change what a cycle steps through (US-2.12). The cycle is rebased first,
 * under the order still in force, so the entry sounding keeps its place and
 * plays its repeats from this pass before the new order takes over
 * (AC-2.12.3/4) — the same as a changed Repeats count (AC-2.7.2/5).
 */
function changeCycleSettings(kind, partial) {
  if (kind === 'progressions') {
    if (state.progressionCycle.on) rebaseProgressionCycle();
  } else if (state.fillCycle.on) rebaseCycle();
  state.settings = settingsStore.save(partial);
  syncTransport();
  render();
}

/** The fills checklist: the catalogue under the picker's own groups, in its order (AC-2.12.2/1). */
function fillChecklist() {
  const groups = [];
  for (const a of ARPEGGIOS) {
    if (groups.at(-1)?.label !== a.group) groups.push({ label: a.group, items: [] });
    groups.at(-1).items.push({ id: a.id, label: a.label });
  }
  return groups;
}

/**
 * The progressions checklist, grouped as the picker is; each entry searchable
 * by its name and the songs credited to it (AC-2.12.2/3, AC-2.6.11).
 */
function progressionChecklist() {
  return PROGRESSION_GROUPS.map((group) => ({
    label: group.label,
    items: PROGRESSIONS.filter((p) => p.group === group.id).map((p) => ({
      id: p.id,
      label: p.label,
      search: [
        p.label,
        ...heardIn(p.id).flatMap(({ artist, songs }) => [artist, ...songs.map((song) => song.title)]),
      ].join(' '),
    })),
  }));
}

function syncTransport({ partBefore = null } = {}) {
  if (!state.isPlaying) return;
  const next = scheduled();
  // An edit to the part on screen under layers is heard from that part's own
  // next pass, every layer carrying on in place (AC-19.11.2/5): the cut falls
  // on a pass boundary of the part as it sounded before the edit.
  const boundary = partBefore && next?.layered ? loopDurationSeconds(partBefore) : null;
  transport.update(next, state.settings, { boundary });
  // What the screen-off handover would play has changed with it (AC-4.1.15/5).
  refreshBackgroundAudio();
}

function restartTransport() {
  if (!state.isPlaying) return;
  // A restart resets the loop counter (AC-4.2.2); the fill and progression in
  // force carry on.
  rebaseCycle();
  state.fillCycle = { ...fresh(state.fillCycle), baseLoop: 0 };
  rebaseProgressionCycle();
  state.progressionCycle = { ...fresh(state.progressionCycle), baseLoop: 0 };
  // Tempo, swing and settings all restart the run, and all change what the
  // screen-off handover would play (AC-4.1.15/5).
  refreshBackgroundAudio();
  return transport.restart(scheduled(), state.settings);
}

/* --- the Composer (US-19.1–US-19.9) ---------------------------------------- */

/** What leaving would lose (AC-19.1.4/1). */
function discardMessage() {
  const unsaved = parts().filter(partUnsaved);
  // Several parts with unsaved work: every one is named (AC-19.11.6/6).
  if (unsaved.length > 1) {
    const names = unsaved.map((p) => `"${p.draft.name}"`).join(', ');
    return `${names} hold work the library does not — never saved, or with syllables without a note. Leave anyway and lose it?`;
  }
  const { draft, savedId } = unsaved[0] ?? { draft: state.composer.draft, savedId: state.composer.savedId };
  const missing = draft ? draft.measures.reduce((n, m) => n + m.beats.reduce((k, b) => k + b.slots.filter((x) => x.on && !x.pitch).length, 0), 0) : 0;
  if (!savedId) return `"${draft.name}" has not been saved to the library yet. Leave anyway and lose it?`;
  return `"${draft.name}" has ${missing} ${missing === 1 ? 'syllable' : 'syllables'} without a note, which the library cannot hold. Leave anyway and lose ${missing === 1 ? 'it' : 'them'}?`;
}

function discardDraft() {
  state.composer = { ...state.composer, draft: null, savedId: null, recording: false, target: null, selected: null, notice: null, ...noLayers() };
}

/** The layers and their Section cleared: another rhythm opened, or New (AC-19.11.1/5). */
function noLayers() {
  return { layers: [], activeIndex: 0, pickingLayer: false, instrument: null, volume: null, section: { id: null, name: '', saved: null } };
}

/**
 * The Composer's layer state for a saved Section being opened (AC-19.11.4/2,
 * AC-19.11.6/6): every part but the one on screen, in order, and where that one sits.
 */
function partsOf(section) {
  const all = [{ patternId: section.compositionId, muted: false, ...soundOf(section) }, ...section.layers.map((l) => ({ patternId: l.patternId, muted: Boolean(l.muted), ...soundOf(l) }))];
  const active = Math.min(Math.max(0, section.active ?? 0), all.length - 1);
  return {
    layers: all.filter((_, i) => i !== active),
    activeIndex: active,
    // The part on screen's own instrument and volume, as saved (AC-19.12.4/1).
    instrument: all[active].instrument ?? null,
    volume: all[active].volume ?? null,
    section: { id: section.id, name: section.name, saved: savedShape(section) },
  };
}

/** What a Section's saved state is compared by: parts, mutes and the part on screen. */
function savedShape(section) {
  const shape = (patternId, muted, part) => ({ patternId, muted, instrument: part.instrument ?? null, volume: part.volume ?? null });
  return { parts: [shape(section.compositionId, false, section), ...section.layers.map((l) => shape(l.patternId, Boolean(l.muted), l))], active: section.active ?? 0 };
}

/**
 * A library Pattern chosen for Add layer: refused when it is already a part or
 * would not fit the loop (AC-19.11.1/3, AC-19.11.3/4), appended as the last
 * layer otherwise, heard from the next pass (AC-19.11.2/4).
 */
function addLayerById(id) {
  const c = state.composer;
  const pattern = libraryPattern(id);
  const all = parts();
  let notice = null;
  if (!pattern) notice = 'That Pattern could not be opened.';
  else if (all.some((p) => p.id === id)) notice = `"${pattern.name}" is already a part of this section.`;
  else if (c.layers.length >= MAX_LAYERS) notice = `At most ${MAX_LAYERS} layers.`;
  else notice = layerRefusal(all.map((p) => p.pattern).filter(Boolean), pattern);
  if (notice) {
    state.composer = { ...c, notice, pickingLayer: false };
    render();
    return false;
  }
  // A new layer that can sound a pitched note starts on the voice Practice
  // remembers for its Pattern, Piano when there is none (AC-19.12.2/5); a
  // percussive one has no instrument to start on.
  const sound = layerKind(pattern) === 'rhythm' ? {} : { instrument: normaliseVoice(overlayStore.voiceFor(id)) };
  const next = addLayer({ ...createSection('', c.savedId ?? ''), layers: c.layers }, id, sound);
  state.composer = { ...c, layers: next.layers, notice: null, pickingLayer: false };
  ensureSamplesLoaded();
  autosaveSection();
  ui?.hideLibrary();
  syncTransport();
  render();
  return true;
}

/**
 * Give the layer at `index` of the parts' order an instrument or a volume.
 * Nothing is restarted: each note reads its part's sound as it is scheduled
 * (AC-19.12.2/2, AC-19.12.3/4).
 */
function setPartSound(index, sound) {
  const layerIndex = index < state.composer.activeIndex ? index : index - 1;
  const next = setLayerSound({ ...createSection('', 'x'), layers: state.composer.layers }, layerIndex, sound);
  state.composer = { ...state.composer, layers: next.layers };
  ensureSamplesLoaded();
  // A saved Section saves the change on its own (AC-19.12.4/2).
  autosaveSection();
  if (state.isPlaying) refreshBackgroundAudio();
  render();
}

/**
 * A saved part put on screen is the open Pattern in Practice too (AC-19.11.7/3),
 * taken over without the restart a library load makes (AC-4.1.8): the run is
 * the section's and switching parts stops nothing (AC-19.11.6/3).
 */
function adoptOpenPattern(draft) {
  history.length = 0;
  state.pattern = draft;
  state.isOwned = true;
  state.compose = { chain: null, saved: null, on: false, baseLoop: 0 };
  refreshComposeRecords();
  state.view = { ...state.view, currentId: draft.id ?? null };
}

/**
 * A saved Section keeps up with its parts (AC-19.11.4/4): called after every
 * change to them, it writes the Section in place — unless it has never been
 * named, nothing changed, or a part is not yet in the library, in which case it
 * waits and the Layers section says which part it waits on.
 */
function autosaveSection() {
  const c = state.composer;
  // Named, with or without layers (AC-19.11.4/1); a name held for a Section
  // not yet stored is stored here, the first time every part is in the library.
  if (!c.draft || !(c.section?.id || c.section?.name)) return false;
  if (parts().some((p) => !p.id)) return false;
  if (c.section.id && !sectionUnsaved(c)) return false;
  const now = sectionNow(c.section.name);
  const section = c.section.id ? { ...now, id: c.section.id } : now;
  if (validateSection(section).length > 0) return false;
  const saved = sectionStore.upsert(section);
  state.composer = { ...state.composer, section: { id: saved.id, name: saved.name, saved: savedShape(saved) } };
  refreshSections();
  return true;
}

/** The Section the parts would save as now: ids, mutes and the part on screen (AC-19.11.4/1). */
function sectionNow(name) {
  const all = parts();
  return createSection(name, all[0].id ?? '', all.slice(1), state.composer.activeIndex ?? 0, all[0]);
}

/**
 * Put a part on screen (AC-19.11.6): the part there goes back among the layers
 * with its notes, saved or not; the chosen part opens from the draft it kept,
 * or from the library through US-19.8's rules; and it takes the section's
 * tempo, tempo unit, swing and Key from the part it replaces (/4).
 */
async function activatePart(index) {
  const c = state.composer;
  const all = parts();
  const target = all[index];
  if (!target || target.active || !c.draft) return false;
  const leaving = c.draft;
  let draft = target.draft ?? null;
  let savedId = target.savedId ?? null;
  let notice = null;
  if (!draft) {
    const pattern = target.pattern;
    if (!pattern) return false;
    const owned = Boolean(patternStore.findById(target.patternId));
    const opened = await draftFrom(pattern, owned, { editOwned: true, adopt: true });
    if (!opened) {
      render();
      return false;
    }
    ({ draft, savedId, notice } = opened);
  }
  // A percussive layer has no instrument of its own: on screen it takes the one
  // the Composer was on, so the hands stay where they are (AC-19.12.2/6).
  const arriving = target.instrument ?? (target.pattern && layerKind(target.pattern) === 'rhythm' ? activeInstrument() : target.sounds);
  // A part on Drums comes into the section's Key with its notes where they
  // were, re-spelled rather than transposed (AC-19.13.3/3).
  if (hasFixedNotes(arriving) && draft.soundMode === 'melodic' && draft.key && leaving.key) draft = retune(draft, leaving.key);
  // The section's settings travel with the part on screen (AC-19.11.6/4).
  draft = underComposition(draft, leaving);
  if (draft.soundMode === 'melodic' && leaving.scale) draft = { ...draft, scale: leaving.scale };
  if (savedId && isComplete(draft)) patternStore.upsert(draft);
  // The part leaving keeps its place in the order and its notes (AC-19.11.6/1).
  // Each part keeps its instrument and volume wherever it is (AC-19.12.2/4):
  // the one leaving takes what it sounded with, the one arriving brings its own.
  const left = { patternId: c.savedId ?? null, muted: false, draft: leaving, savedId: c.savedId ?? null, instrument: activeInstrument(), ...soundOf({ volume: c.volume }) };
  const next = all.map((p, i) => (p.active ? left : i === index ? null : { patternId: p.patternId ?? null, muted: p.muted, draft: p.draft, savedId: p.savedId, ...soundOf(p) }));
  const layers = next.filter(Boolean);
  state.composer = { ...state.composer, draft, savedId, layers, activeIndex: index, instrument: arriving, volume: target.volume ?? null, recording: false, target: null, selected: null, notice };
  ensureSamplesLoaded();
  if (savedId && isComplete(draft)) adoptOpenPattern(draft);
  autosaveSection();
  syncTransport();
  render();
  return true;
}

/**
 * The voice a melodic note sounds with (US-2.13): the chosen one in Practice;
 * in the Composer the instrument of the part on screen (AC-2.13.3, AC-19.6.1/2).
 */
function currentVoice() {
  return resolveVoice({
    composer: state.composer.mode === 'composer',
    instrument: activeInstrument(),
    voice: practiceVoice(),
  });
}

/**
 * Sound one melodic event through its part's instrument at its part's volume
 * (US-19.12), and log which voice sounded it. Read at every note, so a switch
 * changes the voice from the next event with no restart (AC-2.13.1/3,
 * AC-19.6.1/3, AC-19.12.2/2).
 */
function soundMelodic(ctx, destination, event, when) {
  const voice = instrumentFor(event);
  const gain = gainOf(event);
  const sounded = gain === 1 ? event : { ...event, gain };
  logVoice(event, instruments.PLAYERS[voice](ctx, destination, sounded, when), voice, gain);
}

/** Test seam: which voice sounded each melodic event, newest last (AC-19.6.1/2, AC-2.13.2). */
/** Test seam: each unpitched note Practice sounded, as an accent tone or as the drum its accent names (US-2.18). */
const percussionLog = [];

/**
 * Sound one unpitched note. In Practice a Percussive Pattern on Drum kit plays
 * the drum its Accent Level names, through the synthesised kit (AC-2.18.2);
 * everything else — Accents, and every percussive layer in the Composer —
 * plays the accent tone it always has.
 */
function soundUnpitched(ctx, destination, event, when, level = 1, via = 'live') {
  // In an Arrangement a rhythm laid in the sequence is on the kit, whatever
  // Practice remembers for it; a Section's percussive part is not (AC-20.2.2/3).
  const kit = event.arranged ? Boolean(event.kit) : state.composer.mode !== 'composer' && practicePercussion() === 'drums';
  const midiNote = kit ? autoDrumNote(event.accent) : null;
  // `via` tells the live transport's notes from the screen-off render's (AC-2.18.2/4).
  percussionLog.push({ via, mode: midiNote === null ? 'accents' : 'drums', accent: event.accent, midi: midiNote });
  if (percussionLog.length > 500) percussionLog.shift();
  if (midiNote === null) return playPercussive(ctx, destination, event.accent, when, level);
  return playDrum(ctx, destination, { ...event, gain: level, pitch: { midiNote } }, when);
}

const voiceLog = [];
/** Test seam: each melodic event as `voiceLog` has it, with the gain its part's volume put on it (AC-19.12.3). */
const levelLog = [];
/** Test seam: the MIDI notes sounded by taps on the instrument alone, newest last (AC-19.2.4, AC-19.3.4). */
const tapLog = [];
function logVoice(event, via, voice = instrumentFor(event), gain = 1) {
  // `instrument` is the view on screen, as it always was; `voice` what sounded.
  const instrument = state.composer.mode === 'composer' && viewOf(activeInstrument()) === 'guitar' ? 'guitar' : 'piano';
  const entry = { instrument, voice, via: via ?? 'synth', midi: event.pitch?.midiNote ?? null };
  // Under layers, which layer sounded and whether it was the composition (US-19.11).
  if (event.layer !== undefined) Object.assign(entry, { layer: event.layer, composition: event.composition !== false });
  voiceLog.push(entry);
  if (voiceLog.length > 500) voiceLog.shift();
  // The same note with the level its part's volume gave it (AC-19.12.3).
  levelLog.push({ ...entry, gain });
  if (levelLog.length > 500) levelLog.shift();
}

/**
 * Apply a mutation to the draft, write it to the library when it may be written
 * — saved before, and complete now (AC-19.9.2) — and re-render.
 */
function applyDraft(mutator, ...args) {
  const draft = state.composer.draft;
  if (!draft) return null;
  const next = mutator(draft, ...args);
  state.composer.draft = next;
  persistDraft();
  rebuildVariation();
  syncTransport({ partBefore: draft });
  render();
  return next;
}

/** Choose a Measure in Practice (AC-1.1.10/2), keyed to the Pattern it was chosen in. */
function selectMeasure(index) {
  state.measureSelection = { id: state.pattern.id ?? null, index };
}

/**
 * Insert, remove or move a Measure of the part on screen (AC-19.11.7/2). The
 * record target and the re-pitch selection name a Slot by its Measure, so they
 * follow their Measure through `remap` — or are let go when it is gone — and
 * the selection becomes `select`, or the last when null (AC-1.1.10/3).
 */
function composerMeasureEdit(mutator, args, remap, select) {
  const c = state.composer;
  const follow = (at) => {
    if (!at) return null;
    const m = remap(at.measureIndex);
    return m === null ? null : { ...at, measureIndex: m };
  };
  const target = follow(c.target);
  const selected = follow(c.selected);
  state.composer = {
    ...c,
    target,
    selected,
    measureSelection: select === null ? null : { id: c.draft.id ?? null, index: select },
  };
  const next = applyDraft(mutator, ...args);
  if (next && state.composer.recording && !(state.composer.target && slotAt(next, state.composer.target)?.on)) {
    const t = recordTarget(next);
    state.composer = { ...state.composer, target: t, recording: Boolean(t) };
    render();
  }
}

/**
 * A full render on the next animation frame, coalesced: several requests before it
 * runs are one render, reading state as it is then. Without animation frames it
 * renders at once, as before.
 */
let fullRenderPending = false;
function deferFullRender() {
  if (fullRenderPending) return;
  if (typeof requestAnimationFrame !== 'function') {
    render('full');
    return;
  }
  fullRenderPending = true;
  requestAnimationFrame(() => {
    fullRenderPending = false;
    render('full');
  });
}

/** The auto-save with its one precondition: a saved composition, complete (AC-19.9.2). */
function persistDraft() {
  const { draft, savedId } = state.composer;
  if (!draft || !savedId || !isComplete(draft)) return false;
  patternStore.upsert(draft);
  if (state.pattern.id === draft.id) state.pattern = draft;
  return true;
}

/**
 * Ask for the piano's recordings at a moment it could sound — Play, a note
 * sounded at once, choosing Piano — and never on page load (AC-2.13.4/1).
 * Always inside a gesture, since it may create the context. The guitar's
 * request stays with the Guitar view and its first note (AC-19.7.1/1).
 */
function ensurePianoLoaded() {
  if (!instrumentsInUse().includes('piano')) return;
  if (state.composer.mode === 'practice' && state.pattern.soundMode !== 'melodic') return;
  let ctx;
  try {
    ctx = getContext();
  } catch {
    return;
  }
  piano.load(ctx).catch(() => {});
  state.pianoStatus = piano.getStatus(ctx);
}

/**
 * Ask for the samples of every fetched instrument a part in the Composer is
 * set to (AC-19.7.1/1, AC-19.12.5/1). Each voice asks once; nothing is asked
 * outside the Composer, where the first note under a fetched voice asks.
 */
function ensureSamplesLoaded() {
  if (state.composer.mode === 'practice') return;
  const wanted = instrumentsInUse().filter((id) => instruments.isFetched(id));
  if (wanted.length === 0) return;
  let ctx;
  try {
    ctx = getContext();
  } catch {
    return;
  }
  for (const id of wanted) {
    instruments.fetched[id].load(ctx).catch(() => {});
    state.samples[id] = instruments.statusOf(id, ctx);
  }
  state.composer.guitar = guitar.getStatus(ctx);
}

/** Sound a tapped note at once, with the instrument's voice (AC-19.2.4, AC-19.3.4). */
function previewNote(midi) {
  let ctx;
  try {
    ctx = getContext();
  } catch {
    return;
  }
  ensurePianoLoaded();
  tapLog.push(midi);
  if (tapLog.length > 500) tapLog.shift();
  const event = { accent: 2, tap: true, pitch: { midiNote: midi, frequency: midiToFrequency(midi) } };
  const sound = (c) => soundMelodic(c, c.destination, event, c.currentTime + 0.01);
  if (ctx.state === 'running') sound(ctx);
  else resumeAudio().then(sound).catch(() => {});
}

/**
 * A library Pattern into the Composer (US-19.8): a percussive rhythm or a
 * progression under a new name, a melody edited or copied, a shipped melody
 * copied. Nothing is written until the first Save (AC-19.8.1/2).
 *
 * `editOwned` is the mode switch's path (AC-19.1.2/1): the Pattern was not
 * chosen, it is simply the one open, so an owned melody skips the Edit-or-copy
 * ask and opens for editing directly.
 */
/**
 * A library Pattern as a composition, through the rules of ownership (US-19.8):
 * a percussive one as a new unpitched composition under a name, a harmonic one
 * baked under a name, an owned melody edited in place (or copied), a shipped
 * melody copied under a name. Null when a prompt is declined.
 */
async function draftFrom(pattern, owned, { editOwned = false, adopt = false } = {}) {
  const kind = loadKind(pattern);
  // Pre-filled so the name need not be typed from scratch (AC-19.8.1/1).
  const askName = (message) =>
    askNewPatternName(freeName(`${pattern.name} melody`), uniqueNameValidator(), { message, confirmLabel: 'Open in Composer' });
  let draft = null;
  let savedId = null;
  let notice = null;

  if (kind === 'percussive') {
    const name = await askName(`"${pattern.name}" is a rhythm with no notes yet. Name the composition it becomes.`);
    if (name === null) {
      return null;
    }
    draft = fromPercussive(pattern, name);
  } else if (kind === 'harmonic') {
    const name = await askName(
      `"${pattern.name}" follows a chord progression. Its notes will be written out so you can edit them. Name the composition.`
    );
    if (name === null) {
      return null;
    }
    const baked = bakeHarmony(pattern, name);
    draft = baked.pattern;
    const n = draft.measures.length;
    notice = baked.unrolled
      ? `${baked.passes} ${baked.passes === 1 ? 'pass' : 'passes'} of the progression written out as ${n} ${n === 1 ? 'Measure' : 'Measures'}.`
      : `The progression's ${baked.passes} passes would need ${baked.passes * pattern.measures.length} Measures, more than the 8 a Pattern holds — the first pass alone was kept.`;
  } else if (owned) {
    const choice = editOwned
      ? 'edit'
      : await ask({
          message: `"${pattern.name}" is a melody you own. Edit it here — every change saves — or save your changes as a new composition?`,
          options: [
            { label: 'Edit', value: 'edit', primary: true },
            { label: 'Save as new…', value: 'copy' },
            { label: 'Cancel', value: 'cancel' },
          ],
        });
    if (choice === 'cancel') {
      return null;
    }
    if (choice === 'edit') {
      // The Register folded into the notes, so what the instrument shows is what
      // sounds (AC-19.8.3/3); the melody is complete, so the fold is saved as any
      // edit is, sounding exactly as before.
      const folded = foldRegister(pattern);
      if (pattern.register) patternStore.upsert(folded);
      // A part switched to mid-run is taken over without the restart a load makes (AC-19.11.6/3).
      if (adopt) adoptOpenPattern(folded);
      else loadPattern(folded, { owned: true });
      draft = state.pattern;
      savedId = pattern.id;
    } else {
      const name = await askName(`Name the new composition copied from "${pattern.name}".`);
      if (name === null) {
        render();
        return false;
      }
      draft = copyMelody(pattern, name);
    }
  } else {
    const name = await askName(`"${pattern.name}" is built in, so your changes need a composition of their own. Name it.`);
    if (name === null) {
      return null;
    }
    draft = copyMelody(pattern, name);
  }
  return { draft, savedId, notice };
}

async function openInComposer(pattern, owned, { editOwned = false, section = null } = {}) {
  if (composerUnsaved(state.composer)) {
    const ok = await confirm(discardMessage(), { confirmLabel: 'Discard and open', cancelLabel: 'Keep composing' });
    if (!ok) {
      render();
      return false;
    }
  }
  const opened = await draftFrom(pattern, owned, { editOwned });
  if (!opened) {
    render();
    return false;
  }
  const { draft, savedId, notice } = opened;

  if (state.isPlaying) transport.stop();
  // The layers go with the rhythm they were under (AC-19.11.1/5), unless an
  // Section is being opened, whose layers these are (AC-19.11.4/2).
  const layerState = section ? partsOf(section) : noLayers();
  state.composer = { ...state.composer, draft, savedId, recording: false, target: null, selected: null, notice, ...layerState };
  ensureSamplesLoaded();
  ui?.hideLibrary();
  render();
  return true;
}

export const getState = () => state;

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/*
 * `kind` is 'full' or 'cursor'.
 *
 * A 'cursor' render is the playback cursor moving WITHIN a pass, and nothing
 * else: no Pattern content changed, no setting changed, no height changed. Only
 * what depends on `transportPosition` is redrawn.
 *
 * It exists because a full render rebuilds the header, the grid, five control
 * groups, the workbench, the whole library list and the Family list, and one
 * used to run on every sounding event — five times a second at 80 BPM in
 * sixteenths. On a desktop that is invisible. On a TV-class CPU it saturates the
 * main thread, and the highlight falls a beat behind audio that is scheduled
 * ahead and sounding perfectly (AC-4.1.2). Measured at 20x CPU throttle: 11.3
 * seconds of blocked main thread inside a 4-second window.
 *
 * Anything that changes only at a pass boundary — the chord in force, the
 * arpeggio deal, the Chain entry, the loop counter — is NOT on this path. The
 * boundary fires `onLoop`, which renders in full.
 */
/* --- Vary a loop (US-10.4, research.md D-025) ------------------------------ */

/** What a variation is built from: the Composer's draft while it is open, else the Pattern. */
function variationSource() {
  return composerActive() ? state.composer.draft : state.pattern;
}

/** The counting system the dialog labels Slots in. */
function variationContext() {
  return { system: state.settings.countingSystem ?? 'takadimi' };
}

/**
 * Rebuild the candidate from the original with the whole stack (AC-10.4.3/2):
 * after any change to the stack, and after any edit to the Pattern under it.
 * An entry the change invalidates is dropped and reported (AC-10.4.3/3).
 */
function rebuildVariation() {
  const v = state.variation;
  if (!v) return;
  const src = variationSource();
  v.phraseLength = phraseLengthOf(src, v.phraseLength);
  if (!v.stack.length) {
    v.candidate = null;
    v.stages = [];
    return;
  }
  const built = buildCandidate(src, v.phraseLength, v.stack, variationContext());
  v.stack = built.stack;
  v.candidate = built.candidate;
  v.stages = built.stages;
  v.dropped = built.dropped.map((d) => ({ ...d, label: techniqueById(d.id).label }));
}

/** The dialog's model, from the state (see ui/variations.js). */
function variationModel() {
  const v = state.variation;
  const src = variationSource();
  const ctx = variationContext();
  const base = v.candidate ?? freshCandidate(src, v.phraseLength);
  const fits = canAddVariation(src, v.phraseLength);
  const h = src.soundMode === 'melodic' && hasHarmony(src) ? src.harmony : null;
  return {
    phraseLength: v.phraseLength,
    patternLength: src.measures.length,
    cap: fits ? null : `A Pattern holds at most ${MAX_MEASURES} Measures; ${src.measures.length} plus ${v.phraseLength} more will not fit`,
    changeNote: h?.change === 'measure' ? 'Chords change every Measure, so the copy falls over the chords that follow the original’s in the cycle.' : null,
    stack: v.stack.map((e, i) => ({
      id: e.id,
      label: techniqueById(e.id).label,
      fields: fieldsFor(e.id, v.stages[i], e.choice, ctx).map((f) => ({ ...f, value: e.choice[f.key] })),
    })),
    dropped: v.dropped,
    availability: variationAvailability(base, ctx),
    groupReasons: Object.fromEntries(VARIATION_GROUPS.map((g) => [g, variationGroupReason(g, base)])),
    noDice: v.noDice,
    playing: state.isPlaying,
    hasCandidate: Boolean(v.candidate),
    canRoll: canRollVariation(src, v.phraseLength, v.noDice, ctx),
    nextFits: src.measures.length + 2 * v.phraseLength <= MAX_MEASURES,
  };
}

/**
 * After the stack changed: the candidate is heard at once (AC-10.4.4/1, /3) —
 * a running transport takes it up from the next pass, and a stopped one
 * starts again unless the musician stopped it from the dialog's own Stop
 * (AC-10.4.4/4) — and the dialog and the grid redraw.
 */
function auditionChanged() {
  const v = state.variation;
  rebuildVariation();
  if (v.candidate && !state.isPlaying && !v.paused) {
    v.startedPlay = true;
    void handlers.onPlay();
  } else {
    syncTransport();
    render();
  }
  updateVariationDialog(variationModel(), variationHandlers);
}

/** Close the dialog; a transport the audition started stops again unless the candidate was accepted (AC-10.4.4/4). */
function closeVariation({ accepted }) {
  const v = state.variation;
  state.variation = null;
  const opener = closeVariationDialog();
  if (!accepted && v?.startedPlay && state.isPlaying) transport.stop();
  else syncTransport();
  render();
  // The render rebuilt the controls: focus returns to the Add variation that opened it (AC-10.4.8/5).
  if (opener?.dataset?.action === 'add-variation' || opener?.classList?.contains('composer-add-variation')) {
    const selector = opener.classList.contains('composer-add-variation') ? '.composer-add-variation' : '[data-action="add-variation"]';
    const again = [...document.querySelectorAll(selector)].find((b) => b.offsetParent !== null) ?? document.querySelector(selector);
    again?.focus();
  }
}

/** Editing focus to the first Slot of the appended copy (AC-10.4.1/4). */
function focusMeasure(index) {
  const slot = document.querySelector(`.measure[data-measure="${index}"] .slot[data-beat="0"][data-slot="0"] .slot-accent`);
  slot?.focus();
}

const variationHandlers = {
  onPhrase(n) {
    const v = state.variation;
    if (!v) return;
    // Changing the original discards the candidate (AC-10.4.2/1).
    v.phraseLength = n;
    v.stack = [];
    v.dropped = [];
    auditionChanged();
  },
  onTechnique(id) {
    const v = state.variation;
    if (!v) return;
    const base = v.candidate ?? freshCandidate(variationSource(), v.phraseLength);
    const t = techniqueById(id);
    if (t.reason(base, variationContext())) return;
    v.stack.push({ id, choice: defaultChoice(t, base, variationContext()) });
    v.dropped = [];
    auditionChanged();
  },
  onChoice(index, key, value) {
    const v = state.variation;
    const entry = v?.stack[index];
    if (!entry) return;
    const settled = settleChoice(entry.id, v.stages[index], { ...entry.choice, [key]: value }, variationContext());
    if (!settled) return;
    entry.choice = settled;
    v.dropped = [];
    auditionChanged();
  },
  onRemove(index) {
    const v = state.variation;
    if (!v) return;
    v.stack.splice(index, 1);
    v.dropped = [];
    auditionChanged();
  },
  onRoll() {
    const v = state.variation;
    if (!v) return;
    // The dice are rolled here; core takes the numbers (AC-10.4.6/6, D-021).
    v.stack = rollStack(variationSource(), v.phraseLength, { noDice: v.noDice, random: Math.random, ctx: variationContext() });
    v.dropped = [];
    auditionChanged();
  },
  onNoDice(group) {
    const v = state.variation;
    if (!v) return;
    if (v.noDice.has(group)) v.noDice.delete(group);
    else v.noDice.add(group);
    updateVariationDialog(variationModel(), variationHandlers);
  },
  /**
   * Accept appends the candidate as Measures (AC-10.4.1), exactly as Double
   * Length lands its own: an owned Pattern auto-saves as one Undo step, a
   * shipped one is named first and a cancelled prompt leaves everything as it
   * was, candidate included (AC-10.4.1/5). Accept and vary again starts the
   * next candidate from the same original (AC-10.4.4/5).
   */
  async onAccept(again) {
    const v = state.variation;
    if (!v?.candidate || !v.stack.length) return;
    const from = variationSource().measures.length;
    if (composerActive()) {
      const candidate = v.candidate;
      v.candidate = null;
      applyDraft(appendVariation, candidate);
    } else {
      if (!(await guardShipped())) return;
      if (state.variation !== v) return;
      const candidate = v.candidate;
      v.candidate = null;
      try {
        apply(appendVariation, candidate);
      } catch (err) {
        v.candidate = candidate;
        await confirm(err.message, { confirmLabel: 'OK', cancelLabel: 'Dismiss' });
        return;
      }
      localMetaStore.update(state.pattern.id, { phraseLength: v.phraseLength });
    }
    // A run the audition started is the musician's once something is accepted.
    v.startedPlay = false;
    if (again) {
      v.stack = [];
      v.dropped = [];
      rebuildVariation();
      syncTransport();
      render();
      updateVariationDialog(variationModel(), variationHandlers);
    } else {
      closeVariation({ accepted: true });
    }
    // After the render that drew the new Measures (AC-10.4.1/4).
    requestAnimationFrame(() => focusMeasure(from));
  },
  /** The dialog's own Play/Stop (AC-10.4.4/4, AC-10.4.8/2): Stop holds the loop until Play, whatever the stack does meanwhile. */
  onTransport() {
    const v = state.variation;
    if (!v) return;
    if (state.isPlaying) {
      v.paused = true;
      transport.stop();
    } else {
      v.paused = false;
      v.startedPlay = true;
      void handlers.onPlay();
    }
  },
  onClose() {
    if (!state.variation) return;
    closeVariation({ accepted: false });
  },
};

function render(kind = 'full') {
  // The original's remembered length, for the Measures rows' cap (AC-10.4.1/6).
  state.phraseLength = localMetaStore.forPattern(state.pattern.id)?.phraseLength ?? null;
  // The views see the Pattern as it plays — under cycle mode, with the fill in
  // force in place of its own (AC-2.7.2/4). State still carries the real one.
  // In the Composer the Practice views keep the open Pattern; the Composer's
  // own renderer reads the draft from state (US-19.1).
  const shown = composerActive() ? state.pattern : playing();
  // The Chain entry sounding, for the Compose group to mark (AC-18.1.3/3).
  state.chainEntryInForce = chainEntryAt(state.isPlaying ? (state.transportPosition?.loop ?? state.loop) : 0);
  for (const fn of listeners) fn(shown, state.transportPosition, state, kind);
  // The Add variation dialog's Play/Stop line follows the transport, which starts
  // and stops outside the dialog too (AC-10.4.4/4, AC-10.4.8/2); only the line,
  // so a render never rebuilds the stack's selects under the musician's finger.
  if (kind === 'full' && state.variation) updateVariationTransport(variationModel());
}

/**
 * Apply a core mutation, auto-save if the Pattern is ours, re-render.
 *
 * Auto-save is unconditional for owned Patterns — there is no save action to
 * forget (US-7.2). Shipped Patterns never reach here; `guardShipped` intercepts.
 */
export function apply(mutator, ...args) {
  pushHistory(state.pattern);
  state.pattern = mutator(state.pattern, ...args);
  if (state.isOwned) patternStore.upsert(state.pattern);
  rebuildVariation();
  syncTransport();
  render();
  return state.pattern;
}

/**
 * Editing a shipped Pattern names a copy FIRST, then applies the edit to the
 * copy. Cancelling discards the edit entirely and leaves the original untouched
 * (US-7.3, FR-007).
 *
 * @returns {Promise<boolean>} whether the caller may proceed
 */
/**
 * Names must be unique case-insensitively across the whole library. Two
 * Patterns called the same thing are indistinguishable in a list, which defeats
 * the point of naming one (AC-7.3.5, AC-7.4.4).
 */
function nameTaken(name, exceptId = null) {
  const target = name.trim().toLowerCase();
  return [...seedStore.loadAll(), ...patternStore.loadAll()].some(
    (p) => p.id !== exceptId && p.name.trim().toLowerCase() === target
  );
}

/** `base`, or the first of "base 2", "base 3"… the library does not hold (AC-19.8.1/1). */
function freeName(base) {
  if (!nameTaken(base)) return base;
  let n = 2;
  while (nameTaken(`${base} ${n}`)) n++;
  return `${base} ${n}`;
}

const uniqueNameValidator = (exceptId = null) => (name) =>
  nameTaken(name, exceptId) ? `A Pattern called "${name}" already exists. Choose another name.` : null;

/**
 * The duplicate warning that fires at Pattern-creation moments. AC-11.1.3.
 *
 * Cancelling returns `false` so the caller can put the naming prompt back up rather than
 * abandoning the whole operation — the AC offers "proceed anyway (keep both) or cancel
 * and stay on the naming prompt", and dropping someone out of the flow entirely makes
 * cancel the more expensive choice than accepting a duplicate.
 */
async function confirmIfDuplicate(candidate, { confirmLabel, exceptId = null }) {
  const candidates = [...seedStore.loadAll(), ...patternStore.loadAll()].filter(
    (p) => p.id !== exceptId
  );
  const clash = findDuplicates(candidate, candidates);
  if (clash.length === 0) return true;
  return confirm(`This is note-for-note identical to "${clash[0].name}". Keep both anyway?`, {
    confirmLabel,
    cancelLabel: 'Choose another name',
  });
}

async function guardShipped() {
  if (state.isOwned) return true;

  // One of the two Pattern-creation moments the duplicate check guards (AC-11.1.3); the
  // other is Make Copy. Loops so that declining the warning returns to the prompt with
  // the typed name still there.
  let suggestion = `${state.pattern.name} (my version)`;
  for (;;) {
    const name = await askNewPatternName(suggestion, uniqueNameValidator());
    if (name === null) {
      // The control that asked — a select already showing the declined value —
      // goes back to what the shipped Pattern actually holds.
      render();
      return false;
    }

    const owned = {
      ...structuredClone(state.pattern),
      id: patternStore.nextId(),
      name,
      rating: 0,
    };

    // Excluding the shipped Pattern being copied. At this point the copy is identical to
    // it by construction — the edit that triggered the flow has not been applied yet —
    // so comparing the two is comparing a Pattern against itself, and warning every time
    // anyone edits a shipped Pattern would make the whole flow unusable. A clash with any
    // OTHER Pattern is still a real duplicate and still warns.
    if (!(await confirmIfDuplicate(owned, { confirmLabel: 'Keep both', exceptId: state.pattern.id }))) {
      suggestion = name;
      continue;
    }

    patternStore.upsert(owned);
    state.pattern = owned;
    state.isOwned = true;
    // A fresh id: its own keeps and Chains, which is none of either yet.
    state.compose = { chain: null, saved: null, on: false, baseLoop: 0 };
    refreshComposeRecords();
    return true;
  }
}

/**
 * The armed pitch as it can be stamped on THIS Pattern. The strip arms scale
 * degrees only (AC-2.6.5/1) — notes that follow the chords come from the
 * arpeggio, never from the brush — so there is nothing left to translate.
 */
function armedFor(pattern) {
  void pattern;
  return state.armedPitch;
}

/**
 * The tempo a Pattern with none of its own loads at: the one in effect on the
 * Pattern just left (AC-4.2.3). Swing and swing feel never carry (AC-4.4.17,
 * reversed 2026-09-20): a Pattern with no swing of its own loads straight.
 *
 * Applied to the loaded copy only — neither store is written on load, so a
 * carried tempo never becomes a shipped Pattern's own data.
 *
 * The overlay is read from its store rather than taken from `pattern`, which
 * arrives with the overlay already applied: post-overlay, a remembered 80 BPM
 * and an authored one are the same number, and only the former outranks a carry.
 */
function withCarriedPlayback(pattern) {
  const overlay = pattern.id ? overlayStore.forPattern(pattern.id) : {};
  const carried = { tempo: state.settings.lastTempo };
  const applied = carriedPlaybackFor({ pattern, overlay, carried });
  return applied.tempo !== undefined ? { ...pattern, tempo: applied.tempo } : pattern;
}

export function loadPattern(pattern, { owned }) {
  // History belongs to the Pattern being edited; carrying it across a load
  // would let undo resurrect a different Pattern's content.
  history.length = 0;
  // A candidate was of the Pattern that is leaving (AC-10.4.4/5).
  if (state.variation) {
    state.variation = null;
    closeVariationDialog();
  }
  // The tempo unit is stated on open, so a later change to Measure 1's meter
  // cannot retime the Pattern through the default (AC-4.2.7/5).
  state.pattern = withoutTempoUnit(withCarriedPlayback(pattern));
  // What the next Pattern carries is what this one is sounding at, whether the
  // Musician chose it or it came with the Pattern (AC-4.2.3/4).
  const inEffect = playbackInEffect(state.pattern);
  state.settings = settingsStore.save({ lastTempo: inEffect.tempo });
  state.isOwned = owned;
  // A chosen Measure belongs to the Pattern it was chosen in (AC-1.1.10/3).
  state.measureSelection = null;
  state.transportPosition = null;
  state.workbenchTab = null;
  // The Chain belongs to the Pattern it was built over (AC-18.1.4/2).
  state.compose = { chain: null, saved: null, on: false, baseLoop: 0 };
  refreshComposeRecords();
  state.view = { ...state.view, currentId: pattern.id ?? null };
  // Loading while playing switches the running transport to the new Pattern,
  // from its top (AC-4.1.8) — the same restart path a tempo change takes, so a
  // stopped transport stays stopped (FR-010).
  void restartTransport();
  render();
}

/**
 * The list Prev/Next step through (AC-5.5.1): the library as filtered — and,
 * under a practice goal, narrowed further to the rhythms the dice draws from,
 * the level's Tag and the goal's Mode (AC-14.1.4/6). Under Any level and the
 * other goals that narrowing is empty, so the list is exactly the view's.
 */
function navigationView() {
  if (!isPracticeGoal(state.settings.goal)) return state.view;
  const extra = libraryTagsFor(state.settings.goal, state.settings.level).filter(
    (t) => !state.view.tags.some((v) => String(v).toLowerCase() === t.toLowerCase())
  );
  return { ...state.view, tags: [...state.view.tags, ...extra] };
}

/**
 * The library as the UI sees it: shipped Patterns with their user overlays
 * applied, plus owned Patterns as they are.
 */
function libraryEntries() {
  return buildEntries(
    seedStore.loadAll().map(overlayStore.applyTo),
    patternStore.loadAll(),
    overlayStore.addedTagsFor
  );
}

export function setTransportPosition(position) {
  state.transportPosition = position;
  render();
}

// --- handlers ---------------------------------------------------------------

/** What `mount` built, once it has: the handlers that reach the shell go through it. */
let ui = null;

const handlers = {
  /** Tapping a Measure's number, or choosing in the Measures row's picker (AC-1.1.10/2). */
  onSelectMeasure(index) {
    selectMeasure(index);
    render();
  },

  /** + After: a blank Measure after the selected one, in its meter (AC-1.1.11/2; AC-1.1.2 with none chosen). */
  async onAddMeasure() {
    if (state.pattern.measures.length >= MAX_MEASURES) return;
    const at = selectedMeasure(state.pattern, state.measureSelection);
    if (!(await guardShipped())) return;
    selectMeasure(at + 1);
    // After the last is the append AC-1.1.2 has always described.
    if (at === state.pattern.measures.length - 1) apply(addMeasure);
    else apply(insertMeasure, at + 1, at);
  },

  /** + Before: a blank Measure in front of the selected one, in its meter (AC-1.1.11/1). */
  async onAddMeasureBefore() {
    if (state.pattern.measures.length >= MAX_MEASURES) return;
    const at = selectedMeasure(state.pattern, state.measureSelection);
    if (!(await guardShipped())) return;
    selectMeasure(at);
    apply(insertMeasure, at, at);
  },

  /**
   * Remove: the selected Measure, the last when none is chosen (AC-1.1.9),
   * never the last remaining (AC-1.1.8). The control is disabled at one
   * Measure; this guard is the second line, since `removeMeasure` throws
   * rather than empties a Pattern. The chosen Measure is gone, so the last is
   * selected after it (AC-1.1.10/3).
   */
  async onRemoveMeasure() {
    if (state.pattern.measures.length <= 1) return;
    const at = selectedMeasure(state.pattern, state.measureSelection);
    if (!(await guardShipped())) return;
    state.measureSelection = null;
    apply(removeMeasure, at);
  },

  /** Move…: the selected Measure before or after another, still selected (AC-1.1.12). */
  async onMoveMeasure() {
    const count = state.pattern.measures.length;
    if (count <= 1) return;
    const from = selectedMeasure(state.pattern, state.measureSelection);
    const to = await askMoveMeasure(count, from, movedIndex);
    if (to === null || movedIndex(from, to) === from) return;
    if (!(await guardShipped())) return;
    selectMeasure(movedIndex(from, to));
    apply(moveMeasure, from, to);
  },

  // --- goals (US-14.1) ---

  /**
   * Choosing a goal remembers it and opens the main panel on it (AC-14.1.1/1,
   * AC-14.1.2/5). The tab resets so the panel opens on the first group the
   * goal offers that applies (AC-14.1.2/1). Nothing on any Pattern changes.
   */
  async onGoal(id) {
    // A legacy id is stored as the goal it became (AC-14.1.1/2's note).
    const goal = goalById(id);
    // Practise a rhythm has no Composer and no switch to leave it by
    // (AC-15.1.20/2), so the Composer is left first — asking about unsaved
    // work as the switch does (AC-19.1.4), and staying put if the answer is no.
    if (goal.practice && state.composer.mode === 'composer') {
      await handlers.onComposerMode('practice');
      if (state.composer.mode === 'composer') return;
    }
    state.settings = settingsStore.save({ goal: goal.id });
    state.goalsOpen = false;
    state.workbenchTab = null;
    // The main panel is what was asked for, so the drawer that AC-15.1.5
    // opened on load gets out of its way — as loading a Pattern does
    // (AC-15.1.6). Pick from the library is the way back in.
    ui?.hideLibrary();
    // Play it in is the Composer as a goal (AC-14.1.2/6): until its own screen
    // lands it opens the Composer, whose first step is choosing a rhythm.
    if (goal.composer && state.composer.mode !== 'composer') {
      void handlers.onComposerMode('composer');
      return;
    }
    render();
  },

  /** Back to the goals screen, from any goal, Lab included (AC-14.1.1/3). */
  onShowGoals() {
    state.goalsOpen = true;
    render();
  },

  /** The level Give me one draws from, remembered (AC-14.1.4/1). */
  onLevel(level) {
    if (!LEVELS.includes(level) && level !== ANY_LEVEL) throw new Error(`Unknown level: ${level}`);
    state.settings = settingsStore.save({ level });
    render();
  },

  /**
   * A shipped Pattern at the level, in either Mode, never the one open
   * (AC-14.1.4/2). The draw is the one impure input the pure picker takes;
   * opening goes through the library's own path, overlays and all.
   */
  onGiveMeOne() {
    const pick = pickAtLevel(seedStore.loadAll(), {
      level: state.settings.level,
      excludeId: state.pattern.id,
      random: Math.random(),
    });
    if (pick) handlers.onOpen(pick.id, false);
    return pick;
  },

  /** The library, filtered to the level's Tag and the goal's Mode Tag (AC-14.1.4/3). */
  onPickFromLibrary() {
    state.view = { ...state.view, tags: libraryTagsFor(state.settings.goal, state.settings.level) };
    ui?.showLibrary();
    render();
  },

  /** Lab's Help, remembered (AC-14.1.3/3). */
  onHelp(on) {
    state.settings = settingsStore.save({ labHelp: Boolean(on) });
    render();
  },

  /** The workbench tab in force on a phone (AC-15.1.7/4). */
  onWorkbenchTab(tab) {
    state.workbenchTab = tab;
    render();
  },

  /**
   * Changing the FIRST Measure's meter asks whether to apply it throughout
   * (AC-1.1.5). Any other Measure changes on its own, with no prompt (AC-1.1.6).
   */
  async onTimeSignature(measureIndex) {
    if (!(await guardShipped())) return;

    const options = TIME_SIGNATURES.map((ts) => ({ label: ts, value: ts }));
    options.push({ label: 'Cancel', value: null });
    const chosen = await ask({
      message: `Time signature for Measure ${measureIndex + 1}`,
      options,
    });
    if (chosen === null || chosen === 'null') return;

    if (measureIndex === 0 && state.pattern.measures.length > 1) {
      const scope = await askApplyToAllMeasures(chosen);
      if (scope === 'cancel') return;
      if (scope === 'all') {
        apply(setTimeSignatureAll, chosen);
        return;
      }
    }
    apply(setTimeSignature, measureIndex, chosen);
  },

  /**
   * A Recipe change clears the Beat in EITHER direction, so it prompts whenever
   * the Beat has notes — growing a Recipe destroys content just as surely as
   * shrinking one (AC-1.3.7, AC-1.3.8). An empty Beat changes silently.
   */
  async onRecipe(recipeId, measureIndex = 0, beatIndex = 0) {
    if (!(await guardShipped())) return;
    const active = countActiveSlots(state.pattern, measureIndex, beatIndex);
    if (!(await confirmRecipeChange(active))) return;
    apply(setRecipe, measureIndex, beatIndex, recipeId);
  },

  /**
   * The accent zone: cycle Accent Level, exactly as in Percussive mode (US-3.1).
   *
   * A Slot switched on in Melodic mode needs a pitch, or it has no musical
   * content at all — and it takes the armed one, so arming a degree and building
   * a line is one tap per Slot rather than sound-then-pitch (AC-2.2.11).
   */
  async onSlotTap(measureIndex, beatIndex, slotIndex) {
    if (!(await guardShipped())) return;
    apply(cycleAccent, measureIndex, beatIndex, slotIndex);

    const slot = state.pattern.measures[measureIndex].beats[beatIndex].slots[slotIndex];
    if (state.pattern.soundMode === 'melodic' && slot.on && !slot.pitch) {
      apply(setPitch, measureIndex, beatIndex, slotIndex, armedFor(state.pattern));
    }
  },

  /**
   * The note band: stamp the armed pitch, leaving Accent Level alone (AC-2.2.6).
   *
   * A Slot that does not sound is not stamped (AC-2.2.5). The band is rendered
   * `disabled` on such a Slot, so this guard is the second line rather than the
   * first — but `setPitch` throws on an inactive Slot, and a guard here is
   * cheaper than an exception reaching the console.
   */
  async onStampPitch(measureIndex, beatIndex, slotIndex) {
    const slot = state.pattern.measures[measureIndex].beats[beatIndex].slots[slotIndex];
    if (!slot.on) return;
    if (!(await guardShipped())) return;
    apply(setPitch, measureIndex, beatIndex, slotIndex, armedFor(state.pattern));
  },

  /**
   * Swing is a playback setting, not an edit (AC-4.4.6): on a shipped Pattern
   * it never triggers the naming prompt. It applies to the loaded copy — so
   * playback, the cursor and MIDI export all hear it through the one
   * timeline — and is remembered per Pattern in the overlay store, like
   * tempo. Owned Patterns keep saving it into the Pattern, as before.
   *
   * Pattern-wide (AC-4.4.12): the amount lands on the Pattern itself and every
   * straight group inherits it, so a Measure added later swings too. The old
   * per-Beat form only ever reached Measure 1 Beat 1 — the bug the maintainer
   * heard as "the second measure ignores the swing feel".
   */
  onSwing(amount) {
    if (state.isOwned) {
      apply(setSwingAmount, amount);
    } else {
      state.pattern = setSwingAmount(state.pattern, amount);
      overlayStore.setSwingAmount(state.pattern.id, amount);
      render();
    }
    // Never carried to the next Pattern (AC-4.4.17): swing is this Pattern's.
    restartTransport();
  },

  /** The pulse level swing pairs at — a playback setting exactly like the amount (AC-4.4.10). */
  onSwingFeel(feel) {
    if (state.isOwned) {
      apply(setSwingFeel, feel);
    } else {
      state.pattern = setSwingFeel(state.pattern, feel);
      overlayStore.setSwingFeel(state.pattern.id, feel);
      render();
    }
    restartTransport();
  },

  /*
   * Arming touches no Pattern, so none of these three guard the shipped copy or
   * push history — changing what the strip holds must not fork a built-in
   * Pattern into "my version" before a single note has been stamped, and must
   * not leave an undo step behind (AC-2.2.9).
   */
  /**
   * Arm or disarm a Recipe. Tapping the armed chip disarms it (AC-1.3.11/4),
   * because a mode you cannot leave by the control that entered it is a trap.
   */
  onArmRecipe(recipeId) {
    state.armedRecipe = state.armedRecipe === recipeId ? null : recipeId;
    render();
  },

  /*
   * Arming a pitch — a degree or an octave — also disarms any armed Recipe
   * (AC-1.3.11/5): both strips are brushes for the same grid, so operating one
   * is choosing a tool, and an armed Recipe would otherwise intercept the very
   * tap the pitch was armed for.
   */
  onArmDegree(degree) {
    state.armedPitch = { degree, octaveOffset: state.armedPitch.octaveOffset ?? 0 };
    state.armedRecipe = null;
    render();
  },

  // --- harmony (US-2.6) — every one is Pattern content, guarded on shipped Patterns ---

  /**
   * A catalogue entry, spelled under the Key and scale now (AC-2.6.1); None
   * removes the progression and bakes every role into the degree it sounded
   * under the first chord (AC-2.6.1/6). Custom starts a progression from one
   * chord, the tonic (AC-2.17.1) — unless the picker already reads Custom, in
   * which case it is naming what is there and nothing changes.
   */
  async onProgression(id) {
    if (id === 'custom' && hasHarmony(state.pattern) && matchProgression(state.pattern) === null) {
      render();
      return;
    }
    if (!(await guardShipped())) return;
    // Under progression cycling the chosen progression is where the cycle
    // begins again, with its repeats counted afresh; None hands the notes
    // back to the stamped Pitches, which is progression cycling off
    // (AC-2.10.2/7 — the same shape as AC-2.7.2/7 for a fill). Custom asks
    // for the Composer's own chords, which the cycle would substitute, so it
    // turns the cycle off too (AC-2.17.1/5).
    if (state.progressionCycle.on) {
      const index = id === 'none' || id === 'custom' ? -1 : PROGRESSIONS.findIndex((p) => p.id === id);
      state.progressionCycle = index < 0
        ? { on: false, start: 0, baseLoop: 0 }
        : { on: true, start: index, baseLoop: state.isPlaying ? state.loop : 0 };
    }
    if (id === 'none') {
      apply(clearHarmony);
      return;
    }
    const hadArpeggio = Boolean(state.pattern.harmony?.arpeggio);
    if (id === 'custom') {
      // One edit, one Undo step (AC-2.17.1/6): the chord and the Ascending it
      // needs to be heard arrive together.
      apply((p) => (hadArpeggio ? startProgression(p) : setArpeggio(startProgression(p), DEFAULT_ARPEGGIO)));
      return;
    }
    apply(setProgression, id);
    // A progression with no arpeggio changes the chord names and nothing
    // audible, because a stamped degree is fixed by design (AC-2.6.4/4). So
    // with the arpeggio at None, choosing one hands the notes to the plainest
    // reading of a chord; a fill already chosen is the Composer's and stays
    // (AC-2.6.1/7).
    if (!hadArpeggio) apply(setArpeggio, DEFAULT_ARPEGGIO);
  },

  async onChordChange(change) {
    if (!(await guardShipped())) return;
    apply(setChange, change);
  },

  async onChordQuality(index, quality) {
    if (!(await guardShipped())) return;
    apply(setChordQuality, index, quality);
  },

  async onChordDegree(index, degree) {
    if (!(await guardShipped())) return;
    apply(setChordDegree, index, degree);
  },

  /** Which member of the chord sits in the bass (AC-2.11.1). */
  async onChordBass(index, inversion) {
    if (!(await guardShipped())) return;
    apply(setChordBass, index, inversion);
  },

  /** Strike a member from the chord, or restore it (AC-2.16.1). */
  async onChordOmit(index, tone, omitted) {
    if (!(await guardShipped())) return;
    apply(setChordOmit, index, tone, omitted);
  },

  /** The chord's own fill in place of the arpeggio, or As above to follow it (AC-2.15.1). */
  async onChordFill(index, id) {
    if (!(await guardShipped())) return;
    apply(setChordFill, index, id === 'as-above' ? null : id);
  },

  /** Every chord's bass at once, by shape (AC-2.11.3). "Custom" names what is already there. */
  async onVoicing(id) {
    if (id === 'custom') {
      render();
      return;
    }
    if (!(await guardShipped())) return;
    apply(setVoicing, id);
  },

  async onAddChord() {
    if (!(await guardShipped())) return;
    apply(addChord);
  },

  async onRemoveChord(index) {
    if (!(await guardShipped())) return;
    apply(removeChord, index);
  },

  /** Which arpeggio the notes follow, or None to sound the stamped Pitches (AC-2.6.6). */
  async onArpeggio(id) {
    if (!(await guardShipped())) return;
    // Under cycle mode the chosen fill is where the cycle begins again, with
    // its repeats counted afresh; None hands the notes back to the stamped
    // Pitches, which is cycle mode off (AC-2.7.2/7).
    if (state.fillCycle.on) {
      const index = ARPEGGIOS.findIndex((a) => a.id === id);
      if (index < 0) state.fillCycle = { on: false, start: 0, baseLoop: 0 };
      else state.fillCycle = { on: true, start: index, baseLoop: state.isPlaying ? state.loop : 0 };
    }
    apply(setArpeggio, id);
  },

  /** Cycle mode on or off (AC-2.7.1): from the Pattern's own fill, or the first when it has none. */
  onFillCycle(on) {
    state.fillCycle = on
      ? { on: true, start: cycleStart(fillIndexOf(state.pattern), fillOrder()), baseLoop: state.isPlaying ? state.loop : 0 }
      : { on: false, start: 0, baseLoop: 0 };
    // Cycle mode and Play chain are exclusive (AC-18.1.3/6).
    if (on) state.compose.on = false;
    syncTransport();
    render();
  },

  /**
   * Progression cycling on or off (AC-2.10.1): from the Pattern's own
   * progression, or the first catalogue entry when its chords match none.
   * Independent of Cycle fills (AC-2.10.1/2) — this never touches `fillCycle`.
   */
  onProgressionCycle(on) {
    state.progressionCycle = on
      ? {
          on: true,
          start: cycleStart(progressionIndexOf(state.pattern), progressionOrder()),
          baseLoop: state.isPlaying ? state.loop : 0,
        }
      : { on: false, start: 0, baseLoop: 0 };
    // Progression cycling and Play chain are exclusive, the same as Cycle fills (AC-18.1.3/6).
    if (on) state.compose.on = false;
    syncTransport();
    render();
  },

  /**
   * What a cycle steps through (AC-2.12.1): 'all' of its catalogue, or its
   * 'list'. An app preference, never Pattern data (AC-2.12.1/3), so nothing
   * here guards a shipped Pattern. My list needs something on it (/2).
   */
  onCycleFrom(kind, from) {
    const key = kind === 'progressions' ? 'progressionCycle' : 'fillCycle';
    const list = state.settings[`${key}List`] ?? [];
    if (from === 'list' && list.length === 0) return;
    changeCycleSettings(kind, { [`${key}From`]: from === 'list' ? 'list' : 'all' });
  },

  /**
   * The cycle list as ticked (AC-2.12.2). The first entry onto an empty list
   * puts the cycle on My list, and taking the last off returns it to All (/4).
   */
  onCycleList(kind, ids) {
    const key = kind === 'progressions' ? 'progressionCycle' : 'fillCycle';
    const before = state.settings[`${key}List`] ?? [];
    const list = [...new Set(ids)];
    let from = state.settings[`${key}From`] ?? 'all';
    if (list.length === 0) from = 'all';
    else if (before.length === 0) from = 'list';
    changeCycleSettings(kind, { [`${key}List`]: list, [`${key}From`]: from });
  },

  /** Choose… (AC-2.12.2): the checklist of a whole catalogue, every tick applied at once. */
  async onChooseCycleList(kind) {
    const progressions = kind === 'progressions';
    const key = progressions ? 'progressionCycleList' : 'fillCycleList';
    await chooseCycleList({
      title: progressions ? 'Progressions to cycle through' : 'Fills to cycle through',
      groups: progressions ? progressionChecklist() : fillChecklist(),
      picked: () => state.settings[key] ?? [],
      searchable: progressions,
      onChange: (ids) => handlers.onCycleList(kind, ids),
    });
  },

  // --- compose (US-18.1) — the Chain is the Composer's, never Pattern data ---

  /** Append a kept fill at the cycle Repeats setting (AC-18.1.2/1). */
  onComposeAdd(fill) {
    const before = chainEntryAt(state.loop);
    state.compose.chain = addEntry(composeChain(), 0, fill, state.settings.fillCycleRepeats ?? 4);
    rebaseChain(before);
    syncTransport();
    render();
  },

  onComposeRepeats(entryIndex, repeats) {
    const before = chainEntryAt(state.loop);
    const count = Math.min(16, Math.max(1, Math.round(Number(repeats) || 1)));
    state.compose.chain = setEntryRepeats(composeChain(), 0, entryIndex, count);
    rebaseChain(before);
    syncTransport();
    render();
  },

  onComposeMove(entryIndex, direction) {
    const before = chainEntryAt(state.loop);
    state.compose.chain = moveEntry(composeChain(), 0, entryIndex, direction);
    if (before) rebaseChain({ ...before, entryIndex: entryIndex + direction });
    syncTransport();
    render();
  },

  onComposeRemove(entryIndex) {
    const before = chainEntryAt(state.loop);
    state.compose.chain = removeEntry(composeChain(), 0, entryIndex);
    rebaseChain(before);
    if (!chainPlaying()) state.compose.on = false;
    syncTransport();
    render();
  },

  /** Play the Chain from its first entry, looping (AC-18.1.3); cycle mode stands down. */
  async onPlayChain() {
    composeChain();
    if (state.compose.chain.sections[0].entries.length === 0) return;
    state.compose.on = true;
    state.compose.baseLoop = 0;
    state.fillCycle = { on: false, start: 0, baseLoop: 0 };
    state.progressionCycle = { on: false, start: 0, baseLoop: 0 };
    if (state.isPlaying) {
      state.compose.baseLoop = state.loop;
      syncTransport();
      render();
      return;
    }
    state.isPlaying = true;
    state.loop = 0;
    render();
    ensurePianoLoaded();
    state.soundStatus = melodic.getStatus();
    await transport.start(scheduled(), state.settings);
  },

  /** Save the Chain under a name (AC-18.1.4/1), or update the one it was loaded from (/4). */
  async onChainSave() {
    const chain = composeChain();
    if (chain.sections[0].entries.length === 0) return;
    let named = chain;
    if (!chain.id) {
      const taken = (name) =>
        chainStore.forPattern(state.pattern.id).some((s) => s.name === name)
          ? `A Chain called "${name}" already exists on this Pattern. Choose another name.`
          : null;
      const name = await askNewPatternName(`${state.pattern.name} chain`, taken);
      if (name === null) return;
      named = { ...chain, name };
    }
    if (validateChain(named).length > 0) return;
    const saved = chainStore.upsert(named);
    state.compose.chain = saved;
    state.compose.saved = structuredClone(saved);
    refreshComposeRecords();
    render();
  },

  onChainLoad(id) {
    const chain = chainStore.findById(id);
    if (!chain) return;
    const before = chainEntryAt(state.loop);
    state.compose.chain = structuredClone(chain);
    state.compose.saved = structuredClone(chain);
    rebaseChain(before);
    if (!chainPlaying()) state.compose.on = false;
    syncTransport();
    render();
  },

  /** Start a fresh, unsaved Chain on this Pattern. */
  onChainNew() {
    state.compose.chain = createChain('', state.pattern.id);
    state.compose.saved = null;
    state.compose.on = false;
    syncTransport();
    render();
  },

  async onChainRename(id) {
    const chain = chainStore.findById(id);
    if (!chain) return;
    const name = await askNewPatternName(chain.name, (n) =>
      chainStore.forPattern(state.pattern.id).some((s) => s.name === n && s.id !== id)
        ? `A Chain called "${n}" already exists on this Pattern. Choose another name.`
        : null
    );
    if (name === null) return;
    const renamed = chainStore.rename(id, name);
    if (state.compose.chain?.id === id) {
      state.compose.chain = { ...state.compose.chain, name };
      state.compose.saved = structuredClone(renamed);
    }
    refreshComposeRecords();
    render();
  },

  async onChainDelete(id) {
    const chain = chainStore.findById(id);
    if (!chain) return;
    if (await refusedByArrangement('chain', id, `The Chain "${chain.name}"`)) return;
    const proceed = await confirm(`Delete the Chain "${chain.name}" permanently?`, {
      confirmLabel: 'Delete',
    });
    if (!proceed) return;
    chainStore.remove(id);
    if (state.compose.chain?.id === id) {
      state.compose.chain = createChain('', state.pattern.id);
      state.compose.saved = null;
      state.compose.on = false;
      syncTransport();
    }
    refreshComposeRecords();
    render();
  },

  /** One MIDI file of the Chain once through (AC-18.1.5). */
  onChainExport() {
    const chain = composeChain();
    if (chain.sections[0].entries.length === 0) return;
    downloadChainMidi(chain, patternById, state.pattern, exportOptions());
  },

  /**
   * Write the Chain out as a Pattern (AC-18.1.6): its notes, once through, as
   * a new Melodic Pattern of the Composer's own, saved and opened in the
   * Composer. Always a new Pattern: the Chain and the Pattern it plays over
   * stay as they are, so what is changed there is no longer the Chain.
   */
  async onChainWriteOut() {
    const chain = composeChain();
    if (chain.sections[0].entries.length === 0) return;
    const refusal = chainWriteOutRefusal(chain, patternById);
    if (refusal) {
      await ask({ message: `${refusal}. Shorten the Chain, or lower an entry's repeats, to write it out.`, options: [{ label: 'OK', value: true, primary: true }] });
      render();
      return;
    }
    const named = typeof chain.name === 'string' && chain.name.trim() !== '';
    const name = await askNewPatternName(freeName(named ? chain.name : `${state.pattern.name} chain`), uniqueNameValidator(), {
      message: 'Name the Pattern this Chain is written out as. The Chain itself stays as it is.',
      confirmLabel: 'Write out',
    });
    if (name === null) {
      render();
      return;
    }
    // The prompt was awaited: write out the Chain as it is now.
    const written = chainAsPattern(composeChain(), patternById, name);
    if (!written) {
      render();
      return;
    }
    const saved = { ...written, id: patternStore.nextId() };
    patternStore.upsert(saved);
    if (state.isPlaying) transport.stop();
    // Under a practice goal there is no Composer to open it in: it is in the library.
    if (isPracticeGoal(state.settings.goal)) {
      render();
      return;
    }
    if (state.composer.mode !== 'composer') {
      state.composer = { ...state.composer, mode: 'composer', recording: false, target: null, selected: null };
      ensureSamplesLoaded();
      refreshSections();
      void midiInput.request();
    }
    await openInComposer(patternStore.findById(saved.id), true, { editOwned: true });
    render();
  },

  /**
   * Keep or unkeep the fill in force for this Pattern (AC-2.8.1). The
   * Composer's own record, beside their rating and added Tags: no guard, no
   * edit, no auto-save, nothing on the Pattern (AC-2.8.1/5), and playback and
   * the cycle carry on untouched (AC-2.8.2/1).
   */
  onKeepFill(fillId) {
    const id = state.pattern.id;
    if (!id) return;
    const kept = overlayStore.keptFillsFor(id);
    overlayStore.setKeptFills(
      id,
      kept.includes(fillId) ? kept.filter((f) => f !== fillId) : [...kept, fillId]
    );
    refreshComposeRecords();
    render();
  },

  /**
   * Harmonic cycles each fill and/or progression plays for, shared by Cycle
   * fills and Cycle progressions (AC-2.10.2/5): whichever is on keeps its
   * place and plays the new count from the pass it is on before moving on
   * (AC-2.7.2/5).
   */
  onFillCycleRepeats(count) {
    const repeats = Math.min(16, Math.max(1, Math.round(Number(count) || 4)));
    if (state.fillCycle.on) rebaseCycle();
    if (state.progressionCycle.on) rebaseProgressionCycle();
    state.settings = settingsStore.save({ fillCycleRepeats: repeats });
    syncTransport();
    render();
  },

  onArmOctave(octaveOffset) {
    state.armedPitch = { ...state.armedPitch, octaveOffset };
    state.armedRecipe = null;
    render();
  },

  /**
   * The scale is Pattern content like the Key — guarded on shipped Patterns
   * (AC-2.5.4/5) — but it never touches what is stamped or heard (AC-2.5.5).
   */
  async onScale(scale) {
    if (!(await guardShipped())) return;
    state.pattern = { ...state.pattern, scale };
    if (state.isOwned) patternStore.upsert(state.pattern);
    syncTransport();
    render();
  },

  /**
   * The Register places every note the Pattern sounds, and rewrites none of them
   * (US-2.9). Pattern content like the Key, so guarded on a shipped Pattern.
   */
  async onRegister(register) {
    if (!(await guardShipped())) return;
    state.pattern = { ...state.pattern, register };
    if (state.isOwned) patternStore.upsert(state.pattern);
    syncTransport();
    render();
  },

  onTempo(bpm) {
    state.pattern = { ...state.pattern, tempo: bpm };
    if (state.isOwned) patternStore.upsert(state.pattern);
    // A shipped Pattern's tempo is remembered per Pattern as a playback
    // setting (AC-4.2.4) — the frozen Pattern itself never changes.
    else overlayStore.setTempo(state.pattern.id, bpm);
    state.settings = settingsStore.save({ lastTempo: bpm });
    // Restart from the top at the new tempo, resetting the loop counter, rather
    // than retiming the running loop in place (AC-4.2.2).
    restartTransport();
    render();
  },

  async onSoundMode(mode) {
    if (!(await guardShipped())) return;
    // The tab follows the Mode (AC-15.1.7/3): Melodic opens on the palette it
    // was switched into Melodic to reach.
    state.workbenchTab = null;
    const next = structuredClone(state.pattern);
    next.soundMode = mode;

    if (mode === 'melodic') {
      next.key = next.key ?? 'C';
      next.scale = next.scale ?? 'ionian';
      // Every sounding Slot needs a pitch for the Pattern to be valid and
      // playable; default them to the tonic rather than producing silence.
      for (const measure of next.measures) {
        for (const beat of measure.beats) {
          for (const slot of beat.slots) {
            if (slot.on && !slot.pitch) slot.pitch = { degree: '1', octaveOffset: 0 };
          }
        }
      }
    }
    // Switching to Percussive deletes nothing: the Key, scale, Register, progression
    // and every Pitch stay on the Pattern, unused, so switching back restores the
    // melody exactly (AC-2.1.4, AC-2.6.8/3). Every reader that sounds or shows pitch
    // already asks the Sound Mode first.

    // One undoable edit, like any other (AC-2.1.7).
    pushHistory(state.pattern);
    state.pattern = next;
    if (state.isOwned) patternStore.upsert(next);
    syncTransport();
    render();
  },

  async onKey(key) {
    if (!(await guardShipped())) return;
    state.pattern = { ...state.pattern, key };
    if (state.isOwned) patternStore.upsert(state.pattern);
    syncTransport();
    render();
  },

  onCountingSystem(system) {
    state.settings = settingsStore.save({ countingSystem: system });
    render();
  },

  /** Grid or Sheet: the same Pattern, in the grid's place (AC-12.2.1). */
  onPatternView(view) {
    if (view !== 'grid' && view !== 'sheet') throw new Error(`Unknown Pattern view: ${view}`);
    state.settings = settingsStore.save({ patternView: view });
    render();
  },

  /** Note names and degree colours on the melodic score, remembered (AC-12.3.1). */
  onSheetAids(on) {
    state.settings = settingsStore.save({ sheetAids: Boolean(on) });
    render();
  },

  /** The score through the browser's print dialog, for paper or a PDF (AC-12.2.11); the aids print as shown (AC-12.3.4). */
  onPrintScore() {
    return printScore(buildScore(playing(), { countingSystem: state.settings.countingSystem, fill: fillLabel() }), {
      aids: state.settings.sheetAids,
    });
  },

  onSetting(partial) {
    state.settings = settingsStore.save(partial);
    restartTransport();
    render();
  },

  /** The only entry point to audio, and it is a user gesture (FR-010). */
  async onPlay() {
    // Nothing to play in an empty sequence (AC-20.1.1/4). What the entries name
    // is read from the library afresh at every Play.
    if (arranging()) {
      playablesMemo = { arrangement: null, list: [] };
      if (arrangePasses() < 1) return;
    }
    // Inside the gesture, before anything awaits: the silent keep-alive is
    // autoplay-gated exactly as the AudioContext is, and it is what makes a
    // locked phone more willing to leave this run alone (AC-4.1.12/1).
    keepAlive.start();
    state.isPlaying = true;
    state.loop = 0;
    // Play carries each cycle on from the fill and progression held on screen,
    // with their repeats counted afresh (AC-2.7.2/6, AC-2.10.2/6): `start` is
    // whatever the last Stop held, or the Pattern's own when the cycle was
    // turned on since. Only the counting is reset. The ordinary Play loops the
    // Pattern, never the Chain (AC-18.1.3/4).
    state.fillCycle = { ...fresh(state.fillCycle), baseLoop: 0 };
    state.progressionCycle = { ...fresh(state.progressionCycle), baseLoop: 0 };
    state.compose.on = false;
    render();

    // Nothing waits on an asset (AC-2.4.3): a sampled voice is asked for here,
    // inside the gesture, and sounds through the synth until it is ready
    // (AC-2.13.4/1, /2).
    ensurePianoLoaded();
    // Every instrument the Arrangement's entries need, asked for inside the gesture.
    if (arranging()) ensureSamplesLoaded();
    state.soundStatus = melodic.getStatus();
    await transport.start(scheduled(), state.settings);
    // Best-effort: lets a browser that supports it keep the audio session
    // alive in the background, and shows the lock screen the Pattern playing
    // (AC-4.1.11).
    mediaSession.setPlaying(arranging() ? state.arrange.arrangement.name || 'Arrangement' : state.pattern.name);
    // Not awaited: the run is already sounding, and this only decides whether
    // the next screen-off has a handover to make (AC-4.1.15/1).
    refreshBackgroundAudio();
  },

  onStop() {
    transport.stop();
  },

  /**
   * Reset audio (AC-4.1.16). Nothing here awaits before the replacement exists,
   * so it is made and started inside the press. Then the result is checked:
   * a clock that still does not move is sound dead below the page, and only
   * quitting the app brings it back — the notice says so (AC-4.1.16/3).
   */
  onResetAudio() {
    if (state.isPlaying) transport.stop();
    const ctx = replaceAudio();
    ensureSamplesLoaded();
    ensurePianoLoaded();
    const event = { accent: 2, pitch: { midiNote: 64, frequency: midiToFrequency(64) } };
    soundMelodic(ctx, ctx.destination, event, ctx.currentTime + 0.01);
    state.audioNotice = null;
    render();
    clockIsRunning(ctx).then((running) => {
      if (ctx !== getContext()) return; // a later reset speaks for itself
      state.audioNotice = running ? null : STUCK_AUDIO_NOTICE;
      render();
    });
  },

  /**
   * The second Stop (AC-2.7.2/8, AC-2.10.2/8): pressed while already stopped
   * under a cycle, it begins whichever cycles are on again from the Pattern's
   * own fill and progression — exactly what turning each on gives (AC-2.7.1/3,
   * AC-2.10.1/3) — with the cycle still on. The first Stop holds what was
   * sounding (AC-2.7.2/6); this is the way back to the start without the
   * toggle, and without the picker's edit that would prompt a shipped Pattern.
   * Playback settings only: nothing is written into the Pattern.
   */
  onResetCycle() {
    if (state.isPlaying) return;
    // Where turning each on would begin: under My list, the first listed from
    // the Pattern's own (AC-2.12.3/2).
    if (state.fillCycle.on) {
      state.fillCycle = { on: true, start: cycleStart(fillIndexOf(state.pattern), fillOrder()), baseLoop: 0 };
    }
    if (state.progressionCycle.on) {
      state.progressionCycle = {
        on: true,
        start: cycleStart(progressionIndexOf(state.pattern), progressionOrder()),
        baseLoop: 0,
      };
    }
    render();
  },

  // --- the Composer (US-19.1–US-19.9) ---

  /** Practice | Composer (AC-19.1.1). Leaving with unsaved work asks first (AC-19.1.4). */
  async onComposerMode(mode) {
    if (mode === state.composer.mode) return;
    if (mode === 'practice' && composerUnsaved(state.composer)) {
      const ok = await confirm(discardMessage(), { confirmLabel: 'Discard and leave', cancelLabel: 'Stay' });
      if (!ok) {
        render();
        return;
      }
      discardDraft();
    }
    // A mode switch is a different thing to play; the run does not carry across.
    if (state.isPlaying) transport.stop();
    state.composer = { ...state.composer, mode, recording: false, target: null, selected: null };
    if (mode === 'composer') {
      ensureSamplesLoaded();
      // The saved Sections, as they are now (AC-19.11.4/2).
      refreshSections();
      // Asked for here, once a page load (AC-19.10.5/1).
      void midiInput.request();
      // The Pattern open in Practice is the composition, unless it already is
      // (AC-19.1.2/1, /4). Declining falls back to choosing from the library
      // (AC-19.1.2/3).
      const keep = Boolean(state.composer.draft) && state.composer.savedId === state.pattern.id;
      // Edits made to the part in Practice — Measures, meter — come back with it (AC-19.11.7/3).
      if (keep && state.pattern !== state.composer.draft) state.composer = { ...state.composer, draft: state.pattern, recording: false, target: null, selected: null };
      if (!keep) {
        render();
        const opened = await openInComposer(state.pattern, state.isOwned, { editOwned: true });
        if (!opened && !state.composer.draft) ui?.showLibrary();
      }
    }
    render();
  },

  /**
   * The instrument of the part on screen (AC-19.1.3, AC-19.12.2/3): a voice,
   * and by it a view, never a note. Remembered for the next composition.
   */
  onComposerInstrument(instrument) {
    const chosen = normaliseVoice(instrument, DEFAULT_INSTRUMENT);
    state.settings = settingsStore.save({ composerInstrument: chosen });
    state.composer = { ...state.composer, instrument: chosen };
    // The fetched instruments are asked for now; the piano's recordings at its
    // first note, as they always were (AC-2.13.4/1).
    ensureSamplesLoaded();
    // A saved Section saves the change on its own (AC-19.12.4/2).
    autosaveSection();
    if (state.isPlaying) refreshBackgroundAudio();
    render();
  },

  /** A part's instrument, by its place in the parts' order (AC-19.12.2/2); the part on screen's is the switch's. */
  onPartInstrument(index, instrument) {
    const all = parts();
    if (!all[index]) return;
    if (all[index].active) return handlers.onComposerInstrument(instrument);
    setPartSound(index, { instrument: normaliseVoice(instrument) });
  },

  /** A part's volume, 1 to 100, by its place in the parts' order (AC-19.12.3/2). */
  onPartVolume(index, volume) {
    const all = parts();
    if (!all[index]) return;
    const level = normaliseVolume(volume);
    if (all[index].active) {
      state.composer = { ...state.composer, volume: level };
      autosaveSection();
      if (state.isPlaying) refreshBackgroundAudio();
      render();
      return;
    }
    setPartSound(index, { volume: level });
  },

  /** Ask for a fetched instrument's samples again after a failure (AC-19.12.5/2). */
  onSampleRetry(id) {
    if (!instruments.isFetched(id)) return;
    let ctx;
    try {
      ctx = getContext();
    } catch {
      return;
    }
    instruments.fetched[id].retry(ctx);
    state.samples[id] = instruments.statusOf(id, ctx);
    render();
  },

  /**
   * Piano | Synth | Guitar (AC-2.13.1): an app preference, never Pattern
   * content, so no shipped-Pattern guard and nothing saved to the Pattern
   * (/2). Heard from the next note (/3); the screen-off render is redone so a
   * locked screen hears the new voice too (AC-2.13.5).
   */
  onMelodicVoice(voice) {
    // Remembered for the open Pattern alone, beside it rather than on it (AC-2.13.1/2).
    if (!state.pattern?.id) return;
    overlayStore.setVoice(state.pattern.id, normaliseVoice(voice));
    ensurePianoLoaded();
    if (state.isPlaying) refreshBackgroundAudio();
    render();
  },

  /**
   * Accents | Drum kit (AC-2.18.1): how the open Percussive Pattern sounds,
   * remembered for it alone and never Pattern content (/2). Heard from the
   * next note (/3), and the screen-off render is redone to match (AC-2.18.2/4).
   */
  onPercussion(mode) {
    if (!state.pattern?.id) return;
    overlayStore.setPercussion(state.pattern.id, normalisePercussion(mode));
    if (state.isPlaying) refreshBackgroundAudio();
    render();
  },

  /** Ask for the piano's recordings again after a failure (AC-2.13.4/3). */
  onPianoRetry() {
    let ctx;
    try {
      ctx = getContext();
    } catch {
      return;
    }
    piano.retry(ctx);
    state.pianoStatus = piano.getStatus(ctx);
    render();
  },

  /** The instrument view's remembered settings (AC-19.2.2/5, AC-19.3.1/3). */
  /** Grid or Score in the Composer, remembered (AC-19.11.8/1, /3). */
  onComposerView(view) {
    if (view !== 'grid' && view !== 'score') throw new Error(`Unknown Composer view: ${view}`);
    state.settings = settingsStore.save({ composerView: view });
    render();
  },

  onComposerSetting(partial) {
    state.settings = settingsStore.save(partial);
    render();
  },

  /** The capo, with the visible range following it up (AC-19.2.2/3). */
  onComposerCapo(capo) {
    const c = clampCapo(capo);
    state.settings = settingsStore.save({
      composerCapo: c,
      composerFretRange: rangeAfterCapo(state.settings.composerFretRange ?? [0, 24], c),
    });
    render();
  },

  onComposerFretRange(range) {
    state.settings = settingsStore.save({ composerFretRange: clampRange(range) });
    render();
  },

  /** Ask for the samples again after a failure (AC-19.7.2/2). */
  onGuitarRetry() {
    let ctx;
    try {
      ctx = getContext();
    } catch {
      return;
    }
    guitar.retry(ctx);
    state.composer.guitar = guitar.getStatus(ctx);
    render();
  },

  /** Record on: the first syllable without a note is the target; Record off keeps everything (AC-19.4.1, AC-19.4.2/4). */
  onRecord() {
    const c = state.composer;
    if (!c.draft) return;
    if (c.recording) {
      state.composer = { ...c, recording: false, target: null };
      render();
      return;
    }
    const target = recordTarget(c.draft);
    if (!target) return;
    // Record is the Composer's note tool: taking it up puts the subdivision brush down (AC-19.5.7/5).
    state.armedRecipe = null;
    state.composer = { ...c, recording: true, target, selected: null };
    render();
  },

  /**
   * A tap on a fret or a key: always heard (AC-19.2.4, AC-19.3.4); recorded onto
   * the target while recording (AC-19.4.2); onto the selection otherwise
   * (AC-19.5.2/2).
   */
  onInstrumentNote(midi) {
    previewNote(midi);
    const c = state.composer;
    if (!c.draft) return;
    if (c.recording && c.target) {
      const at = c.target;
      applyDraft(recordNote, at, midi);
      const next = nextTarget(state.composer.draft, at);
      if (next) state.composer.target = next;
      else state.composer = { ...state.composer, recording: false, target: null };
      render();
    } else if (c.selected && slotAt(c.draft, c.selected)?.on) {
      applyDraft(recordNote, c.selected, midi);
    }
  },

  /**
   * A note-on from a MIDI device (US-19.10): taken exactly as a tap on its key
   * or fret (AC-19.10.1), lit where it landed (AC-19.10.2), or refused when the
   * instrument on screen has no place for it (AC-19.10.3). Ignored outside the
   * Composer (AC-19.10.1/5) and from a device other than the one chosen
   * (AC-19.10.4/2).
   */
  onMidiNote(midi, deviceName) {
    if (state.composer.mode !== 'composer') return;
    if (!acceptsFrom(state.midi.devices, state.settings.composerMidiInput, deviceName)) return;
    const place = placeFor(midi, currentInstrumentView());
    if (!place.inRange) {
      state.composer = { ...state.composer, midiFlash: { message: place.message, seq: ++midiSeq } };
      clearMidiMarkLater('midiFlash', MIDI_FLASH_MS);
      render();
      return;
    }
    state.composer = { ...state.composer, midiLit: { midi, seq: ++midiSeq } };
    clearMidiMarkLater('midiLit', MIDI_LIT_MS);
    handlers.onInstrumentNote(midi);
    render();
  },

  /** The MIDI device the Composer takes notes from, or every device (AC-19.10.4/2, /3). */
  onComposerMidiInput(name) {
    state.settings = settingsStore.save({ composerMidiInput: name || ALL_DEVICES });
    render();
  },

  /** Delete: the Slot before the target while recording (AC-19.4.3); the selection otherwise (AC-19.5.2/3). */
  onComposerDelete() {
    const c = state.composer;
    if (!c.draft) return;
    if (c.recording) {
      if (!c.target) return;
      const before = previousSounding(c.draft, c.target);
      if (!before) return;
      applyDraft(clearNote, before);
      state.composer.target = before;
      render();
    } else if (c.selected) {
      applyDraft(clearNote, c.selected);
    }
  },

  /**
   * Clear notes: every note at once, after asking, the rhythm kept (AC-19.5.6).
   * The selection goes with the notes (/3); record mode is never entered here,
   * so Record afterwards starts on the first syllable (/2).
   */
  async onComposerClearNotes() {
    const c = state.composer;
    if (!c.draft || c.recording || !hasAnyNote(c.draft)) return;
    const choice = await ask({
      message: 'Clear every note? The rhythm stays, and sounds percussively until you record again.',
      options: [
        { label: 'Clear notes', value: 'clear', primary: true },
        { label: 'Cancel', value: 'cancel' },
      ],
    });
    if (choice !== 'clear') {
      render();
      return;
    }
    state.composer = { ...state.composer, selected: null };
    applyDraft(clearAllNotes);
  },

  /** A tap on a note box selects that Slot, or clears the selection (AC-19.5.2/1, /4). */
  onComposerSelect(measureIndex, beatIndex, slotIndex) {
    const c = state.composer;
    if (!c.draft || c.recording) return;
    const at = { measureIndex, beatIndex, slotIndex };
    const slot = slotAt(c.draft, at);
    state.composer = { ...c, selected: slot?.on && !sameSlot(c.selected, at) ? at : null };
    render();
  },

  /**
   * A tap on a syllable box cycles the Slot's accent, as the grid does
   * (AC-19.5.3), and out of record mode the Slot it changed becomes the
   * selection — the next note played lands where the Composer just was, or
   * nowhere if the tap turned it off (AC-19.5.3/4). Recording has no selection,
   * and its target is not drawn here (AC-19.5.3/5).
   */
  onComposerSyllable(measureIndex, beatIndex, slotIndex) {
    const c = state.composer;
    if (!c.draft) return;
    const at = { measureIndex, beatIndex, slotIndex };
    applyDraft(cycleSyllable, at);
    const draft = state.composer.draft;
    if (!state.composer.recording) {
      state.composer = { ...state.composer, selected: slotAt(draft, at)?.on ? at : null };
    }
    if (state.composer.recording && state.composer.target && !slotAt(draft, state.composer.target)?.on) {
      const target = recordTarget(draft);
      state.composer = { ...state.composer, target, recording: Boolean(target) };
    }
    render();
  },

  /**
   * The armed subdivision painted onto a Beat of the part on screen (AC-19.5.7).
   * Practice's rules exactly: a Recipe the Beat's note value cannot take does
   * nothing (AC-1.3.4, AC-1.3.5), and a Beat with syllables asks first, since
   * any Recipe change clears it — and here its notes with it (AC-1.3.7, AC-1.3.8).
   */
  async onComposerRecipe(measureIndex, beatIndex) {
    const recipeId = state.armedRecipe;
    const before = state.composer.draft;
    const measure = before?.measures[measureIndex];
    if (!recipeId || !measure?.beats[beatIndex]) return;
    if (!isOffered(recipeId, beatNoteValue(measure.timeSignature))) return;
    if (!(await confirmRecipeChange(countActiveSlots(before, measureIndex, beatIndex)))) {
      render();
      return;
    }
    // The ask is answered later: act only on the composition it was asked about.
    if (state.composer.draft !== before) return;
    applyDraft(setRecipe, measureIndex, beatIndex, recipeId);
    const draft = state.composer.draft;
    // The Beat is silent now, so a selection or a record target on it has nothing to hold (AC-19.5.7/6).
    if (state.composer.selected && !slotAt(draft, state.composer.selected)?.on) state.composer.selected = null;
    if (state.composer.recording && state.composer.target && !slotAt(draft, state.composer.target)?.on) {
      const target = recordTarget(draft);
      state.composer = { ...state.composer, target, recording: Boolean(target) };
    }
    render();
  },

  /** Double Length asks whether the copy keeps the notes (AC-19.5.4). */
  async onComposerDuplicate() {
    const c = state.composer;
    if (!c.draft || !canDuplicate(c.draft)) return;
    // With nothing recorded there is nothing to carry (AC-19.5.4/5).
    if (!hasAnyNote(c.draft)) {
      applyDraft(duplicateUnpitched);
      return;
    }
    const choice = await ask({
      message: 'Double the length: should the new Measures carry the same notes, or start percussive for you to record from scratch?',
      options: [
        { label: 'Keep the notes', value: 'keep', primary: true },
        { label: 'Start percussive', value: 'percussive' },
        { label: 'Cancel', value: 'cancel' },
      ],
    });
    if (choice === 'cancel') {
      render();
      return;
    }
    applyDraft(choice === 'keep' ? duplicate : duplicateUnpitched);
  },

  /**
   * The scale root picker (US-19.15). Over written notes nothing changes until
   * a question is answered: keep the notes where they sound and re-spell them
   * in the new Key, or move them up or down to its root.
   */
  async onComposerKey(key) {
    const before = state.composer.draft;
    if (!before || before.key === key) return;
    // A part on Drums keeps every note on its drum: the notes are re-spelled in
    // the new Key rather than moved with it (AC-19.13.3/1), with nothing to ask.
    if (hasFixedNotes(activeInstrument())) {
      applyDraft(retune, key);
      return;
    }
    // Nothing written, nothing to choose (AC-19.15.1/2).
    if (before.soundMode !== 'melodic' || !hasAnyNote(before)) {
      applyDraft((p) => ({ ...p, key }));
      return;
    }
    const options = [{ label: 'Keep the notes', value: 'keep', primary: true }];
    const refused = [];
    for (const [direction, way] of [
      [1, 'up'],
      [-1, 'down'],
    ]) {
      const refusal = keyChangeRefusal(before, key, direction);
      // A direction out of reach is not offered, and the question says why (AC-19.15.3/4).
      if (refusal) refused.push(`Transposing ${way} is out of reach: ${refusal.charAt(0).toLowerCase()}${refusal.slice(1)}.`);
      else options.push({ label: `Transpose ${way} to ${key}`, value: direction });
    }
    options.push({ label: 'Cancel', value: 'cancel' });
    const message = [
      `Change the Key from ${before.key} to ${key}? Keep the notes where they sound and name them in ${key}, or move every note up or down to ${key}.`,
      ...refused,
      // Every other part plays at the composition's Key (AC-19.11.2/3, AC-19.15.1/4).
      ...(parts().length > 1 ? ['The other parts follow the Key.'] : []),
    ].join(' ');
    const choice = await ask({ message, options });
    // The prompt was awaited: act on the draft as it is now.
    const draft = state.composer.draft;
    if (choice === 'keep') applyDraft(retune, key);
    else if ((choice === 1 || choice === -1) && draft && !keyChangeRefusal(draft, key, choice)) applyDraft(transposeToKey, key, choice);
    else render();
  },

  onComposerScale(scale) {
    applyDraft((p) => ({ ...p, scale }));
  },

  /** Tempo and swing are the composition's own (AC-19.5.5), restarting the run as in Practice. */
  onComposerTempo(bpm) {
    applyDraft((p) => ({ ...p, tempo: bpm }));
    state.settings = settingsStore.save({ lastTempo: bpm });
    restartTransport();
  },

  onComposerSwing(amount) {
    applyDraft(setSwingAmount, amount);
    restartTransport();
  },

  onComposerSwingFeel(feel) {
    applyDraft(setSwingFeel, feel);
    restartTransport();
  },

  /** The first Save (AC-19.9.1): the composition joins the library and is the open Pattern. */
  async onComposerSave() {
    const c = state.composer;
    if (!c.draft || c.savedId || !isComplete(c.draft)) return;
    const saved = { ...structuredClone(c.draft), id: patternStore.nextId() };
    if (!(await confirmIfDuplicate(saved, { confirmLabel: 'Keep both' }))) {
      render();
      return;
    }
    patternStore.upsert(saved);
    loadPattern(saved, { owned: true });
    state.composer = { ...state.composer, draft: state.pattern, savedId: saved.id };
    // A Section waiting on this part saves now (AC-19.11.4/4).
    autosaveSection();
    render();
  },

  // --- layers (US-19.11) ---

  /** The Pattern a layer names, as it plays; for the Layers section's names and kinds. */
  patternById(id) {
    return libraryPattern(id);
  },

  /**
   * Add layer: the library itself, with its search and Tag filters, asked for
   * a Pattern (AC-19.11.1/2). The choice lands in `onOpen`.
   */
  onLayerAdd() {
    const c = state.composer;
    if (!c.draft) return;
    if (c.layers.length >= MAX_LAYERS) {
      state.composer = { ...c, notice: `At most ${MAX_LAYERS} layers.` };
      render();
      return;
    }
    state.composer = { ...c, pickingLayer: true, notice: null };
    ui?.showLibrary();
    render();
  },

  /** Leave Add layer without choosing (AC-19.11.1/2). */
  onLayerPickCancel() {
    state.composer = { ...state.composer, pickingLayer: false };
    render();
  },

  /** Every part in order, for the Layers section (AC-19.11.6/5). */
  parts() {
    return parts();
  },

  /** Put the part at `index` of the parts' order on screen (AC-19.11.6). */
  onLayerActivate(index) {
    return activatePart(index);
  },

  /**
   * New layer (AC-19.11.7/1): a blank one-Measure Pattern, saved to the library
   * under a name asked for — pre-filled, as every Composer name is — and put on
   * screen as a part at once, the part it replaces going among the layers. It
   * starts percussive and silent, as a new Pattern in Practice does, in the
   * section's meter, tempo, swing and Key.
   */
  async onLayerNew() {
    const c = state.composer;
    if (!c.draft) return;
    if (c.layers.length >= MAX_LAYERS) {
      state.composer = { ...c, notice: `At most ${MAX_LAYERS} layers.` };
      render();
      return;
    }
    const name = await askNewPatternName(freeName(`${c.draft.name} layer`), uniqueNameValidator(), { message: 'Name the new layer.', confirmLabel: 'Create' });
    if (name === null) {
      render();
      return;
    }
    let fresh = { ...create(name), id: patternStore.nextId(), soundMode: 'melodic', key: c.draft.key ?? 'C', scale: c.draft.scale ?? DEFAULT_SCALE };
    fresh = setTimeSignature(fresh, 0, c.draft.measures[0].timeSignature);
    fresh = underComposition(fresh, c.draft);
    patternStore.upsert(fresh);
    const all = parts();
    const left = { patternId: c.savedId ?? null, muted: false, draft: c.draft, savedId: c.savedId ?? null, instrument: activeInstrument(), ...soundOf({ volume: c.volume }) };
    const layers = all.map((p) => (p.active ? left : { patternId: p.patternId ?? null, muted: p.muted, draft: p.draft, savedId: p.savedId, ...soundOf(p) }));
    // The new part starts on the instrument the Composer was on, at the default volume.
    state.composer = { ...state.composer, draft: fresh, savedId: fresh.id, layers, activeIndex: layers.length, instrument: activeInstrument(), volume: null, recording: false, target: null, selected: null, notice: null, pickingLayer: false };
    adoptOpenPattern(fresh);
    autosaveSection();
    syncTransport();
    render();
  },

  /** Measures on the part on screen, as Practice's Measures row offers them (AC-1.1.9–AC-1.1.12, AC-19.11.7/2). */
  onComposerSelectMeasure(index) {
    const draft = state.composer.draft;
    if (!draft) return;
    state.composer.measureSelection = { id: draft.id ?? null, index };
    render();
  },

  onComposerAddMeasure() {
    const draft = state.composer.draft;
    if (!draft || draft.measures.length >= MAX_MEASURES) return;
    const at = selectedMeasure(draft, state.composer.measureSelection);
    const remap = (m) => (m > at ? m + 1 : m);
    if (at === draft.measures.length - 1) composerMeasureEdit(addMeasure, [], remap, at + 1);
    else composerMeasureEdit(insertMeasure, [at + 1, at], remap, at + 1);
  },

  onComposerAddMeasureBefore() {
    const draft = state.composer.draft;
    if (!draft || draft.measures.length >= MAX_MEASURES) return;
    const at = selectedMeasure(draft, state.composer.measureSelection);
    composerMeasureEdit(insertMeasure, [at, at], (m) => (m >= at ? m + 1 : m), at);
  },

  onComposerRemoveMeasure() {
    const draft = state.composer.draft;
    if (!draft || draft.measures.length <= 1) return;
    const at = selectedMeasure(draft, state.composer.measureSelection);
    composerMeasureEdit(removeMeasure, [at], (m) => (m === at ? null : m > at ? m - 1 : m), null);
  },

  async onComposerMoveMeasure() {
    const draft = state.composer.draft;
    if (!draft || draft.measures.length <= 1) return;
    const count = draft.measures.length;
    const from = selectedMeasure(draft, state.composer.measureSelection);
    const to = await askMoveMeasure(count, from, movedIndex);
    if (to === null || movedIndex(from, to) === from || state.composer.draft !== draft) return;
    const dest = movedIndex(from, to);
    const order = [...Array(count).keys()];
    order.splice(from, 1);
    order.splice(dest, 0, from);
    const newIndexOf = new Map(order.map((oldIndex, newIndex) => [oldIndex, newIndex]));
    composerMeasureEdit(moveMeasure, [from, to], (m) => newIndexOf.get(m) ?? m, dest);
  },

  /** A Measure's Time Signature on the part on screen, the first offering Apply to all (AC-1.1.5, AC-19.11.7/2). */
  async onComposerTimeSignature(measureIndex) {
    const draft = state.composer.draft;
    if (!draft?.measures[measureIndex]) return;
    const options = TIME_SIGNATURES.map((ts) => ({ label: ts, value: ts }));
    options.push({ label: 'Cancel', value: null });
    const chosen = await ask({ message: `Time signature for Measure ${measureIndex + 1}`, options });
    if (chosen === null || chosen === 'null') {
      render();
      return;
    }
    if (measureIndex === 0 && draft.measures.length > 1) {
      const scope = await askApplyToAllMeasures(chosen);
      if (scope === 'cancel') {
        render();
        return;
      }
      if (scope === 'all') {
        applyDraft(setTimeSignatureAll, chosen);
        return;
      }
    }
    applyDraft(setTimeSignature, measureIndex, chosen);
  },

  /**
   * The Composer's metronome toggle (AC-19.6.3): the app's one click setting,
   * switched under the run without the restart Practice's switch makes, so a
   * recording keeps its place (/3).
   */
  /**
   * What the metronome click counts (AC-4.3.7): one app-wide setting. In the
   * Composer it changes under the run, as the click's switch does there
   * (/8); in Practice it restarts the run, as every setting there does.
   */
  onClickValue(value) {
    state.settings = settingsStore.save({ clickValue: value });
    if (state.composer?.mode === 'composer' && state.composer?.draft) {
      transport.setClickValue(value);
      if (state.isPlaying) refreshBackgroundAudio();
    } else {
      restartTransport();
    }
    render();
  },

  onComposerMetronome() {
    state.settings = settingsStore.save({ metronomeEnabled: !state.settings.metronomeEnabled });
    transport.setMetronome(state.settings.metronomeEnabled);
    // What the screen-off handover would play has changed with it (AC-4.1.15/5).
    if (state.isPlaying) refreshBackgroundAudio();
    render();
  },

  /**
   * Octave down or up on the part at `index` of the parts' order (US-19.14).
   * Nothing moves until the question is answered (AC-19.14.2): shift the
   * Pattern itself, which every Section using it then hears, or make a copy
   * that takes the part's place here and leaves the Pattern as it was.
   */
  async onPartOctave(index, direction) {
    const step = direction > 0 ? 1 : -1;
    const way = step > 0 ? 'up' : 'down';
    const before = parts()[index];
    if (!before?.pattern || hasFixedNotes(before.sounds) || octaveShiftRefusal(before.pattern, step)) return;
    const name = before.pattern.name;
    const inLibrary = Boolean(before.id);
    const shipped = inLibrary && !patternStore.findById(before.id);
    const options = [];
    // A shipped Pattern cannot be edited (AC-19.14.2/2); one never saved has no
    // Pattern to keep apart (/3).
    if (!shipped) options.push({ label: inLibrary ? 'Shift this Pattern' : 'Shift', value: 'shift', primary: true });
    if (inLibrary) options.push({ label: 'Make a copy', value: 'copy', primary: shipped });
    options.push({ label: 'Cancel', value: 'cancel' });
    const message = shipped
      ? `Move "${name}" ${way} an octave? It is built in, so the shifted notes need a copy of their own; "${name}" stays as it is.`
      : inLibrary
        ? `Move every note of "${name}" ${way} an octave? Shift this Pattern, which changes it everywhere it is used, or make a copy and keep both.`
        : `Move every note of "${name}" ${way} an octave?`;
    const choice = await ask({ message, options });
    if (choice !== 'shift' && choice !== 'copy') {
      render();
      return;
    }
    let copyName = null;
    if (choice === 'copy') {
      copyName = await askNewPatternName(freeName(`${name} octave ${way}`), uniqueNameValidator(), {
        message: `Name the copy of "${name}" an octave ${way}.`,
        confirmLabel: 'Make a copy',
      });
      if (copyName === null) {
        render();
        return;
      }
    }
    // The prompts were awaited: read the part again, as it is now.
    const part = parts()[index];
    if (!part?.pattern || part.id !== before.id || octaveShiftRefusal(part.pattern, step)) {
      render();
      return;
    }
    const layerIndex = index < state.composer.activeIndex ? index : index - 1;
    const withLayer = (layer) => state.composer.layers.map((l, i) => (i === layerIndex ? layer : l));

    if (choice === 'shift') {
      if (part.active) {
        // Saved with the part when it is complete, as every edit is (AC-19.14.3/2).
        applyDraft(shiftOctave, step);
        return;
      }
      const shifted = shiftOctave(part.pattern, step);
      const layer = state.composer.layers[layerIndex];
      if (layer.draft) {
        if (layer.savedId && isComplete(shifted)) patternStore.upsert(shifted);
        state.composer = { ...state.composer, layers: withLayer({ ...layer, draft: shifted }) };
      } else {
        // The library's own Pattern, as stored rather than as it plays here.
        patternStore.upsert(shiftOctave(patternStore.findById(part.id), step));
        state.composer = { ...state.composer, layers: withLayer({ ...layer }) };
      }
      if (state.pattern?.id && state.pattern.id === part.id) state.pattern = patternStore.findById(part.id) ?? state.pattern;
      syncTransport();
      render();
      return;
    }

    // Make a copy (AC-19.14.4): a Pattern of its own when every syllable has a
    // note, an unsaved composition otherwise (/3); the original is untouched.
    const source = part.active || state.composer.layers[layerIndex].draft ? part.pattern : libraryPattern(part.id);
    const copy = octaveCopy(source, step, copyName);
    const complete = isComplete(copy);
    if (complete) {
      copy.id = patternStore.nextId();
      patternStore.upsert(copy);
    }
    const savedId = complete ? copy.id : null;
    if (part.active) {
      state.composer = { ...state.composer, draft: copy, savedId, recording: false, target: null, selected: null, notice: null };
      if (complete) adoptOpenPattern(copy);
    } else {
      const layer = state.composer.layers[layerIndex];
      // A part that has been on screen keeps a draft; a library layer names its Pattern alone.
      const next = { patternId: savedId, muted: Boolean(layer.muted), savedId, ...soundOf(layer) };
      if (layer.draft || !complete) next.draft = copy;
      state.composer = { ...state.composer, layers: withLayer(next) };
    }
    autosaveSection();
    syncTransport();
    render();
  },

  /** Remove the part at `index` of the parts' order; never the one on screen (AC-19.11.6/5). */
  onLayerRemove(index) {
    const all = parts();
    if (!all[index] || all[index].active) return;
    const layerIndex = index < state.composer.activeIndex ? index : index - 1;
    const next = removeLayer({ ...createSection('', 'x'), layers: state.composer.layers }, layerIndex);
    const activeIndex = index < state.composer.activeIndex ? state.composer.activeIndex - 1 : state.composer.activeIndex;
    state.composer = { ...state.composer, layers: next.layers, activeIndex };
    autosaveSection();
    syncTransport();
    render();
  },

  /** Mute silences a layer and leaves the loop as it was (AC-19.11.1/4); never the part on screen. */
  onLayerMute(index, muted) {
    const all = parts();
    if (!all[index] || all[index].active) return;
    const layerIndex = index < state.composer.activeIndex ? index : index - 1;
    const next = setLayerMuted({ ...createSection('', 'x'), layers: state.composer.layers }, layerIndex, muted);
    state.composer = { ...state.composer, layers: next.layers };
    autosaveSection();
    syncTransport();
    render();
  },

  /**
   * Name the Section in hand (AC-19.11.4/1, AC-19.11.10/2). It is stored at
   * once when every part is in the library, layers or none; otherwise the name
   * is held and the Section stored when the last part is saved (`autosaveSection`).
   */
  async onSectionSave() {
    if (!state.composer.draft || state.composer.section.id) return;
    const taken = (name) =>
      sectionStore.loadAll().some((a) => a.name === name) ? `A Section called "${name}" already exists. Choose another name.` : null;
    let suggestion = state.composer.section.name;
    if (!suggestion) {
      const base = `${state.composer.draft.name} section`;
      suggestion = base;
      for (let n = 2; taken(suggestion); n++) suggestion = `${base} ${n}`;
    }
    const name = await askNewPatternName(suggestion, taken, { message: 'Name the Section.', confirmLabel: 'Save' });
    if (name === null) {
      render();
      return;
    }
    state.composer = { ...state.composer, section: { id: null, name, saved: null } };
    autosaveSection();
    render();
  },

  /** One ZIP, one .mid per layer, each one combined loop long (AC-19.11.5); the composition alone is one file (/4). */
  onSectionExport() {
    const c = state.composer;
    if (!c.draft) return;
    // The files in the parts' order, whichever is on screen (AC-19.11.5/1).
    // Each part with the instrument it sounds with: a part on Drums is written
    // on the drum channel, at the notes it was written with (AC-19.11.5/5).
    const all = parts()
      .filter((p) => p.pattern)
      .map((p) => ({ ...p, instrument: p.sounds }));
    const set = layered(all[0].pattern, all.slice(1), { instrument: all[0].sounds });
    downloadSectionMidi(set, sectionZipFilename(c.section, all[0].pattern), { articulation: exportOptions().articulation });
  },

  /**
   * A new, unnamed Section on the part on screen (AC-19.11.10/3): every layer
   * out, the saved Section left as it is. Asked first only when that would
   * lose layers the library does not hold as a Section, or a layer's unsaved notes.
   */
  async onSectionNew() {
    const c = state.composer;
    if (!c.draft) return;
    const unsavedParts = parts().filter((p) => !p.active && partUnsaved(p));
    const count = c.layers.length;
    let message = null;
    if (unsavedParts.length > 0) {
      message = `${unsavedParts.map((p) => `"${p.draft.name}"`).join(', ')} ${unsavedParts.length === 1 ? 'holds' : 'hold'} work the library does not. Start a new Section and lose it?`;
    } else if (!c.section.id && count > 0) {
      message = `${count === 1 ? 'The layer here was' : `The ${count} layers here were`} never saved as a Section. Start a new Section and take ${count === 1 ? 'it' : 'them'} out?`;
    }
    if (message && !(await confirm(message, { confirmLabel: 'New section', cancelLabel: 'Keep these layers' }))) {
      render();
      return;
    }
    state.composer = { ...state.composer, ...noLayers() };
    syncTransport();
    render();
  },

  /**
   * Add the part on screen to a saved Section, as its last layer, and open
   * that Section with the part still on screen (AC-19.11.10/4). A Section that
   * already holds it, is full, or whose loop it does not fit refuses (/5).
   */
  async onSectionAddTo() {
    if (!state.composer.draft || addToSectionRefusal(state.composer, sectionStore.loadAll())) return;
    const choice = await ask({
      message: `Add "${state.composer.draft.name}" to which Section?`,
      options: [...sectionStore.loadAll().map((s) => ({ label: s.name, value: s.id })), { label: 'Cancel', value: null }],
    });
    const section = choice ? sectionStore.findById(choice) : null;
    const c = state.composer;
    if (!section || !c.draft || addToSectionRefusal(c, sectionStore.loadAll())) {
      render();
      return;
    }
    const own = [section.compositionId, ...section.layers.map((l) => l.patternId)].map((id) => libraryPattern(id)).filter(Boolean);
    const notice = joinRefusal(section, own, c.draft, c.savedId);
    if (notice) {
      state.composer = { ...c, notice };
      render();
      return;
    }
    // It joins with the instrument and volume it has on screen (AC-19.12.4).
    const joined = addLayer(section, c.savedId, { instrument: c.instrument, volume: c.volume });
    const saved = sectionStore.upsert({ ...joined, active: joined.layers.length });
    state.composer = { ...state.composer, notice: null, ...partsOf(saved) };
    ensureSamplesLoaded();
    refreshSections();
    syncTransport();
    render();
  },

  /** Open a Section: its composition into the Composer, then its layers (AC-19.11.4/2). */
  async onSectionLoad(id) {
    const section = sectionStore.findById(id);
    if (!section) return;
    // The part that was on screen opens on screen again (AC-19.11.6/6).
    const ids = [section.compositionId, ...section.layers.map((l) => l.patternId)];
    const active = Math.min(Math.max(0, section.active ?? 0), ids.length - 1);
    const composition = patternStore.findById(ids[active]);
    if (!composition) {
      state.composer = { ...state.composer, notice: `"${section.name}" can't be opened: the part it was open on is no longer in the library.` };
      render();
      return;
    }
    if (state.composer.savedId === composition.id && state.composer.draft) {
      state.composer = { ...state.composer, ...partsOf(section) };
      syncTransport();
      render();
      return;
    }
    await openInComposer(composition, true, { editOwned: true, section });
  },

  /** The saved Sections with their parts' names, for the library pane (AC-19.11.9/1). */
  sectionList() {
    return sectionList();
  },

  // --- Arrange (US-20.1) ---

  /** What the transport is handed for pass `loop` of the sequence (US-20.2); the screen-off render and the tests read it too. */
  arrangePlayingAt(loop) {
    return arrangeAt(loop)?.playing ?? null;
  },

  /** The Arrangement on screen, every entry named, for the panel (ui/arrange.js). */
  arrangeView() {
    return arrangeView();
  },

  /** Every saved Arrangement with the length of its sequence, for the library's first group (AC-20.1.5/1). */
  arrangementList() {
    return arrangementStore
      .loadAll()
      .map((a) => ({ id: a.id, name: a.name, entries: a.entries.length }))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  },

  /** Add from library (AC-20.1.2/1): the library, opened to choose from; pressed again, the choosing ends. */
  onArrangeAdd() {
    const picking = !state.arrange.picking;
    state.arrange = { ...state.arrange, picking };
    if (picking) ui?.showLibrary();
    render();
  },

  /** A palette entry tapped: laid at the end of the sequence, named after it, once (AC-20.1.3/1). */
  onArrangeLay(index) {
    const item = state.arrange.arrangement.palette[index];
    if (!item) return;
    const named = arrangementItem(item);
    if (named.missing) return;
    // The first entry laid gives the Arrangement its tempo (AC-20.2.3/1).
    applyArrangement((a) => addArrangementEntry(a.tempo === undefined ? setArrangementTempo(a, itemQuarterTempo(item)) : a, item.kind, item.id, named.name));
  },

  onArrangePaletteRemove(index) {
    if (!state.arrange.arrangement.palette[index]) return;
    applyArrangement(removeFromPalette, index);
  },

  /**
   * Edit a palette entry (AC-20.1.2/4): always the Composer. A Section opens
   * as itself; a Pattern as the Composer opens any Pattern from the library.
   * The Arrangement stays as it is, to come back to (AC-20.1.1/2).
   */
  async onArrangeEdit(index) {
    const item = state.arrange.arrangement.palette[index];
    if (!item || item.kind === 'chain' || arrangementItem(item).missing) return;
    if (state.isPlaying) transport.stop();
    state.arrange = { ...state.arrange, picking: false };
    if (item.kind === 'section') {
      state.composer = { ...state.composer, mode: 'practice' };
      await handlers.onOpenSection(item.id);
      return;
    }
    const owned = patternStore.findById(item.id);
    const pattern = owned ?? structuredClone(overlayStore.applyPlaybackTo(overlayStore.applyTo(seedStore.findById(item.id))));
    state.composer = { ...state.composer, mode: 'composer', recording: false, target: null, selected: null };
    ensureSamplesLoaded();
    refreshSections();
    void midiInput.request();
    render();
    const opened = await openInComposer(pattern, Boolean(owned), { editOwned: true });
    // Nothing opened and nothing already there: back where the Edit was pressed.
    if (!opened && !state.composer.draft) state.composer = { ...state.composer, mode: 'arrange' };
    render();
  },

  onArrangeEntryName(index, name) {
    if (!state.arrange.arrangement.entries[index]) return;
    applyArrangement(setArrangementEntryName, index, name);
  },

  onArrangeEntryRepeats(index, repeats) {
    if (!state.arrange.arrangement.entries[index]) return;
    applyArrangement(setArrangementRepeats, index, repeats);
  },

  onArrangeEntryMove(index, direction) {
    if (!state.arrange.arrangement.entries[index]) return;
    applyArrangement(moveArrangementEntry, index, direction);
  },

  onArrangeEntryRemove(index) {
    if (!state.arrange.arrangement.entries[index]) return;
    applyArrangement(removeArrangementEntry, index);
  },

  /**
   * The Arrangement's tempo (AC-20.2.3): its own, stored with it, and nothing
   * it is made of is touched. Playing, the sequence starts again from its
   * first entry at the new tempo, as a tempo change restarts a Pattern (/4).
   */
  onArrangeTempo(bpm) {
    const next = setArrangementTempo(state.arrange.arrangement, bpm);
    state.arrange = { ...state.arrange, arrangement: next.id ? arrangementStore.upsert(next) : next };
    if (state.isPlaying && arranging()) {
      state.loop = 0;
      refreshBackgroundAudio();
      void transport.restart(scheduled(), state.settings);
    }
    render();
  },

  /**
   * One multi-track MIDI file of the sequence once through (AC-20.3.1): the
   * very passes Play is handed, in order, so the file is what is heard.
   */
  onArrangeExport() {
    playablesMemo = { arrangement: null, list: [] };
    const total = arrangePasses();
    if (total < 1) return;
    const passes = Array.from({ length: total }, (_, loop) => arrangeAt(loop).playing);
    downloadArrangementMidi(passes, state.arrange.arrangement, { articulation: exportOptions().articulation });
  },

  /** Save under a name, unique among Arrangements (AC-20.1.4/1). From then on it saves itself (/2). */
  async onArrangeSave() {
    const current = state.arrange.arrangement;
    if (current.id || current.entries.length === 0) return;
    const taken = (n) => arrangementStore.loadAll().some((a) => a.name.trim().toLowerCase() === n.trim().toLowerCase());
    let suggestion = 'My arrangement';
    for (let n = 2; taken(suggestion); n++) suggestion = `My arrangement ${n}`;
    const name = await askNewPatternName(suggestion, (n) => (taken(n) ? `An Arrangement called "${n}" already exists. Choose another name.` : null), {
      message: 'Name this Arrangement.',
      confirmLabel: 'Save',
    });
    if (name === null) {
      render();
      return;
    }
    // The prompt was awaited: save the Arrangement as it is now.
    state.arrange = { ...state.arrange, arrangement: arrangementStore.upsert({ ...state.arrange.arrangement, name }) };
    render();
  },

  async onArrangeRename() {
    const current = state.arrange.arrangement;
    if (!current.id) return;
    const taken = (n) => arrangementStore.loadAll().some((a) => a.id !== current.id && a.name.trim().toLowerCase() === n.trim().toLowerCase());
    const name = await askNewPatternName(current.name, (n) => (taken(n) ? `An Arrangement called "${n}" already exists. Choose another name.` : null), {
      message: 'Rename this Arrangement.',
      confirmLabel: 'Rename',
    });
    if (name === null || state.arrange.arrangement.id !== current.id) {
      render();
      return;
    }
    state.arrange = { ...state.arrange, arrangement: arrangementStore.rename(current.id, name) };
    render();
  },

  async onArrangeDelete() {
    const current = state.arrange.arrangement;
    if (!current.id) return;
    const proceed = await confirm(`Delete the Arrangement "${current.name}" permanently? What it is made of stays in the library.`, { confirmLabel: 'Delete' });
    if (!proceed || state.arrange.arrangement.id !== current.id) {
      render();
      return;
    }
    if (state.isPlaying && arranging()) transport.stop();
    arrangementStore.remove(current.id);
    state.arrange = { arrangement: createArrangement(), picking: false };
    render();
  },

  /** A fresh, empty Arrangement, asking first when one never saved would be lost (AC-20.1.4/4). */
  async onArrangeNew() {
    if (arrangementUnsaved()) {
      const ok = await confirm('Start a new Arrangement? The one here has not been saved and will be lost.', { confirmLabel: 'Discard and start new', cancelLabel: 'Keep it' });
      if (!ok) {
        render();
        return;
      }
    }
    if (state.isPlaying && arranging()) transport.stop();
    state.arrange = { arrangement: createArrangement(), picking: false };
    render();
  },

  /** Open a saved Arrangement from the library, in Arrange (AC-20.1.5/3). */
  async onOpenArrangement(id) {
    if (isPracticeGoal(state.settings.goal)) return;
    const saved = arrangementStore.findById(id);
    if (!saved) return;
    if (state.arrange.arrangement.id !== id && arrangementUnsaved()) {
      const ok = await confirm(`Open "${saved.name}"? The Arrangement here has not been saved and will be lost.`, { confirmLabel: 'Discard and open', cancelLabel: 'Keep it' });
      if (!ok) {
        render();
        return;
      }
    }
    if (state.composer.mode !== 'arrange') await handlers.onComposerMode('arrange');
    if (state.composer.mode !== 'arrange') return;
    if (state.isPlaying && arranging()) transport.stop();
    state.arrange = { arrangement: structuredClone(saved), picking: false };
    ui?.hideLibrary();
    render();
  },

  /** The library groups folded away (AC-5.1.8/3). */
  libraryFolded() {
    return state.settings.libraryFolded ?? [];
  },

  /** Fold a library group away, or open it again; remembered (AC-5.1.8/2, /3). */
  onLibraryFold(group) {
    const folded = state.settings.libraryFolded ?? [];
    const next = folded.includes(group) ? folded.filter((g) => g !== group) : [...folded, group];
    state.settings = settingsStore.save({ libraryFolded: next });
    render();
  },

  /**
   * Open the Composer on a Section from anywhere (AC-19.11.9/2, /3): the
   * mode switched without the entry prompt, then the Section loaded, which
   * asks first when unsaved work would be lost.
   */
  async onOpenSection(id) {
    if (isPracticeGoal(state.settings.goal)) return;
    if (!sectionStore.findById(id)) return;
    // In Arrange the library fills the palette (AC-20.1.2/1).
    if (state.composer.mode === 'arrange') {
      addToArrangement('section', id);
      return;
    }
    if (state.composer.mode !== 'composer') {
      if (state.isPlaying) transport.stop();
      state.composer = { ...state.composer, mode: 'composer', recording: false, target: null, selected: null };
      ensureSamplesLoaded();
      refreshSections();
      void midiInput.request();
      render();
    }
    await handlers.onSectionLoad(id);
    ui?.hideLibrary();
    render();
  },

  async onSectionRename(id) {
    const section = sectionStore.findById(id);
    if (!section) return;
    const name = await askNewPatternName(section.name, (n) =>
      sectionStore.loadAll().some((a) => a.name === n && a.id !== id) ? `A Section called "${n}" already exists. Choose another name.` : null
    );
    if (name === null) {
      render();
      return;
    }
    sectionStore.rename(id, name);
    if (state.composer.section.id === id) state.composer = { ...state.composer, section: { ...state.composer.section, name } };
    refreshSections();
    render();
  },

  async onSectionDelete(id) {
    const section = sectionStore.findById(id);
    if (!section) return;
    if (await refusedByArrangement('section', id, `The Section "${section.name}"`)) return;
    // Only the Section goes: its parts are library Patterns, deleted as Patterns are (AC-19.11.4/3).
    const proceed = await confirm(`Delete the Section "${section.name}" permanently? Its parts stay in the library — only the Section is deleted.`, { confirmLabel: 'Delete section', cancelLabel: 'Keep it' });
    if (!proceed) {
      render();
      return;
    }
    sectionStore.remove(id);
    if (state.composer.section.id === id) state.composer = { ...state.composer, section: { id: null, name: '', saved: null } };
    refreshSections();
    render();
  },

  // --- library ---

  /**
   * A new Pattern is in the library the moment it exists — there is no save or
   * publish step (AC-7.1.2). It is named "New Pattern" by default so it can be
   * renamed immediately rather than demanding a name up front (AC-7.1.1).
   */
  onNewPattern() {
    const pattern = { ...create('New Pattern'), id: patternStore.nextId() };
    patternStore.upsert(pattern);
    loadPattern(pattern, { owned: true });
    return pattern;
  },

  /**
   * Renaming. An empty name reverts to the last valid one rather than being
   * stored — a nameless Pattern is unfindable (AC-7.1.1).
   */
  onRename(name) {
    const trimmed = String(name).trim();
    if (!trimmed) {
      render();
      return state.pattern.name;
    }
    state.pattern = { ...state.pattern, name: trimmed };
    if (state.isOwned) patternStore.upsert(state.pattern);
    render();
    return trimmed;
  },

  onUndo() {
    undo();
  },

  /** The Purchases dialog, store build only (AC-17.1.8). */
  onPurchases() {
    if (!billing.adapter?.hasStore) return;
    showPurchases({
      getEntitlement: () => state.store.entitlement,
      products: billing.products ?? { monthly: null, lifetime: null },
      onBuyLifetime: async () => {
        const result = await billing.adapter.purchase('lifetime');
        await refreshEntitlement();
        return result;
      },
      onManage: () => billing.adapter.manageSubscriptions(),
      onRestore: async () => {
        await billing.adapter.restore();
        return refreshEntitlement();
      },
    });
  },

  /** Narrows the already-filtered list rather than replacing the filter (AC-6.1.6, AC-6.1.8). */
  onRatingFilter(minRating) {
    state.view = { ...state.view, minRating: minRating === UNRATED ? UNRATED : Number(minRating) || 0 };
    render();
  },

  onSearch(query) {
    state.view = { ...state.view, query };
    render();
  },

  /** Tags accumulate: each one narrows the list further (AC-5.3.9). */
  onTagFilter(tag) {
    state.view = { ...state.view, tags: toggleTag(state.view, tag) };
    render();
  },

  onClearTags() {
    state.view = { ...state.view, tags: [] };
    render();
  },

  /** A type pill (AC-5.7.1/2): a type added to the choice or taken from it, and All — `null` — clearing it. */
  onTypeFilter(type) {
    state.view = { ...state.view, types: toggleType(state.view.types, type) };
    render();
  },

  /**
   * Every saved Chain with the Pattern it plays over, for the library's Chains
   * group (AC-5.7.2). None in the Composer: a Chain opens into Practice's
   * Compose group, and the Composer's library is for what it can open.
   */
  chainList() {
    if (state.composer.mode === 'composer') return [];
    return chainStore
      .loadAll()
      .map((c) => ({ id: c.id, name: c.name, patternId: c.sections?.[0]?.patternId ?? null }))
      .map((c) => ({ ...c, patternName: (c.patternId && libraryPattern(c.patternId)?.name) || 'Missing Pattern' }))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  },

  /** Open a Chain from the library (AC-5.7.2/3): its Pattern, with the Chain loaded in the Compose group. */
  onOpenChain(id) {
    const chain = chainStore.findById(id);
    const patternId = chain?.sections?.[0]?.patternId;
    if (!patternId || state.composer.mode === 'composer') return;
    // In Arrange the library fills the palette (AC-20.1.2/1).
    if (state.composer.mode === 'arrange') {
      addToArrangement('chain', id);
      return;
    }
    if (state.pattern.id !== patternId) {
      const owned = Boolean(patternStore.findById(patternId));
      if (!owned && !seedStore.findById(patternId)) return;
      handlers.onOpen(patternId, owned);
    }
    if (state.pattern.id !== patternId) return;
    handlers.onChainLoad(id);
    state.workbenchTab = 'compose';
    ui?.hideLibrary();
    render();
  },

  onOpen(id, owned) {
    const pattern = owned
      ? patternStore.findById(id)
      : overlayStore.applyPlaybackTo(overlayStore.applyTo(seedStore.findById(id)));
    if (!pattern) return;
    // In Arrange the library fills the palette (AC-20.1.2/1).
    if (state.composer.mode === 'arrange') {
      addToArrangement('pattern', id);
      return;
    }
    // Add layer asked the library for a Pattern: it becomes a layer (AC-19.11.1/2).
    if (state.composer.mode === 'composer' && state.composer.pickingLayer) {
      addLayerById(id);
      return;
    }
    // In the Composer the library opens into the Composer (AC-19.1.2/2).
    if (state.composer.mode === 'composer') {
      void openInComposer(owned ? pattern : structuredClone(pattern), owned);
      return;
    }
    loadPattern(owned ? pattern : structuredClone(pattern), { owned });
  },

  /**
   * Rating works on shipped and owned Patterns alike. A shipped Pattern is
   * frozen, so its rating goes to the overlay store rather than onto the
   * Pattern (FR-007).
   */
  onRate(id, rating) {
    const owned = patternStore.findById(id);
    if (owned) patternStore.upsert({ ...owned, rating });
    else overlayStore.setRating(id, rating);

    if (state.pattern.id === id) state.pattern = { ...state.pattern, rating };
    render();
  },

  /**
   * Adding a Tag works on any Pattern, built-in included. On a built-in one it
   * goes to the overlay store, alongside — not replacing — the Pattern's own
   * Tags.
   */
  onAddTag(id, tag) {
    const name = String(tag).trim();
    if (!name) return;

    const owned = patternStore.findById(id);
    const existing = owned ? (owned.tags ?? []) : overlayStore.addedTagsFor(id);
    const builtIn = owned ? [] : (seedStore.findById(id)?.tags ?? []);

    // De-duplicate case-insensitively against both kinds: re-adding a Tag the
    // Pattern already carries should be a no-op, not a second copy.
    const taken = [...existing, ...builtIn].some(
      (t) => String(t).toLowerCase() === name.toLowerCase()
    );
    if (taken) return;
    // The limits on the musician's own Tags (AC-5.3.11); the prompt says why first.
    if (tagRefusal(existing, name)) return;

    const next = [...existing, name];
    if (owned) patternStore.upsert({ ...owned, tags: next });
    else overlayStore.setAddedTags(id, next);

    if (state.pattern.id === id && owned) state.pattern = { ...state.pattern, tags: next };
    render();
  },

  async onAddTagPrompt(id) {
    const own = () => {
      const owned = patternStore.findById(id);
      return owned ? (owned.tags ?? []) : overlayStore.addedTagsFor(id);
    };
    const refuse = (message) => ask({ message, options: [{ label: 'OK', value: true, primary: true }] });
    // Full already: say so rather than asking for a Tag that would be refused (AC-5.3.11/1).
    const full = tagRefusal(own(), '');
    if (full) {
      await refuse(full);
      return;
    }
    const name = await askForText({
      message: 'Add a tag',
      placeholder: 'e.g. warmup',
      confirmLabel: 'Add',
    });
    if (!name) return;
    const why = tagRefusal(own(), name);
    if (why) {
      await refuse(why);
      return;
    }
    handlers.onAddTag(id, name);
  },

  /**
   * Only the musician's own Tags can be removed. A built-in Pattern's own Tags
   * describe what it is and are not theirs to delete — the UI gives them no
   * removal control, and this refuses even if something calls it directly.
   */
  onRemoveTag(id, tag) {
    const owned = patternStore.findById(id);

    if (owned) {
      const tags = (owned.tags ?? []).filter(
        (t) => String(t).toLowerCase() !== String(tag).toLowerCase()
      );
      patternStore.upsert({ ...owned, tags });
      if (state.pattern.id === id) state.pattern = { ...state.pattern, tags };
      render();
      return;
    }

    const builtIn = seedStore.findById(id)?.tags ?? [];
    if (builtIn.some((t) => String(t).toLowerCase() === String(tag).toLowerCase())) return;

    overlayStore.setAddedTags(
      id,
      overlayStore.addedTagsFor(id).filter(
        (t) => String(t).toLowerCase() !== String(tag).toLowerCase()
      )
    );
    render();
  },

  // --- whole-Pattern operations ---

  /**
   * An explicit copy under a new name. This is the second of the two moments a
   * duplicate warning may fire — the other is the forced-naming prompt on a
   * built-in Pattern. Duplicates that emerge from ongoing edits surface only in
   * the standing view, because auto-save has no discrete moment to interrupt.
   */
  async onMakeCopy() {
    // Make Copy applies only to a Pattern you already own. Editing a built-in
    // one goes through the forced-naming flow instead (AC-7.4.6).
    if (!state.isOwned) return null;

    let suggestion = `${state.pattern.name} copy`;
    for (;;) {
      const name = await askNewPatternName(suggestion, uniqueNameValidator());
      if (name === null) return null;

      const copy = { ...structuredClone(state.pattern), id: patternStore.nextId(), name, rating: 0 };

      // Declining returns to the naming prompt rather than cancelling the copy
      // outright (AC-11.1.3).
      if (!(await confirmIfDuplicate(copy, { confirmLabel: 'Keep both' }))) {
        suggestion = name;
        continue;
      }

      patternStore.upsert(copy);
      loadPattern(copy, { owned: true });
      return copy;
    }
  },

  /**
   * The standing possible-duplicates view. AC-11.1.4 … AC-11.1.6.
   *
   * `groups` is a function rather than a value so the view repaints from the store after
   * each removal instead of from a snapshot taken when it opened.
   */
  async onShowDuplicates() {
    const ownedIds = () => new Set(patternStore.loadAll().map((p) => p.id));
    await showDuplicates({
      groups: () => duplicateGroups([...seedStore.loadAll(), ...patternStore.loadAll()]),
      isOwned: (id) => ownedIds().has(id),
      onRemove: async (pattern, survivors) => {
        const proceed = await confirm(
          `Delete "${pattern.name}" permanently? "${survivors[0].name}" will remain.`,
          { confirmLabel: 'Delete', cancelLabel: 'Cancel' }
        );
        if (!proceed) return false;

        patternStore.remove(pattern.id);
        localMetaStore.forget(pattern.id);

        // Deleting the Pattern you have open lands you on its surviving twin — the same
        // music you were comparing, and never an editor showing something that is gone
        // (AC-11.1.6).
        if (state.pattern.id === pattern.id) {
          const twin = survivors[0];
          const owned = patternStore.findById(twin.id);
          loadPattern(owned ?? structuredClone(twin), { owned: Boolean(owned) });
        } else {
          render();
        }
        return true;
      },
    });
  },

  async onDelete() {
    if (!state.isOwned) return; // built-in Patterns are never deletable
    // A Pattern an Arrangement uses stays until the Arrangement lets it go (AC-20.1.4/5).
    if (await refusedByArrangement('pattern', state.pattern.id, `"${state.pattern.name}"`)) return;
    // A Pattern a Chain plays over stays until the Chain is gone (AC-18.1.4/5).
    const chains = chainStore.referencingPattern(state.pattern.id);
    if (chains.length > 0) {
      await confirm(
        `"${state.pattern.name}" can't be deleted: the Chain${chains.length > 1 ? 's' : ''} ${chains
          .map((n) => `"${n}"`)
          .join(', ')} play${chains.length > 1 ? '' : 's'} over it. Delete the Chain first, in Compose.`,
        { confirmLabel: 'OK', cancelLabel: 'Close' }
      );
      return;
    }
    // A Pattern a Section uses, as composition or layer, stays too (AC-19.11.4/5).
    const sections = sectionStore.referencingPattern(state.pattern.id);
    if (sections.length > 0) {
      await confirm(
        `"${state.pattern.name}" can't be deleted: the Section${sections.length > 1 ? 's' : ''} ${sections
          .map((n) => `"${n}"`)
          .join(', ')} use${sections.length > 1 ? '' : 's'} it. Delete the Section first, in the Composer's Layers.`,
        { confirmLabel: 'OK', cancelLabel: 'Close' }
      );
      return;
    }
    const proceed = await confirm(`Delete "${state.pattern.name}" permanently?`, {
      confirmLabel: 'Delete',
    });
    if (!proceed) return;

    const id = state.pattern.id;
    patternStore.remove(id);
    localMetaStore.forget(id); // its bookkeeping goes with it
    const remaining = patternStore.loadAll();
    const next = remaining[0] ?? structuredClone(seedStore.loadAll()[0]);
    loadPattern(next, { owned: remaining.length > 0 });
  },

  async onAppendPrompt() {
    // Only offer Patterns that actually fit: appending one that would push past
    // the cap can only ever fail, so it does not belong in the picker
    // (AC-8.1.2, AC-8.1.6). The room left shrinks as the Pattern grows.
    const room = MAX_MEASURES - state.pattern.measures.length;
    const entries = libraryEntries().filter((e) => e.pattern.measures.length <= room);

    if (entries.length === 0) {
      await confirm('No Pattern is short enough to append without exceeding six Measures.', {
        confirmLabel: 'OK',
        cancelLabel: 'Dismiss',
      });
      return;
    }

    // Every fitting Pattern is offered; the dialog scrolls rather than
    // truncating, so a Pattern that fits is never silently missing.
    const options = entries.map((e) => ({ label: e.pattern.name, value: e.pattern.id }));
    options.push({ label: 'Cancel', value: null });

    const id = await ask({ message: 'Append which Pattern?', options });
    if (!id || id === 'null') return;
    if (!(await guardShipped())) return;

    const other = entries.find((e) => e.pattern.id === id);
    if (!other) return;
    try {
      apply(append, other.pattern);
    } catch (err) {
      await confirm(err.message, { confirmLabel: 'OK', cancelLabel: 'Dismiss' });
    }
  },
  /* --- Vary a loop (US-10.4) ---------------------------------------------- */

  /**
   * Open the Add variation dialog over the open Pattern, or over the Composer's
   * draft (AC-10.4.8/1). The original is the first Measures up to the length
   * remembered for this Pattern, or the whole Pattern (AC-10.4.2/1).
   */
  onAddVariation(returnTo = null) {
    if (state.variation) return;
    const src = variationSource();
    state.variation = {
      phraseLength: phraseLengthOf(src, composerActive() ? null : (localMetaStore.forPattern(state.pattern.id)?.phraseLength ?? null)),
      stack: [],
      candidate: null,
      dropped: [],
      stages: [],
      noDice: new Set(),
      startedPlay: false,
      paused: false,
    };
    openVariationDialog(variationModel(), variationHandlers, returnTo ?? document.activeElement);
    // A stopped transport starts on opening, so the original is heard before
    // anything is built and the candidate from its first pass (AC-10.4.4/4).
    if (!state.isPlaying) {
      state.variation.startedPlay = true;
      void handlers.onPlay();
    } else {
      render();
    }
  },

  onComposerAddVariation(returnTo = null) {
    handlers.onAddVariation(returnTo);
  },


  async onDuplicate() {
    if (!(await guardShipped())) return;
    try {
      apply(duplicate);
    } catch (err) {
      await confirm(err.message, { confirmLabel: 'OK', cancelLabel: 'Dismiss' });
    }
  },

  /** Mark a Melody control No dice, or unmark it (AC-2.14.3). Changes nothing else. */
  onNoDice(id) {
    if (state.noDice.has(id)) state.noDice.delete(id);
    else state.noDice.add(id);
    render();
  },

  /**
   * Roll the dice (US-2.14): every Melody control not marked No dice re-picked
   * at random, as one edit — one history entry, one auto-save, and on a shipped
   * Pattern the naming prompt first (AC-2.14.1/4). The dice are rolled here;
   * `core/dice.js` takes the numbers (research.md D-021). The Fill and
   * Progression rolls draw from what their cycles step through (AC-2.14.2/4,
   * /6), and a rolled fill or progression restarts its cycle as a chosen one
   * does (AC-2.14.1/6).
   */
  async onRollDice() {
    const noDice = [...state.noDice];
    if (!canRoll(state.pattern, noDice)) return;
    if (!(await guardShipped())) return;
    const { pattern, rolled } = rollMelody(state.pattern, {
      noDice,
      random: Math.random,
      fills: fillOrder().map((i) => ARPEGGIOS[i].id),
      progressions: progressionOrder().map((i) => PROGRESSIONS[i].id),
    });
    if (rolled.progression !== undefined && state.progressionCycle.on) {
      state.progressionCycle = { on: true, start: PROGRESSIONS.findIndex((p) => p.id === rolled.progression), baseLoop: state.isPlaying ? state.loop : 0 };
    }
    if (rolled.fill !== undefined && state.fillCycle.on) {
      state.fillCycle = { on: true, start: ARPEGGIOS.findIndex((a) => a.id === rolled.fill), baseLoop: state.isPlaying ? state.loop : 0 };
    }
    apply(() => pattern);
  },

  /** Condense to the fewest Measures that hold the same events (US-10.2). Lands as Double Length does. */
  async onCondense() {
    if (!canCondense(state.pattern)) return;
    // Mixed meters are regrouped into a Time Signature the Composer picks,
    // from those that fit, 4/4 first — or halved as written when their
    // Measures pair up by meter (AC-10.2.6/1).
    const targets = condenseTargets(state.pattern);
    let target;
    if (targets.length > 0) {
      const options = targets.map((ts) => ({ label: ts, value: ts }));
      if (canHalve(state.pattern)) options.push({ label: 'Keep each Measure’s meter', value: AS_WRITTEN });
      options.push({ label: 'Cancel', value: null });
      target = await ask({ message: 'Condense into which time signature?', options });
      if (target === null || target === 'null') return;
      if (target === AS_WRITTEN) target = undefined;
    }
    if (!(await guardShipped())) return;
    apply(condense, target);
  },

  onExportMidi() {
    downloadMidi(state.pattern, exportOptions());
  },

  /** Staccato | Legato (AC-12.5.1): one setting for every MIDI export, remembered. */
  onMidiArticulation(articulation) {
    state.settings = settingsStore.save({ midiArticulation: normaliseArticulation(articulation) });
    render();
  },

  /** Every store to one file (AC-7.6.1). Changes nothing in the app. */
  onBackupLibrary() {
    const createdAt = new Date().toISOString();
    downloadBackup(backupStore.backupText(createdAt), backupFilename(createdAt));
  },

  /**
   * Replace the whole library with a backup's (AC-7.6.2). The file is checked
   * before the musician is asked, so a file that cannot be restored is refused
   * with its reason and nothing written (AC-7.6.3). Once restored, the app
   * reopens, so every view, setting and goal comes from the restored stores
   * rather than from this session's state.
   */
  async onRestoreLibrary(file) {
    const text = await file.text();
    const checked = backupStore.checkBackup(text);
    if (!checked.ok) {
      await ask({ message: checked.error, options: [{ label: 'OK', value: true, primary: true }] });
      return;
    }
    const replace = await confirm(
      'Restore this backup? It replaces everything in the app — your Patterns, Chains, ratings, Tags, Keeps and settings — with what the file holds. What is here now and not in the file will be lost.',
      { confirmLabel: 'Replace library' }
    );
    if (!replace) return;
    backupStore.restoreBackup(text);
    location.reload();
  },

  /**
   * Hand the Contributor a pre-filled GitHub issue for this Pattern (AC-13.1.1).
   *
   * The submission is recorded when the link is *followed*, not when Submit is
   * pressed: a Pattern marked as submitted that was only looked at would exclude
   * itself from the next bulk run (AC-13.1.4) and quietly never be sent.
   */
  onSubmit() {
    return handlers.onSubmitPatterns([state.pattern], {
      summary: `Submitting "${state.pattern.name}" for the shared library. Review it on GitHub and click "Submit new issue".`,
    });
  },

  /**
   * Every one of the Contributor's own Patterns that is not already submitted and
   * untouched since, batched into one issue (AC-13.1.2, AC-13.1.4).
   */
  async onSubmitAll() {
    const pending = selectForBulk(patternStore.loadAll(), localMetaStore.forPattern);

    if (pending.length === 0) {
      await confirm(
        'Nothing to submit — every Pattern you have made has already been submitted, unchanged since.',
        { confirmLabel: 'OK', cancelLabel: 'Dismiss' }
      );
      return;
    }

    const noun = pending.length === 1 ? 'Pattern' : 'Patterns';
    await handlers.onSubmitPatterns(pending, {
      summary: `Submitting ${pending.length} ${noun} for the shared library: ${pending
        .map((p) => p.name)
        .join(', ')}.`,
      // A standing backup, whether or not the body fitted in the URL (AC-13.1.2):
      // these Patterns exist in this browser and nowhere else.
      copyFirst: true,
    });
  },

  async onSubmitPatterns(patterns, { summary, copyFirst = false } = {}) {
    const submission = await buildSubmission(patterns);
    if (copyFirst) await copyToClipboard(submission.body);

    await showSubmission({
      submission,
      summary,
      onOpened() {
        const submittedAt = nowIso();
        for (const p of patterns) {
          if (!p.id) continue;
          localMetaStore.update(p.id, { submittedAt, submittedDigest: submissionDigest(p) });
        }
      },
    });
    return submission;
  },

  /** Prev/Next follow the filtered, sorted order on screen (US-5.5). */
  onNavigate(direction) {
    const { previous, next } = neighbours(libraryEntries(), navigationView());
    const target = direction === 'previous' ? previous : next;
    if (target) handlers.onOpen(target.pattern.id, target.owned);
  },
};

/**
 * The transport reports position from its own scheduled queue, so the cursor
 * cannot drift from the audio (Principle III).
 */
const transport = createTransport({
  // Dispatched per note rather than bound once, so the Composer's instrument
  // switch changes the voice from the next event (AC-19.6.1/3).
  playMelodic(ctx, destination, event, when) {
    // Every part sounds with its own instrument, at its own volume (AC-19.11.2/2).
    soundMelodic(ctx, destination, event, when);
  },
  playUnpitched: soundUnpitched,
  gainOf,
  // In the Composer the cursor stands on every Slot, silent ones too (AC-19.6.4).
  everySlot: composerActive,
  onPosition(position) {
    // Under layers the cursor is the composition's (AC-19.11.2/5): a layer's
    // event moves nothing on screen.
    if (position.composition === false) return;
    // The staff follows the notes, as it did (AC-19.11.8/2): a silent Slot is
    // the composing grid's to mark.
    if (position.silent && (state.settings.composerView ?? 'grid') === 'score') return;
    // The first sounding event of a pass is the boundary as it is HEARD.
    // `onLoop` below fires when the pass is scheduled, up to the lookahead
    // before it sounds — and the views draw what is sounding, so a full render
    // there still shows the pass before. Rendering in full here as well is
    // what puts the picker, the note bands, the chord strip and the score on
    // the new fill or progression the moment it is heard, rather than a
    // whole pass later at the next boundary (AC-2.7.2/4, AC-2.10.2/4).
    const crossed = position.loop !== state.transportPosition?.loop;
    state.transportPosition = position;
    // The cursor moving within a pass — see `render`.
    render('cursor');
    // At a pass boundary the full render follows a frame later: the highlight is
    // painted the moment its note sounds, and the rest of the views catch up on
    // the next frame rather than holding the highlight back (AC-4.1.2).
    if (crossed) deferFullRender();
  },
  onLoop(loop) {
    // In Arrange every pass is handed over here, at the boundary and before
    // the transport takes its next Pattern: the entry in force, on its own
    // pass (AC-20.2.1/1).
    if (arranging()) {
      state.loop = loop;
      transport.update(playingAt(loop), state.settings);
      render();
      return;
    }
    const previousFill = fillIdAt(state.loop);
    const previousProgression = progressionIdAt(state.loop);
    state.loop = loop;
    // The pass starting here is under the next fill and/or progression: hand
    // the transport the Pattern with them in force. This callback fires at
    // the boundary before the transport swaps in a pending Pattern, so either
    // changes for exactly this pass, with no restart and the counter still
    // counting (AC-2.7.2/2, AC-2.10.2/2).
    const fill = fillIdAt(loop);
    const progression = progressionIdAt(loop);
    if ((fill !== null && fill !== previousFill) || (progression !== null && progression !== previousProgression)) {
      transport.update(playingAt(loop), state.settings);
    }
    render();
  },
  onSuspend() {
    // A recoverable device suspension pauses the run rather than stopping it
    // (AC-4.1.5, revised 2026-09-14): `state.isPlaying` and the loop counter
    // stay exactly as they were, so a resume can pick up from here. Only the
    // cursor display clears — nothing is sounding, so nothing should look
    // highlighted — and the lock screen is told playback paused (AC-4.1.11).
    state.transportPosition = null;
    mediaSession.setPaused();
    render();
  },
  onResume() {
    // The context came back and the scheduler picked the run up from where it
    // paused (AC-4.1.6): the loop counter was never touched, and the cursor
    // reappears on its own from the next `onPosition` tick. Only the lock
    // screen needs telling here.
    mediaSession.setPlaying(state.pattern.name);
  },
  onStop() {
    // Reaching here means the musician stopped, or a device suspension could
    // not be recovered — the only two cases that still reset to the top of
    // the Pattern (AC-4.1.5, AC-4.1.6, revised 2026-09-14; a recoverable
    // suspension no longer reaches here at all — see `onSuspend`/`onResume`).
    // What was sounding when Stop was pressed, read before the pass counter is
    // cleared: each cycle holds the fill and the progression in force rather
    // than snapping back to the Pattern's own (AC-2.7.2/6, AC-2.10.2/6, both
    // reversed 2026-09-20). Stop is the gesture the musician makes to sit with
    // something they liked, and neither is Pattern data — holding them commits
    // nothing. The cycle toggle is what returns the Pattern's own.
    const sounding = state.transportPosition?.loop ?? state.loop;
    const heldFill = fillIndexAt(sounding) ?? fillIndexOf(state.pattern);
    const heldProgression = progressionIndexAt(sounding) ?? progressionIndexOf(state.pattern);
    state.isPlaying = false;
    state.transportPosition = null;
    state.loop = 0;
    // `baseLoop: 0` against a cleared counter means the next Play carries on
    // from what is held, with its repeats counted afresh. A Chain still ends on
    // the Pattern's own, since its entries are not these cycles (AC-18.1.3/5).
    state.fillCycle = { ...fresh(state.fillCycle), start: heldFill, baseLoop: 0 };
    state.progressionCycle = { ...fresh(state.progressionCycle), start: heldProgression, baseLoop: 0 };
    state.compose.on = false;
    mediaSession.setStopped();
    // Only a stop ends the keep-alive — a recoverable suspension never reaches
    // here, and holding the session open through one is its job (AC-4.1.12/2).
    keepAlive.stop();
    refreshBackgroundAudio();
    render();
  },
});

export { transport };

// A fetched instrument's samples arriving, or failing, is a change the record
// bar and the voice switch show (AC-19.12.5/2), and one the screen-off render
// should hear (AC-19.12.5/4). The guitar has its own listener below.
for (const id of FETCHED.filter((f) => f !== 'guitar')) {
  instruments.fetched[id].onStatus((status) => {
    state.samples[id] = status;
    if ((status.status === 'ready' || status.status === 'error') && state.isPlaying) refreshBackgroundAudio();
    render();
  });
}

// The guitar's samples arriving, or failing, is a change the record bar shows (AC-19.7.2).
guitar.onStatus((status) => {
  state.composer.guitar = status;
  state.samples.guitar = status;
  // Arrived or failed, the render waiting on them runs now (AC-2.13.5/2).
  if ((status.status === 'ready' || status.status === 'error') && state.isPlaying) refreshBackgroundAudio();
  render();
});

// The piano's recordings arriving, or failing, is a change the voice switch
// shows (AC-2.13.4/2, /3) — and, arriving, one the screen-off render should
// hear (AC-2.13.5/1).
piano.onStatus((status) => {
  state.pianoStatus = status;
  if ((status.status === 'ready' || status.status === 'error') && state.isPlaying) refreshBackgroundAudio();
  render();
});

export { handlers };

// --- mounting ---------------------------------------------------------------

/**
 * Build the app shell (research.md D-018, phase 1). The layout lives in
 * `ui/shell.js`; this container hands it the state, the handlers and the few
 * functions its render pass reads, and nothing else.
 */
export function mount(root) {
  return mountShell(root, {
    state,
    handlers,
    subscribe,
    render,
    libraryEntries,
    familyMembers,
    canUndo,
    fillLabel,
    storeSignature: () => ({ patterns: rawOf(patternStore.KEY), overlays: rawOf(overlayStore.KEY), sections: rawOf(sectionStore.KEY), chains: rawOf(chainStore.KEY), arrangements: rawOf(arrangementStore.KEY) }),
  });
}

/** Isolated so tests can pin it; core/ stays clock-free (Principle I). */
function nowIso() {
  return new Date().toISOString();
}

/**
 * Patterns of the musician's that a library update has since duplicated.
 *
 * Prompted once each, and the answer is remembered as Local Metadata rather
 * than on the Pattern — so the fact that you were asked never travels with an
 * export (FR-006, US-11.3).
 */
export function unresolvedLibraryDuplicates(shipped = seedStore.loadAll()) {
  return patternStore
    .loadAll()
    .filter((owned) => !localMetaStore.forPattern(owned.id).duplicateResolved)
    .map((owned) => ({ owned, shipped: shipped.find((sp) => isDuplicate(owned, sp)) }))
    .filter((pair) => Boolean(pair.shipped));
}

/** Patterns sharing this one's rhythm but differing in Sound Mode or Pitch. */
export function currentFamily() {
  return findFamily(state.pattern, [...seedStore.loadAll(), ...patternStore.loadAll()]);
}

/**
 * The Family panel's rows: members carrying which store they came from, so opening one
 * loads it the same way the library would (AC-11.2.5).
 *
 * Recomputed on every render, which is what makes AC-11.2.2 hold without a subscription:
 * an auto-saved edit re-renders, so the panel is never stale.
 */
function familyMembers() {
  const owned = new Set(patternStore.loadAll().map((p) => p.id));
  return currentFamily().map((member) => ({ ...member, owned: owned.has(member.id) }));
}

/** Possible duplicates of the current Pattern — the standing view (AC-11.1.4). */
export function currentDuplicates() {
  return findDuplicates(state.pattern, [...seedStore.loadAll(), ...patternStore.loadAll()]);
}

/**
 * One prompt per Pattern that a library update has duplicated, on load.
 * Answering either way records the resolution, so it never asks twice
 * (US-11.3).
 */
async function promptLibraryDuplicates() {
  // Only a library update can make a copy newly redundant (AC-11.3.1): the check runs
  // against the shipped Patterns this install has not seen before, and records the
  // library it saw once every question is answered.
  const shipped = seedStore.loadAll();
  const fresh = newlyShipped(shipped, state.settings.shippedSeen);
  const pairs = fresh.length > 0 ? unresolvedLibraryDuplicates(fresh) : [];
  for (const { owned } of pairs) {
    // AC-11.3.2's wording, data-loss callout included: Rating and Tags live on the copy.
    const choice = await ask({
      message:
        `Your custom pattern '${owned.name}' is now in the library — remove your copy? ` +
        "(Your Rating and Tags on it won't carry over.)",
      options: [
        { label: 'Remove', value: 'remove' },
        { label: 'Keep', value: 'keep', primary: true },
      ],
    });
    if (choice === 'remove') {
      patternStore.remove(owned.id);
      localMetaStore.forget(owned.id);
    } else {
      localMetaStore.update(owned.id, { duplicateResolved: true });
    }
  }
  state.settings = settingsStore.save({ shippedSeen: shipped.map(shippedIdentity) });
  render();
}

/* --- the store build (US-17.1) ---------------------------------------------- */

const billing = { adapter: null, products: null, root: null };

/** Ask the store what is current, derive entitlement, re-render (AC-17.1.1, AC-17.1.6). */
async function refreshEntitlement() {
  const purchases = await billing.adapter.currentPurchases();
  state.store = {
    hasStore: true,
    entitlement: deriveEntitlement(purchases, Date.now()),
  };
  render();
  return state.store.entitlement;
}

/**
 * Cover the app until the Musician is entitled (AC-17.1.2). The app root is made
 * inert as well as covered, so nothing behind the paywall is reachable by touch,
 * pointer or keyboard.
 */
function presentPaywall(notice = '', busy = false) {
  if (billing.root) billing.root.inert = true;
  showPaywall({
    products: billing.products,
    notice,
    busy,
    onStartTrial: () => buyFromPaywall('monthly'),
    onBuyLifetime: () => buyFromPaywall('lifetime'),
    onRestore: async () => {
      presentPaywall('Restoring…', true);
      await billing.adapter.restore();
      const entitlement = await refreshEntitlement();
      if (isEntitled(entitlement)) admit();
      else presentPaywall('Nothing to restore was found on your store account.');
    },
  });
}

async function buyFromPaywall(productKey) {
  presentPaywall('Talking to the store…', true);
  const result = await billing.adapter.purchase(productKey);
  if (result.status !== 'ok') {
    presentPaywall(result.message ?? 'Purchase cancelled.');
    return;
  }
  const entitlement = await refreshEntitlement();
  if (isEntitled(entitlement)) admit();
  else presentPaywall('The store has not confirmed that purchase yet. Try Restore purchases in a moment.');
}

function admit() {
  hidePaywall();
  if (billing.root) billing.root.inert = false;
}

/**
 * Select the store adapter and gate on it. On the web this resolves to "no store"
 * and changes nothing (AC-17.1.9). Inside the shell it shows the paywall until the
 * store confirms an entitlement.
 */
async function startBilling(root) {
  billing.root = root;
  billing.adapter = await selectBillingAdapter();
  if (!billing.adapter.hasStore) return;

  const [products, entitlement] = await Promise.all([billing.adapter.getProducts(), refreshEntitlement()]);
  billing.products = products;
  if (isEntitled(entitlement)) admit();
  else presentPaywall();
}

export function init(root = document.getElementById('app')) {
  // Store build: cover the app before it is even mounted, so a paying question is
  // never preceded by a flash of the thing it gates.
  if (hasStoreSync()) {
    root.inert = true;
    showPaywall({ products: null });
  }

  state.settings = settingsStore.load();
  // A goal remembered under one of the 2026-09-20 ids is read as the goal it
  // became, and stored so (AC-14.1.1/2's note); an id that is no goal is left
  // as it is, since `goalById` reads it as Lab wherever it matters.
  if (state.settings.goal && goalById(state.settings.goal).id !== state.settings.goal && state.settings.goal in LEGACY_GOALS)
    state.settings = settingsStore.save({ goal: goalById(state.settings.goal).id });
  // The goals screen first, unless the remembered goal is Lab (AC-14.1.1/4,
  // AC-14.1.3/2): a Lab user has said they know the tool.
  state.goalsOpen = state.settings.goal !== LAB;

  // Open with music in it rather than an empty grid (US-16.1).
  const owned = patternStore.loadAll();
  const shipped = seedStore.loadAll();
  if (owned.length > 0) loadPattern(owned[0], { owned: true });
  // Overlays applied, as onOpen does: the header shows this Pattern's Rating
  // (AC-6.1.7), and its remembered playback tempo and swing come back with it
  // (AC-4.2.4, AC-4.4.6).
  else if (shipped.length > 0)
    loadPattern(
      structuredClone(overlayStore.applyPlaybackTo(overlayStore.applyTo(shipped[0]))),
      { owned: false }
    );

  ui = mount(root);
  render();
  // The lock screen's own play/pause/stop, once AC-4.1.12 has put this page
  // on it in earnest (AC-4.1.13). Registered once, at start-up: the handlers
  // read the live transport state each time they fire.
  /*
   * The screen-off handover (AC-4.1.15/2, /3). Registered once, at start-up.
   *
   * Going hidden is the last moment this page is certainly allowed to run
   * code, so the handover is a seek and a volume change and nothing more —
   * both instant on an in-memory source. Coming back, the live transport has
   * the sound again: AC-4.1.6's auto-resume picks the run up, and the element
   * drops to silent without ever stopping, so the media session it holds is
   * unbroken across both directions.
   */
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!state.isPlaying || !rendered) return;
      if (document.visibilityState === 'hidden') {
        keepAlive.takeOver(transport.elapsed() % rendered.seconds);
      } else {
        keepAlive.standDown();
      }
    });
  }

  mediaSession.setHandlers({
    onPlay: () => {
      if (!state.isPlaying) handlers.onPlay();
    },
    onStop: () => {
      if (state.isPlaying) handlers.onStop();
    },
  });
  promptLibraryDuplicates();
  startBilling(root);
  startBuildCheck();
}

/* --- a newer build (US-21.1, research.md D-031) ------------------------------ */

/** The newer build on offer, and the latest one the musician has dismissed. Kept only while the page is open (AC-21.1.2/4). */
const newerBuild = { offered: null, dismissedTime: 0 };

/** What a reload would lose, in the words leaving would use; null when nothing would be lost (AC-21.1.3/2, /3). */
function reloadWouldLose() {
  if (composerUnsaved(state.composer)) return discardMessage();
  if (arrangementUnsaved()) return 'Reload? The Arrangement here has not been saved and will be lost.';
  return null;
}

/** Offer a newer build in the notice, unless this one or a later one was dismissed (AC-21.1.2/2, /4). */
function offerNewerBuild(found) {
  if (found.time <= newerBuild.dismissedTime) return;
  newerBuild.offered = found;
  showUpdateNotice({
    async onReload() {
      const lost = reloadWouldLose();
      if (lost && !(await confirm(lost, { confirmLabel: 'Discard and reload', cancelLabel: 'Stay' }))) return;
      location.assign(reloadAddress(location.href, newerBuild.offered.commit));
    },
    onDismiss() {
      newerBuild.dismissedTime = newerBuild.offered.time;
      newerBuild.offered = null;
      hideUpdateNotice();
    },
  });
}

/**
 * Notice a newer build and move to it (US-21.1).
 *
 * On opening, before the musician has touched anything, a newer build is loaded
 * without being asked — nothing can be lost yet (AC-21.1.1/1). That happens
 * once: a page loaded for a newer build, and any page that has been touched,
 * is only ever offered one (AC-21.1.1/2, /3; AC-21.1.2).
 */
function startBuildCheck() {
  if (typeof document === 'undefined') return;
  const running = parseBuildStamp(document.querySelector('meta[name="build-version"]')?.content);
  // The commit this page was loaded for has done its work; the address goes back to plain (AC-21.1.3/1).
  const arrivedForBuild = cameForBuild(location.href);
  const tidy = tidyAddress(location.href);
  // `window.history`: this module has a `history` of its own, the Undo stack.
  if (tidy) window.history.replaceState(window.history.state, '', tidy);

  let touched = false;
  const touch = () => {
    touched = true;
  };
  window.addEventListener('pointerdown', touch, { capture: true, once: true });
  window.addEventListener('keydown', touch, { capture: true, once: true });

  let opening = true;
  const checker = createBuildCheck({
    running,
    native: isNativeShell(),
    fetchPage: () => fetchFreshPage(location.href),
    onNewer(found) {
      if (opening && !arrivedForBuild && !touched) {
        location.replace(reloadAddress(location.href, found.commit));
        return;
      }
      offerNewerBuild(found);
    },
  });
  checker.check().finally(() => {
    opening = false;
  });
  watchForNewerBuild(checker);
}

/** Test seam: lets e2e drive state directly rather than through the DOM. */
if (typeof window !== 'undefined') {
  window.__rm = {
    getState,
    variation: () => state.variation,
    loadPattern,
    handlers,
    readSubmittedPatterns,
    seedStore,
    patternStore,
    overlayStore,
    localMetaStore,
    transport,
    undo,
    canUndo,
    nameTaken,
    currentDuplicates,
    currentFamily,
    unresolvedLibraryDuplicates,
    /** Test seam: a shipped Pattern's identity, to model a library update (AC-11.3.1). */
    shippedIdentity,
    melodic,
    /** Test seam: the keep-alive element, once one exists (AC-4.1.12). */
    keepAlive: () => keepAlive.current(),
    /** Test seam: the rendered cycle the element carries, or null (AC-4.1.15). */
    rendered: () => rendered && { seconds: rendered.seconds, passes: rendered.passes, whole: rendered.whole, voice: rendered.voice, voices: rendered.voices },
    /** Test seam: whether the carrier has the sound rather than the transport. */
    carrying: () => keepAlive.isCarrying(),
    /** Test seam: the carrier element holding the render, or null (AC-4.1.15). */
    carrier: () => keepAlive.currentCarrier(),
    /** The fill cycle mode has in force, as its catalogue id, or null (US-2.7). */
    fillInForce: () => playing().harmony?.arpeggio ?? null,
    /** The progression cycling has in force, as its catalogue id, or null (US-2.10). */
    progressionInForce: () => matchProgression(playing()),
    /** Test seam: the fill and progression catalogues in order, by id (US-2.14). */
    catalogues: () => ({ fills: ARPEGGIOS.map((a) => a.id), progressions: PROGRESSIONS.map((p) => p.id) }),
    chainStore,
    arrangementStore,
    /** Test seam: the sequence as it plays — its length in passes, and what sounds on a pass (US-20.2). */
    arrange: {
      passes: () => arrangePasses(),
      at: (loop) => {
        const at = arrangeAt(loop);
        if (!at) return null;
        const { playing } = at;
        return {
          index: at.index,
          passInEntry: at.passInEntry,
          repeat: at.repeat,
          pass: playing.pass,
          name: playing.inner.name,
          tempo: playing.tempo,
          tempoUnit: playing.tempoUnit,
          layered: Boolean(playing.inner.layered),
          arpeggio: playing.inner.harmony?.arpeggio ?? null,
        };
      },
    },
    sectionStore,
    /** Test seam: whether the layers differ from the Section they came from (AC-19.11.4/4). */
    sectionUnsaved: () => sectionUnsaved(state.composer),
    /** Test seam: the set the transport is handed now — a Pattern, or the layered set (US-19.11). */
    scheduled: () => scheduled(),
    /** The Composer's state (US-19.x): mode, draft, target, selection, saved id. */
    composer: () => state.composer,
    /** Whether the composition holds work the library does not (AC-19.1.4). */
    composerUnsaved: () => composerUnsaved(state.composer),
    /** Which voice sounded each melodic event (AC-19.6.1/2, AC-19.7.1/2). */
    voiceLog: () => voiceLog.slice(),
    percussionLog: () => percussionLog.slice(),
    /** Each melodic event with the gain its part's volume gave it (AC-19.12.3). */
    levelLog: () => levelLog.slice(),
    /** The notes tapped on the instrument, apart from anything the transport played (AC-19.3.4). */
    tapLog: () => tapLog.slice(),
    guitar,
    piano,
    /** Every instrument's voice and status (US-19.12). */
    instruments,
    /** The voice a melodic note would sound with now (US-2.13). */
    currentVoice,
    /** The Chain entry in force on the pass on screen, or null (US-18.1). */
    chainEntryInForce: () => chainEntryAt(state.isPlaying ? (state.transportPosition?.loop ?? state.loop) : 0),
    /** The name the Chain would export under (AC-18.1.5/2). */
    chainMidiFilename: () => chainMidiFilename(composeChain(), state.pattern),
    /** A blank owned Pattern at a chosen meter, for tests that need a known shape. */
    loadBlank(timeSignature = '4/4', name = 'Test Pattern') {
      let p = create(name);
      if (timeSignature !== '4/4') p = setTimeSignature(p, 0, timeSignature);
      loadPattern({ ...p, id: 'p_test' }, { owned: true });
      return getState().pattern;
    },
  };
}

/** Test seams. */
if (typeof window !== 'undefined') {
  window.__rmRenderGrid = renderGrid;
  window.__rmMoveCursor = moveCursor;
  window.__rmAudio = { playClick, accentVoice, playPercussive };
  window.__rmMelodicDynamics = () => melodic.DYNAMICS;
  window.__rmTimeline = { buildTimeline, buildBeatGrid, timelineOf, loopDurationOf };

  window.__rmMidi = () => {
    const events = buildTimeline(state.pattern);
    return events[0]?.pitch?.midiNote ?? null;
  };
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => init());
}
