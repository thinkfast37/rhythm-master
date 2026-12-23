/**
 * Chord progressions and chord-tone Pitches (US-2.6, research.md D-011).
 */
import { describe, it, expect } from 'vitest';
import {
  setProgression as chooseProgression,
  setVoicing,
  clearHarmony,
  setChange,
  setChordQuality,
  setChordDegree,
  addChord,
  removeChord,
  setArpeggio,
  arpeggioDeal,
  soundingPitch,
  dealKey,
  ARPEGGIOS,
  arpeggioSequence,
  stepLabel,
  chordAt,
  cyclePasses,
  chordName,
  resolveChordTone,
  chordToneName,
  memberFor,
  MAX_CHORDS,
  PROGRESSIONS,
  PROGRESSION_GROUPS,
  spellProgression,
  matchProgression,
} from '../../../src/core/harmony.js';
import { create, cycleAccent, setPitch, addMeasure } from '../../../src/core/pattern.js';
import { fillIndexFor, fillIndexOf, withArpeggio, progressionIndexFor, progressionIndexOf, withProgression } from '../../../src/core/harmony.js';
import { cycleOrder, cycleStart } from '../../../src/core/harmony.js';
import { diatonicChord } from '../../../src/core/harmony.js';
import { buildTimeline } from '../../../src/core/timeline.js';
import { entryAt, playingAt } from '../../../src/core/chain.js';
import {
  chordStack,
  setChordBass,
  setChordOmit,
  arpeggioRoles,
  voiceChords,
  matchVoicing,
  chordNumeral,
} from '../../../src/core/harmony.js';
import { validate } from '../../../src/core/pattern.js';
import { buildScore } from '../../../src/core/notation.js';
import { buildMidi } from '../../../src/export/midi.js';
import { pitchFingerprint } from '../../../src/core/similarity.js';
import { useBackingStore } from '../../../src/storage/keyValue.js';
import { CURRENT_VERSION } from '../../../src/storage/migrate.js';
import { loadAll, KEY as PATTERNS_KEY } from '../../../src/storage/patterns.js';
import seed from '../../../data/seed-patterns.json';

/*
 * A progression chosen is voiced Closest (AC-2.11.3/7). The criteria proved
 * here are written for chords over their roots, so each test puts the voicing
 * at Root position first; the default itself is proved under US-2.11.
 */
const setProgression = (p, id) => setVoicing(chooseProgression(p, id), 'root');

/** A Melodic Pattern in a Key and scale, `measures` Measures of 4/4. */
function melodic({ key = 'C', scale = 'ionian', measures = 1 } = {}) {
  let p = { ...create(), soundMode: 'melodic', key, scale, tempo: 120 };
  for (let i = 1; i < measures; i++) p = addMeasure(p);
  return p;
}

/** Turn on Slot (m, b, s) and give it a Pitch. */
function note(p, m, b, s, pitch) {
  p = cycleAccent(p, m, b, s);
  return setPitch(p, m, b, s, pitch);
}

const names = (p) => p.harmony.chords.map((c) => chordName(c, p.key));
const pitches = (p) =>
  p.measures.flatMap((m) => m.beats.flatMap((b) => b.slots.filter((s) => s.on).map((s) => s.pitch)));

