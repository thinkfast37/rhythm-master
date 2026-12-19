/**
 * A Section's MIDI export (AC-19.11.5): one file per layer, each one
 * combined loop long, in one archive.
 */
import { describe, it, expect } from 'vitest';
import { buildMidi, buildChainMidi, buildSectionMidi, sectionZipFilename, midiFilename, TICKS_PER_QUARTER } from '../../../src/export/midi.js';
import { buildZip } from '../../../src/core/zip.js';
import { readZip } from '../../zip-reader.js';
import { layered, layeredLoopDuration } from '../../../src/core/section.js';
import { create, cycleAccent, setPitch, addMeasure, setTimeSignatureAll } from '../../../src/core/pattern.js';
import { setProgression, setArpeggio, setChange, cyclePasses } from '../../../src/core/harmony.js';
import { buildTimeline } from '../../../src/core/timeline.js';
import { recordNote } from '../../../src/core/composer.js';
import { createChain, addEntry } from '../../../src/core/chain.js';

function findChunk(bytes, id) {
  for (let i = 0; i < bytes.length - 8; i++) {
    if (String.fromCharCode(...bytes.slice(i, i + 4)) !== id) continue;
    const len = (bytes[i + 4] << 24) | (bytes[i + 5] << 16) | (bytes[i + 6] << 8) | bytes[i + 7];
    return bytes.slice(i + 8, i + 8 + len);
  }
  return null;
}
function trackEvents(bytes) {
  const track = findChunk(bytes, 'MTrk');
  const events = [];
  let i = 0;
  let tick = 0;
  while (i < track.length) {
    let delta = 0;
    for (;;) {
      const b = track[i++];
      delta = (delta << 7) | (b & 0x7f);
      if ((b & 0x80) === 0) break;
    }
    tick += delta;
    const status = track[i++];
    if (status === 0xff) {
      const type = track[i++];
      const len = track[i++];
      events.push({ tick, status, type, data: [...track.slice(i, i + len)] });
      i += len;
    } else {
      events.push({ tick, status, data: [track[i], track[i + 1]] });
      i += 2;
    }
  }
  return events;
}
const noteOns = (bytes) => trackEvents(bytes).filter((e) => e.status === 0x90 || e.status === 0x99);
const endTick = (bytes) => trackEvents(bytes).find((e) => e.status === 0xff && e.type === 0x2f).tick;
const tempoOf = (bytes) => trackEvents(bytes).find((e) => e.status === 0xff && e.type === 0x51).data;

function fourBeats(name, tempo = 120) {
  let p = { ...create(name), id: name.toLowerCase().replace(/\s/g, '-'), tempo };
  for (let b = 0; b < 4; b++) p = cycleAccent(p, 0, b, 0);
  return p;
}
function melody(name, key = 'C') {
  let p = { ...fourBeats(name), soundMode: 'melodic', key, scale: 'ionian' };
  for (let b = 0; b < 4; b++) p = setPitch(p, 0, b, 0, { degree: '1', octaveOffset: 0 });
  return p;
}
function chords(name) {
  let p = setProgression(melody(name), 'I-IV-V');
  p = setChange(p, 'pass');
  return setArpeggio(p, 'up');
}
function twoBars(name) {
  let p = addMeasure(fourBeats(name));
  for (let b = 0; b < 4; b++) p = cycleAccent(p, 1, b, 0);
  return p;
}

