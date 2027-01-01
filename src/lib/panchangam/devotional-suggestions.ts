import type { PanchangamData } from "@/types/panchangam";
import { DAY_DEITY_ASSOCIATIONS } from "@/lib/quick-access-constants";

export interface DevotionalSuggestion {
  badge: string;
  title: string;
  deity: string;
  reason: string;
  /** Primary keyword queried against the user's Library. */
  searchTerm: string;
  /** Secondary keywords for quick discovery links. */
  tags: string[];
  aiPrompt: string;
}

interface Rule {
  test: (text: string) => boolean;
  badge: string;
  title: (match: string) => string;
  deity: string;
  reason: string;
  searchTerm: string;
  tags: string[];
  aiPrompt: string;
}

const FESTIVAL_RULES: Rule[] = [
  {
    test: (t) => /shivaratri|sivaratri/i.test(t),
    badge: "Festival",
    title: (m) => m,
    deity: "Śiva",
    reason: "Auspicious night for Śiva stotrams, Rudram, and meditation.",
    searchTerm: "Shiva",
    tags: ["Shiva", "Rudram", "Bilvashtakam", "Lingashtakam"],
    aiPrompt: "Which stotrams and practices are traditionally recited on Maha Shivaratri?",
  },
  {
    test: (t) => /hanuman.*jayanti/i.test(t),
    badge: "Festival",
    title: (m) => m,
    deity: "Hanumān",
    reason: "Recite Hanumān Cālīsā or Sundara Kāṇḍam today.",
    searchTerm: "Hanuman",
    tags: ["Hanuman", "Sundara", "Ramayana"],
    aiPrompt: "What readings from the Ramayana and stotrams honor Hanuman Jayanti?",
  },
  {
    test: (t) => /rama.*navami/i.test(t),
    badge: "Festival",
    title: (m) => m,
    deity: "Rāma",
    reason: "Celebrate with Rāmāyaṇam passages and Rāma stotrams.",
    searchTerm: "Rama",
    tags: ["Rama", "Ramayana", "Ramaraksha"],
    aiPrompt: "Suggest key passages to read for Sri Rama Navami.",
  },
  {
    test: (t) => /janmashtami|krishnashtami|gokulashtami/i.test(t),
    badge: "Festival",
    title: (m) => m,
    deity: "Kṛṣṇa",
    reason: "Study Bhagavad Gītā and Kṛṣṇa stotrams.",
    searchTerm: "Krishna",
    tags: ["Krishna", "Gita", "Bhagavad"],
    aiPrompt: "Suggest key Bhagavad Gita verses and stotrams for Krishna Janmashtami.",
  },
  {
    test: (t) => /ganesh.*chaturthi|vinayaka.*chaturthi/i.test(t),
    badge: "Festival",
    title: (m) => m,
    deity: "Gaṇeśa",
    reason: "Begin with Gaṇeśa stotrams and Atharvaśīrṣam.",
    searchTerm: "Ganesha",
    tags: ["Ganesha", "Ganapati", "Vinayaka"],
    aiPrompt: "Which stotrams are recommended for Ganesh Chaturthi?",
  },
  {
    test: (t) => /navaratri|dussehra|vijayadashami|durga|lakshmi|saraswati/i.test(t),
    badge: "Festival",
    title: (m) => m,
    deity: "Devī",
    reason: "Ideal day for Devī, Lalitā, Lakṣmī, and Sarasvatī hymns.",
    searchTerm: "Devi",
    tags: ["Devi", "Lalita", "Durga", "Lakshmi"],
    aiPrompt: "Recommend Devi stotrams and readings for today's observance.",
  },
  {
    test: (t) => /pradosh/i.test(t),
    badge: "Pradoṣam",
    title: (m) => m,
    deity: "Śiva",
    reason: "Evening twilight is sacred for Śiva stotrams.",
    searchTerm: "Shiva",
    tags: ["Shiva", "Rudram", "Lingashtakam"],
    aiPrompt: "What is the significance of Pradosham and what stotrams are chanted?",
  },
];