describe('core/harmony', () => {
  // --- AC-2.6.1 — A progression is chosen from a catalogue of named progressions ---

  it("AC-2.6.1/20 — No heading's own entry has three chords except the five that sit beside their own repeat shapes: I–IV–V, i–iv–v, i–iv–V, ii–V–I and I–♭VII–IV", () => {
    const kept = ['I-IV-V', 'i-iv-v', 'i-iv-V', 'ii-V-I', 'I-bVII-IV'];
    const own = PROGRESSIONS.filter((p) => !p.fromSongs);
    expect(own.filter((p) => p.steps.length === 3).map((p) => p.id)).toEqual(kept);
    // Each of the five sits beside its own repeat shapes, the first, middle or last chord doubled.
    const key = (chords) => chords.map((c) => `${c.degree}:${c.quality}`).join(' ');
    const spelled = new Set(own.map((p) => key(spellProgression(p.id))));
    for (const id of kept) {
      const chords = spellProgression(id);
      const shapes = [0, 1, 2].map((i) => key([...chords.slice(0, i + 1), ...chords.slice(i)]));
      expect(shapes.filter((s) => spelled.has(s)).length, id).toBeGreaterThan(0);
    }
    // A retired three-chord entry is its four-chord form now: the Mario cadence lands and stays.
    expect(spellProgression('bVI-bVII-I-I').map((c) => c.degree)).toEqual(['b6', 'b7', '1', '1']);
  });

  it('AC-2.6.1/15 — No two catalogue entries spell the same chords under the default scale, so a chosen entry is always matched back to its own name', () => {
    const seen = new Map();
    for (const entry of PROGRESSIONS) {
      const spelled = JSON.stringify(spellProgression(entry.id));
      expect(seen.get(spelled), `${entry.id} spells the same chords as ${seen.get(spelled)}`).toBeUndefined();
      seen.set(spelled, entry.id);
      // And choosing it is matched back to it.
      expect(matchProgression(setProgression(melodic(), entry.id))).toBe(entry.id);
    }
    // Every entry files under a heading that exists, and no id is used twice.
    const groups = PROGRESSION_GROUPS.map((g) => g.id);
    expect(PROGRESSIONS.every((p) => groups.includes(p.group))).toBe(true);
    expect(new Set(PROGRESSIONS.map((p) => p.id)).size).toBe(PROGRESSIONS.length);
    expect(PROGRESSIONS.every((p) => p.steps.length <= MAX_CHORDS)).toBe(true);
  });

  it("AC-2.6.1/2 — Choosing a progression gives the Pattern one chord per step, each named in the Pattern's Key: I–IV–V in C is C, F and G", () => {
    const p = setProgression(melodic(), 'I-IV-V');
    expect(p.harmony.chords).toHaveLength(3);
    expect(names(p)).toEqual(['C', 'F', 'G']);
    expect(p.harmony.chords).toEqual([
      { degree: '1', quality: 'maj' },
      { degree: '4', quality: 'maj' },
      { degree: '5', quality: 'maj' },
    ]);
  });

  it('AC-2.6.1/3 — Qualities are diatonic to the scale at the moment of choosing: i–iv–v in C Aeolian is Cm, Fm and Gm, and ii–V–I in C Ionian is Dm7, G7 and Cmaj7', () => {
    expect(names(setProgression(melodic({ scale: 'aeolian' }), 'i-iv-v'))).toEqual(['Cm', 'Fm', 'Gm']);
    expect(names(setProgression(melodic({ scale: 'aeolian' }), 'I-IV-V'))).toEqual(['Cm', 'Fm', 'Gm']);
    expect(names(setProgression(melodic(), 'ii-V-I'))).toEqual(['Dm7', 'G7', 'Cmaj7']);
  });

  it('AC-2.6.1/4 — A scale that is not seven-note spells its chords from the parallel Ionian, or from Aeolian when the scale has ♭3 and no 3: I–IV–V under C Minor Pentatonic is Cm, Fm and Gm', () => {
    expect(names(setProgression(melodic({ scale: 'minor-pentatonic' }), 'I-IV-V'))).toEqual(['Cm', 'Fm', 'Gm']);
    expect(names(setProgression(melodic({ scale: 'minor-blues' }), 'I-IV-V'))).toEqual(['Cm', 'Fm', 'Gm']);
    expect(names(setProgression(melodic({ scale: 'major-pentatonic' }), 'I-IV-V'))).toEqual(['C', 'F', 'G']);
    // Major Blues has both ♭3 and 3, so it stacks from Ionian.
    expect(names(setProgression(melodic({ scale: 'major-blues' }), 'I-IV-V'))).toEqual(['C', 'F', 'G']);
    // The scales T572 added that are not seven-note go by the same rule.
    for (const scale of ['whole-tone', 'bebop-dominant', 'bebop-major', 'in-sen', 'diminished-half-whole']) {
      expect(names(setProgression(melodic({ scale }), 'I-IV-V')), scale).toEqual(['C', 'F', 'G']);
    }
    for (const scale of ['hirajoshi', 'diminished-whole-half']) {
      expect(names(setProgression(melodic({ scale }), 'I-IV-V')), scale).toEqual(['Cm', 'Fm', 'Gm']);
    }
  });

  it('AC-2.6.1/21 — A step of a seven-note scale whose stacked thirds are no chord in the catalogue takes a major triad, and the seventh chord they form where there is one: V in C Double Harmonic is G, and G7♭5 as a seventh', () => {
    // G–B–D♭ is no triad of the catalogue; G–B–D♭–F is its 7♭5.
    expect(diatonicChord('double-harmonic', '5')).toEqual({ degree: '5', quality: 'maj' });
    expect(diatonicChord('double-harmonic', '5', { seventh: true })).toEqual({ degree: '5', quality: '7b5' });
    // The degrees that do stack a known chord still take it: I, ♭II and iv.
    expect(names(setProgression(melodic({ scale: 'double-harmonic' }), 'I-IV-V'))).toEqual(['C', 'Fm', 'G']);
    // Hungarian Minor's II stacks D–F♯–A♭, the same shape.
    expect(diatonicChord('hungarian-minor', '2')).toEqual({ degree: '2', quality: 'maj' });
  });

  it('AC-2.6.1/5 — A step whose root lies outside the scale takes the quality the catalogue names for it, or a major triad: ♭VII in C Ionian is B♭', () => {
    expect(names(setProgression(melodic(), 'I-bVII-IV'))).toEqual(['C', 'Bb', 'F']);
    // The Andalusian names its V major explicitly, whatever the scale would say.
    expect(names(setProgression(melodic({ scale: 'aeolian' }), 'andalusian'))).toEqual(['Cm', 'Bb', 'Ab', 'G']);
  });

  it('AC-2.6.1/6 — Choosing None removes the progression, and every chord-tone Pitch becomes the scale degree it sounded under the first chord, so the first pass sounds exactly as before', () => {
    let p = setProgression(melodic(), 'ii-V-I'); // Dm7 first
    p = setChordQuality(p, 0, 'm9');
    p = note(p, 0, 0, 0, { tone: 1, octaveOffset: 0 });
    p = note(p, 0, 1, 0, { tone: 3, octaveOffset: 0 });
    p = note(p, 0, 2, 0, { tone: 9, octaveOffset: 0 });
    const before = buildTimeline(p, 0).map((e) => e.pitch.midiNote);

    const cleared = clearHarmony(p);
    expect('harmony' in cleared).toBe(false);
    expect(pitches(cleared)).toEqual([
      { degree: '2', octaveOffset: 0 },
      { degree: '4', octaveOffset: 0 },
      // The 9th of Dm9 is E5: degree 3, an octave up.
      { degree: '3', octaveOffset: 1 },
    ]);
    expect(buildTimeline(cleared, 0).map((e) => e.pitch.midiNote)).toEqual(before);

    // Under an arpeggio what sounded was the deal, so that is what bakes.
    const arp = setArpeggio(p, 'up'); // Dm9: Root, 3rd, 5th, dealt over three Slots
    const heard = buildTimeline(arp, 0).map((e) => e.pitch.midiNote);
    const baked = clearHarmony(arp);
    expect(pitches(baked)).toEqual([
      { degree: '2', octaveOffset: 0 },
      { degree: '4', octaveOffset: 0 },
      { degree: '6', octaveOffset: 0 },
    ]);
    expect(buildTimeline(baked, 0).map((e) => e.pitch.midiNote)).toEqual(heard);
  });

  it('AC-2.6.1/7 — Choosing a progression keeps the arpeggio already chosen, sets Ascending only when the arpeggio is None so the chords are audible at once, and leaves every stored Pitch exactly as it was: every stored Pitch is left as it was', () => {
    // A written melody: two members of a C triad, two notes that are not.
    let p = melodic();
    p = note(p, 0, 0, 0, { degree: '3', octaveOffset: 0 });
    p = note(p, 0, 1, 0, { degree: '5', octaveOffset: -1 });
    p = note(p, 0, 2, 0, { degree: '2', octaveOffset: 0 });
    p = note(p, 0, 3, 0, { degree: '7', octaveOffset: 0 });
    const before = pitches(p);
    const heard = buildTimeline(p, 0).map((e) => e.pitch.midiNote);

    const chosen = setProgression(p, 'I-IV-V');
    // Not one note is rewritten — no degree becomes a role, whether or not it
    // is a member of the first chord.
    expect(pitches(chosen)).toEqual(before);
    // So with no arpeggio the melody sounds exactly as it did, which is what
    // the arpeggio set alongside it in the app exists to change.
    expect(buildTimeline(chosen, 0).map((e) => e.pitch.midiNote)).toEqual(heard);

    // A chord-tone Pitch stamped under a progression still resolves through it
    // (AC-2.6.4/4): fixed notes and roles mix, they are just never converted.
    const mixed = note(chosen, 0, 3, 0, { tone: 1, octaveOffset: 0 });
    expect([0, 1, 2].map((pass) => buildTimeline(mixed, pass)[3].pitch.midiNote)).toEqual([60, 65, 67]);
  });

  it('AC-2.6.1/7 — Choosing a progression keeps the arpeggio already chosen, sets Ascending only when the arpeggio is None so the chords are audible at once, and leaves every stored Pitch exactly as it was: a progression chosen over a fill keeps that fill', () => {
    const alberti = setArpeggio(setProgression(melodic(), 'I-IV-V'), 'alberti');
    const next = setProgression(alberti, 'I-V-vi-IV');
    expect(next.harmony.arpeggio).toBe('alberti');
    expect(next.harmony.chords.map((c) => c.degree)).toEqual(['1', '5', '6', '4']);
  });

  // --- AC-2.6.2 — Each chord's root and quality are adjusted individually ---

  it("AC-2.6.2/2 — Changing one chord's quality changes that chord alone: I–IV–V in C with the I set to maj7 reads Cmaj7, F, G", () => {
    const p = setChordQuality(setProgression(melodic(), 'I-IV-V'), 0, 'maj7');
    expect(names(p)).toEqual(['Cmaj7', 'F', 'G']);
  });

  it("AC-2.6.2/3 — A chord's root can be changed to any of the twelve chromatic degrees, and it is renamed accordingly", () => {
    let p = setProgression(melodic(), 'I-IV-V');
    for (const token of ['1', 'b2', '2', 'b3', '3', '4', '#4', '5', 'b6', '6', 'b7', '7']) {
      p = setChordDegree(p, 1, token);
      expect(p.harmony.chords[1].degree).toBe(token);
    }
    expect(names(setChordDegree(p, 1, 'b3'))).toEqual(['C', 'Eb', 'G']);
    expect(() => setChordDegree(p, 1, 'x')).toThrow();
  });

  it('AC-2.6.2/4 — A chord can be added, up to sixteen, and removed, down to one', () => {
    let p = setProgression(melodic(), 'I-IV');
    while (p.harmony.chords.length < MAX_CHORDS) p = addChord(p);
    expect(p.harmony.chords).toHaveLength(16);
    // The added chord starts as a copy of the last one.
    expect(p.harmony.chords[15]).toEqual(p.harmony.chords[1]);
    expect(() => addChord(p)).toThrow(/at most 16/);
    while (p.harmony.chords.length > 1) p = removeChord(p, 0);
    expect(p.harmony.chords).toHaveLength(1);
    expect(() => removeChord(p, 0)).toThrow(/at least one/);
  });

  it("AC-2.6.2/5 — Changing the scale afterwards changes no chord: a quality is the Composer's data once chosen", () => {
    const p = setChordQuality(setProgression(melodic(), 'I-IV-V'), 2, '7');
    const rescaled = { ...p, scale: 'aeolian' };
    expect(rescaled.harmony).toEqual(p.harmony);
    expect(names(rescaled)).toEqual(['C', 'F', 'G7']);
    expect(buildTimeline(note(rescaled, 0, 0, 0, { tone: 3, octaveOffset: 0 }), 0)[0].pitch.midiNote).toBe(64);
  });

  // --- AC-2.6.3 — The chord changes every pass or every Measure ---

  it('AC-2.6.3/1 — Every pass: pass p sounds chord p mod n throughout, so a four-chord progression over a four-Measure Pattern takes four passes to come round', () => {
    const p = setProgression(melodic({ measures: 4 }), 'I-V-vi-IV');
    for (let pass = 0; pass < 8; pass++) {
      for (let m = 0; m < 4; m++) expect(chordAt(p, pass, m)).toBe(pass % 4);
    }
    expect(cyclePasses(p)).toBe(4);
  });

  it('AC-2.6.3/2 — Every Measure: Measure m of pass p sounds chord (p × M + m) mod n, continuing across passes rather than restarting each one — the twelve-bar blues over eight Measures comes round after three passes', () => {
    const p = setChange(setProgression(melodic({ measures: 8 }), 'twelve-bar-blues'), 'measure');
    expect(p.harmony.chords).toHaveLength(12);
    expect(chordAt(p, 0, 0)).toBe(0);
    expect(chordAt(p, 0, 7)).toBe(7);
    expect(chordAt(p, 1, 0)).toBe(8);
    expect(chordAt(p, 1, 3)).toBe(11);
    expect(chordAt(p, 1, 4)).toBe(0);
    expect(chordAt(p, 2, 7)).toBe(11);
    expect(chordAt(p, 3, 0)).toBe(0);
    expect(cyclePasses(p)).toBe(3);
    // Four chords over four Measures under the same setting: one pass.
    expect(cyclePasses(setChange(setProgression(melodic({ measures: 4 }), 'I-V-vi-IV'), 'measure'))).toBe(1);
  });

  it('AC-2.6.3/3 — Every pass is the setting a newly chosen progression starts with', () => {
    expect(setProgression(melodic(), 'I-IV-V').harmony.change).toBe('pass');
    expect(() => setChange(setProgression(melodic(), 'I-IV-V'), 'bar')).toThrow();
  });

  // --- AC-2.6.4 — A chord-tone Pitch sounds the member of the chord in force ---

  it("AC-2.6.4/1 — Root, 3rd, 5th, 7th, 9th, 11th and 13th resolve to the chord's members above its root, which sits at the armed octave: in C at octave 4 the 3rd of G is B4, its 5th is D5, and the 13th of G13 is E6", () => {
    const G = { degree: '5', quality: 'maj' };
    // The 11th and 13th are roles beside the 9th (US-2.16): G13 in C at octave 4 reaches E6.
    const G13 = { degree: '5', quality: '13' };
    expect(chordToneName({ tone: 13, octaveOffset: 0 }, G13, 'C').text).toBe('E6');
    expect(resolveChordTone({ tone: 13, octaveOffset: 0 }, G13, 'C').midiNote).toBe(88);
    expect(chordToneName({ tone: 11, octaveOffset: 0 }, { degree: '5', quality: '11' }, 'C').text).toBe('C6');
    expect(resolveChordTone({ tone: 1, octaveOffset: 0 }, G, 'C').midiNote).toBe(67);
    expect(resolveChordTone({ tone: 3, octaveOffset: 0 }, G, 'C').midiNote).toBe(71);
    expect(resolveChordTone({ tone: 5, octaveOffset: 0 }, G, 'C').midiNote).toBe(74);
    expect(chordToneName({ tone: 3, octaveOffset: 0 }, G, 'C').text).toBe('B4');
    expect(chordToneName({ tone: 5, octaveOffset: 0 }, G, 'C').text).toBe('D5');
    const G9 = { degree: '5', quality: '9' };
    expect(chordToneName({ tone: 7, octaveOffset: 0 }, G9, 'C').text).toBe('F5');
    expect(chordToneName({ tone: 9, octaveOffset: 0 }, G9, 'C').text).toBe('A5');
    // An octave down moves the whole chord down.
    expect(resolveChordTone({ tone: 3, octaveOffset: -1 }, G, 'C').midiNote).toBe(59);
    // Spelling follows the chord's letters: the 3rd of D♭ is F, its 5th A♭.
    expect(chordToneName({ tone: 3, octaveOffset: 0 }, { degree: 'b2', quality: 'maj' }, 'C').text).toBe('F4');
    expect(chordToneName({ tone: 5, octaveOffset: 0 }, { degree: 'b2', quality: 'maj' }, 'C').text).toBe('Ab4');
  });

  it("AC-2.6.4/2 — A role the chord lacks sounds the chord's next-lower member: the 7th of a C major triad sounds its 5th, and the 9th of Cmaj7 sounds its 7th", () => {
    const C = { degree: '1', quality: 'maj' };
    const Cmaj7 = { degree: '1', quality: 'maj7' };
    expect(memberFor(C, 7)).toMatchObject({ interval: 7, tone: 5 });
    expect(resolveChordTone({ tone: 7, octaveOffset: 0 }, C, 'C').midiNote).toBe(67);
    expect(memberFor(Cmaj7, 9)).toMatchObject({ interval: 11, tone: 7 });
    expect(resolveChordTone({ tone: 9, octaveOffset: 0 }, Cmaj7, 'C').midiNote).toBe(71);
    expect(chordToneName({ tone: 9, octaveOffset: 0 }, Cmaj7, 'C').text).toBe('B4');
    // The 9th of a triad falls all the way to the 5th.
    expect(memberFor(C, 9)).toMatchObject({ interval: 7, tone: 5 });
  });

  it('AC-2.6.4/3 — The same Slot sounds a different note under each chord: a Root under I–IV–V in C sounds C, then F, then G', () => {
    const p = note(setProgression(melodic(), 'I-IV-V'), 0, 0, 0, { tone: 1, octaveOffset: 0 });
    expect([0, 1, 2, 3].map((pass) => buildTimeline(p, pass)[0].pitch.midiNote)).toEqual([60, 65, 67, 60]);
    expect(buildTimeline(p, 1)[0].chordIndex).toBe(1);
    expect(buildTimeline(p, 1)[0].pass).toBe(1);
  });

  it('AC-2.6.4/4 — A scale-degree Pitch is unaffected by the progression, so fixed notes and chord tones mix in one Pattern', () => {
    let p = setProgression(melodic(), 'I-IV-V');
    p = note(p, 0, 0, 0, { degree: '5', octaveOffset: 0 });
    p = note(p, 0, 1, 0, { tone: 1, octaveOffset: 0 });
    const notes = (pass) => buildTimeline(p, pass).map((e) => e.pitch.midiNote);
    expect(notes(0)).toEqual([67, 60]);
    expect(notes(1)).toEqual([67, 65]);
    expect(notes(2)).toEqual([67, 67]);
  });

  it('AC-2.6.4/5 — Changing the Key transposes every chord and chord tone with it inside the armed octave, altering no stored role, degree or octave: I–IV–V in C sounds C, F and G from C4, and in G sounds G, C and D from G4, the C and the D coming round below the G rather than climbing past B4', () => {
    const inC = note(setProgression(melodic(), 'I-IV-V'), 0, 0, 0, { tone: 1, octaveOffset: 0 });
    const inG = { ...inC, key: 'G' };
    expect(names(inG)).toEqual(['G', 'C', 'D']);
    expect(inG.harmony).toEqual(inC.harmony);
    expect(pitches(inG)).toEqual(pitches(inC));
    const roots = (p) => [0, 1, 2].map((pass) => buildTimeline(p, pass)[0].pitch.midiNote);
    expect(roots(inC)).toEqual([60, 65, 67]); // C4 F4 G4
    expect(roots(inG)).toEqual([67, 60, 62]); // G4, then C4 and D4 below it — not C5 and D5
    // The 3rd follows its chord: B4 over G, E4 over C, F♯4 over D.
    const thirds = { ...note(setProgression(melodic(), 'I-IV-V'), 0, 0, 0, { tone: 3, octaveOffset: 0 }), key: 'G' };
    expect(roots(thirds)).toEqual([71, 64, 66]);
  });

  it('AC-2.6.4/7 — The armed octave is the octave its number names, C up to B, whatever the Key: Em7 at octave 4 sounds E4 G4 B4 D5 in G exactly as it does in C, never E5 G5 B5 D6 counted upward from G4', () => {
    // Em7 is the iii7 of C and the vi7 of G: one chord, one octave number, the same four notes.
    const em7 = (key, degree) => {
      let p = setChordQuality(setChordDegree(setProgression(melodic({ key }), 'I-IV-V'), 0, degree), 0, 'm7');
      for (const [b, tone] of [[0, 1], [1, 3], [2, 5], [3, 7]]) p = note(p, 0, b, 0, { tone, octaveOffset: 0 });
      return p;
    };
    const sounds = (p) => buildTimeline(p, 0).map((e) => e.pitch.midiNote);
    const spelled = (p) => chordStack(p.harmony.chords[0], p.key).map((m) => chordToneName({ tone: m.tone, octaveOffset: 0 }, p.harmony.chords[0], p.key).text);
    const inC = em7('C', '3');
    const inG = em7('G', '6');
    expect(chordName(inC.harmony.chords[0], 'C')).toBe('Em7');
    expect(chordName(inG.harmony.chords[0], 'G')).toBe('Em7');
    expect(sounds(inC)).toEqual([64, 67, 71, 74]);
    expect(sounds(inG)).toEqual([64, 67, 71, 74]);
    expect(spelled(inG)).toEqual(['E4', 'G4', 'B4', 'D5']);
    expect(sounds(inG)).not.toEqual([76, 79, 83, 86]);
    // A root at or above the tonic's letter still counts upward from it: in G the I is G4 B4 D5 and the iii is B4 D5 F♯5.
    expect(spelled({ ...inG, harmony: { ...inG.harmony, chords: [{ degree: '1', quality: 'maj' }] } })).toEqual(['G4', 'B4', 'D5']);
    expect(spelled({ ...inG, harmony: { ...inG.harmony, chords: [{ degree: '3', quality: 'min' }] } })).toEqual(['B4', 'D5', 'F#5']);
    // The dealt steps and the drone on the chord's root sit in the same octave: Ascending over Em7 in G, then Chord root drone.
    expect(sounds(setArpeggio(inG, 'up'))).toEqual([64, 67, 71, 74]);
    expect(sounds(setArpeggio(inG, 'root-drone')).slice(0, 2)).toEqual([64, 76]);
  });

  // --- AC-2.6.6 — An arpeggio deals chord tones across the sounding Slots ---

  /** The roles every sounding Slot sounds, in time order (chord-tone steps only). */
  const dealt = (p, pass = 0) => {
    const deal = arpeggioDeal(p, pass);
    const out = [];
    p.measures.forEach((m, mi) =>
      m.beats.forEach((b, bi) =>
        b.slots.forEach((s, si) => {
          if (s.on) out.push(soundingPitch(s, deal, mi, bi, si).step.tone);
        })
      )
    );
    return out;
  };
  /** The note numbers a pass sounds. */
  const notesOf = (p, pass = 0) => buildTimeline(p, pass).map((e) => e.pitch.midiNote);
  /** `count` Slots on in each of the Pattern's Measures, Beat by Beat. */
  const sounding = (p, count) => {
    p.measures.forEach((m, mi) => {
      for (let i = 0; i < count; i++) p = cycleAccent(p, mi, Math.floor(i / m.beats[0].slots.length), i % m.beats[0].slots.length);
    });
    return p;
  };

  it('AC-2.6.6/2 — The deal runs continuously through the pass over every sounding Slot, restarting at the top of each pass and whenever the chord changes: four Slots a Measure under Ascending triads sound Root 3rd 5th Root, then 3rd 5th Root 3rd; under every-Measure changes each new chord starts on its Root', () => {
    let p = setProgression(melodic({ measures: 2 }), 'I-IV-V');
    for (const m of [0, 1]) for (const b of [0, 1, 2, 3]) p = cycleAccent(p, m, b, 0);
    p = setArpeggio(p, 'up');
    expect(dealt(p)).toEqual([1, 3, 5, 1, 3, 5, 1, 3]);
    // Every pass deals the same line: pass 2 starts on the Root again, under the IV.
    expect(notesOf(p, 0)).toEqual([60, 64, 67, 60, 64, 67, 60, 64]);
    expect(notesOf(p, 1)).toEqual([65, 69, 72, 65, 69, 72, 65, 69]);

    // Every Measure: the chord changes at the bar line and the deal restarts on its Root.
    const perMeasure = setChange(p, 'measure');
    expect(dealt(perMeasure)).toEqual([1, 3, 5, 1, 1, 3, 5, 1]);
    expect(notesOf(perMeasure, 0)).toEqual([60, 64, 67, 60, 65, 69, 72, 65]);
    // A chord that repeats itself (I I under the blues) is no change, so no restart.
    const blues = setChange(setArpeggio(setProgression(p, 'twelve-bar-blues'), 'up'), 'measure');
    expect(dealt(blues)).toEqual([1, 3, 5, 7, 1, 3, 5, 7]);
    // Pass 1 of the blues opens on chord 3 (I7), then chord 4 (IV7): a restart at the bar line.
    expect(dealt(blues, 1)).toEqual([1, 3, 5, 7, 1, 3, 5, 7]);
    expect(notesOf(blues, 2)).toEqual([65, 69, 72, 75, 65, 69, 72, 75]); // IV7 IV7
  });

  it('AC-2.6.6/3 — Ascending deals the roles in order and repeats: over four roles, five sounding Slots take Root, 3rd, 5th, 7th, Root', () => {
    let p = setProgression(melodic(), 'ii-V-I');
    for (let s = 0; s < 4; s++) p = cycleAccent(p, 0, 0, s);
    p = cycleAccent(p, 0, 1, 0);
    expect(dealt(setArpeggio(p, 'up'))).toEqual([1, 3, 5, 7, 1]);
  });

  it('AC-2.6.6/4 — Alberti deals Root, 5th, 3rd, 5th; Descending deals from the highest role down; Up and down rises then falls without repeating the turn', () => {
    let p = setProgression(melodic(), 'ii-V-I');
    for (let b = 0; b < 4; b++) for (let s = 0; s < 2; s++) p = cycleAccent(p, 0, b, s);
    const under = (order) => dealt(setArpeggio(p, order));
    expect(under('alberti')).toEqual([1, 5, 3, 5, 1, 5, 3, 5]);
    expect(under('down')).toEqual([7, 5, 3, 1, 7, 5, 3, 1]);
    expect(under('up-down')).toEqual([1, 3, 5, 7, 5, 3, 1, 3]);
    expect(under('root')).toEqual([1, 1, 1, 1, 1, 1, 1, 1]);
    expect(under('root-fifth')).toEqual([1, 5, 1, 5, 1, 5, 1, 5]);
    // Up and down over a triad: c e g e c e g e.
    let t = setProgression(melodic(), 'I-IV-V');
    for (let b = 0; b < 4; b++) for (let s = 0; s < 2; s++) t = cycleAccent(t, 0, b, s);
    expect(buildTimeline(setArpeggio(t, 'up-down'), 0).map((e) => e.pitch.midiNote)).toEqual([60, 64, 67, 64, 60, 64, 67, 64]);
    expect(() => setArpeggio(p, 'sideways')).toThrow(/Unknown arpeggio/);
  });

  it("AC-2.6.6/5 — The roles dealt are the members the chord in force has, so a progression of triads deals Root, 3rd and 5th only, and a triad among seventh chords deals its three while each seventh chord deals its four", () => {
    let p = setProgression(melodic(), 'I-IV-V');
    for (let s = 0; s < 4; s++) p = cycleAccent(p, 0, 0, s);
    expect(dealt(setArpeggio(p, 'up'))).toEqual([1, 3, 5, 1]);
    // One seventh chord in the progression: the C triad in force still deals its three, and G7 its four.
    const withSeventh = setArpeggio(setChordQuality(p, 2, '7'), 'up');
    expect(dealt(withSeventh)).toEqual([1, 3, 5, 1]);
    expect(dealt(withSeventh, 2)).toEqual([1, 3, 5, 7]);
  });

  it('AC-2.6.6/6 — The deal follows the rhythm: a Slot turned on or off re-deals the line, and no stored Pitch, Slot or Accent Level changes — each Slot keeps its own octave', () => {
    let p = setProgression(melodic(), 'I-IV-V');
    p = note(p, 0, 0, 0, { degree: '5', octaveOffset: 0 }); // a fixed note, kept underneath
    p = note(p, 0, 1, 0, { tone: 1, octaveOffset: 1 }); // a role an octave up
    p = cycleAccent(p, 0, 1, 0); // a second tap: an explicit override
    const stored = structuredClone(p.measures);

    const arp = setArpeggio(p, 'up');
    expect(dealt(arp)).toEqual([1, 3]);
    expect(arp.measures).toEqual(stored); // nothing stored changed
    // The dealt role sounds at the Slot's own octave: the 3rd of C an octave up is E5.
    expect(buildTimeline(arp, 0).map((e) => e.pitch.midiNote)).toEqual([60, 76]);

    // Turning another Slot on re-deals the line from the top.
    const more = cycleAccent(arp, 0, 0, 1);
    expect(dealt(more)).toEqual([1, 3, 5]);
    // Turning the first off re-deals it too.
    let fewer = arp;
    for (let i = 0; i < 3; i++) fewer = cycleAccent(fewer, 0, 0, 0);
    expect(fewer.measures[0].beats[0].slots[0].on).toBe(false);
    expect(dealt(fewer)).toEqual([1]);
    expect(dealKey(0, 1, 0)).toBe('0:1:0');
  });

  it("AC-2.6.6/9 — A step is a chord tone at an octave, a drone, a scale step rooted on the chord, a scale neighbour of a chord tone, an interval above the chord's root, a chromatic neighbour of a chord tone, or a chromatic approach to the next chord: Up to the octave sounds Root 3rd 5th then the Root an octave up, Down from the octave the reverse, Up over and down rises through the octave Root and falls without repeating it, and Up and down repeating the turn sounds Root 3rd 5th 5th 3rd Root", () => {
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 12); // twelve Slots: one bar of 16ths, three Beats
    const under = (id) => notesOf(setArpeggio(p, id));
    expect(under('up-octave')).toEqual([60, 64, 67, 72, 60, 64, 67, 72, 60, 64, 67, 72]);
    expect(under('down-octave')).toEqual([72, 67, 64, 60, 72, 67, 64, 60, 72, 67, 64, 60]);
    expect(under('up-over-down')).toEqual([60, 64, 67, 72, 67, 64, 60, 64, 67, 72, 67, 64]);
    expect(under('up-down-turn')).toEqual([60, 64, 67, 67, 64, 60, 60, 64, 67, 67, 64, 60]);
    // Over a seventh chord the octave shapes reach through the 7th.
    const sevenths = sounding(setProgression(melodic(), 'ii-V-I'), 5); // Dm7
    expect(notesOf(setArpeggio(sevenths, 'up-octave'))).toEqual([62, 65, 69, 72, 74]);
    // The step's own octave rides on the Slot's octave.
    let low = setArpeggio(setProgression(melodic(), 'I-IV-V'), 'up-octave');
    low = note(low, 0, 0, 0, { tone: 1, octaveOffset: -1 });
    for (let s = 1; s < 4; s++) low = note(low, 0, 0, s, { tone: 1, octaveOffset: -1 });
    expect(notesOf(low)).toEqual([48, 52, 55, 60]);
    // The band names them with an octave mark.
    expect(stepLabel({ tone: 1, octave: 1 })).toBe('R↑');
    expect(stepLabel({ tone: 3 })).toBe('3');
    // The two newer kinds: a scale neighbour of a chord tone, and an interval above the chord's root.
    expect(arpeggioSequence('upper-neighbour-fifth', p)).toEqual([{ tone: 5 }, { tone: 5 }, { neighbour: 1, of: 5 }, { tone: 5 }]);
    expect(arpeggioSequence('boogie', p).slice(3, 5)).toEqual([{ interval: '6' }, { interval: 'b7' }]);
    // The chromatic kinds: a semitone beside a chord tone, and a semitone beside the next chord's bass.
    expect(arpeggioSequence('chromatic-approach-below', p).slice(0, 2)).toEqual([{ chromatic: -1, of: 1 }, { tone: 1 }]);
    expect([...arpeggioDeal(setArpeggio(sounding(setProgression(melodic(), 'I-IV-V'), 4), 'walk-next-below'), 0).values()][3]).toEqual({ approach: -1, target: 5 });
    expect(ARPEGGIOS.map((a) => a.id)).toEqual([
      'up', 'down', 'up-down', 'up-down-turn', 'alberti', 'root', 'root-fifth', 'up-octave', 'down-octave', 'up-over-down',
      'up-home', 'leap-home', 'down-up', 'reverse-alberti', 'rocking', 'rocking-fifth', 'up-two-octaves', 'down-two-octaves', 'bass-roll', 'bass-roll-down',
      'travis', 'travis-down', 'bass-treble-pair', 'backward-roll', 'inside-out', 'outside-in', 'sweep', 'sweep-back',
      'root-tenth', 'root-fifth-octave', 'root-fifth-octave-fifth', 'open-triad', 'open-triad-back', 'open-ascent', 'open-ascent-back',
      'drone-above', 'drone-below', 'root-drone',
      'scale-root-drone', 'scale-root-octave', 'scale-fifth-drone', 'scale-fifth-above', 'scale-fifth-below',
      'scale-root-fifth', 'tanpura', 'scale-seventh-drone', 'scale-seventh-above', 'scale-seventh-below',
      'pedal-scale-up', 'pedal-scale-down', 'pedal-scale-up-fifth', 'pedal-every-third', 'pedal-every-fourth',
      'pedal-descending', 'pedal-neighbours', 'tanpura-cycle',
      'scale-up-major', 'scale-up-minor', 'scale-up-major-pentatonic', 'scale-up-minor-pentatonic', 'scale-up-pattern',
      'scale-up-down-major', 'scale-up-down-minor', 'scale-up-down-major-pentatonic', 'scale-up-down-minor-pentatonic', 'scale-up-down-pattern',
      'doubled-up', 'doubled-down', 'doubled-up-back', 'tripled', 'four-each', 'tresillo',
      'octave-pump', 'octave-pairs', 'three-and-move', 'seven-and-move', 'root-fifth-doubled',
      'pedal-root-riff', 'root-pedal-below', 'fifth-on-top', 'reciting-fifth', 'reciting-third',
      'upper-neighbour-fifth', 'lower-neighbour-root', 'upper-neighbour-third', 'neighbours-root', 'boogie',
      'chromatic-approach-below', 'chromatic-approach-above', 'enclosure', 'chromatic-enclosure',
      'chromatic-run-up', 'chromatic-run-down', 'line-cliche', 'walk-next-below', 'walk-next-above',
    ]);
  });

  it("AC-2.6.6/10 — Drone above alternates rising chord tones with the Key's tonic an octave up whatever the chord — C C′ E C′ G C′ then F C′ A C′ C C′ — Drone below uses the tonic an octave down, and Chord root drone uses the chord's own root an octave up", () => {
    // Three Measures, six sounding Slots each, one chord per Measure: C, F, G.
    let p = setChange(setProgression(melodic({ measures: 3 }), 'I-IV-V'), 'measure');
    p = sounding(p, 6);
    expect(notesOf(setArpeggio(p, 'drone-above'))).toEqual([
      60, 72, 64, 72, 67, 72,
      65, 72, 69, 72, 72, 72,
      67, 72, 71, 72, 74, 72,
    ]);
    expect(notesOf(setArpeggio(p, 'drone-below')).slice(0, 6)).toEqual([60, 48, 64, 48, 67, 48]);
    expect(notesOf(setArpeggio(p, 'root-drone')).slice(6, 12)).toEqual([65, 77, 69, 77, 72, 77]);
    // The drone follows the Key, not the chord: in G the tonic drone is G5.
    expect(notesOf({ ...setArpeggio(p, 'drone-above'), key: 'G' }).slice(0, 2)).toEqual([67, 79]);
    expect(stepLabel({ drone: 'tonic', octave: 1 })).toBe('T↑');
    expect(stepLabel({ drone: 'tonic', octave: -1 })).toBe('T↓');
    expect(stepLabel({ drone: 'root', octave: 1 })).toBe('R↑');
  });

  it("AC-2.6.6/14 — A scale drone alternates rising chord tones with a degree of the Pattern's scale, fixed whatever the chord, and the note band marks it by that degree: in C major over C then F, Scale 5th above sounds C G′ E G′ G G′ then F G′ A G′ C G′; Scale root drone and Scale 5th drone sit at the Slot's own octave, Scale 5th below an octave down; Scale root and octave, Scale root and 5th, and Tanpura take two drones in turn — tonic then tonic above, tonic then 5th, 5th then tonic above; the Scale 7th drones sound the scale's own 7th — B in major, B♭ in natural minor — and a scale with no 7th takes it from the major or minor it stacks its chords from, as its chords do", () => {
    // Three Measures, six sounding Slots each, one chord per Measure: C, F, G, in C major.
    let p = setChange(setProgression(melodic({ measures: 3 }), 'I-IV-V'), 'measure');
    p = sounding(p, 6);
    const under = (id, q = p) => notesOf(setArpeggio(q, id));
    expect(under('scale-fifth-above')).toEqual([
      60, 79, 64, 79, 67, 79,
      65, 79, 69, 79, 72, 79,
      67, 79, 71, 79, 74, 79,
    ]);
    expect(under('scale-root-drone').slice(0, 6)).toEqual([60, 60, 64, 60, 67, 60]);
    expect(under('scale-fifth-drone').slice(0, 6)).toEqual([60, 67, 64, 67, 67, 67]);
    expect(under('scale-fifth-below').slice(0, 6)).toEqual([60, 55, 64, 55, 67, 55]);
    // Two drones in turn: tonic then tonic above, tonic then 5th, 5th then tonic above.
    expect(under('scale-root-octave').slice(0, 6)).toEqual([60, 60, 64, 72, 67, 60]);
    expect(under('scale-root-fifth').slice(0, 6)).toEqual([60, 60, 64, 67, 67, 60]);
    expect(under('tanpura').slice(0, 6)).toEqual([60, 67, 64, 72, 67, 67]);
    // The 7th is the scale's own: B in major, B♭ in natural minor.
    expect(under('scale-seventh-drone').slice(0, 6)).toEqual([60, 71, 64, 71, 67, 71]);
    expect(under('scale-seventh-above').slice(6, 12)).toEqual([65, 83, 69, 83, 72, 83]);
    expect(under('scale-seventh-below').slice(0, 2)).toEqual([60, 59]);
    expect(under('scale-seventh-drone', { ...p, scale: 'aeolian' }).slice(0, 2)).toEqual([60, 70]);
    // A scale with no 7th takes it from the major or minor it stacks its chords from.
    expect(under('scale-seventh-drone', { ...p, scale: 'major-pentatonic' }).slice(0, 2)).toEqual([60, 71]);
    expect(under('scale-seventh-drone', { ...p, scale: 'minor-pentatonic' }).slice(0, 2)).toEqual([60, 70]);
    // The 5th is the scale's too: Locrian's is the flat fifth.
    expect(under('scale-fifth-drone', { ...p, scale: 'locrian' }).slice(0, 2)).toEqual([60, 66]);
    // The drone follows the Key, not the chord: in G the 5th above is D6.
    expect(under('scale-fifth-above', { ...p, key: 'G' }).slice(0, 2)).toEqual([67, 86]);
    // The band marks each drone by its degree.
    expect(arpeggioSequence('tanpura', p).map(stepLabel)).toEqual(['R', '5̂', '3', 'T↑', '5', '5̂', 'R', 'T↑', '3', '5̂', '5', 'T↑']);
    expect(stepLabel({ drone: 'fifth', octave: -1 })).toBe('5̂↓');
    expect(stepLabel({ drone: 'seventh', octave: 1 })).toBe('7̂↑');
    expect(stepLabel({ drone: 'tonic' })).toBe('T');
    // And every scale drone bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    const droned = setArpeggio(p, 'tanpura');
    expect(notesOf(clearHarmony(droned))).toEqual(notesOf(droned));
  });

  it("AC-2.6.6/15 — A pedal-point fill holds a note of the Key under a moving line, the pedal an octave below the Slot: Scale up over a tonic pedal walks the Pattern's scale up from the chord's root with the tonic between every step — under F in C, F C′ G C′ A C′ B♭ C′ C C′ D C′ E C′ with C an octave down — Scale down over a tonic pedal walks it down from the octave, and Scale up over a 5th pedal puts the scale's 5th under the walk; Pedal every third note and Pedal every fourth note open each run of two or three rising chord tones with the tonic; Descending over a tonic pedal deals the chord tones falling with the tonic between them; Neighbour notes around the tonic and Tanpura cycle ignore the chord — the tonic, the scale's 2nd, the tonic and the scale's 7th below; the scale's 5th below, the tonic twice and the tonic below", () => {
    // Two Measures, fourteen sounding Slots each, one chord per Measure: C then F, in C major.
    let p = setChange(setProgression(melodic({ measures: 2 }), 'I-IV-V'), 'measure');
    p = sounding(p, 14);
    const under = (id, q = p) => notesOf(setArpeggio(q, id));
    // Under F: F C′ G C′ A C′ B♭ C′ C C′ D C′ E C′, the pedal C an octave down.
    expect(under('pedal-scale-up').slice(14, 28)).toEqual([65, 48, 67, 48, 69, 48, 70, 48, 72, 48, 74, 48, 76, 48]);
    expect(under('pedal-scale-up').slice(0, 4)).toEqual([60, 48, 62, 48]);
    expect(under('pedal-scale-down').slice(14, 20)).toEqual([77, 48, 76, 48, 74, 48]);
    expect(under('pedal-scale-up-fifth').slice(14, 18)).toEqual([65, 55, 67, 55]);
    // The walk is the Pattern's own scale: Dorian from C is C D E♭.
    expect(under('pedal-scale-up', { ...p, scale: 'dorian' }).slice(0, 6)).toEqual([60, 48, 62, 48, 63, 48]);
    expect(under('pedal-every-third').slice(0, 9)).toEqual([48, 60, 64, 48, 67, 60, 48, 64, 67]);
    expect(under('pedal-every-fourth').slice(14, 22)).toEqual([48, 65, 69, 72, 48, 65, 69, 72]);
    expect(under('pedal-descending').slice(0, 6)).toEqual([67, 48, 64, 48, 60, 48]);
    // The last two ignore the chord: the same under C and under F.
    expect(under('pedal-neighbours').slice(0, 4)).toEqual([60, 62, 60, 59]);
    expect(under('pedal-neighbours').slice(14, 18)).toEqual([60, 62, 60, 59]);
    expect(under('tanpura-cycle').slice(0, 4)).toEqual([55, 60, 60, 48]);
    expect(under('tanpura-cycle').slice(14, 18)).toEqual([55, 60, 60, 48]);
    expect(stepLabel({ drone: 'second' })).toBe('2̂');
    // And every pedal fill bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    for (const id of ['pedal-scale-down', 'pedal-every-third', 'pedal-neighbours']) {
      const filled = setArpeggio(p, id);
      expect(notesOf(clearHarmony(filled))).toEqual(notesOf(filled));
    }
  });

  it("AC-2.6.6/16 — A repeated-notes fill plays each chord tone several times before it moves: Doubled up sounds Root Root 3rd 3rd 5th 5th, Doubled down the same falling, Doubled up and back Root Root 3rd 3rd 5th 5th 3rd 3rd, Tripled each chord tone three times rising, and Four of each up and back each four times rising then falling without repeating the turn — all five through the 7th over a seventh-chord progression — while Tresillo groups sounds Root Root Root 3rd 3rd 3rd 5th 5th, the note changing on the 3+3+2", () => {
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 16); // sixteen Slots: one bar of 16ths, under C
    const under = (id, q = p) => notesOf(setArpeggio(q, id));
    expect(under('doubled-up')).toEqual([60, 60, 64, 64, 67, 67, 60, 60, 64, 64, 67, 67, 60, 60, 64, 64]);
    expect(under('doubled-down')).toEqual([67, 67, 64, 64, 60, 60, 67, 67, 64, 64, 60, 60, 67, 67, 64, 64]);
    expect(under('doubled-up-back')).toEqual([60, 60, 64, 64, 67, 67, 64, 64, 60, 60, 64, 64, 67, 67, 64, 64]);
    expect(under('tripled')).toEqual([60, 60, 60, 64, 64, 64, 67, 67, 67, 60, 60, 60, 64, 64, 64, 67]);
    expect(under('four-each')).toEqual([60, 60, 60, 60, 64, 64, 64, 64, 67, 67, 67, 67, 64, 64, 64, 64]);
    // Tresillo: the note changes on the 3+3+2.
    expect(under('tresillo')).toEqual([60, 60, 60, 64, 64, 64, 67, 67, 60, 60, 60, 64, 64, 64, 67, 67]);
    // Over Dm7 the first five reach the 7th; Tresillo groups stays Root, 3rd and 5th.
    const sevenths = sounding(setProgression(melodic(), 'ii-V-I'), 16);
    expect(under('doubled-up', sevenths).slice(0, 8)).toEqual([62, 62, 65, 65, 69, 69, 72, 72]);
    expect(under('doubled-down', sevenths).slice(0, 8)).toEqual([72, 72, 69, 69, 65, 65, 62, 62]);
    expect(under('doubled-up-back', sevenths).slice(0, 12)).toEqual([62, 62, 65, 65, 69, 69, 72, 72, 69, 69, 65, 65]);
    expect(under('tripled', sevenths).slice(0, 12)).toEqual([62, 62, 62, 65, 65, 65, 69, 69, 69, 72, 72, 72]);
    expect(under('four-each', sevenths)).toEqual([62, 62, 62, 62, 65, 65, 65, 65, 69, 69, 69, 69, 72, 72, 72, 72]);
    expect(under('tresillo', sevenths).slice(0, 8)).toEqual([62, 62, 62, 65, 65, 65, 69, 69]);
    // An every-Measure change starts each shape again on the new chord: C, F, G.
    const changing = sounding(setChange(setProgression(melodic({ measures: 3 }), 'I-IV-V'), 'measure'), 4);
    expect(under('doubled-up', changing)).toEqual([60, 60, 64, 64, 65, 65, 69, 69, 67, 67, 71, 71]);
    // The band writes every repeat, so the line reads as the notes sound.
    expect(arpeggioSequence('doubled-up', p).map(stepLabel)).toEqual(['R', 'R', '3', '3', '5', '5']);
    // And every one bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    for (const id of ['doubled-up', 'four-each', 'tresillo']) {
      const filled = setArpeggio(p, id);
      expect(notesOf(clearHarmony(filled))).toEqual(notesOf(filled));
    }
  });

  it("AC-2.6.6/17 — A pumping, pedal or reciting fill keeps returning to one note: Octave pump sounds Root Root↑; Octave pairs Root Root Root↑ Root↑; Three and a move Root Root Root 5th; Seven and a move the Root seven times then the 5th; Root and 5th doubled Root Root 5th 5th; Pedal root riff Root Root 3rd Root Root 5th; Chord root pedal below sounds the Root an octave down before each rising chord tone; Repeated 5th on top sounds the 5th an octave up after each rising chord tone; Reciting on the 5th sounds 5th 5th 5th 3rd, and Reciting on the 3rd 3rd 3rd 3rd Root", () => {
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 8); // eight Slots under C
    const under = (id, q = p) => notesOf(setArpeggio(q, id));
    expect(under('octave-pump')).toEqual([60, 72, 60, 72, 60, 72, 60, 72]);
    expect(under('octave-pairs')).toEqual([60, 60, 72, 72, 60, 60, 72, 72]);
    expect(under('three-and-move')).toEqual([60, 60, 60, 67, 60, 60, 60, 67]);
    expect(under('seven-and-move')).toEqual([60, 60, 60, 60, 60, 60, 60, 67]);
    expect(under('root-fifth-doubled')).toEqual([60, 60, 67, 67, 60, 60, 67, 67]);
    expect(under('pedal-root-riff')).toEqual([60, 60, 64, 60, 60, 67, 60, 60]);
    expect(under('root-pedal-below')).toEqual([48, 60, 48, 64, 48, 67, 48, 60]);
    expect(under('fifth-on-top')).toEqual([60, 79, 64, 79, 67, 79, 60, 79]);
    expect(under('reciting-fifth')).toEqual([67, 67, 67, 64, 67, 67, 67, 64]);
    expect(under('reciting-third')).toEqual([64, 64, 64, 60, 64, 64, 64, 60]);
    // The pedal and the held top note go with the chord's rising tones, through the 7th over Dm7.
    const sevenths = sounding(setProgression(melodic(), 'ii-V-I'), 8);
    expect(under('root-pedal-below', sevenths)).toEqual([50, 62, 50, 65, 50, 69, 50, 72]);
    expect(under('fifth-on-top', sevenths)).toEqual([62, 81, 65, 81, 69, 81, 72, 81]);
    // An every-Measure change starts each riff again on the new chord: C, F, G.
    const changing = sounding(setChange(setProgression(melodic({ measures: 3 }), 'I-IV-V'), 'measure'), 6);
    expect(under('pedal-root-riff', changing)).toEqual([60, 60, 64, 60, 60, 67, 65, 65, 69, 65, 65, 72, 67, 67, 71, 67, 67, 74]);
    // The band writes the octave the repeated note sits at.
    expect(arpeggioSequence('octave-pump', p).map(stepLabel)).toEqual(['R', 'R↑']);
    expect(arpeggioSequence('root-pedal-below', p).map(stepLabel)).toEqual(['R↓', 'R', 'R↓', '3', 'R↓', '5']);
    // And every one bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    for (const id of ['octave-pump', 'root-pedal-below', 'reciting-third']) {
      const filled = setArpeggio(p, id);
      expect(notesOf(clearHarmony(filled))).toEqual(notesOf(filled));
    }
  });

  it("AC-2.6.6/18 — A neighbour-note fill steps from a chord tone to the next note of the Pattern's scale above or below it and back, the neighbour taken from the scale the chords stack from so it never leaves the Key: Upper neighbour on the 5th sounds 5th 5th, the scale note above, 5th — G G A G over C in C major, and B B C B over Em, never C♯; Lower neighbour on the root sounds Root Root, the scale note below, Root — C C B C, and C C B♭ C in natural minor; Upper neighbour on the 3rd sounds 3rd 3rd, the scale note above, 3rd — E E F E; Neighbours around the root sounds Root, the scale note above, Root, the scale note below; the note band marks a neighbour by its chord tone, + above and − below", () => {
    const under = (id, q) => notesOf(setArpeggio(q, id));
    // Under C in C major, four Slots.
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 4);
    expect(under('upper-neighbour-fifth', p)).toEqual([67, 67, 69, 67]); // G G A G
    expect(under('lower-neighbour-root', p)).toEqual([60, 60, 59, 60]); // C C B C
    expect(under('upper-neighbour-third', p)).toEqual([64, 64, 65, 64]); // E E F E
    expect(under('neighbours-root', p)).toEqual([60, 62, 60, 59]); // C D C B
    // Every chord takes its neighbours from the Key, not from itself: C, G, Am, Em, one a Measure.
    const changing = sounding(setChange(setProgression(melodic({ measures: 4 }), 'I-V-vi-iii'), 'measure'), 4);
    expect(under('upper-neighbour-fifth', changing)).toEqual([67, 67, 69, 67, 74, 74, 76, 74, 76, 76, 77, 76, 71, 71, 72, 71]);
    expect(under('lower-neighbour-root', changing)).toEqual([60, 60, 59, 60, 67, 67, 65, 67, 69, 69, 67, 69, 64, 64, 62, 64]);
    expect(under('upper-neighbour-third', changing)).toEqual([64, 64, 65, 64, 71, 71, 72, 71, 72, 72, 74, 72, 67, 67, 69, 67]);
    // Over Em the 5th's upper neighbour is C, never C♯.
    expect(under('upper-neighbour-fifth', changing).slice(12)).not.toContain(73);
    // In natural minor the Root's lower neighbour is B♭.
    const minor = sounding(setProgression(melodic({ scale: 'aeolian' }), 'i-iv-v'), 4);
    expect(under('lower-neighbour-root', minor)).toEqual([60, 60, 58, 60]);
    expect(under('neighbours-root', minor)).toEqual([60, 62, 60, 58]);
    // A pentatonic Pattern takes its neighbours from the major it stacks its chords from.
    const penta = sounding(setProgression(melodic({ scale: 'major-pentatonic' }), 'I-IV-V'), 4);
    expect(under('lower-neighbour-root', penta)).toEqual([60, 60, 59, 60]);
    expect(under('upper-neighbour-third', penta)).toEqual([64, 64, 65, 64]);
    // The band marks the neighbour by its chord tone.
    expect(arpeggioSequence('upper-neighbour-fifth', p).map(stepLabel)).toEqual(['5', '5', '5+', '5']);
    expect(arpeggioSequence('lower-neighbour-root', p).map(stepLabel)).toEqual(['R', 'R', 'R−', 'R']);
    expect(arpeggioSequence('neighbours-root', p).map(stepLabel)).toEqual(['R', 'R+', 'R', 'R−']);
    // And every one bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    for (const id of ['upper-neighbour-fifth', 'lower-neighbour-root', 'neighbours-root']) {
      const filled = setArpeggio(changing, id);
      expect(notesOf(clearHarmony(filled))).toEqual(notesOf(filled));
    }
  });

  it("AC-2.6.6/19 — Boogie sounds Root 3rd 5th, then the major 6th and minor 7th above the chord's root, then 6th 5th 3rd — C E G A B♭ A G E over C whatever the scale, and D F A B C B A F over Dm — each chord taking its own 6th and ♭7 under an every-Measure change, and the note band marks the two 6 and ♭7", () => {
    const under = (id, q) => notesOf(setArpeggio(q, id));
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 8);
    expect(under('boogie', p)).toEqual([60, 64, 67, 69, 70, 69, 67, 64]); // C E G A B♭ A G E
    // Whatever the scale: in C natural minor the 6th over Cm is still A, the 3rd the chord's own.
    const minor = sounding(setProgression(melodic({ scale: 'aeolian' }), 'i-iv-v'), 8);
    expect(under('boogie', minor)).toEqual([60, 63, 67, 69, 70, 69, 67, 63]);
    // Each chord its own: C, Dm, Em, F, one a Measure.
    const changing = sounding(setChange(setProgression(melodic({ measures: 4 }), 'I-ii-iii-IV'), 'measure'), 8);
    expect(under('boogie', changing)).toEqual([
      60, 64, 67, 69, 70, 69, 67, 64,
      62, 65, 69, 71, 72, 71, 69, 65, // D F A B C B A F
      64, 67, 71, 73, 74, 73, 71, 67,
      65, 69, 72, 74, 75, 74, 72, 69,
    ]);
    // The band marks the two intervals.
    expect(arpeggioSequence('boogie', p).map(stepLabel)).toEqual(['R', '3', '5', '6', '♭7', '6', '5', '3']);
    // And it bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    const filled = setArpeggio(changing, 'boogie');
    expect(notesOf(clearHarmony(filled))).toEqual(notesOf(filled));
  });

  it("AC-2.6.6/20 — A chromatic-approach fill reaches each rising chord tone from the semitone beside it, whatever the Key: Chromatic approach from below sounds B C E♭ E F♯ G over C, Chromatic approach from above D♭ C F E A♭ G; Enclosure sounds the Pattern's scale note above, the semitone below, then the chord tone — D B C F E♭ E A F♯ G over C in C major — and Chromatic enclosure takes the semitone above as well — D♭ B C F E♭ E A♭ F♯ G; the note band marks a chromatic neighbour by its chord tone, +½ above and −½ below", () => {
    const under = (id, q) => notesOf(setArpeggio(q, id));
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 9);
    expect(under('chromatic-approach-below', p).slice(0, 6)).toEqual([59, 60, 63, 64, 66, 67]); // B C E♭ E F♯ G
    expect(under('chromatic-approach-above', p).slice(0, 6)).toEqual([61, 60, 65, 64, 68, 67]); // D♭ C F E A♭ G
    expect(under('enclosure', p)).toEqual([62, 59, 60, 65, 63, 64, 69, 66, 67]); // D B C F E♭ E A F♯ G
    expect(under('chromatic-enclosure', p)).toEqual([61, 59, 60, 65, 63, 64, 68, 66, 67]); // D♭ B C F E♭ E A♭ F♯ G
    // Whatever the Key: over Em in C the approaches are D♯, F♯ and A♯, while the enclosure's upper note is the Key's.
    const changing = sounding(setChange(setProgression(melodic({ measures: 4 }), 'I-V-vi-iii'), 'measure'), 9);
    expect(under('chromatic-approach-below', changing).slice(27, 33)).toEqual([63, 64, 66, 67, 70, 71]); // D♯ E F♯ G A♯ B
    expect(under('enclosure', changing).slice(27, 36)).toEqual([65, 63, 64, 69, 66, 67, 72, 70, 71]); // F E♭ E A F♯ G C B♭ B
    // The band marks a chromatic neighbour by its chord tone, ½ a step either side.
    expect(arpeggioSequence('chromatic-approach-below', p).map(stepLabel)).toEqual(['R−½', 'R', '3−½', '3', '5−½', '5']);
    expect(arpeggioSequence('chromatic-approach-above', p).map(stepLabel)).toEqual(['R+½', 'R', '3+½', '3', '5+½', '5']);
    expect(arpeggioSequence('enclosure', p).map(stepLabel)).toEqual(['R+', 'R−½', 'R', '3+', '3−½', '3', '5+', '5−½', '5']);
    expect(arpeggioSequence('chromatic-enclosure', p).map(stepLabel)).toEqual(['R+½', 'R−½', 'R', '3+½', '3−½', '3', '5+½', '5−½', '5']);
    // And every one bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    for (const id of ['chromatic-approach-below', 'chromatic-approach-above', 'enclosure', 'chromatic-enclosure']) {
      const filled = setArpeggio(changing, id);
      expect(notesOf(clearHarmony(filled))).toEqual(notesOf(filled));
    }
  });

  it("AC-2.6.6/21 — A chromatic run moves by semitones above the chord's root, whatever the Key and the chord's quality: Chromatic run up to the 5th sounds C C♯ D E♭ E F F♯ G over C and D E♭ E F F♯ G A♭ A over Dm; Chromatic run down from the octave sounds C′ B B♭ A A♭ G", () => {
    const under = (id, q, pass = 0) => notesOf(setArpeggio(q, id), pass);
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 8);
    expect(under('chromatic-run-up', p)).toEqual([60, 61, 62, 63, 64, 65, 66, 67]); // C C♯ D E♭ E F F♯ G
    expect(under('chromatic-run-down', p).slice(0, 6)).toEqual([72, 71, 70, 69, 68, 67]); // C′ B B♭ A A♭ G
    const dm = sounding(setProgression(melodic(), 'ii-V-I'), 8);
    expect(under('chromatic-run-up', dm)).toEqual([62, 63, 64, 65, 66, 67, 68, 69]); // D E♭ E F F♯ G A♭ A
    // Whatever the quality: over Cm the run is the same semitones.
    const minor = sounding(setProgression(melodic({ scale: 'aeolian' }), 'i-iv-v'), 8);
    expect(under('chromatic-run-up', minor)).toEqual([60, 61, 62, 63, 64, 65, 66, 67]);
    expect(arpeggioSequence('chromatic-run-up', p).map(stepLabel)).toEqual(['1', '♭2', '2', '♭3', '3', '4', '♯4', '5']);
    expect(arpeggioSequence('chromatic-run-down', p).map(stepLabel)).toEqual(['1↑', '7', '♭7', '6', '♭6', '5']);
    const filled = setArpeggio(dm, 'chromatic-run-up');
    expect(notesOf(clearHarmony(filled))).toEqual(notesOf(filled));
  });

  it("AC-2.6.6/22 — Line cliché sounds the chord's root, then falls by semitones through the major 7th, minor 7th and major 6th an octave down — C B B♭ A over C, and the same four over Cm, where it is the minor line cliché — each chord taking its own under an every-Measure change", () => {
    const under = (id, q) => notesOf(setArpeggio(q, id));
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 4);
    expect(under('line-cliche', p)).toEqual([60, 59, 58, 57]); // C B B♭ A
    const minor = sounding(setProgression(melodic({ scale: 'aeolian' }), 'i-iv-v'), 4);
    expect(under('line-cliche', minor)).toEqual([60, 59, 58, 57]);
    // Each chord its own: C then F, one a Measure.
    const changing = sounding(setChange(setProgression(melodic({ measures: 2 }), 'I-IV'), 'measure'), 4);
    expect(under('line-cliche', changing)).toEqual([60, 59, 58, 57, 65, 64, 63, 62]); // C B B♭ A, F E E♭ D
    expect(arpeggioSequence('line-cliche', p).map(stepLabel)).toEqual(['1', '7↓', '♭7↓', '6↓']);
    const filled = setArpeggio(changing, 'line-cliche');
    expect(notesOf(clearHarmony(filled))).toEqual(notesOf(filled));
  });

  it("AC-2.6.6/23 — Walking into the next chord deals the chord tones rising and makes the last sounding Slot before the chord changes a semitone below — or, from above, a semitone above — the next chord's bass: under an every-Measure change through C then F, four Slots a Measure from below sound C E G E then F A C B, the last aimed at C at the top of the next pass; from above, C E G F♯ then F A C D♭", () => {
    const p = sounding(setChange(setProgression(melodic({ measures: 2 }), 'I-IV'), 'measure'), 4);
    // From below: C E G E (into F), F A C B (into C at the top of the next pass).
    expect(notesOf(setArpeggio(p, 'walk-next-below'))).toEqual([60, 64, 67, 64, 65, 69, 72, 59]);
    // From above: C E G F♯, F A C D♭.
    expect(notesOf(setArpeggio(p, 'walk-next-above'))).toEqual([60, 64, 67, 66, 65, 69, 72, 61]);
    // Only the last sounding Slot before the change: with more Slots the rest still rise.
    const more = sounding(setChange(setProgression(melodic({ measures: 2 }), 'I-IV'), 'measure'), 6);
    expect(notesOf(setArpeggio(more, 'walk-next-below'))).toEqual([60, 64, 67, 60, 64, 64, 65, 69, 72, 65, 69, 59]);
    // It bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    const filled = setArpeggio(p, 'walk-next-below');
    expect(notesOf(clearHarmony(filled))).toEqual(notesOf(filled));
  });

  it("AC-2.6.6/24 — Under a once-a-pass change, walking into the next chord falls on the last sounding Slot of the pass, aimed at the chord the next pass opens on, and the last pass of the harmonic cycle aims back at its first chord", () => {
    const p = setArpeggio(sounding(setProgression(melodic(), 'I-IV-V'), 4), 'walk-next-below');
    expect(cyclePasses(p)).toBe(3);
    expect(notesOf(p, 0)).toEqual([60, 64, 67, 64]); // into F
    expect(notesOf(p, 1)).toEqual([65, 69, 72, 66]); // into G
    expect(notesOf(p, 2)).toEqual([67, 71, 74, 59]); // back into C, the cycle's first chord
    expect(notesOf(p, 3)).toEqual(notesOf(p, 0));
    // Over two Measures the approach waits for the pass's last sounding Slot.
    const two = setArpeggio(sounding(setProgression(melodic({ measures: 2 }), 'I-IV-V'), 2), 'walk-next-above');
    expect(notesOf(two, 0)).toEqual([60, 64, 67, 66]); // C E | G F♯, into F from above
  });

  it("AC-2.6.6/25 — Over a next chord with a bass chosen, the approach aims at that bass: walking into C/E from below sounds E♭", () => {
    let p = sounding(setProgression(melodic(), 'I-IV'), 4);
    p = setChordBass(p, 0, 1); // C/E
    p = setArpeggio(p, 'walk-next-below');
    expect(notesOf(p, 1)).toEqual([65, 69, 72, 63]); // F A C, then E♭ into C/E
    expect(notesOf(setArpeggio(p, 'walk-next-above'), 1)).toEqual([65, 69, 72, 65]); // F into C/E from above
  });

  it("AC-2.6.6/26 — The approach to the next chord is reckoned within the Pattern: a Pattern playing under a Chain aims its last approach at the chord the Pattern itself would play next, not at the next Chain's", () => {
    const a = { ...sounding(setProgression(melodic(), 'I-IV'), 4), id: 'a' };
    const b = { ...sounding(setProgression(melodic(), 'ii-V-I'), 4), id: 'b' };
    const byId = (id) => ({ a, b })[id];
    const song = {
      id: null,
      name: 'Two Chains',
      sections: [
        { patternId: 'a', entries: [{ fill: 'walk-next-below', repeats: 1 }] },
        { patternId: 'b', entries: [{ fill: 'up', repeats: 1 }] },
      ],
    };
    // The first Chain's last pass, under F: the approach aims at its own C (B), not the next Chain's Dm (C♯).
    const at = entryAt(song, byId, 1);
    expect(at.sectionIndex).toBe(0);
    expect(notesOf(playingAt(song, byId, 1), at.passInEntry)).toEqual([65, 69, 72, 59]);
  });

  it("AC-2.6.6/27 — The note band marks an approach to the next chord →−½ from below and →+½ from above", () => {
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 4);
    const labels = (id) => [...arpeggioDeal(setArpeggio(p, id), 0).values()].map(stepLabel);
    expect(labels('walk-next-below')).toEqual(['R', '3', '5', '→−½']);
    expect(labels('walk-next-above')).toEqual(['R', '3', '5', '→+½']);
  });

  it("AC-2.6.6/11 — A scale walk steps up the chosen scale from the chord's root, one octave and round again: Scale up in major under F sounds F G A B♭ C D E then F; Scale up and down turns without repeating the turn; the Pattern's scale walks the scale the Pattern carries", () => {
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 12);
    // Under the IV (pass 1): F major from F.
    expect(notesOf(setArpeggio(p, 'scale-up-major'), 1)).toEqual([65, 67, 69, 70, 72, 74, 76, 65, 67, 69, 70, 72]);
    // Natural minor and the pentatonics, from the chord root.
    expect(notesOf(setArpeggio(p, 'scale-up-minor')).slice(0, 7)).toEqual([60, 62, 63, 65, 67, 68, 70]);
    expect(notesOf(setArpeggio(p, 'scale-up-major-pentatonic')).slice(0, 6)).toEqual([60, 62, 64, 67, 69, 60]);
    expect(notesOf(setArpeggio(p, 'scale-up-minor-pentatonic')).slice(0, 6)).toEqual([60, 63, 65, 67, 70, 60]);
    // Up and down: C D E F G A B A G F E D, then C again.
    expect(notesOf(setArpeggio(p, 'scale-up-down-major'))).toEqual([60, 62, 64, 65, 67, 69, 71, 69, 67, 65, 64, 62]);
    // The Pattern's own scale: Dorian from C is C D E♭ F G A B♭.
    expect(notesOf(setArpeggio({ ...p, scale: 'dorian' }, 'scale-up-pattern')).slice(0, 7)).toEqual([60, 62, 63, 65, 67, 69, 70]);
    expect(stepLabel({ scale: 'major', step: 3 })).toBe('s3');
    // And every walk bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    const walked = setArpeggio(p, 'scale-up-major');
    expect(notesOf(clearHarmony(walked))).toEqual(notesOf(walked));
  });

  it("AC-2.6.6/13 — A fingerpicking fill is a guitarist's right-hand pattern written as chord tones, the thumb's bass at the Slot's octave and the fingers' treble an octave up: Travis picking sounds Root 3rd↑ 5th Root↑; Travis picking with the treble descending sounds Root Root↑ 5th 3rd↑; Alternating bass with a treble pair sounds Root 3rd↑ 5th↑ 5th 3rd↑ 5th↑; Backward roll sounds Root Root↑ 5th 3rd; Inside out sounds Root 3rd Root↑ 5th; Outside in sounds Root Root↑ 3rd 5th; Six-string sweep sounds Root 5th Root↑ 3rd↑ 5th↑ Root↑↑; Six-string sweep up and back sounds Root 5th Root↑ 3rd↑ 5th↑ 3rd↑ Root↑ 5th — each over the chord in force, so a sus chord's suspended note takes its 3rd's place and an every-Measure change starts each shape again on the new chord", () => {
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 12); // twelve Slots: one bar of 16ths, three Beats, under C
    const under = (id, q = p) => notesOf(setArpeggio(q, id));
    expect(under('travis')).toEqual([60, 76, 67, 72, 60, 76, 67, 72, 60, 76, 67, 72]);
    expect(under('travis-down')).toEqual([60, 72, 67, 76, 60, 72, 67, 76, 60, 72, 67, 76]);
    expect(under('bass-treble-pair')).toEqual([60, 76, 79, 67, 76, 79, 60, 76, 79, 67, 76, 79]);
    expect(under('backward-roll')).toEqual([60, 72, 67, 64, 60, 72, 67, 64, 60, 72, 67, 64]);
    expect(under('inside-out')).toEqual([60, 64, 72, 67, 60, 64, 72, 67, 60, 64, 72, 67]);
    expect(under('outside-in')).toEqual([60, 72, 64, 67, 60, 72, 64, 67, 60, 72, 64, 67]);
    expect(under('sweep')).toEqual([60, 67, 72, 76, 79, 84, 60, 67, 72, 76, 79, 84]);
    expect(under('sweep-back')).toEqual([60, 67, 72, 76, 79, 76, 72, 67, 60, 67, 72, 76]);
    // The band writes the treble with its octave mark.
    expect(arpeggioSequence('travis', p).map(stepLabel)).toEqual(['R', '3↑', '5', 'R↑']);
    expect(arpeggioSequence('sweep', p).map(stepLabel)).toEqual(['R', '5', 'R↑', '3↑', '5↑', 'R↑↑']);
    // Every shape is Root, 3rd and 5th: over Dm7 the 7th is never dealt.
    const sevenths = sounding(setProgression(melodic(), 'ii-V-I'), 5);
    expect(under('travis', sevenths)).toEqual([62, 77, 69, 74, 62]);
    // A sus2 chord's suspended note takes the 3rd's place: under Csus2 the treble 3rd is D5.
    const sus = sounding(setProgression(melodic(), 'Isus2-IVsus2-IVsus2-Vsus4'), 4);
    expect(under('travis', sus)).toEqual([60, 74, 67, 72]);
    // An every-Measure change starts each shape again on the new chord: C, F, G.
    const changing = sounding(setChange(setProgression(melodic({ measures: 3 }), 'I-IV-V'), 'measure'), 4);
    expect(under('travis', changing)).toEqual([60, 76, 67, 72, 65, 81, 72, 77, 67, 83, 74, 79]);
    expect(under('backward-roll', changing)).toEqual([60, 72, 67, 64, 65, 77, 72, 69, 67, 79, 74, 71]);
  });

  it("AC-2.6.6/28 — A close-position figure deals the bottom three positions of the stack within the Slot's octave, as Alberti does: Up and home sounds Root 3rd 5th Root; Leap up and step home Root 5th 3rd Root — F♯ D B F♯ over Bm/F♯, the figure asked for; Down and up 5th 3rd Root 3rd; Reverse Alberti 5th Root 3rd Root; Rocking bass Root 3rd Root 5th; Rocking bass with the 5th first Root 5th Root 3rd; Ascending over two octaves deals every role of the fullest chord rising, then again an octave up, and Descending over two octaves the same falling from the top; Bass and treble roll sounds Root Root↑ 3rd↑ 5th↑ and Bass and treble roll descending Root 5th↑ 3rd↑ Root↑ — each over the chord in force, so under an every-Measure change each new chord starts the figure again", () => {
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 12); // twelve Slots: one bar of 16ths, three Beats, under C
    const under = (id, q = p) => notesOf(setArpeggio(q, id));
    expect(under('up-home')).toEqual([60, 64, 67, 60, 60, 64, 67, 60, 60, 64, 67, 60]);
    expect(under('leap-home')).toEqual([60, 67, 64, 60, 60, 67, 64, 60, 60, 67, 64, 60]);
    expect(under('down-up')).toEqual([67, 64, 60, 64, 67, 64, 60, 64, 67, 64, 60, 64]);
    expect(under('reverse-alberti')).toEqual([67, 60, 64, 60, 67, 60, 64, 60, 67, 60, 64, 60]);
    expect(under('rocking')).toEqual([60, 64, 60, 67, 60, 64, 60, 67, 60, 64, 60, 67]);
    expect(under('rocking-fifth')).toEqual([60, 67, 60, 64, 60, 67, 60, 64, 60, 67, 60, 64]);
    expect(under('up-two-octaves')).toEqual([60, 64, 67, 72, 76, 79, 60, 64, 67, 72, 76, 79]);
    expect(under('down-two-octaves')).toEqual([79, 76, 72, 67, 64, 60, 79, 76, 72, 67, 64, 60]);
    expect(under('bass-roll')).toEqual([60, 72, 76, 79, 60, 72, 76, 79, 60, 72, 76, 79]);
    expect(under('bass-roll-down')).toEqual([60, 79, 76, 72, 60, 79, 76, 72, 60, 79, 76, 72]);
    // The band writes each step by its role, the treble with its octave mark.
    expect(arpeggioSequence('leap-home', p).map(stepLabel)).toEqual(['R', '5', '3', 'R']);
    expect(arpeggioSequence('bass-roll', p).map(stepLabel)).toEqual(['R', 'R↑', '3↑', '5↑']);
    expect(arpeggioSequence('down-two-octaves', p).map(stepLabel)).toEqual(['5↑', '3↑', 'R↑', '5', '3', 'R']);
    // The figure asked for: over Bm/F♯ in B minor, Leap up and step home sounds F♯ D B F♯ — bass, top, middle, bass.
    let bm = sounding(setProgression(melodic({ key: 'B', scale: 'aeolian' }), 'i-iv-v'), 4);
    bm = setChordBass(bm, 0, 2);
    expect(chordName(bm.harmony.chords[0], bm.key)).toBe('Bm/F#');
    expect(under('leap-home', bm)).toEqual([66, 74, 71, 66]);
    // And over C/E the same shape is E C′ G E.
    let ce = sounding(setProgression(melodic(), 'I-IV-V'), 4);
    ce = setChordBass(ce, 0, 1);
    expect(under('leap-home', ce)).toEqual([64, 72, 67, 64]);
    expect(under('up-home', ce)).toEqual([64, 67, 72, 64]);
    // The fixed shapes read three positions, so over Dm7 the 7th is never dealt; the two-octave figures deal all four.
    const sevenths = sounding(setProgression(melodic(), 'ii-V-I'), 8);
    expect(under('leap-home', sevenths)).toEqual([62, 69, 65, 62, 62, 69, 65, 62]);
    expect(under('up-two-octaves', sevenths)).toEqual([62, 65, 69, 72, 74, 77, 81, 84]);
    expect(under('down-two-octaves', sevenths)).toEqual([84, 81, 77, 74, 72, 69, 65, 62]);
    // An every-Measure change starts the figure again on the new chord: C, F, G.
    const changing = sounding(setChange(setProgression(melodic({ measures: 3 }), 'I-IV-V'), 'measure'), 4);
    expect(under('up-home', changing)).toEqual([60, 64, 67, 60, 65, 69, 72, 65, 67, 71, 74, 67]);
    // Every figure bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    for (const id of ['up-home', 'leap-home', 'down-up', 'reverse-alberti', 'rocking', 'rocking-fifth', 'up-two-octaves', 'down-two-octaves', 'bass-roll', 'bass-roll-down']) {
      const set = setArpeggio(p, id);
      expect(notesOf(clearHarmony(set))).toEqual(notesOf(set));
    }
  });

  it("AC-2.6.6/29 — An open-voicing fill spreads the triad past an octave, the bass at the Slot's octave: Root and tenth sounds Root 3rd↑; Root 5th and octave sounds Root 5th Root↑; Root 5th octave and 5th sounds Root 5th Root↑ 5th; Open triad sounds Root 5th 3rd↑; Open triad and back Root 5th 3rd↑ 5th; Open ascent Root 5th Root↑ 3rd↑; Open ascent and back Root 5th Root↑ 3rd↑ Root↑ 5th — C G C′ E′ C′ G over C — each over the chord in force, so over Bm/F♯ Open triad sounds F♯ D B′ and a seventh chord's 7th is never dealt", () => {
    const p = sounding(setProgression(melodic(), 'I-IV-V'), 12); // twelve Slots: one bar of 16ths, three Beats, under C
    const under = (id, q = p) => notesOf(setArpeggio(q, id));
    expect(under('root-tenth')).toEqual([60, 76, 60, 76, 60, 76, 60, 76, 60, 76, 60, 76]);
    expect(under('root-fifth-octave')).toEqual([60, 67, 72, 60, 67, 72, 60, 67, 72, 60, 67, 72]);
    expect(under('root-fifth-octave-fifth')).toEqual([60, 67, 72, 67, 60, 67, 72, 67, 60, 67, 72, 67]);
    expect(under('open-triad')).toEqual([60, 67, 76, 60, 67, 76, 60, 67, 76, 60, 67, 76]);
    expect(under('open-triad-back')).toEqual([60, 67, 76, 67, 60, 67, 76, 67, 60, 67, 76, 67]);
    expect(under('open-ascent')).toEqual([60, 67, 72, 76, 60, 67, 72, 76, 60, 67, 72, 76]);
    expect(under('open-ascent-back')).toEqual([60, 67, 72, 76, 72, 67, 60, 67, 72, 76, 72, 67]);
    // The band writes the treble with its octave mark.
    expect(arpeggioSequence('open-ascent', p).map(stepLabel)).toEqual(['R', '5', 'R↑', '3↑']);
    expect(arpeggioSequence('root-tenth', p).map(stepLabel)).toEqual(['R', '3↑']);
    // Over Bm/F♯ the shape is positional: F♯ D B′.
    let bm = sounding(setProgression(melodic({ key: 'B', scale: 'aeolian' }), 'i-iv-v'), 4);
    bm = setChordBass(bm, 0, 2);
    expect(under('open-triad', bm)).toEqual([66, 74, 83, 66]);
    // Over Dm7 the 7th is never dealt.
    const sevenths = sounding(setProgression(melodic(), 'ii-V-I'), 8);
    expect(under('open-triad', sevenths)).toEqual([62, 69, 77, 62, 69, 77, 62, 69]);
    expect(under('root-tenth', sevenths)).toEqual([62, 77, 62, 77, 62, 77, 62, 77]);
    // An every-Measure change starts the shape again on the new chord: C, F, G.
    const changing = sounding(setChange(setProgression(melodic({ measures: 3 }), 'I-IV-V'), 'measure'), 4);
    expect(under('open-ascent', changing)).toEqual([60, 67, 72, 76, 65, 72, 77, 81, 67, 74, 79, 83]);
    // Every shape bakes back to fixed degrees that sound the same (AC-2.6.1/6).
    for (const id of ['root-tenth', 'root-fifth-octave', 'root-fifth-octave-fifth', 'open-triad', 'open-triad-back', 'open-ascent', 'open-ascent-back']) {
      const set = setArpeggio(p, id);
      expect(notesOf(clearHarmony(set))).toEqual(notesOf(set));
    }
  });

  it('AC-2.6.6/7 — Setting the arpeggio to None returns every Slot to the Pitch it holds; while an arpeggio is set the degree chips are absent, the note bands are inert, and the pitch strip says the notes follow the arpeggio: the Pitches come back', () => {
    let p = setProgression(melodic(), 'I-IV-V');
    p = note(p, 0, 0, 0, { degree: '5', octaveOffset: 0 });
    p = note(p, 0, 1, 0, { tone: 3, octaveOffset: 0 });
    const before = buildTimeline(p, 0).map((e) => e.pitch.midiNote);
    const arp = setArpeggio(p, 'up'); // deals Root, 3rd over the two Slots: C4, E4 — not G4, E4
    expect(arp.harmony.arpeggio).toBe('up');
    expect(buildTimeline(arp, 0).map((e) => e.pitch.midiNote)).not.toEqual(before);
    const back = setArpeggio(arp, 'none');
    expect('arpeggio' in back.harmony).toBe(false);
    expect(arpeggioDeal(back)).toBeNull();
    expect(buildTimeline(back, 0).map((e) => e.pitch.midiNote)).toEqual(before);
    expect(back.measures).toEqual(p.measures);
  });
});

