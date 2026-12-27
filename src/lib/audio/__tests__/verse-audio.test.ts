/** @jest-environment node */
import { mkdtemp, readdir, readFile, rm } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { synthesizeLibrary } from "@/lib/ai/speech";
import { db } from "@/lib/db";
import { ensureRecording } from "../verse-audio";

jest.mock("@/config", () => ({
  __esModule: true,
  default: { dataFolder: "data" },
}));
jest.mock("@/lib/ai/speech", () => ({ synthesizeLibrary: jest.fn() }));
jest.mock("@/lib/db", () => ({
  db: { entity: { findUnique: jest.fn(), update: jest.fn() } },
}));

const speak = synthesizeLibrary as jest.Mock;
const find = db.entity.findUnique as jest.Mock;
const update = db.entity.update as jest.Mock;

const ID = "65f000000000000000000001";
const VERSE = [{ language: "SAN", value: "रामः ।" }];
const reading = {
  language: "SAN",
  verse: { model: "vagdhenu", voice: "auto" },
  other: { model: "general", voice: "Kavya" },
};
const ensure = (options = reading) =>
  ensureRecording(ID, options, new AbortController().signal);

describe("ensureRecording", () => {
  let root: string;
  const saved = () => readdir(path.join(root, "data/uploads/audios"));

  beforeEach(async () => {
    jest.resetAllMocks();
    root = await mkdtemp(path.join(tmpdir(), "verse-audio-"));
    process.env.ROOT_DIR = root;
    speak.mockResolvedValue({ audio: Buffer.from("sound") });
  });
  afterEach(async () => {
    delete process.env.ROOT_DIR;
    await rm(root, { recursive: true, force: true });
  });

  it("returns the recording there is without making one", async () => {
    find.mockResolvedValue({ text: VERSE, audio: "/mine.mp3" });
    expect(await ensure()).toBe("/mine.mp3");
    expect(speak).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it("records a verse at normal speed with the voice for verses", async () => {
    find.mockResolvedValue({ text: VERSE, audio: "" });
    const url = await ensure();
    expect(url).toContain(`audios/${ID}.wav`);
    expect(speak.mock.calls[0][0]).toBe("रामः ।");
    expect(speak.mock.calls[0][1]).toMatchObject({
      model: "vagdhenu",
      voice: "auto",
      speed: undefined,
    });
    expect(update).toHaveBeenCalledWith({
      where: { id: ID },
      data: { audio: url },
    });
    // nothing half-written is left beside it
    expect(await saved()).toEqual([`${ID}.wav`]);
    const file = path.join(root, "data/uploads/audios", `${ID}.wav`);
    expect(await readFile(file, "utf8")).toBe("sound");
  });

  it("uses the general voice for other texts and when no other is chosen", async () => {
    const english = [{ language: "ENG", value: "Rama" }];
    find.mockResolvedValue({ text: english, audio: null });
    await ensure();
    find.mockResolvedValue({ text: VERSE, audio: null });
    await ensure({ ...reading, verse: { model: "", voice: "" } });
    expect(speak.mock.calls.map(([, { model }]) => model)).toEqual([
      "general",
      "general",
    ]);
  });

  it("leaves a recording alone that was added in the meantime", async () => {
    find
      .mockResolvedValueOnce({ text: VERSE, audio: "" })
      .mockResolvedValueOnce({ audio: "/uploaded.mp3" });
    expect(await ensure()).toBe("/uploaded.mp3");
    expect(update).not.toHaveBeenCalled();
    await expect(saved()).rejects.toThrow();
  });

  it("saves nothing when the voice fails", async () => {
    find.mockResolvedValue({ text: VERSE, audio: "" });
    speak.mockRejectedValue(new Error("No answer"));
    await expect(ensure()).rejects.toThrow("No answer");
    expect(update).not.toHaveBeenCalled();
  });
});
