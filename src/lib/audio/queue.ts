/**
 * The play queue: what is playing, what comes after it and how it repeats.
 *
 * Pure state transitions only — the audio element lives in AudioEngine, which
 * watches `tracks[index]` and `playToken` and loads / starts accordingly.
 */

export type Track = {
  /** Entity id, or the asset path for a file played from the asset manager. */
  id: string;
  src: string;
  title: string;
  /** Where the track sits, e.g. "Chapter 2 · 12". */
  subtitle?: string;
  /** Page showing this track's text. */
  href?: string;
  /** No recording yet: made when its turn comes, `src` only names the track. */
  unrecorded?: boolean;
};

/** A verse to be recorded when its turn comes. */
export const unrecordedTrack = (track: Omit<Track, "src">): Track => ({
  ...track,
  src: `unrecorded:${track.id}`,
  unrecorded: true,
});

/** What can be played for an entity: its own recording and what is under it. */
export type EntityAudio = {
  label: string;
  /** The entity's own recording, e.g. a whole chapter in one file. */
  own: Track | null;
  /** Everything below it in reading order. */
  tracks: Track[];
};

export type RepeatMode = "off" | "all" | "one";

export type QueueSource = {
  /** Entity the queue was built from (a chapter, a book). */
  id?: string;
  label: string;
  /** Seconds of silence between one track and the next. */
  gap?: number;
};

export type QueueState = {
  tracks: Track[];
  /** Index of the current track, -1 when the queue is empty. */
  index: number;
  repeat: RepeatMode;
  /** Optional Japa / loop target (e.g. 3, 11, 21, 108). Undefined = unlimited. */
  repeatTarget?: number;
  /** Repeat was off and only came on to count; it goes off with the count. */
  repeatForCount?: boolean;
  /** Repetitions completed towards `repeatTarget`. */
  repeatDone: number;
  source?: QueueSource;
  /** Whether the current track should start by itself once loaded. */
  autoplay: boolean;
  /** Bumped whenever the current track must (re)start from the top. */
  playToken: number;
  /** Seconds into the current track to resume at after a page reload. */
  resumeAt: number;
  /** Seconds of silence before the current track starts. */
  delay: number;
  /** The current track starts after the gap, once recorded or once loaded. */
  waiting: boolean;
  /** Why the current track could not be recorded. */
  problem?: string;
};

export type QueueAction =
  /** Replace the queue and start at `startIndex`. */
  | { type: "play"; tracks: Track[]; startIndex?: number; source?: QueueSource }
  /** Play one track now: jump to it when queued, otherwise play it alone. */
  | { type: "playNow"; track: Track }
  /** Insert right after the current track. */
  | { type: "playNext"; tracks: Track[] }
  /** Append to the end. */
  | { type: "enqueue"; tracks: Track[] }
  | { type: "jump"; index: number }
  /** Go on with the current track as soon as there is something to hear. */
  | { type: "resume" }
  | { type: "next" }
  | { type: "prev" }
  /** The current track played to its end. */
  | { type: "ended" }
  /** The track that was waited for is being heard. */
  | { type: "started" }
  /** Do not start what is waiting. */
  | { type: "hold"; problem?: string }
  /** An unrecorded track has its recording now. */
  | { type: "recorded"; id: string; src: string }
  | { type: "remove"; index: number; keepPlaying?: boolean }
  /** Drop a recording that no longer exists, wherever it is queued. */
  | { type: "removeTrack"; id?: string; src?: string }
  | { type: "clear" }
  | { type: "cycleRepeat" }
  | { type: "setRepeatTarget"; target: number | null }
  | { type: "resetRepeatCount" }
  | { type: "restore"; saved: PersistedQueue; resumeAt?: number };

/** The part of the queue that survives a page reload. */
export type PersistedQueue = Pick<
  QueueState,
  "tracks" | "index" | "repeat" | "source"
> & { repeatTarget?: number; repeatForCount?: boolean };

export const emptyQueue: QueueState = {
  tracks: [],
  index: -1,
  repeat: "off",
  repeatDone: 0,
  autoplay: false,
  playToken: 0,
  resumeAt: 0,
  delay: 0,
  waiting: false,
};

const REPEAT_ORDER: RepeatMode[] = ["off", "all", "one"];

/** Drops tracks without a source and repeats of the same file. */
export const uniqueTracks = (tracks: Track[], taken?: Set<string>): Track[] => {
  const seen = new Set(taken);
  return tracks.filter((t) => {
    if (!t?.src || seen.has(t.src)) return false;
    seen.add(t.src);
    return true;
  });
};