describe('core/harmony — cycle mode: the fill in force (US-2.7)', () => {
  it('AC-2.12.3/4 — Changing the list, or switching between All and My list, while playing applies without a restart: the entry in force keeps its place and plays its repeats from the pass it is on before the cycle moves on through what it now steps through: a pass scheduled before the switch is read under the rule it was scheduled with', () => {
    const p = setProgression(melodic(), 'I-IV-V');
    // My list [10, 20] from pass 2, one cycle each: passes 2–4 fill 10, 5–7 fill 20, 8–10 fill 10, 11–13 fill 20.
    const list = { start: 10, baseLoop: 2, repeats: 1, order: [10, 20] };
    expect([5, 11].map((loop) => fillIndexFor(p, list, loop))).toEqual([20, 20]);
    // Switched to All while pass 11 is heard and pass 12 already scheduled: the new rule
    // starts from pass 12's fill under the old one, and pass 11 still reads the old.
    const all = { start: fillIndexFor(p, list, 12), baseLoop: 12, repeats: 1, order: null, previous: list };
    expect(all.start).toBe(20);
    expect(fillIndexFor(p, all, 11)).toBe(20);
    expect(fillIndexFor(p, all, 10)).toBe(10);
    expect(fillIndexFor(p, all, 12)).toBe(20);
    expect(fillIndexFor(p, all, 15)).toBe(21);
    // Two switches inside one lookahead chain: the oldest rule still reads the oldest passes.
    const again = { start: fillIndexFor(p, all, 13), baseLoop: 13, repeats: 1, order: [20, 30], previous: all };
    expect(fillIndexFor(p, again, 10)).toBe(10);
    expect(fillIndexFor(p, again, 12)).toBe(20);
    expect(fillIndexFor(p, again, 16)).toBe(30);
    // Without a previous rule a pass before the base reads the base's own start, as before.
    expect(fillIndexFor(p, { start: 7, baseLoop: 12, repeats: 1 }, 3)).toBe(7);
    // The progression counterpart carries a previous rule the same way.
    const q = setProgression(melodic(), 'I-IV-V');
    const old = { start: 0, baseLoop: 0, repeats: 1, order: [0, 5] };
    const fresh = { start: progressionIndexFor(q, old, 6), baseLoop: 6, repeats: 1, order: null, previous: old };
    expect(progressionIndexFor(q, fresh, 5)).toBe(progressionIndexFor(q, old, 5));
    expect(progressionIndexFor(q, fresh, 6)).toBe(fresh.start);
  });

  it('AC-2.7.2/1 — One repeat is one harmonic cycle — the passes the progression needs to return to its first chord at Measure 1 — so with the count at 4 under I–IV–V a fill is in force for twelve passes, and under the twelve-bar blues over eight Measures for twelve passes of eight Measures', () => {
    const p = setProgression(melodic(), 'I-IV-V');
    expect(cyclePasses(p)).toBe(3);
    const four = { start: 0, baseLoop: 0, repeats: 4 };
    for (let loop = 0; loop < 12; loop++) expect(fillIndexFor(p, four, loop), `pass ${loop}`).toBe(0);
    expect(fillIndexFor(p, four, 12)).toBe(1);
    expect(fillIndexFor(p, four, 23)).toBe(1);
    expect(fillIndexFor(p, four, 24)).toBe(2);

    let blues = melodic({ measures: 8 });
    blues = setProgression(blues, 'twelve-bar-blues');
    blues = setChange(blues, 'measure');
    expect(cyclePasses(blues)).toBe(3);
    expect(fillIndexFor(blues, four, 11)).toBe(0);
    expect(fillIndexFor(blues, four, 12)).toBe(1);

    // Counted from the base pass and the starting fill, with one repeat.
    const one = { start: 5, baseLoop: 7, repeats: 1 };
    expect(fillIndexFor(p, one, 7)).toBe(5);
    expect(fillIndexFor(p, one, 9)).toBe(5);
    expect(fillIndexFor(p, one, 10)).toBe(6);
    // Before the base pass nothing has advanced.
    expect(fillIndexFor(p, one, 2)).toBe(5);
  });

  it("AC-2.7.2/3 — Under All the order is the catalogue's, through all eight groups, wrapping from the last fill to the first; None is never in the cycle", () => {
    const p = setProgression(melodic(), 'I-IV-V');
    const n = ARPEGGIOS.length;
    expect(n).toBe(96);
    const one = { start: 0, baseLoop: 0, repeats: 1 };
    const sequence = Array.from({ length: n + 2 }, (_, k) => ARPEGGIOS[fillIndexFor(p, one, k * cyclePasses(p))].id);
    expect(sequence.slice(0, n)).toEqual(ARPEGGIOS.map((a) => a.id));
    expect(sequence[n]).toBe(ARPEGGIOS[0].id);
    expect(sequence[n + 1]).toBe(ARPEGGIOS[1].id);
    expect(sequence).not.toContain('none');
    expect([...new Set(ARPEGGIOS.map((a) => a.group))]).toEqual(['Chord tones', 'Fingerpicking', 'Open voicings', 'Drones', 'Pedal points', 'Scale walks', 'Repeated notes', 'Chromatic']);

    // A Pattern's own fill is where the cycle starts; none means the first.
    expect(fillIndexOf(p)).toBe(0);
    const alberti = ARPEGGIOS.findIndex((a) => a.id === 'alberti');
    expect(fillIndexOf(setArpeggio(p, 'alberti'))).toBe(alberti);
    expect(ARPEGGIOS[fillIndexFor(setArpeggio(p, 'alberti'), { start: alberti, baseLoop: 0, repeats: 1 }, 3)].id).toBe(ARPEGGIOS[alberti + 1].id);

    // The overlay: the fill in force substituted, the Pattern itself untouched.
    const over = withArpeggio(p, 'alberti');
    expect(over.harmony.arpeggio).toBe('alberti');
    expect('arpeggio' in p.harmony).toBe(false);
    expect(over.measures).toBe(p.measures);
    const plain = melodic();
    expect(withArpeggio(plain, 'alberti')).toBe(plain);
    const already = setArpeggio(p, 'alberti');
    expect(withArpeggio(already, 'alberti')).toBe(already);
  });
});

