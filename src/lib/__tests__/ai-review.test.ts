import {
  approveAiAnnotation,
  listPendingAiAnnotations,
  rejectAiAnnotation,
} from "@/app/actions/ai-review-actions";
import { saveFillResult } from "@/lib/ai/fill-job";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

jest.mock("@/lib/auth", () => ({ auth: jest.fn() }));
jest.mock("@/lib/ai/providers", () => ({ requireAiConfig: jest.fn() }));
jest.mock("@/lib/ai/fill", () => ({ fillEntity: jest.fn(), toSubject: jest.fn() }));
jest.mock("@/lib/ai/retrieval", () => ({}));
jest.mock("@/lib/db", () => ({
  db: {
    entityAnnotation: {
      findMany: jest.fn(async () => []),
      findFirst: jest.fn(async () => null),
      update: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
      create: jest.fn(),
    },
  },
}));

const notes = jest.mocked(db.entityAnnotation);

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(auth).mockResolvedValue({ user: { id: "u1" } } as never);
});

describe("the review queue", () => {
  it("asks for notes without a source, also where the field is missing", async () => {
    await listPendingAiAnnotations();
    const { where } = notes.findMany.mock.calls[0][0]!;
    expect(where!.OR).toEqual([{ source: { isSet: false } }, { source: null }]);
  });

  it("never lists private notes", async () => {
    await listPendingAiAnnotations();
    const { where } = notes.findMany.mock.calls[0][0]!;
    expect((where!.kind as { in: string[] }).in).toContain("WORD_MEANING");
    expect((where!.kind as { in: string[] }).in).not.toContain("THOUGHT");
  });

  it("only changes notes that are waiting for review", async () => {
    await expect(approveAiAnnotation("n1")).rejects.toThrow("not waiting");
    await expect(rejectAiAnnotation("n1")).rejects.toThrow("not waiting");
    // "AI" inside another word is no mark
    notes.findFirst.mockResolvedValue({ title: "MAIN commentary" } as never);
    await expect(rejectAiAnnotation("n1")).rejects.toThrow("not waiting");
    expect(notes.update).not.toHaveBeenCalled();
    expect(notes.delete).not.toHaveBeenCalled();
  });

  it("marks an approved note without an importer's label", async () => {
    notes.findFirst.mockResolvedValue({ title: "AI · gpt-4o" } as never);
    await approveAiAnnotation("n1");
    expect(notes.update).toHaveBeenCalledWith({
      where: { id: "n1" },
      data: { source: "approved:ai" },
    });
  });

  it("needs someone signed in", async () => {
    jest.mocked(auth).mockResolvedValue(null as never);
    await expect(listPendingAiAnnotations()).rejects.toThrow("Unauthorized");
    await expect(rejectAiAnnotation("n1")).rejects.toThrow("Unauthorized");
  });
});

describe("filling again with replace on", () => {
  const entity = { id: "e1", meaning: [], attributes: [] };
  const words = [{ word: "धर्म", transliteration: "dharma", meaning: "law" }];
  const fill = (result: object) =>
    saveFillResult(
      entity,
      { model: "new model", errors: {}, ...result } as never,
      "ENG",
      "u1",
      true,
    );

  it("keeps an approved note and adds no copy next to it", async () => {
    notes.findMany.mockResolvedValue([
      { id: "ok", title: "AI · old model", source: "approved:ai" },
    ] as never);
    expect(await fill({ words })).toBe(0);
    expect(notes.deleteMany).not.toHaveBeenCalled();
    expect(notes.create).not.toHaveBeenCalled();
  });

  it("replaces what nobody has approved, school by school", async () => {
    notes.findMany.mockResolvedValue([
      {
        id: "ok",
        title: "Advaita — Śaṅkara · AI web summary",
        source: "edited:approved:ai",
      },
      { id: "old", title: "Dvaita — Madhva · AI web summary", source: null },
      { id: "mine", title: "My teacher", source: null },
    ] as never);
    const school = (name: string) => ({
      school: name,
      commentator: "Someone",
      text: "…",
      sources: [],
    });
    expect(await fill({ schools: [school("Advaita"), school("Dvaita")] })).toBe(1);
    expect(notes.deleteMany).toHaveBeenCalledWith({
      where: { id: { in: ["old"] } },
    });
    expect(notes.create.mock.calls[0][0].data.title).toMatch(/^Dvaita/);
  });
});
