import { getDevotionalSuggestion } from "../devotional-suggestions";
import type { PanchangamData } from "@/types/panchangam";

const baseDay = (
  tithi: string,
  weekday = "Monday",
  festivals: { name: string }[] = [],
): PanchangamData => ({
  date: "2027-01-01",
  place: "Calgary",
  month: "Pausha",
  year: "2027",
  ayana: "Uttarayana",
  ritu: "Shishira",
  schedules: [],
  festivals,
  day: {
    sun: { start: "08:30", end: "16:40" },
    moon: { start: "12:00", end: "23:00" },
    panchang: {
      tithiToday: { name: tithi, start: "00:00", end: "23:59" },
      nakshatraToday: { name: "Rohini", start: "00:00", end: "23:59" },
      weekday,
      paksha: "Shukla",
    },
  },
});

describe("getDevotionalSuggestion", () => {
  it("prioritizes matching festival over tithi and weekday", () => {
    const s = getDevotionalSuggestion(
      baseDay("Chaturdashi", "Friday", [{ name: "Maha Shivaratri" }]),
    );
    expect(s.badge).toBe("Festival");
    expect(s.deity).toBe("Śiva");
    expect(s.searchTerm).toBe("Shiva");
  });

  it("matches Ekadashi tithi to Vishnu", () => {
    const s = getDevotionalSuggestion(baseDay("Shukla Ekadashi", "Tuesday"));
    expect(s.badge).toBe("Ekādaśī");
    expect(s.deity).toBe("Viṣṇu");
    expect(s.searchTerm).toBe("Vishnu");
  });

  it("matches Pradosham / Trayodashi to Shiva", () => {
    const s = getDevotionalSuggestion(baseDay("Trayodashi", "Thursday"));
    expect(s.badge).toBe("Pradoṣam");
    expect(s.deity).toBe("Śiva");
  });

  it("falls back to weekday deity when tithi has no special rule", () => {
    const s = getDevotionalSuggestion(baseDay("Dvitiya", "Friday"));
    expect(s.badge).toBe("Friday");
    expect(s.deity).toBe("Devi");
  });

  it.each([
    ["Raviwara", "Sunday", "Surya"],
    ["Somawara", "Monday", "Shiva"],
    ["Mangalawara", "Tuesday", "Hanuman"],
    ["Budhawara", "Wednesday", "Ganesha"],
    ["Guruwara", "Thursday", "Vishnu"],
    ["Shukrawara", "Friday", "Devi"],
    ["Shaniwara", "Saturday", "Shani"],
  ])("knows the almanac's name for the day: %s", (vara, badge, deity) => {
    const s = getDevotionalSuggestion(baseDay("Dashami", vara));
    expect(s.badge).toBe(badge);
    expect(s.deity).toBe(deity);
    expect(s.title).toBe(`${badge} · ${deity} (Dashami)`);
  });
});