describe('core/harmony — cycle mode: the progression in force (US-2.10)', () => {
  it("AC-2.10.2/1 — One repeat is one harmonic cycle of the Pattern's own progression, counted exactly as Cycle fills counts its own; with Cycle fills also on, each catalogue steps forward independently on the shared repeats-count cadence rather than being coupled into one combined step", () => {
    const p = setProgression(melodic(), 'I-IV-V');
    expect(cyclePasses(p)).toBe(3);
    const four = { start: 0, baseLoop: 0, repeats: 4 };
    // Identical period math to fillIndexFor, since it is the same Pattern's own
    // harmonic cycle length driving both catalogues on the shared Repeats count.
    for (let loop = 0; loop < 12; loop++) expect(progressionIndexFor(p, four, loop), `pass ${loop}`).toBe(0);
    expect(progressionIndexFor(p, four, 12)).toBe(1);
    expect(progressionIndexFor(p, four, 23)).toBe(1);
    expect(progressionIndexFor(p, four, 24)).toBe(2);

    // Each catalogue advances independently: a fill-cycle step at loop 12 does
    // not itself move the progression cycle, which is counted from its own
    // start/baseLoop against the same repeats and Pattern.
    const fillCfg = { start: 3, baseLoop: 0, repeats: 4 };
    const progressionCfg = { start: 9, baseLoop: 0, repeats: 4 };
    expect(fillIndexFor(p, fillCfg, 12)).toBe(4);
    expect(progressionIndexFor(p, progressionCfg, 12)).toBe(10);
  });

  it("AC-2.10.2/3 — Under All the order is the catalogue's declared order — Three chords and repeats, Pop, Minor, Jazz, Blues, Modal and rock, Classical and folk, Indie and alt, Sus and open chords — wrapping from the last entry back to the first", () => {
    const p = setProgression(melodic(), 'I-IV-V');
    const n = PROGRESSIONS.length;
    const one = { start: 0, baseLoop: 0, repeats: 1 };
    const sequence = Array.from({ length: n + 2 }, (_, k) => PROGRESSIONS[progressionIndexFor(p, one, k * cyclePasses(p))].id);
    expect(sequence.slice(0, n)).toEqual(PROGRESSIONS.map((entry) => entry.id));
    expect(sequence[n]).toBe(PROGRESSIONS[0].id);
    expect(sequence[n + 1]).toBe(PROGRESSIONS[1].id);
    // The catalogue's group order names every heading AC-2.6.1/1 lists.
    const orderedGroups = [];
    for (const entry of PROGRESSIONS) if (!orderedGroups.includes(entry.group)) orderedGroups.push(entry.group);
    expect(orderedGroups).toEqual(['three', 'pop', 'minor', 'jazz', 'blues', 'modal', 'classical', 'indie', 'sus']);
  });

  it("AC-2.10.1/3 — Under All, turning progression cycling on puts the Pattern's own progression in force at once and begins the cycle from it — matched from the Pattern's own chords, or the first catalogue entry when they match none", () => {
    const p = setProgression(melodic(), 'I-IV-V');
    const iivvi = PROGRESSIONS.findIndex((entry) => entry.id === 'I-IV-V');
    expect(progressionIndexOf(p)).toBe(iivvi);

    // A Pattern with a progression edited into something the catalogue holds
    // no entry for matches none, so the cycle starts from the first.
    const custom = setChordDegree(p, 0, '2');
    expect(matchProgression(custom)).toBeNull();
    expect(progressionIndexOf(custom)).toBe(0);

    // The overlay: the progression in force substituted, the Pattern's own chords untouched.
    const jazz = PROGRESSIONS.find((entry) => entry.group === 'jazz');
    const over = withProgression(p, jazz.id);
    expect(matchProgression(over)).toBe(jazz.id);
    expect(matchProgression(p)).toBe('I-IV-V');
    const plain = melodic();
    expect(withProgression(plain, jazz.id)).toBe(plain);
    const already = withProgression(p, 'I-IV-V');
    expect(already).toBe(p);
  });
});

