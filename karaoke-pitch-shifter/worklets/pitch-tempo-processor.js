/* pitch-tempo-processor.js
 * Placeholder real-time pitch shifter (dual-tap delay-line / granular, Jungle-style).
 * It exists so the pipeline is audible end to end before a WASM engine is dropped in.
 * Quality is acceptable for small shifts but warbles on polyphonic music; replace with
 * Signalsmith Stretch (preferred) via the PitchEngineAdapter interface in src/audio.
 *
 * Tempo is NOT handled here: YouTube's setPlaybackRate() already time-stretches while
 * keeping pitch, and tab capture receives that audio, so the worklet only shifts pitch.
 *
 * processorOptions: { semitones?: number }
 * Messages in:  { type: 'params', semitones?: number, bypass?: boolean, grainMs?: number }
 * Messages out: { type: 'stats', blocks: number, latencyMs: number } (about every 0.5 s)
 */
const PROCESSOR_NAME = "pitch-tempo-processor";

class PitchTempoProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.semitones = 0;
    this.bypass = false;
    this.grain = Math.round(sampleRate * 0.05); // 50 ms grain
    this.size = Math.round(sampleRate * 0.5);
    this.buffers = [];
    this.writePos = 0;
    this.phase = 0;
    this.blocks = 0;
    this.wet = 0; // smoothed bypass crossfade
    const init = (options && options.processorOptions) || {};
    if (typeof init.semitones === "number") this.semitones = Math.max(-12, Math.min(12, init.semitones));
    this.port.onmessage = (e) => {
      const m = e.data || {};
      if (m.type === "params") {
        if (typeof m.semitones === "number") this.semitones = Math.max(-12, Math.min(12, m.semitones));
        if (typeof m.bypass === "boolean") this.bypass = m.bypass;
        if (typeof m.grainMs === "number") this.grain = Math.max(128, Math.round((sampleRate * m.grainMs) / 1000));
      }
    };
  }

  read(buf, pos) {
    const size = this.size;
    let p = pos % size;
    if (p < 0) p += size;
    const i = Math.floor(p);
    const f = p - i;
    const a = buf[i];
    const b = buf[(i + 1) % size];
    return a + (b - a) * f;
  }

  process(inputs, outputs) {
    const input = inputs[0];
    const output = outputs[0];
    if (!output || output.length === 0) return true;
    const frames = output[0].length;
    const channels = output.length;
    while (this.buffers.length < channels) this.buffers.push(new Float32Array(this.size));

    const ratio = Math.pow(2, this.semitones / 12);
    const grain = this.grain;
    const targetWet = this.bypass || Math.abs(ratio - 1) < 1e-6 ? 0 : 1;

    for (let n = 0; n < frames; n++) {
      this.wet += (targetWet - this.wet) * 0.002;
      // Phase advances so the read head moves at 'ratio' relative to the write head.
      this.phase += (1 - ratio) / grain;
      this.phase -= Math.floor(this.phase);
      const ph2 = (this.phase + 0.5) % 1;
      const d1 = this.phase * grain;
      const d2 = ph2 * grain;
      const w1 = 1 - Math.abs(2 * this.phase - 1); // triangle windows
      const w2 = 1 - Math.abs(2 * ph2 - 1);

      for (let c = 0; c < channels; c++) {
        const buf = this.buffers[c];
        const dry = input && input[c] ? input[c][n] : input && input[0] ? input[0][n] : 0;
        buf[this.writePos] = dry;
        const shifted = this.read(buf, this.writePos - d1) * w1 + this.read(buf, this.writePos - d2) * w2;
        output[c][n] = dry * (1 - this.wet) + shifted * this.wet;
      }
      this.writePos = (this.writePos + 1) % this.size;
    }

    this.blocks++;
    if (this.blocks % 180 === 0) {
      this.port.postMessage({
        type: "stats",
        blocks: this.blocks,
        latencyMs: targetWet ? (grain / sampleRate) * 1000 * 0.5 : 0,
      });
    }
    return true;
  }
}

registerProcessor(PROCESSOR_NAME, PitchTempoProcessor);