/** Same recording, whatever version or query string the URL carries. */
export const sameFile = (a: string, b: string) =>
  a.split(/[?#]/)[0] === b.split(/[?#]/)[0];

/** Point at the track at `index` and start it, or leave it to the listener. */
const moveTo = (
  state: QueueState,
  index: number,
  autoplay: boolean,
  delay = 0,
): QueueState => ({
  ...state,
  index,
  // repeating one track counts that track: another one starts from nothing
  repeatDone:
    state.repeat === "one" && index !== state.index ? 0 : state.repeatDone,
  autoplay,
  playToken: state.playToken + 1,
  resumeAt: 0,
  delay,
  waiting: autoplay && (delay > 0 || !!state.tracks[index]?.unrecorded),
  problem: undefined,
});

/** Start (or restart) the track at `index`, after `delay` seconds. */
const startAt = (state: QueueState, index: number, delay = 0) =>
  moveTo(state, index, true, delay);

export const currentTrack = (state: QueueState): Track | null =>
  state.tracks[state.index] ?? null;

export const hasNext = (state: QueueState): boolean =>
  state.index >= 0 &&
  (state.index < state.tracks.length - 1 ||
    (state.repeat === "all" && state.tracks.length > 1));

export const hasPrev = (state: QueueState): boolean =>
  state.index > 0 || (state.repeat === "all" && state.tracks.length > 1);

/** All repetitions asked for were played; the next play starts a new round. */
export const roundFinished = (
  state: Pick<QueueState, "repeatTarget" | "repeatDone">,
): boolean => !!state.repeatTarget && state.repeatDone >= state.repeatTarget;

export function queueReducer(
  state: QueueState,
  action: QueueAction,
): QueueState {
  switch (action.type) {
    case "play": {
      const tracks = uniqueTracks(action.tracks);
      if (tracks.length === 0) return state;
      // the start track may have moved when duplicates were dropped
      const wanted = action.tracks[action.startIndex ?? 0];
      const index = Math.max(
        0,
        wanted ? tracks.findIndex((t) => t.src === wanted.src) : 0,
      );
      return startAt(
        { ...state, tracks, source: action.source, repeatDone: 0 },
        index,
      );
    }

    case "playNow": {
      if (!action.track.src) return state;
      const index = state.tracks.findIndex((t) => t.src === action.track.src);
      if (index !== -1) return startAt(state, index);
      return startAt(
        { ...state, tracks: [action.track], source: undefined, repeatDone: 0 },
        0,
      );
    }

    case "playNext": {
      const current = currentTrack(state);
      if (!current) {
        return queueReducer(state, { type: "play", tracks: action.tracks });
      }
      const incoming = uniqueTracks(action.tracks, new Set([current.src]));
      if (incoming.length === 0) return state;
      // a track already further down the queue moves up instead of repeating
      const moving = new Set(incoming.map((t) => t.src));
      const before = state.tracks
        .slice(0, state.index)
        .filter((t) => !moving.has(t.src));
      const after = state.tracks
        .slice(state.index + 1)
        .filter((t) => !moving.has(t.src));
      return {
        ...state,
        tracks: [...before, current, ...incoming, ...after],
        index: before.length,
      };
    }

    case "enqueue": {
      const incoming = uniqueTracks(
        action.tracks,
        new Set(state.tracks.map((t) => t.src)),
      );
      if (incoming.length === 0) return state;
      const next = { ...state, tracks: [...state.tracks, ...incoming] };
      // nothing was lined up: start with the first added track
      return state.index === -1 ? startAt(next, 0) : next;
    }

    case "jump":
      if (action.index < 0 || action.index >= state.tracks.length) return state;
      return startAt(state, action.index);

    case "resume":
      return state.index === -1
        ? state
        : { ...state, autoplay: true, waiting: true, problem: undefined };

    case "next": {
      if (state.index === -1) return state;
      if (state.index < state.tracks.length - 1) {
        return startAt(state, state.index + 1);
      }
      return state.repeat === "all" ? startAt(state, 0) : state;
    }

    case "prev": {
      if (state.index === -1) return state;
      if (state.index > 0) return startAt(state, state.index - 1);
      return state.repeat === "all"
        ? startAt(state, state.tracks.length - 1)
        : startAt(state, 0);
    }

    case "ended": {
      if (state.index === -1) return state;
      const gap = state.source?.gap;
      // played again after the last round was complete: count from the start
      const before = roundFinished(state) ? 0 : state.repeatDone;
      if (state.repeat !== "one" && state.index < state.tracks.length - 1) {
        return startAt({ ...state, repeatDone: before }, state.index + 1, gap);
      }
      if (state.repeat !== "off") {
        const counted = { ...state, repeatDone: before + 1 };
        const index = state.repeat === "one" ? state.index : 0;
        return roundFinished(counted)
          ? moveTo(counted, index, false)
          : startAt(counted, index, gap);
      }
      // end of the queue: rewind to the top and wait for the listener
      return moveTo({ ...state, repeatDone: 0 }, 0, false);
    }

    case "started":
      return state.waiting ? { ...state, waiting: false } : state;

    case "hold":
      return {
        ...state,
        autoplay: false,
        waiting: false,
        problem: action.problem,
      };

    case "recorded": {
      const { id, src } = action;
      if (!state.tracks.some((t) => t.id === id && t.unrecorded)) return state;
      return {
        ...state,
        tracks: state.tracks.map((t) => {
          if (t.id !== id || !t.unrecorded) return t;
          const { unrecorded: _, ...track } = t;
          return { ...track, src };
        }),
      };
    }

    case "remove": {
      if (action.index < 0 || action.index >= state.tracks.length) return state;
      const tracks = state.tracks.filter((_, i) => i !== action.index);
      if (tracks.length === 0) {
        return { ...emptyQueue, repeat: state.repeat, playToken: state.playToken };
      }
      if (action.index < state.index) {
        return { ...state, tracks, index: state.index - 1 };
      }
      if (action.index > state.index) return { ...state, tracks };
      // the current track went away: the one after it takes over
      return moveTo(
        { ...state, tracks },
        Math.min(state.index, tracks.length - 1),
        action.keepPlaying ?? false,
      );
    }

    case "removeTrack": {
      if (!action.id && !action.src) return state;
      const gone = (t: Track) =>
        (!!action.id && t.id === action.id) ||
        (!!action.src && sameFile(t.src, action.src));
      if (!state.tracks.some(gone)) return state;
      const current = currentTrack(state);
      const tracks = state.tracks.filter((t) => !gone(t));
      if (tracks.length === 0) {
        return { ...emptyQueue, repeat: state.repeat, playToken: state.playToken };
      }
      if (current && !gone(current)) {
        return { ...state, tracks, index: tracks.indexOf(current) };
      }
      // the current track went away: the next one waits for the listener
      const before = state.tracks.slice(0, state.index).filter((t) => !gone(t));
      return moveTo(
        { ...state, tracks },
        Math.min(before.length, tracks.length - 1),
        false,
      );
    }

    case "clear":
      return { ...emptyQueue, repeat: state.repeat, playToken: state.playToken };

    case "cycleRepeat": {
      const repeat =
        REPEAT_ORDER[
          (REPEAT_ORDER.indexOf(state.repeat) + 1) % REPEAT_ORDER.length
        ];
      return {
        ...state,
        repeat,
        // nothing is counted while nothing repeats
        repeatTarget: repeat === "off" ? undefined : state.repeatTarget,
        repeatForCount: undefined,
        repeatDone: 0,
      };
    }

    case "setRepeatTarget": {
      const target =
        action.target && action.target > 0
          ? Math.floor(action.target)
          : undefined;
      if (!target) {
        // without this a 3× chant would go on forever once the count is off
        return {
          ...state,
          repeat: state.repeatForCount ? "off" : state.repeat,
          repeatTarget: undefined,
          repeatForCount: undefined,
          repeatDone: 0,
        };
      }
      const turnOn = state.repeat === "off";
      return {
        ...state,
        repeat: !turnOn
          ? state.repeat
          : state.tracks.length <= 1
            ? "one"
            : "all",
        repeatTarget: target,
        repeatForCount: turnOn || state.repeatForCount,
        repeatDone: 0,
      };
    }

    case "resetRepeatCount":
      return { ...state, repeatDone: 0 };

    case "restore": {
      const tracks = uniqueTracks(action.saved.tracks ?? []);
      if (tracks.length === 0) return state;
      const index = Math.min(
        Math.max(0, action.saved.index ?? 0),
        tracks.length - 1,
      );
      return {
        tracks,
        index,
        repeat: REPEAT_ORDER.includes(action.saved.repeat)
          ? action.saved.repeat
          : "off",
        repeatTarget:
          action.saved.repeatTarget && action.saved.repeatTarget > 0
            ? Math.floor(action.saved.repeatTarget)
            : undefined,
        repeatForCount: action.saved.repeatForCount,
        repeatDone: 0,
        source: action.saved.source,
        autoplay: false,
        playToken: state.playToken,
        resumeAt: action.resumeAt ?? 0,
        delay: 0,
        waiting: false,
      };
    }

    default:
      return state;
  }
}

/** A one-line track title out of verse text that may span several lines. */
export const trackTitle = (text: string | undefined, fallback = "Untitled") => {
  const line = (text ?? "")
    .split("\n")
    .map((l) => l.replace(/[#*_>`~|]/g, "").trim())
    .find((l) => l.length > 0);
  if (!line) return fallback;
  return line.length > 80 ? `${line.slice(0, 79).trimEnd()}…` : line;
};

/** Howler needs the format spelled out; asset URLs may carry a query string. */
export const audioFormat = (src: string): string => {
  const ext = src.split(/[?#]/)[0].split(".").pop()?.toLowerCase() ?? "";
  return /^(mp3|wav|ogg|oga|m4a|aac|flac|webm|opus|mp4|weba)$/.test(ext)
    ? ext
    : "mp3";
};