describe('core/harmony — voice each chord (US-2.11, research.md D-014)', () => {
  const C = { degree: '1', quality: 'maj' };
  const over = (chord, inversion) => ({ ...chord, inversion });
  const names = (chords, key = 'C') => chords.map((c) => chordName(c, key));
  const notesOf = (p, pass = 0) => buildTimeline(p, pass).map((e) => e.pitch.midiNote);
  /** `count` Slots on in Measure 1, one per Beat, then Slot 2 of each Beat. */
  const sounding = (p, count) => {
    for (let i = 0; i < count; i++) p = cycleAccent(p, 0, i % 4, Math.floor(i / 4));
    return p;
  };
  /** The note-on pitches of a MIDI file's one track, in order. */
  const midiNoteOns = (bytes) => {
    const text = (i) => String.fromCharCode(...bytes.slice(i, i + 4));
    let i = 14; // past the header chunk
    while (text(i) !== 'MTrk') i += 8 + ((bytes[i + 4] << 24) | (bytes[i + 5] << 16) | (bytes[i + 6] << 8) | bytes[i + 7]);
    const end = i + 8 + ((bytes[i + 4] << 24) | (bytes[i + 5] << 16) | (bytes[i + 6] << 8) | bytes[i + 7]);
    i += 8;
    const ons = [];
    while (i < end) {
      while (bytes[i++] & 0x80); // delta time
      const status = bytes[i++];
      if (status === 0xff) {
        i += 1;
        i += bytes[i] + 1;
      } else {
        if (status === 0x90 && bytes[i + 1] > 0) ons.push(bytes[i]);
        i += 2;
      }
    }
    return ons;
  };
  const dealt = (p) => {
    const deal = arpeggioDeal(p, 0);
    const out = [];
    p.measures[0].beats.forEach((b, bi) =>
      b.slots.forEach((s, si) => {
        if (s.on) out.push(soundingPitch(s, deal, 0, bi, si).step);
      })
    );
    return out;
  };

  it("AC-2.11.1/3 — A chord over its root is named without a slash and its numeral is unchanged; an inverted chord's numeral names the member in the bass: G/B reads V/3 and C7 over its 7th reads I7/7", () => {
    const G = { degree: '5', quality: 'maj' };
    expect(chordName(G, 'C')).toBe('G');
    expect(chordNumeral(G)).toBe('V');
    expect(chordName(over(G, 1), 'C')).toBe('G/B');
    expect(chordNumeral(over(G, 1))).toBe('V/3');
    const C7 = { degree: '1', quality: '7' };
    expect(chordName(over(C7, 3), 'C')).toBe('C7/Bb');
    expect(chordNumeral(over(C7, 3))).toBe('I7/7');
    // The bass is spelled as the member it is, from the chord's own letters.
    expect(chordName(over({ degree: 'b2', quality: 'maj' }, 1), 'C')).toBe('Db/F');
    expect(chordName(over({ degree: '2', quality: 'min' }, 2), 'C')).toBe('Dm/A');
  });

  it("AC-2.11.1/4 — Changing a chord's root or quality keeps its bass member where the new chord has one, and returns it to the root otherwise: Cmaj7 over its 7th made a triad sits over C, and G/B moved to A sits over C♯", () => {
    let p = chooseProgression(melodic(), 'I-IV-V');
    p = setChordQuality(p, 0, 'maj7');
    p = setChordBass(p, 0, 3);
    expect(chordName(p.harmony.chords[0], 'C')).toBe('Cmaj7/B');
    // A quality that still has a 7th keeps it in the bass; a triad has none.
    expect(chordName(setChordQuality(p, 0, '7').harmony.chords[0], 'C')).toBe('C7/Bb');
    expect(setChordQuality(p, 0, 'maj').harmony.chords[0]).toEqual({ degree: '1', quality: 'maj' });
    // A root change keeps the member: the 3rd of G was B; the 3rd of A is C♯.
    p = setChordBass(setVoicing(p, 'root'), 2, 1);
    expect(chordName(p.harmony.chords[2], 'C')).toBe('G/B');
    expect(chordName(setChordDegree(p, 2, '6').harmony.chords[2], 'C')).toBe('A/C#');
    // Out of the chord's members is refused: a triad has no fourth member.
    expect(() => setChordBass(p, 1, 3)).toThrow(/members/);
  });

  it("AC-2.11.2/1 — The members below the bass are lifted an octave, keeping the chord's order: under C/E at octave 4 the 3rd sounds E4, the 5th G4 and the Root C5; under C7/B♭ the 7th sounds B♭4, the Root C5, the 3rd E5 and the 5th G5", () => {
    const midi = (chord, tone) => resolveChordTone({ tone, octaveOffset: 0 }, chord, 'C').midiNote;
    const name = (chord, tone) => chordToneName({ tone, octaveOffset: 0 }, chord, 'C').text;
    const CoverE = over(C, 1);
    expect([3, 5, 1].map((t) => name(CoverE, t))).toEqual(['E4', 'G4', 'C5']);
    expect(chordStack(CoverE).map((m) => m.tone)).toEqual([3, 5, 1]);
    const C7overBb = over({ degree: '1', quality: '7' }, 3);
    expect([7, 1, 3, 5].map((t) => name(C7overBb, t))).toEqual(['Bb4', 'C5', 'E5', 'G5']);
    expect([7, 1, 3, 5].map((t) => midi(C7overBb, t))).toEqual([70, 72, 76, 79]);
    // A 9th in the bass: the rest of the chord stacks above it in its own order.
    const C9overD = over({ degree: '1', quality: '9' }, 4);
    expect([9, 1, 3, 5, 7].map((t) => name(C9overD, t))).toEqual(['D4', 'C5', 'E5', 'G5', 'Bb5']);
    // A role the chord lacks still falls back to its next-lower member (AC-2.6.4/2), where that member sits.
    expect(name(CoverE, 7)).toBe('G4');
  });

  it("AC-2.11.2/2 — The bass sits in the armed octave whatever the chord's root: in C at octave 4, G/D sounds D4, G4 and B4, and G/B sounds B4, D5 and G5", () => {
    const G = { degree: '5', quality: 'maj' };
    const stack = (chord, octaveOffset = 0) => chordStack(chord).map((m) => chordToneName({ tone: m.tone, octaveOffset }, chord, 'C').text);
    expect(stack(over(G, 2))).toEqual(['D4', 'G4', 'B4']);
    expect(stack(over(G, 1))).toEqual(['B4', 'D5', 'G5']);
    expect(stack(G)).toEqual(['G4', 'B4', 'D5']);
    // The armed octave moves the whole stack.
    expect(stack(over(G, 2), 1)).toEqual(['D5', 'G5', 'B5']);
  });

  it('AC-2.11.2/7 — The armed octave is the same C-to-B octave in every Key, for the bass and for the shapes that choose it: in G at octave 4, Bm/F♯ sounds F♯4 B4 D5 and D/F♯ sounds F♯4 A4 D5, and Closest measures each candidate where it would sound in that octave', () => {
    const spelled = (chord, key) => chordStack(chord, key).map((m) => chordToneName({ tone: m.tone, octaveOffset: 0 }, chord, key).text);
    const bm = over({ degree: '3', quality: 'min' }, 2);
    expect(chordName(bm, 'G')).toBe('Bm/F#');
    expect(spelled(bm, 'G')).toEqual(['F#4', 'B4', 'D5']);
    const d = over({ degree: '5', quality: 'maj' }, 1);
    expect(spelled(d, 'G')).toEqual(['F#4', 'A4', 'D5']);
    expect(spelled({ degree: '5', quality: 'maj' }, 'G')).toEqual(['D4', 'F#4', 'A4']);
    // In C the same stacks are where they always were.
    expect(spelled(bm, 'C')).toEqual(['B4', 'E5', 'G5']);
    // Closest in G: G, C/G, D/F♯ — every bass between C4 and B4, the keyboard voicing.
    const p = chooseProgression(melodic({ key: 'G' }), 'I-IV-V');
    expect(names(p.harmony.chords, 'G')).toEqual(['G', 'C/G', 'D/F#']);
    expect(matchVoicing(p.harmony.chords, 'G')).toBe('closest');
    expect(p.harmony.chords.map((c) => spelled(c, 'G'))).toEqual([['G4', 'B4', 'D5'], ['G4', 'C5', 'E5'], ['F#4', 'A4', 'D5']]);
    // Measured upward from the tonic, as before, D/A would have been chosen — a seventh above G instead of a step below it.
    expect(names(voiceChords(p.harmony.chords, 'closest', 'C'), 'G')).toEqual(['G', 'C/G', 'D/A']);
    // A stored Root under Bm/F♯ sounds B4, in playback as on paper.
    let q = sounding(setChordBass(setChordQuality(setChordDegree(setVoicing(p, 'root'), 0, '3'), 0, 'min'), 0, 2), 1);
    q = setPitch(q, 0, 0, 0, { tone: 1, octaveOffset: 0 });
    expect(buildTimeline(q, 0)[0].pitch.midiNote).toBe(71);
  });

  it("AC-2.11.2/3 — A fill deals the stack from the bass up, each step keeping its role's name: Ascending over C/E sounds E G C′ as 3rd, 5th, Root; Descending C′ G E; Alberti E C′ G C′; Root only E; Up to the octave E G C′ E′; Travis picking E G′ C′ E′", () => {
    let p = sounding(chooseProgression(melodic(), 'I-IV-V'), 4);
    p = setVoicing(p, 'root');
    p = setChordBass(p, 0, 1); // C/E in force at rest
    const under = (order) => notesOf(setArpeggio(p, order));
    const roles = (order) => dealt(setArpeggio(p, order)).map((s) => stepLabel(s));
    expect(under('up')).toEqual([64, 67, 72, 64]);
    expect(roles('up')).toEqual(['3', '5', 'R', '3']);
    expect(under('down')).toEqual([72, 67, 64, 72]);
    expect(under('alberti')).toEqual([64, 72, 67, 72]);
    expect(under('root')).toEqual([64, 64, 64, 64]);
    expect(under('up-octave')).toEqual([64, 67, 72, 76]);
    expect(roles('up-octave')).toEqual(['3', '5', 'R', '3↑']);
    expect(under('travis')).toEqual([64, 79, 72, 76]);
    // Each chord deals its own stack: the IV, over its root, opens on F.
    expect(notesOf(setArpeggio(p, 'up'), 1)).toEqual([65, 69, 72, 65]);
  });

  it("AC-2.11.2/3 — A fill deals the stack from the bass up, each step keeping its role's name: Ascending over C/E sounds E G C′ as 3rd, 5th, Root; Descending C′ G E; Alberti E C′ G C′; Root only E; Up to the octave E G C′ E′; Travis picking E G′ C′ E′: a triad with a bass chosen among seventh chords", () => {
    // The maintainer's Pattern (2026-11-01): Em7(no3), Em7(no3), Bm/F♯ in G. The 7th belongs to the Em7s only;
    // it must not take a position in Bm's stack, which is F♯ B D from the bass up.
    let p = setChange(setProgression(melodic({ key: 'G', measures: 3 }), 'I-IV-V'), 'measure');
    for (let m = 0; m < 3; m++) for (let s = 0; s < 4; s++) p = cycleAccent(p, m, 0, s); // four Slots a Measure
    for (const i of [0, 1]) {
      p = setChordOmit(setChordQuality(setChordDegree(p, i, '6'), i, 'm7'), i, 3, true);
    }
    p = setChordBass(setChordQuality(setChordDegree(p, 2, '3'), 2, 'min'), 2, 2);
    expect(p.harmony.chords.map((c) => chordName(c, 'G'))).toEqual(['Em7(no3)', 'Em7(no3)', 'Bm/F#']);
    const bm = p.harmony.chords[2];
    // The chord's own members, from the bass up; the 7th it lacks is not dealt.
    expect(arpeggioRoles(p, bm)).toEqual([5, 1, 3]);
    const third = (id) => notesOf(setArpeggio(p, id)).slice(8, 12);
    expect(third('leap-home')).toEqual([66, 74, 71, 66]); // F♯ D B F♯
    expect(third('alberti')).toEqual([66, 74, 71, 74]); // F♯ D B D
    expect(third('up')).toEqual([66, 71, 74, 66]); // F♯ B D, then round again
    expect(arpeggioSequence('up', p, bm).map(stepLabel)).toEqual(['5', 'R', '3']);
    expect(arpeggioSequence('travis', p, bm).map(stepLabel)).toEqual(['5', 'R↑', '3', '5↑']);
    // Over the same chord with its 3rd in the bass, Alberti is D B F♯ B.
    const bd = setChordBass(p, 2, 1);
    expect(notesOf(setArpeggio(bd, 'alberti')).slice(8, 12)).toEqual([62, 71, 66, 71]);
    // The seventh chords are untouched: Descending over Em7(no3) is still D B E D (AC-2.16.2/1).
    expect(notesOf(setArpeggio(p, 'down')).slice(0, 4)).toEqual([74, 71, 64, 74]);
  });

  it('AC-2.11.2/4 — A stored chord-tone Pitch resolves through the same stack as a fill, in playback, on the score and in the MIDI file alike: a Root under C/E sounds C5', () => {
    let p = sounding(chooseProgression(melodic(), 'I-IV-V'), 3);
    p = setChordBass(setVoicing(p, 'root'), 0, 1);
    p = setPitch(p, 0, 0, 0, { tone: 1, octaveOffset: 0 });
    p = setPitch(p, 0, 1, 0, { tone: 3, octaveOffset: 0 });
    p = setPitch(p, 0, 2, 0, { tone: 5, octaveOffset: 0 });
    expect(notesOf(p)).toEqual([72, 64, 67]);
    const score = buildScore(p);
    const written = score.passes[0].measures[0].beats.flatMap((b) => b.items.filter((i) => i.kind === 'note').map((i) => i.name.text));
    expect(written).toEqual(['C5', 'E4', 'G4']);
    expect(score.passes[0].measures[0].chordLabel).toBe('C/E');
    // The MIDI file is the timeline (AC-2.6.4/6): the same three notes.
    expect(midiNoteOns(buildMidi(p)).slice(0, 3)).toEqual([72, 64, 67]);
    // The same line under the fill: Ascending deals the stack and sounds E4 G4 C5.
    expect(notesOf(setArpeggio(p, 'up'))).toEqual([64, 67, 72]);
  });

  it("AC-2.11.2/5 — Drones and scale walks are unmoved by the bass: Chord root drone over C/E still sounds the chord's root C′ between the stack's notes, and Scale up still starts on C", () => {
    let p = sounding(chooseProgression(melodic(), 'I-IV-V'), 6);
    p = setChordBass(setVoicing(p, 'root'), 0, 1);
    expect(notesOf(setArpeggio(p, 'root-drone'))).toEqual([64, 72, 67, 72, 72, 72]);
    expect(notesOf(setArpeggio(p, 'scale-up-major'))).toEqual([60, 62, 64, 65, 67, 69]);
    expect(notesOf(setArpeggio(p, 'drone-above'))).toEqual([64, 72, 67, 72, 72, 72]);
  });

  it('AC-2.11.2/6 — A chord with no bass chosen sounds as it always has — its root in the armed octave, the members above — so a Pattern saved before voicings existed is unchanged', () => {
    const G9 = { degree: '5', quality: '9' };
    expect(chordStack(G9).map((m) => m.offset)).toEqual([7, 11, 14, 17, 21]);
    expect(chordStack({ ...G9, inversion: 0 })).toEqual(chordStack(G9));
    expect(chordName(G9, 'C')).toBe('G9');
    let p = sounding(chooseProgression(melodic(), 'I-IV-V'), 4);
    p = setVoicing(p, 'root');
    expect(p.harmony.chords.every((c) => !('inversion' in c))).toBe(true);
    expect(notesOf(setArpeggio(p, 'up'))).toEqual([60, 64, 67, 60]);
    expect(notesOf(setArpeggio(p, 'up'), 1)).toEqual([65, 69, 72, 65]);
  });

  it('AC-2.11.3/2 — Root position puts every chord over its root', () => {
    const chords = [over(C, 2), over({ degree: '5', quality: '7' }, 3), { degree: '6', quality: 'min', inversion: 1 }];
    expect(voiceChords(chords, 'root')).toEqual([{ degree: '1', quality: 'maj' }, { degree: '5', quality: '7' }, { degree: '6', quality: 'min' }]);
    expect(matchVoicing(voiceChords(chords, 'root'))).toBe('root');
  });

  it('AC-2.11.3/3 — Closest keeps the first chord over its root and gives each chord after it the bass under which its notes move least from the chord before: I–IV–V in C voices C, F/C, G/D and I–V–vi–IV voices C, G/D, Am/E, F', () => {
    expect(names(voiceChords(spellProgression('I-IV-V'), 'closest'))).toEqual(['C', 'F/C', 'G/D']);
    expect(names(voiceChords(spellProgression('I-V-vi-IV'), 'closest'))).toEqual(['C', 'G/D', 'Am/E', 'F']);
    // The first chord is over its root even when it arrives inverted.
    const voiced = voiceChords([over(C, 2), { degree: '4', quality: 'maj' }], 'closest');
    expect(names(voiced)).toEqual(['C', 'F/C']);
    expect(matchVoicing(voiced)).toBe('closest');
  });

  it('AC-2.11.3/4 — Rising bass gives each chord the lowest bass above the one before, starting again from the bottom of the octave when none is higher, and Falling bass the mirror: I–V–vi–IV in C rises C, G/D, Am/E, F and falls C, G/B, Am, F', () => {
    expect(names(voiceChords(spellProgression('I-V-vi-IV'), 'rising'))).toEqual(['C', 'G/D', 'Am/E', 'F']);
    expect(names(voiceChords(spellProgression('I-V-vi-IV'), 'falling'))).toEqual(['C', 'G/B', 'Am', 'F']);
    // Rising from B (the highest bass in the octave) has nowhere higher to go, so it starts again from C.
    const vii = [{ degree: '7', quality: 'dim' }, { degree: '1', quality: 'maj' }];
    expect(names(voiceChords(vii, 'rising'))).toEqual(['Bdim', 'C']);
    // Falling from C has nowhere lower, so it starts again from the top: B in the bass of G.
    expect(names(voiceChords(spellProgression('I-V'), 'falling'))).toEqual(['C', 'G/B']);
  });

  it('AC-2.11.3/5 — Rising then falling rises to the middle chord and falls after it: I–V–vi–IV in C voices C, G/D, Am/E, F/C', () => {
    expect(names(voiceChords(spellProgression('I-V-vi-IV'), 'arch'))).toEqual(['C', 'G/D', 'Am/E', 'F/C']);
    expect(names(voiceChords(spellProgression('I-IV-V'), 'arch'))).toEqual(['C', 'F', 'G/D']);
    expect(matchVoicing(voiceChords(spellProgression('I-V-vi-IV'), 'arch'))).toBe('arch');
  });

  it('AC-2.11.3/7 — Choosing a catalogue progression voices it Closest, and progression cycling puts each catalogue entry in force voiced Closest', () => {
    const p = chooseProgression(melodic(), 'I-V-vi-IV');
    expect(names(p.harmony.chords)).toEqual(['C', 'G/D', 'Am/E', 'F']);
    expect(matchVoicing(p.harmony.chords)).toBe('closest');
    // The overlay: the entry in force is voiced the same way, and the Pattern is untouched.
    const over = withProgression(p, 'I-IV-V');
    expect(names(over.harmony.chords)).toEqual(['C', 'F/C', 'G/D']);
    expect(names(p.harmony.chords)).toEqual(['C', 'G/D', 'Am/E', 'F']);
    // Choosing a shape writes every chord; a bass chosen by hand after it matches no shape.
    const falling = setVoicing(p, 'falling');
    expect(names(falling.harmony.chords)).toEqual(['C', 'G/B', 'Am', 'F']);
    expect(matchVoicing(falling.harmony.chords)).toBe('falling');
    expect(matchVoicing(setChordBass(falling, 3, 1).harmony.chords)).toBe(null);
  });

  it('AC-2.11.4/2 — A saved Pattern whose chords name no bass loads in root position with nothing rewritten: no migration runs and the stores keep their schemaVersion', () => {
    const backing = new Map();
    useBackingStore(backing);
    const saved = { ...sounding(setVoicing(chooseProgression(melodic(), 'I-IV-V'), 'root'), 4), id: 'p_old', name: 'Before voicings' };
    saved.harmony.arpeggio = 'up';
    expect(saved.harmony.chords.every((c) => !('inversion' in c))).toBe(true);
    backing.set(PATTERNS_KEY, JSON.stringify({ schemaVersion: 1, patterns: [saved] }));
    const raw = backing.get(PATTERNS_KEY);
    const loaded = loadAll().find((x) => x.id === 'p_old');
    expect(() => validate(loaded)).not.toThrow();
    expect(loaded.harmony.chords).toEqual(saved.harmony.chords);
    expect(notesOf(loaded)).toEqual([60, 64, 67, 60]);
    expect(names(loaded.harmony.chords)).toEqual(['C', 'F', 'G']);
    expect(backing.get(PATTERNS_KEY)).toBe(raw);
    expect(CURRENT_VERSION).toBe(1);
    useBackingStore(new Map());
  });

  it("AC-2.11.4/3 — Two Patterns alike but for one chord's bass are not duplicates", () => {
    const a = sounding(chooseProgression(melodic(), 'I-IV-V'), 4);
    const b = setChordBass(a, 1, 0);
    expect(pitchFingerprint(b)).not.toBe(pitchFingerprint(a));
    expect(pitchFingerprint(setChordBass(a, 1, 2))).toBe(pitchFingerprint(a));
  });

  it('AC-2.11.4/4 — Every shipped Pattern with a progression is voiced Closest in the library file', () => {
    const shipped = seed.patterns.filter((p) => p.harmony?.chords?.length);
    expect(shipped.length).toBeGreaterThan(100);
    for (const p of shipped) {
      expect(p.harmony.chords, p.name).toEqual(voiceChords(p.harmony.chords, 'closest', p.key));
      expect(() => validate({ ...p, id: 'x' })).not.toThrow();
    }
    // Not root position across the board: the voicing did something.
    expect(shipped.some((p) => p.harmony.chords.some((c) => c.inversion > 0))).toBe(true);
  });
});

