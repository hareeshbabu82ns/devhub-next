import { SpeechPace } from "./speech-pace";
import { NotWavError, WavStreamParser } from "./wav-stream";

/** Enough to ride out a hiccup in the network, short enough to feel instant. */
const LEAD_SECONDS = 0.12;

export type PlayOptions = {
  /** When the server was asked (performance.now); unset: just now */
  askedAt?: number;
  /** Length of the text, to know about how much audio is to come */
  chars?: number;
  /** What is known about this voice */
  pace?: SpeechPace;
  /** The first of this piece is being heard */
  onHeard?: () => void;
};

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

/**
 * Plays audio while it downloads. Pieces handed to `play` one after another
 * join without a gap: each is scheduled at the end of what is already queued.
 * A server slower than its own voice is given a head start, at the beginning
 * and whenever the audio has run out all the same.
 * Anything that is not WAV (mp3...) is decoded once it has arrived whole.
 */
export class StreamPlayer {
  private context: AudioContext | null = null;
  private endsAt = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private idle: (() => void)[] = [];

  private ensureContext(): AudioContext {
    if (!this.context || this.context.state === "closed") {
      this.context = new AudioContext();
      this.endsAt = 0;
      // iOS: speech is content, not a sound effect the mute switch silences
      const session = (navigator as AudioSessionNavigator).audioSession;
      if (session) session.type = "playback";
    }
    return this.context;
  }

  /** Call inside a tap or key press, or browsers keep the audio suspended. */
  unlock() {
    void this.ensureContext()
      .resume()
      .catch(() => {});
  }

  /** Resolves when the response has been read and scheduled, not played. */
  async play(
    response: Response,
    signal: AbortSignal,
    {
      askedAt = performance.now(),
      chars = 0,
      pace = new SpeechPace(),
      onHeard,
    }: PlayOptions = {},
  ): Promise<void> {
    const context = this.ensureContext();
    await context.resume();
    if (!response.body) throw new Error("The voice server sent no audio");

    const reader = response.body.getReader();
    const parser = new WavStreamParser();
    const received: Uint8Array[] = [];
    let isWav: boolean | null = null;
    let scheduled = false;
    let arrived = 0; // seconds of audio
    // audio waiting for enough of it to be there
    let held: AudioBuffer[] = [];
    let heldSeconds = 0;
    let dry = 0;
    const release = () => {
      for (const buffer of held) {
        const at = this.schedule(buffer);
        if (!scheduled && onHeard) {
          const wait = Math.max(0, at - context.currentTime) * 1000;
          setTimeout(() => !signal.aborted && onHeard(), wait);
        }
        scheduled = true;
      }
      held = [];
      heldSeconds = 0;
    };
    const elapsed = () => (performance.now() - askedAt) / 1000;
    for (;;) {
      const { done, value } = await reader.read();
      if (signal.aborted) {
        void reader.cancel().catch(() => {});
        return;
      }
      if (done) break;
      if (isWav !== true) received.push(value);
      if (isWav === false) continue;
      try {
        const chunks = parser.push(value);
        if (chunks.length === 0) continue;
        if (scheduled && held.length === 0 && this.buffered === 0) dry++;
        isWav = true;
        received.length = 0;
        for (const { format, channels } of chunks) {
          const buffer = context.createBuffer(
            format.channels,
            channels[0].length,
            format.sampleRate,
          );
          channels.forEach((data, i) => buffer.copyToChannel(data, i));
          held.push(buffer);
          heldSeconds += buffer.duration;
          arrived += buffer.duration;
        }
        const queued = this.buffered;
        const running = scheduled && queued > 0;
        if (
          running ||
          pace.canStart(chars, {
            elapsed: elapsed(),
            received: arrived,
            ahead: queued + heldSeconds,
            dry,
          })
        ) {
          release();
        }
      } catch (error) {
        // only the start of the response says what it is
        if (!(error instanceof NotWavError) || isWav) throw error;
        isWav = false;
      }
    }
    if (isWav !== true && received.length > 0) {
      const bytes = await new Blob(received as BlobPart[]).arrayBuffer();
      const buffer = await context.decodeAudioData(bytes);
      if (signal.aborted) return;
      held.push(buffer);
      arrived = buffer.duration;
    }
    pace.finished(chars, arrived, elapsed());
    release();
    if (!scheduled) throw new Error("The voice server sent no audio");
  }

  /** Queues audio after what is there; returns when it will be heard. */
  private schedule(buffer: AudioBuffer): number {
    const context = this.context!;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    const at = Math.max(this.endsAt, context.currentTime + LEAD_SECONDS);
    this.endsAt = at + buffer.duration;
    this.sources.add(source);
    source.onended = () => {
      this.sources.delete(source);
      if (this.sources.size === 0) this.settle();
    };
    source.start(at);
    return at;
  }

  /** Seconds of audio scheduled and not played yet. */
  get buffered(): number {
    return this.context && this.sources.size > 0
      ? Math.max(0, this.endsAt - this.context.currentTime)
      : 0;
  }

  /** Resolves when everything scheduled so far has been heard (or stopped). */
  drained(): Promise<void> {
    if (this.sources.size === 0) return Promise.resolve();
    return new Promise((resolve) => this.idle.push(resolve));
  }

  stop() {
    for (const source of this.sources) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // had not started
      }
    }
    this.sources.clear();
    this.endsAt = 0;
    this.settle();
  }

  close() {
    this.stop();
    void this.context?.close().catch(() => {});
    this.context = null;
  }

  private settle() {
    const waiting = this.idle;
    this.idle = [];
    waiting.forEach((resolve) => resolve());
  }
}
