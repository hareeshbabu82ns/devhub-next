import { planReading } from "../reading-plan";
import type { SpeechSettings } from "../use-speech-settings";

const VERSE = "ధర్మక్షేత్రే కురుక్షేత్రే |\nమామకాః పాణ్డవాశ్చైవ ||";
const SETTINGS = {
  outputEngine: "server",
  serverModel: "indic-speak-mlx",
  serverVoice: "Kavya",
  verseModel: "vagdhenu",
  verseVoice: "anuṣṭubh",
} as SpeechSettings;
const GENERAL = { model: "indic-speak-mlx", voice: "Kavya", server: true };

describe("planReading", () => {
  it("reads a verse whole with the voice chosen for verses", () => {
    expect(planReading(VERSE, SETTINGS, true, true)).toEqual({
      pieces: ["ధర్మక్షేత్రే కురుక్షేత్రే ।\nమామకాః పాణ్డవాశ్చైవ ॥"],
      server: true,
      model: "vagdhenu",
      voice: "anuṣṭubh",
    });
  });

  it("uses that voice even when other texts use the device", () => {
    const device = { ...SETTINGS, outputEngine: "browser" as const };
    expect(planReading(VERSE, device, true, true).server).toBe(true);
    expect(planReading(VERSE, device, true).server).toBe(false);
    expect(planReading(VERSE, SETTINGS, false, true).server).toBe(false);
  });

  it("reads other texts and translations with the general voice", () => {
    expect(planReading(VERSE, SETTINGS, true)).toMatchObject(GENERAL);
    expect(
      planReading("On the field of dharma", SETTINGS, true, true),
    ).toMatchObject(GENERAL);
  });

  it("reads verses like other texts when no voice is chosen for them", () => {
    const none = { ...SETTINGS, verseModel: "", verseVoice: "" };
    expect(planReading(VERSE, none, true, true)).toMatchObject(GENERAL);
  });

  it("splits what is too long for one request", () => {
    const { pieces } = planReading(`${VERSE}\n`.repeat(40), SETTINGS, true, true);
    expect(pieces.length).toBeGreaterThan(1);
    expect(pieces.every((p) => p.length <= 1500)).toBe(true);
  });
});