describe('core/harmony — what a cycle steps through (US-2.12)', () => {
  const ids = (catalogue, ...picked) => picked.map((k) => catalogue[k].id);

  it("AC-2.12.3/1 — Under My list the cycle steps through the listed entries alone, in the catalogue's order whatever order they were ticked in, wrapping from the last listed to the first; with one entry listed, that one stays in force", () => {
    const p = setProgression(melodic(), 'I-IV-V');
    const passes = cyclePasses(p);
    // Ticked out of order: the order is still the catalogue's.
    const order = cycleOrder(ARPEGGIOS, { from: 'list', list: ids(ARPEGGIOS, 30, 4, 17) });
    expect(order).toEqual([4, 17, 30]);
    const one = { start: 4, baseLoop: 0, repeats: 1, order };
    const sequence = Array.from({ length: 7 }, (_, k) => fillIndexFor(p, one, k * passes));
    expect(sequence).toEqual([4, 17, 30, 4, 17, 30, 4]);

    // The same for progressions, over their own catalogue.
    const progressions = cycleOrder(PROGRESSIONS, { from: 'list', list: ids(PROGRESSIONS, 200, 9) });
    expect(progressions).toEqual([9, 200]);
    const run = Array.from({ length: 4 }, (_, k) =>
      progressionIndexFor(p, { start: 9, baseLoop: 0, repeats: 2, order: progressions }, k * 2 * passes)
    );
    expect(run).toEqual([9, 200, 9, 200]);

    // One entry listed: it stays in force pass after pass.
    const single = cycleOrder(ARPEGGIOS, { from: 'list', list: ids(ARPEGGIOS, 12) });
    for (let loop = 0; loop < 20; loop++) expect(fillIndexFor(p, { start: 12, repeats: 1, order: single }, loop)).toBe(12);
  });

  it("AC-2.12.3/1 — Under My list the cycle steps through the listed entries alone, in the catalogue's order whatever order they were ticked in, wrapping from the last listed to the first; with one entry listed, that one stays in force: All, an empty list and unknown ids step through the whole catalogue", () => {
    const all = ARPEGGIOS.map((_, i) => i);
    expect(cycleOrder(ARPEGGIOS)).toEqual(all);
    expect(cycleOrder(ARPEGGIOS, { from: 'all', list: ids(ARPEGGIOS, 3) })).toEqual(all);
    expect(cycleOrder(ARPEGGIOS, { from: 'list', list: [] })).toEqual(all);
    expect(cycleOrder(ARPEGGIOS, { from: 'list', list: ['no-such-fill'] })).toEqual(all);
    expect(cycleOrder(ARPEGGIOS, { from: 'list', list: ['no-such-fill', ARPEGGIOS[5].id] })).toEqual([5]);
    // Under the whole catalogue the order changes nothing about the stepping.
    const p = setProgression(melodic(), 'I-IV-V');
    for (let loop = 0; loop < 60; loop += 3) {
      expect(fillIndexFor(p, { start: 7, repeats: 1, order: all }, loop)).toBe(fillIndexFor(p, { start: 7, repeats: 1 }, loop));
    }
  });

  it("AC-2.12.3/2 — Turning a cycle on, or the second Stop, begins it from the Pattern's own fill or progression when that is listed, and otherwise from the first listed entry after it in the catalogue's order, wrapping round", () => {
    const order = [4, 17, 30];
    expect(cycleStart(17, order)).toBe(17);
    expect(cycleStart(5, order)).toBe(17);
    expect(cycleStart(0, order)).toBe(4);
    // Past the last listed, it wraps to the first.
    expect(cycleStart(40, order)).toBe(4);
    // Under All every entry is listed, so the Pattern's own is where it begins.
    const all = ARPEGGIOS.map((_, i) => i);
    expect(cycleStart(22, all)).toBe(22);

    // Seeded from the Pattern itself, as main.js does.
    const p = setArpeggio(setProgression(melodic(), 'I-IV-V'), 'alberti');
    const alberti = fillIndexOf(p);
    const listed = cycleOrder(ARPEGGIOS, { from: 'list', list: ids(ARPEGGIOS, alberti + 2, alberti - 1) });
    expect(cycleStart(fillIndexOf(p), listed)).toBe(alberti + 2);
    const iivvi = progressionIndexOf(p);
    const progressions = cycleOrder(PROGRESSIONS, { from: 'list', list: ids(PROGRESSIONS, iivvi) });
    expect(cycleStart(progressionIndexOf(p), progressions)).toBe(iivvi);
  });

  it('AC-2.12.3/3 — A fill or progression chosen by hand in the picker while cycling is where the cycle begins again, listed or not; after its repeats the cycle moves on to the first listed entry after it', () => {
    const p = setProgression(melodic(), 'I-IV-V');
    const passes = cyclePasses(p);
    const order = [4, 17, 30];
    // Chosen by hand: index 20, not listed. In force for its repeats, then 30, then round.
    const hand = { start: 20, baseLoop: 0, repeats: 2, order };
    expect(fillIndexFor(p, hand, 0)).toBe(20);
    expect(fillIndexFor(p, hand, 2 * passes - 1)).toBe(20);
    expect(fillIndexFor(p, hand, 2 * passes)).toBe(30);
    expect(fillIndexFor(p, hand, 4 * passes)).toBe(4);
    expect(fillIndexFor(p, hand, 6 * passes)).toBe(17);
    // Chosen past the last listed: it moves on to the first.
    expect(fillIndexFor(p, { start: 45, repeats: 1, order }, passes)).toBe(4);
    // A progression the same way.
    expect(progressionIndexFor(p, { start: 100, repeats: 1, order: [9, 200] }, 0)).toBe(100);
    expect(progressionIndexFor(p, { start: 100, repeats: 1, order: [9, 200] }, passes)).toBe(200);
    expect(progressionIndexFor(p, { start: 100, repeats: 1, order: [9, 200] }, 2 * passes)).toBe(9);
  });
});
