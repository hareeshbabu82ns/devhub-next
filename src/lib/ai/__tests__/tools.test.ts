import { quickLookupWords } from "@/lib/dictionary/lookup-service";
import { idsWithAudio } from "@/lib/db/audio";
import { runGlobalSearch } from "@/lib/global-search";
import { getDayPanchangam } from "@/lib/panchangam/actions";
import {
  detectDictionaryTerm,
  detectPlayRequest,
  isPanchangamQuery,
  runAiTools,
} from "../tools";

jest.mock("@/lib/dictionary/lookup-service", () => ({
  quickLookupWords: jest.fn(async () => []),
}));
jest.mock("@/lib/global-search", () => ({ runGlobalSearch: jest.fn() }));
jest.mock("@/lib/db/audio", () => ({ idsWithAudio: jest.fn() }));
jest.mock("@/lib/panchangam/actions", () => ({
  getDayPanchangam: jest.fn(async () => null),
}));

describe("detectDictionaryTerm", () => {
  it.each([
    ["What does dharma mean?", "dharma"],
    ["What does the word dharma mean in the Gita?", "dharma"],
    ["What does धर्म mean?", "धर्म"],
    ["What is the meaning of dharma?", "dharma"],
    ["what is the meaning of “satya” in Sanskrit", "satya"],
    ["Define satya", "satya"],
    ["Sanskrit word agni", "agni"],
    ["What is dharma?", "dharma"],
    ["What is a mantra?", "mantra"],
  ])("looks up the word asked about: %s", (question, word) => {
    expect(detectDictionaryTerm(question)).toBe(word);
  });

  it.each([
    "What does this verse mean?",
    "What does it mean?",
    "What does Krishna say about duty?",
    "What is the best way to meditate?",
    "What is in chapter 2?",
    "What is the story of Prahlada?",
    "What does the first verse say?",
    "What is the Sanskrit word for fire?",
    "What is today's tithi?",
    "What is the meaning of life?",
  ])("leaves other questions alone: %s", (question) => {
    expect(detectDictionaryTerm(question)).toBeNull();
  });
});

describe("other intents", () => {
  it("detects panchangam queries", () => {
    expect(isPanchangamQuery("What is today's tithi?")).toBe(true);
    expect(isPanchangamQuery("Show me today's Panchangam")).toBe(true);
    expect(isPanchangamQuery("Explain Bhagavad Gita 2.47")).toBe(false);
  });

  it("extracts audio play requests", () => {
    expect(detectPlayRequest("Play Hanuman Chalisa")).toBe("Hanuman Chalisa");
    expect(detectPlayRequest("Please chant the Vishnu Sahasranamam.")).toBe(
      "Vishnu Sahasranamam",
    );
    expect(detectPlayRequest("Who wrote the Ramayana?")).toBeNull();
    expect(detectPlayRequest("Play a role in dharma?")).toBeNull();
    expect(detectPlayRequest("Play an important part in the epic")).toBeNull();
  });
});

describe("runAiTools", () => {
  const hit = (id: string) => ({
    id,
    title: `Title ${id}`,
    typeLabel: "Stotram",
    href: `/entities/${id}`,
    readHref: null,
  });
  const library = (...ids: string[]) =>
    jest
      .mocked(runGlobalSearch)
      .mockResolvedValue({ entities: ids.map(hit) } as never);

  it("offers to play only what has recordings", async () => {
    library("silent", "recorded");
    jest.mocked(idsWithAudio).mockResolvedValue(new Set(["recorded"]));
    const out = await runAiTools("Play Hanuman Chalisa");
    expect(out.actions.map((a) => a.entityId)).toEqual(["recorded"]);
    expect(out.tools).toEqual(["Audio Queue"]);
  });

  it("says so when nothing found has a recording", async () => {
    library("silent");
    jest.mocked(idsWithAudio).mockResolvedValue(new Set());
    const out = await runAiTools("Play Hanuman Chalisa");
    expect(out.actions).toEqual([]);
    expect(out.tools).toEqual([]);
    expect(out.extraContext.join()).toContain("no recordings");
  });

  it("asks for the Panchangam of the chosen place", async () => {
    await runAiTools("What is today's tithi?", "tirupati");
    expect(getDayPanchangam).toHaveBeenCalledWith(
      expect.objectContaining({ place: "tirupati" }),
    );
  });

  it("does not touch the dictionary for other questions", async () => {
    await runAiTools("What is the best way to meditate?");
    expect(quickLookupWords).not.toHaveBeenCalled();
  });
});
