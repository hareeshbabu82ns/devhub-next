/**
 * When to start playing speech that is still being made. Some models make it
 * slower than it is heard; played from the first sound, the voice would stop
 * after every few words. Waiting a little before the start instead lets the
 * whole piece run through.
 */

/** Audio kept in hand for hiccups, in seconds. */
const MARGIN = 0.4;
/** Too little audio to tell how fast the server is. */
const MIN_SAMPLE = 1;
/** Pieces differ in length; expect them rather too long than too short. */
const CAUTION = 1.15;
/**
 * A piece that ran dry is longer than expected, by an unknown amount: this
 * many more seconds each time, for one longer pause instead of many short ones.
 */
const MORE_WHEN_DRY = 6;
const DEFAULT_SECONDS_PER_CHAR = 0.1;

export type PieceProgress = {
  /** Seconds since the server was asked */
  elapsed: number;
  /** Seconds of audio received of this piece */
  received: number;
  /** Seconds of audio not heard yet, earlier pieces included */
  ahead: number;
  /** How often the voice had to stop in this piece */
  dry?: number;
};

/** What one voice has shown so far: how fast it is and how slowly it talks. */
export class SpeechPace {
  private secondsPerChar = DEFAULT_SECONDS_PER_CHAR;
  /** Seconds of audio made per second */
  private rate: number | null = null;

  /** Whether what is there lasts until the rest of the piece has arrived. */
  canStart(chars: number, { elapsed, received, ahead, dry = 0 }: PieceProgress) {
    const rate =
      received >= MIN_SAMPLE && elapsed > 0 ? received / elapsed : this.rate;
    if (!rate) return false;
    const missing = Math.max(
      dry * MORE_WHEN_DRY,
      chars * this.secondsPerChar * CAUTION - received,
    );
    // the missing part is heard as well, once it is there
    return ahead >= missing * Math.max(0, 1 / rate - 1) + MARGIN;
  }

  /** Learns from a piece that has arrived completely. */
  finished(chars: number, seconds: number, elapsed: number) {
    if (chars < 10 || seconds <= 0 || elapsed <= 0) return;
    const mean = (old: number, now: number) => (old + now) / 2;
    this.secondsPerChar =
      this.rate === null
        ? seconds / chars
        : mean(this.secondsPerChar, seconds / chars);
    const rate = seconds / elapsed;
    this.rate = this.rate === null ? rate : mean(this.rate, rate);
  }
}

const paces = new Map<string, SpeechPace>();

/** `voice` names whatever makes a difference: model, voice and speed. */
export const paceOf = (voice: string) => {
  let pace = paces.get(voice);
  if (!pace) paces.set(voice, (pace = new SpeechPace()));
  return pace;
};
