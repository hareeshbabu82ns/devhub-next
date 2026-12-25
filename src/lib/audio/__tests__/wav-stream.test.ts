import { NotWavError, WavChunk, WavStreamParser } from "../wav-stream";

const wav = (
  samples: number[],
  { rate = 24000, channels = 1, size }: { rate?: number; channels?: number; size?: number } = {},
) => {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(s, i * 2));
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(0xffffffff, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * channels * 2, 28);
  header.writeUInt16LE(channels * 2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(size ?? data.length, 40);
  return new Uint8Array(Buffer.concat([header, data]));
};

const samplesOf = (chunks: WavChunk[], channel = 0) =>
  chunks.flatMap((c) => [...c.channels[channel]].map((v) => Math.round(v * 0x8000)));

const feed = (bytes: Uint8Array, step: number) => {
  const parser = new WavStreamParser();
  const out: WavChunk[] = [];
  for (let i = 0; i < bytes.length; i += step) {
    out.push(...parser.push(bytes.subarray(i, i + step)));
  }
  return out;
};

describe("WavStreamParser", () => {
  const SAMPLES = [0, 100, -100, 32767, -32768, 7];

  it.each([1, 3, 7, 45, 1000])("decodes pieces of %i bytes", (step) => {
    const chunks = feed(wav(SAMPLES), step);
    expect(samplesOf(chunks)).toEqual(SAMPLES);
    expect(chunks[0].format.sampleRate).toBe(24000);
  });

  it("hands samples out before the file is complete", () => {
    const parser = new WavStreamParser();
    const bytes = wav(SAMPLES);
    expect(samplesOf(parser.push(bytes.subarray(0, 48)))).toEqual([0, 100]);
  });

  it.each([0, 0xffffffff])("accepts an unknown length (%i)", (size) => {
    expect(samplesOf(feed(wav(SAMPLES, { size }), 5))).toEqual(SAMPLES);
  });

  it("splits stereo into channels", () => {
    const chunks = feed(wav([1, 2, 3, 4], { channels: 2 }), 3);
    expect(samplesOf(chunks, 0)).toEqual([1, 3]);
    expect(samplesOf(chunks, 1)).toEqual([2, 4]);
  });

  it("reads several files sent back to back", () => {
    const joined = Buffer.concat([wav([1, 2]), wav([3], { rate: 16000 })]);
    const chunks = feed(new Uint8Array(joined), 11);
    expect(samplesOf(chunks)).toEqual([1, 2, 3]);
    expect(chunks[chunks.length - 1].format.sampleRate).toBe(16000);
  });

  it("refuses anything else", () => {
    const parser = new WavStreamParser();
    expect(() => parser.push(new Uint8Array([0x49, 0x44, 0x33, 4]))).toThrow(
      NotWavError,
    );
  });
});