describe('export/midi for a Section (AC-19.11.5)', () => {
  it("AC-19.11.5/1 — Export section MIDI downloads one ZIP holding one `.mid` per layer, the composition first and the rest in their order, each named with its position and the Pattern's name; muted layers are included", () => {
    const set = layered(melody('My Line'), [{ pattern: twoBars('Son Clave 3-2') }, { pattern: fourBeats('Bossa Nova!'), muted: true }]);
    const files = buildSectionMidi(set);
    expect(files.map((f) => f.name)).toEqual(['01-my-line.mid', '02-son-clave-3-2.mid', '03-bossa-nova.mid']);
    for (const f of files) expect(String.fromCharCode(...f.bytes.slice(0, 4))).toBe('MThd');
    // The muted layer is a file like any other, with its notes.
    expect(noteOns(files[2].bytes).length).toBeGreaterThan(0);
    // One archive, the files in order and intact.
    const back = readZip(buildZip(files));
    expect(back.map((e) => e.name)).toEqual(files.map((f) => f.name));
    back.forEach((e, i) => expect([...e.bytes]).toEqual([...files[i].bytes]));
  });

  it('AC-19.11.5/5 — A part on Drums is written on the General MIDI drum channel, at the note numbers its keys name, so a DAW opens it as a drum kit; every other pitched part stays on channel 1', () => {
    // Kick and snare written in C; the section is in G.
    let kit = { ...melody('Kit', 'C') };
    [36, 38, 36, 38].forEach((midi, b) => (kit = recordNote(kit, { measureIndex: 0, beatIndex: b, slotIndex: 0 }, midi)));
    const composition = melody('Line', 'G');
    const set = layered(composition, [{ pattern: kit, instrument: 'drums' }, { pattern: { ...kit, name: 'Low line' }, instrument: 'bass' }]);
    const files = buildSectionMidi(set);
    const ons = (i) => trackEvents(files[i].bytes).filter((e) => (e.status & 0xf0) === 0x90);
    // The Drums part: channel 10 (status 0x99), at the notes its keys name — not moved to G.
    expect(ons(1).every((e) => e.status === 0x99)).toBe(true);
    expect(ons(1).map((e) => e.data[0])).toEqual([36, 38, 36, 38]);
    // Every other pitched part: channel 1 (status 0x90), in the section's Key.
    expect(ons(0).every((e) => e.status === 0x90)).toBe(true);
    expect(ons(2).every((e) => e.status === 0x90)).toBe(true);
    expect(ons(2).map((e) => e.data[0])).toEqual([43, 45, 43, 45]);
    // The composition itself on Drums is written the same way.
    const own = buildSectionMidi(layered(kit, [{ pattern: composition }], { instrument: 'drums' }));
    const first = trackEvents(own[0].bytes).filter((e) => (e.status & 0xf0) === 0x90);
    expect(first.every((e) => e.status === 0x99)).toBe(true);
    expect(first.map((e) => e.data[0])).toEqual([36, 38, 36, 38]);
    // A Pattern's own export is untouched: melodic on channel 1.
    expect(trackEvents(buildMidi(kit)).filter((e) => (e.status & 0xf0) === 0x90).every((e) => e.status === 0x90)).toBe(true);
  });

  it("AC-19.11.5/2 — Each file spans one combined loop: the layer's own timeline for each of its repeats, a progression walking its chords across them, at the composition's tempo, tempo unit, swing and Key, so every file in the archive has the same length", () => {
    const composition = { ...melody('Line', 'G'), tempo: 90, swingAmount: 30 };
    const set = layered(composition, [{ pattern: twoBars('Bed') }, { pattern: { ...chords('Changes'), tempo: 200 } }]);
    // Loop: the composition (1 bar) × 6, the bed (2 bars) × 3, the progression (3 bars) × 2.
    expect(set.layers.map((l) => l.repeats)).toEqual([6, 3, 2]);
    const files = buildSectionMidi(set);
    const ends = files.map((f) => endTick(f.bytes));
    expect(new Set(ends).size).toBe(1);
    // Six bars of 4/4 at 480 ticks a quarter.
    expect(ends[0]).toBe(6 * 4 * TICKS_PER_QUARTER);
    // At the composition's tempo in every file — 90 BPM is 666,667 µs a quarter.
    for (const f of files) expect(tempoOf(f.bytes)).toEqual([0x0a, 0x2c, 0x2b]);
    // The composition's notes: four a bar, six bars; in G, every one a G.
    const own = noteOns(files[0].bytes);
    expect(own).toHaveLength(24);
    expect(own.every((e) => e.data[0] % 12 === 7)).toBe(true);
    // The progression walks I–IV–V across its repeats: six passes, two cycles, as the transport plays it.
    const changes = noteOns(files[2].bytes).map((e) => e.data[0]);
    const expected = [];
    const under = set.layers[2].pattern;
    for (let pass = 0; pass < 6; pass++) for (const e of buildTimeline(under, pass)) expected.push(e.pitch.midiNote);
    expect(changes).toEqual(expected);
    expect(cyclePasses(under)).toBe(3);
    // Every file is built from its layer under the composition's settings — the swing among them.
    expect(set.layers.map((l) => l.pattern.swingAmount)).toEqual([30, 30, 30]);
    expect(set.layers.slice(1).map((l) => l.pattern.tempoUnit)).toEqual(['quarter', 'quarter']);
    // The file's length is the combined loop's.
    expect(endTick(files[1].bytes) / TICKS_PER_QUARTER).toBeCloseTo(layeredLoopDuration(set) / (60 / 90), 6);
  });

  it('AC-19.11.5/3 — The archive is named after the Section once it has been saved, and after the composition otherwise', () => {
    const composition = melody('My Line');
    expect(sectionZipFilename({ id: 'arr_1', name: 'Evening Bed' }, composition)).toBe('evening-bed.zip');
    expect(sectionZipFilename({ id: null, name: '' }, composition)).toBe('my-line.zip');
    expect(sectionZipFilename(null, composition)).toBe('my-line.zip');
    expect(sectionZipFilename({ id: 'arr_2', name: '   ' }, composition)).toBe('my-line.zip');
  });

  it("AC-19.11.5/4 — Export section MIDI is available for a composition alone, its ZIP holding that one part's file, and the Pattern's own MIDI export and a Chain's are unchanged", () => {
    // A composition alone: one file, its own one loop.
    const solo = buildSectionMidi(layered(melody('Line'), []));
    expect(solo.map((f) => f.name)).toEqual(['01-line.mid']);
    expect([...solo[0].bytes.slice(0, 4)].map((b) => String.fromCharCode(b)).join('')).toBe('MThd');
    expect(noteOns(solo[0].bytes).length).toBeGreaterThan(0);
    // The Pattern's own file: one harmonic cycle, as before, however it is layered.
    const changes = chords('Changes');
    const alone = buildMidi(changes);
    expect(endTick(alone)).toBe(3 * 4 * TICKS_PER_QUARTER);
    expect(noteOns(alone)).toHaveLength(12);
    layered(melody('Line'), [{ pattern: changes }]);
    expect([...buildMidi(changes)]).toEqual([...alone]);
    expect(midiFilename(changes)).toBe('changes.mid');
    // A Chain's file: its entries' passes, untouched by the pass-count parameter.
    const chain = addEntry(createChain('Bed', changes.id), 0, 'down', 2);
    const chainFile = buildChainMidi(chain, (id) => (id === changes.id ? changes : null));
    expect(endTick(chainFile)).toBe(6 * 4 * TICKS_PER_QUARTER);
    expect(noteOns(chainFile)).toHaveLength(24);
    // 7/8 under 4/4 exports eight bars against seven, both the same length.
    let seven = setTimeSignatureAll({ ...create('Seven'), id: 'seven', tempo: 120 }, '7/8');
    for (let b = 0; b < 7; b++) seven = cycleAccent(seven, 0, b, 0);
    const files = buildSectionMidi(layered(fourBeats('Four'), [{ pattern: seven }]));
    expect(endTick(files[0].bytes)).toBe(endTick(files[1].bytes));
    expect(noteOns(files[1].bytes)).toHaveLength(56);
  });
});
