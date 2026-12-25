import { SpeechPace } from "../audio/speech-pace";

/**
 * Plays a piece the server makes at `rate`, in bursts, the way the player
 * does; returns how long it waited and how often the voice ran dry.
 */
const simulate = (
  pace: SpeechPace,
  { chars = 85, seconds = 7, rate = 0.8, burst = 0.8, ahead = 0 } = {},
) => {
  const step = 0.01;
  let received = 0;
  let queue = ahead;
  let started: number | null = null;
  let dry = 0;
  let early = 0;
  let held = 0;
  let t = 0;
  while (received < seconds) {
    t += step;
    const had = queue;
    queue = Math.max(0, queue - step);
    if (started !== null && had > 0 && queue === 0) {
      dry++;
      if (seconds - received > 0.5) early++;
    }
    const made = Math.min(seconds, Math.floor((t * rate) / burst) * burst);
    const arrived = t * rate >= seconds ? seconds : made;
    if (arrived <= received) continue;
    held += arrived - received;
    received = arrived;
    const go =
      received === seconds ||
      (started !== null && queue > 0) ||
      pace.canStart(chars, { elapsed: t, received, ahead: queue + held, dry });
    if (!go) continue;
    started ??= t;
    queue += held;
    held = 0;
  }
  pace.finished(chars, seconds, t);
  return { started: started!, dry, early };
};

describe("SpeechPace", () => {
  it("lets a slow voice run through, without waiting for all of it", () => {
    const { started, dry } = simulate(new SpeechPace());
    expect(dry).toBe(0);
    // it takes 8.75 s to make
    expect(started).toBeLessThan(5);
  });

  it("keeps doing so once it knows the voice", () => {
    const pace = new SpeechPace();
    for (const seconds of [7, 8.5, 6.5, 8]) {
      expect(simulate(pace, { seconds }).dry).toBe(0);
    }
  });

  it("stops seldom when a piece is far longer than expected", () => {
    const { early } = simulate(new SpeechPace(), { seconds: 20, rate: 0.7 });
    expect(early).toBeLessThanOrEqual(2);
  });

  it("starts a fast voice right away", () => {
    const { started } = simulate(new SpeechPace(), { rate: 4 });
    expect(started).toBeLessThan(0.6);
  });

  it("waits less when earlier audio is still playing", () => {
    const alone = simulate(new SpeechPace()).started;
    expect(simulate(new SpeechPace(), { ahead: 6 }).started).toBeLessThan(
      alone,
    );
  });

  it("does not start before it knows anything", () => {
    expect(
      new SpeechPace().canStart(85, { elapsed: 1, received: 0.2, ahead: 0.2 }),
    ).toBe(false);
  });
});
