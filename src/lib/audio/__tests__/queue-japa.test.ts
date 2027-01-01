import {
  emptyQueue,
  queueReducer,
  roundFinished,
  type QueueAction,
  type Track,
} from "../queue";

const t = (id: string): Track => ({ id, src: `/audio/${id}.mp3`, title: id });

describe("queue Japa / repeat-N counter", () => {
  it("auto-enables repeat one when setting a target on a single track", () => {
    let state = queueReducer(emptyQueue, { type: "play", tracks: [t("om")] });
    state = queueReducer(state, { type: "setRepeatTarget", target: 3 });
    expect(state.repeat).toBe("one");
    expect(state.repeatTarget).toBe(3);
    expect(state.repeatDone).toBe(0);

    state = queueReducer(state, { type: "ended" });
    expect(state.repeatDone).toBe(1);
    expect(state.autoplay).toBe(true);

    state = queueReducer(state, { type: "ended" });
    expect(state.repeatDone).toBe(2);
    expect(state.autoplay).toBe(true);

    state = queueReducer(state, { type: "ended" });
    expect(state.repeatDone).toBe(3);
    expect(state.autoplay).toBe(false);
  });

  it("auto-enables repeat all on multi-track queues and stops after N full cycles", () => {
    let state = queueReducer(emptyQueue, {
      type: "play",
      tracks: [t("a"), t("b")],
    });
    state = queueReducer(state, { type: "setRepeatTarget", target: 2 });
    expect(state.repeat).toBe("all");

    // Cycle 1: a -> b -> loop to a (done = 1)
    state = queueReducer(state, { type: "ended" });
    expect(state.index).toBe(1);
    expect(state.repeatDone).toBe(0);

    state = queueReducer(state, { type: "ended" });
    expect(state.index).toBe(0);
    expect(state.repeatDone).toBe(1);
    expect(state.autoplay).toBe(true);

    // Cycle 2: a -> b -> stop (done = 2)
    state = queueReducer(state, { type: "ended" });
    expect(state.index).toBe(1);
    state = queueReducer(state, { type: "ended" });
    expect(state.index).toBe(0);
    expect(state.repeatDone).toBe(2);
    expect(state.autoplay).toBe(false);
  });

  it("resets count cleanly and clears target when null", () => {
    let state = queueReducer(emptyQueue, { type: "play", tracks: [t("a")] });
    state = queueReducer(state, { type: "setRepeatTarget", target: 11 });
    state = queueReducer(state, { type: "ended" });
    expect(state.repeatDone).toBe(1);

    state = queueReducer(state, { type: "resetRepeatCount" });
    expect(state.repeatDone).toBe(0);

    state = queueReducer(state, { type: "setRepeatTarget", target: null });
    expect(state.repeatTarget).toBeUndefined();
  });

  it("restores repeatTarget from persisted queue", () => {
    const restored = queueReducer(emptyQueue, {
      type: "restore",
      saved: {
        tracks: [t("a")],
        index: 0,
        repeat: "one",
        repeatTarget: 108,
      },
    });
    expect(restored.repeatTarget).toBe(108);
    expect(restored.repeatDone).toBe(0);
  });

  const run = (state: typeof emptyQueue, ...actions: QueueAction[]) =>
    actions.reduce(queueReducer, state);
  const ended: QueueAction = { type: "ended" };
  const count = (target: number | null): QueueAction => ({
    type: "setRepeatTarget",
    target,
  });
  const one = run(emptyQueue, { type: "play", tracks: [t("om")] });
  const two = run(emptyQueue, { type: "play", tracks: [t("a"), t("b")] });

  it("counts a full round again when played after the last one finished", () => {
    let state = run(one, count(3), ended, ended, ended);
    expect(roundFinished(state)).toBe(true);
    state = run(state, ended);
    expect([state.repeatDone, state.autoplay]).toEqual([1, true]);
    state = run(state, ended, ended);
    expect([state.repeatDone, state.autoplay]).toEqual([3, false]);

    state = run(two, count(1), ended, ended);
    expect([state.repeatDone, state.autoplay]).toEqual([1, false]);
    state = run(state, ended);
    expect([state.index, state.repeatDone, state.autoplay]).toEqual([1, 0, true]);
  });

  it("does not repeat forever once the count is turned off", () => {
    const state = run(one, count(3), count(11), count(null));
    expect([state.repeat, state.repeatTarget]).toEqual(["off", undefined]);
    expect(run(state, ended).autoplay).toBe(false);
  });

  it("goes back to the repeat that was on before the count", () => {
    const state = run(two, { type: "cycleRepeat" }, count(3), count(null));
    expect(state.repeat).toBe("all");
  });

  it("remembers after a reload that repeat came on with the count", () => {
    const { tracks, index, repeat, repeatTarget, repeatForCount } = run(
      one,
      count(3),
    );
    const state = run(emptyQueue, {
      type: "restore",
      saved: { tracks, index, repeat, repeatTarget, repeatForCount },
    });
    expect(run(state, count(null)).repeat).toBe("off");
  });

  it("drops the count when repeat is switched off", () => {
    // one -> off
    const state = run(one, count(3), { type: "cycleRepeat" });
    expect([state.repeat, state.repeatTarget]).toEqual(["off", undefined]);
  });

  it("starts from nothing for another track", () => {
    const state = run(one, count(11), ended, ended);
    expect(run(state, { type: "playNow", track: t("x") }).repeatDone).toBe(0);
    const pair = run(two, { type: "cycleRepeat" }, { type: "cycleRepeat" });
    const counted = run(pair, count(11), ended);
    expect([counted.repeat, counted.repeatDone]).toEqual(["one", 1]);
    expect(run(counted, { type: "next" }).repeatDone).toBe(0);
  });
});
