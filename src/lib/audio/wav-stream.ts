/**
 * Reads a WAV file while it is still arriving, so a voice can start before
 * the whole sentence has been synthesised.
 *
 * Bytes go in as the network delivers them, in pieces of any size; complete
 * samples come out as soon as they can be decoded. Streaming servers do not
 * know the length up front and write 0 or 0xFFFFFFFF there, and some send one
 * small WAV file per phrase back to back: both are handled.
 */

export type WavFormat = {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  float: boolean;
};

export type WavChunk = {
  format: WavFormat;
  /** One array per channel. */
  channels: Float32Array<ArrayBuffer>[];
};

const PCM = 1;
const IEEE_FLOAT = 3;
const EXTENSIBLE = 0xfffe;
/** A header longer than this is not a WAV file we can use. */
const MAX_HEADER = 1 << 20;

const concat = (a: Uint8Array, b: Uint8Array) => {
  if (a.length === 0) return b;
  const out = new Uint8Array(a.length + b.length);
  out.set(a);
  out.set(b, a.length);
  return out;
};

const ascii = (bytes: Uint8Array, at: number) =>
  String.fromCharCode(...bytes.subarray(at, at + 4));

export class NotWavError extends Error {}

export class WavStreamParser {
  private pending: Uint8Array = new Uint8Array(0);
  private format: WavFormat | null = null;
  /** Sample bytes left in this file; Infinity when the server did not say. */
  private remaining = 0;

  push(bytes: Uint8Array): WavChunk[] {
    this.pending = concat(this.pending, bytes);
    const out: WavChunk[] = [];
    for (;;) {
      if (!this.format && !this.readHeader()) return out;
      const chunk = this.readSamples();
      if (chunk) out.push(chunk);
      if (this.remaining > 0) return out;
      // this file is complete: another one may follow in the same response
      this.format = null;
      if (this.pending.length === 0) return out;
    }
  }

  /** True once the header has been read; false while it is incomplete. */
  private readHeader(): boolean {
    const b = this.pending;
    if (b.length < 12) {
      if (b.length >= 4 && ascii(b, 0) !== "RIFF") {
        throw new NotWavError("Not a WAV file");
      }
      return false;
    }
    if (ascii(b, 0) !== "RIFF" || ascii(b, 8) !== "WAVE") {
      throw new NotWavError("Not a WAV file");
    }
    const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
    let format: WavFormat | null = null;
    let at = 12;
    while (at + 8 <= b.length) {
      const id = ascii(b, at);
      const size = view.getUint32(at + 4, true);
      const body = at + 8;
      if (id === "data") {
        if (!format) throw new NotWavError("WAV data without a format");
        this.format = format;
        this.remaining = size === 0 || size >= 0x7fffffff ? Infinity : size;
        this.pending = b.subarray(body);
        return true;
      }
      if (body + size > MAX_HEADER) throw new NotWavError("Broken WAV header");
      if (body + size > b.length) return false;
      if (id === "fmt ") {
        let code = view.getUint16(body, true);
        if (code === EXTENSIBLE && size >= 26) {
          code = view.getUint16(body + 24, true);
        }
        format = {
          channels: view.getUint16(body + 2, true),
          sampleRate: view.getUint32(body + 4, true),
          bitsPerSample: view.getUint16(body + 14, true),
          float: code === IEEE_FLOAT,
        };
        const supported =
          (code === PCM && [8, 16, 24, 32].includes(format.bitsPerSample)) ||
          (code === IEEE_FLOAT && format.bitsPerSample === 32);
        if (!supported || format.channels < 1 || format.sampleRate < 1) {
          throw new NotWavError("Unsupported WAV encoding");
        }
      }
      // chunks are padded to an even length
      at = body + size + (size % 2);
    }
    return false;
  }

  private readSamples(): WavChunk | null {
    const format = this.format!;
    const width = format.bitsPerSample / 8;
    const frame = width * format.channels;
    const available = Math.min(this.pending.length, this.remaining);
    const frames = Math.floor(available / frame);
    if (frames === 0) {
      // a file cut off in the middle of a frame: drop the rest of it
      if (this.remaining < frame) {
        if (this.pending.length < this.remaining) return null;
        this.pending = this.pending.subarray(this.remaining);
        this.remaining = 0;
      }
      return null;
    }
    const used = frames * frame;
    const view = new DataView(
      this.pending.buffer,
      this.pending.byteOffset,
      used,
    );
    const channels = Array.from(
      { length: format.channels },
      () => new Float32Array(frames),
    );
    for (let f = 0; f < frames; f++) {
      for (let c = 0; c < format.channels; c++) {
        channels[c][f] = readSample(view, f * frame + c * width, format);
      }
    }
    // copied, so the consumed part of a long stream can be freed
    this.pending = this.pending.slice(used);
    this.remaining -= used;
    return { format, channels };
  }
}

const readSample = (view: DataView, at: number, format: WavFormat): number => {
  if (format.float) return view.getFloat32(at, true);
  switch (format.bitsPerSample) {
    case 8:
      return (view.getUint8(at) - 128) / 128;
    case 16:
      return view.getInt16(at, true) / 0x8000;
    case 24:
      return ((view.getInt8(at + 2) << 16) | view.getUint16(at, true)) / 0x800000;
    default:
      return view.getInt32(at, true) / 0x80000000;
  }
};