const TITHI_RULES: Rule[] = [
  {
    test: (t) => /ekadashi|ekādaśī/i.test(t),
    badge: "Ekādaśī",
    title: (m) => `${m} · Sacred to Viṣṇu`,
    deity: "Viṣṇu",
    reason: "Traditionally dedicated to Viṣṇu Sahasranāmam and Bhagavad Gītā.",
    searchTerm: "Vishnu",
    tags: ["Vishnu", "Gita", "Narayana"],
    aiPrompt: "Suggest meaningful verses to read and reflect on for Ekadashi.",
  },
  {
    test: (t) => /trayodashi|trayodaśī/i.test(t),
    badge: "Pradoṣam",
    title: (m) => `${m} · Pradoṣa Vratam`,
    deity: "Śiva",
    reason: "Evening recitation of Śiva stotrams is especially auspicious.",
    searchTerm: "Shiva",
    tags: ["Shiva", "Bilvashtakam", "Lingashtakam"],
    aiPrompt: "Which stotrams are recommended on Trayodashi / Pradosham?",
  },
  {
    test: (t) => /chaturthi|caturthī/i.test(t),
    badge: "Caturthī",
    title: (m) => `${m} · Sacred to Gaṇeśa`,
    deity: "Gaṇeśa",
    reason: "Auspicious for Gaṇeśa Pañcaratnam and Saṅkaṭanāśana stotram.",
    searchTerm: "Ganesha",
    tags: ["Ganesha", "Ganapati", "Sankata"],
    aiPrompt: "Suggest Ganesha prayers and their meanings for Chaturthi.",
  },
  {
    test: (t) => /shashthi|sasthi|ṣaṣṭhī/i.test(t),
    badge: "Ṣaṣṭhī",
    title: (m) => `${m} · Sacred to Subrahmaṇya`,
    deity: "Subrahmaṇya",
    reason: "Dedicated to Skanda / Murugan hymns.",
    searchTerm: "Subrahmanya",
    tags: ["Subrahmanya", "Skanda", "Kartikeya"],
    aiPrompt: "What prayers and themes are associated with Shashthi?",
  },
  {
    test: (t) => /ashtami|aṣṭamī/i.test(t),
    badge: "Aṣṭamī",
    title: (m) => `${m} · Sacred to Devī`,
    deity: "Devī",
    reason: "Traditional day for Durgā, Lalitā, and Śakti stotrams.",
    searchTerm: "Devi",
    tags: ["Devi", "Durga", "Lalita"],
    aiPrompt: "Which Devi stotrams are traditionally recited on Ashtami?",
  },
  {
    test: (t) => /purnima|pūrṇimā|pournami/i.test(t),
    badge: "Pūrṇimā",
    title: (m) => `${m} · Full Moon`,
    deity: "Devī & Viṣṇu",
    reason: "Full moon is ideal for Lalitā Sahasranāmam and Satyanārāyaṇa readings.",
    searchTerm: "Lalita",
    tags: ["Lalita", "Vishnu", "Lakshmi"],
    aiPrompt: "What devotional texts are traditionally read on Purnima?",
  },
  {
    test: (t) => /amavasya|amāvāsyā/i.test(t),
    badge: "Amāvāsyā",
    title: (m) => `${m} · New Moon`,
    deity: "Śiva & Hanumān",
    reason: "A quiet day for remembrance, contemplation, and Hanumān / Śiva prayers.",
    searchTerm: "Shiva",
    tags: ["Shiva", "Hanuman", "Gita"],
    aiPrompt: "What is the spiritual significance of Amavasya and suitable readings?",
  },
];

const WEEKDAYS: {
  test: RegExp;
  name: string;
  key: keyof typeof DAY_DEITY_ASSOCIATIONS;
}[] = [
  // the almanac names days by their planet: "Shukrawara" is Friday
  { test: /^(sun|ravi|bhanu|aditya)/i, name: "Sunday", key: "SUNDAY" },
  { test: /^(mon|soma|indu)/i, name: "Monday", key: "MONDAY" },
  { test: /^(tue|mangal|bhauma)/i, name: "Tuesday", key: "TUESDAY" },
  { test: /^(wed|budha|saumya)/i, name: "Wednesday", key: "WEDNESDAY" },
  { test: /^(thu|guru|brihas)/i, name: "Thursday", key: "THURSDAY" },
  { test: /^(fri|shukra)/i, name: "Friday", key: "FRIDAY" },
  { test: /^(sat|shani)/i, name: "Saturday", key: "SATURDAY" },
];

/**
 * Picks today's devotional focus from Panchangam festivals, tithi, or weekday.
 */
export function getDevotionalSuggestion(
  data: PanchangamData,
): DevotionalSuggestion {
  const festivals = data.festivals ?? [];
  for (const festival of festivals) {
    for (const rule of FESTIVAL_RULES) {
      if (rule.test(festival.name)) {
        return {
          badge: rule.badge,
          title: rule.title(festival.name),
          deity: rule.deity,
          reason: rule.reason,
          searchTerm: rule.searchTerm,
          tags: rule.tags,
          aiPrompt: rule.aiPrompt,
        };
      }
    }
  }

  const tithiName = data.day?.panchang?.tithiToday?.name?.trim() ?? "";
  if (tithiName) {
    for (const rule of TITHI_RULES) {
      if (rule.test(tithiName)) {
        return {
          badge: rule.badge,
          title: rule.title(tithiName),
          deity: rule.deity,
          reason: rule.reason,
          searchTerm: rule.searchTerm,
          tags: rule.tags,
          aiPrompt: rule.aiPrompt,
        };
      }
    }
  }

  const vara = (data.day?.panchang?.weekday ?? "").trim();
  const day = WEEKDAYS.find(({ test }) => test.test(vara));
  if (day) {
    const weekday = day.name;
    const assoc = DAY_DEITY_ASSOCIATIONS[day.key];
    return {
      badge: weekday,
      title: `${weekday} · ${assoc.deity}${tithiName ? ` (${tithiName})` : ""}`,
      deity: assoc.deity,
      reason: `Traditionally dedicated to ${assoc.description}.`,
      searchTerm: assoc.deity,
      tags: [assoc.deity],
      aiPrompt: `Suggest a short devotional reading for ${weekday} (${tithiName || "today"}).`,
    };
  }

  return {
    badge: "Today",
    title: tithiName || "Daily Parayana",
    deity: "Devotion",
    reason: "Explore your library for today's reading and contemplation.",
    searchTerm: "Stotram",
    tags: ["Stotram", "Gita", "Vishnu", "Shiva"],
    aiPrompt: "Suggest a short devotional verse to contemplate today.",
  };
}
