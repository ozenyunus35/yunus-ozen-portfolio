export type MonthYear = {
  month: number;
  year: number;
  /** Day of the month — only used to order projects that start in the same month. */
  day?: number;
};

export type ProjectDateRange = {
  start: MonthYear;
  end?: MonthYear;
  ongoing?: boolean;
};

/** Canonical project date ranges — used for ordering and display copy. */
export const PROJECT_DATE_RANGES = {
  telve: {
    start: { month: 11, year: 2026, day: 25 },
    end: { month: 11, year: 2026 },
  },
  folio: {
    start: { month: 11, year: 2026, day: 6 },
    end: { month: 11, year: 2026 },
  },
  quarry: {
    start: { month: 11, year: 2026, day: 5 },
    end: { month: 11, year: 2026 },
  },
  tally: {
    start: { month: 11, year: 2026, day: 1 },
    end: { month: 11, year: 2026 },
  },
  "nova-doner-kofte": {
    start: { month: 10, year: 2026, day: 31 },
    end: { month: 11, year: 2026 },
  },
  "tavuk-da-tavuk": {
    start: { month: 3, year: 2026 },
    end: { month: 3, year: 2026 },
  },
  bisevk: {
    start: { month: 5, year: 2025 },
    end: { month: 10, year: 2026 },
  },
  fieldline: {
    start: { month: 10, year: 2026, day: 29 },
    end: { month: 10, year: 2026 },
  },
  cadence: {
    start: { month: 10, year: 2026, day: 29 },
    end: { month: 10, year: 2026 },
  },
  relay: {
    start: { month: 10, year: 2026, day: 29 },
    end: { month: 10, year: 2026 },
  },
  "atlas-portal": {
    start: { month: 10, year: 2026, day: 28 },
    end: { month: 10, year: 2026 },
  },
  "pdf-to-excel": {
    start: { month: 10, year: 2026, day: 26 },
    end: { month: 10, year: 2026 },
  },
  "lead-scraper": {
    start: { month: 10, year: 2026, day: 26 },
    end: { month: 10, year: 2026 },
  },
} satisfies Record<string, ProjectDateRange>;

const MONTHS_TR = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
] as const;

const MONTHS_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function formatMonthYear({ month, year }: MonthYear, locale: "tr" | "en") {
  const months = locale === "tr" ? MONTHS_TR : MONTHS_EN;
  return `${months[month - 1]} ${year}`;
}

export function formatProjectPeriod(
  slug: keyof typeof PROJECT_DATE_RANGES,
  locale: "tr" | "en",
): string {
  const range = PROJECT_DATE_RANGES[slug];
  const start = formatMonthYear(range.start, locale);

  if ("ongoing" in range && range.ongoing) {
    return locale === "tr" ? `${start} — Günümüz` : `${start} — Present`;
  }

  if (!("end" in range) || !range.end) {
    return start;
  }

  const end = formatMonthYear(range.end, locale);
  if (range.start.month === range.end.month && range.start.year === range.end.year) {
    return start;
  }

  return `${start} — ${end}`;
}

/** Same-day starts, latest first (from each repo's first commit). */
const SAME_DAY_ORDER = ["fieldline", "cadence", "relay", "lead-scraper", "pdf-to-excel"];

function startKey(slug: string) {
  const range: ProjectDateRange | undefined = PROJECT_DATE_RANGES[slug as keyof typeof PROJECT_DATE_RANGES];
  if (!range) return 0;
  const { year, month, day = 1 } = range.start;
  return (year * 12 + month) * 32 + day;
}

/** Start dates of the milestones that aren't projects. */
const MILESTONE_STARTS: Record<string, MonthYear> = {
  education: { month: 9, year: 2021 },
  "nasa-2022": { month: 10, year: 2022 },
  intellium: { month: 10, year: 2026 },
};

function milestoneKey(id: string) {
  const start = MILESTONE_STARTS[id];
  if (!start) return startKey(id);
  return (start.year * 12 + start.month) * 32 + (start.day ?? 1);
}

/** Sort comparator for the journey: oldest first, so the newest work is at the bottom. */
export function compareMilestonesByDate(a: string, b: string) {
  const diff = milestoneKey(a) - milestoneKey(b);
  if (diff !== 0) return diff;
  return SAME_DAY_ORDER.indexOf(b) - SAME_DAY_ORDER.indexOf(a);
}

/** Sort comparator: the most recently started project comes first. */
export function compareProjectsByDate(a: string, b: string) {
  const diff = startKey(b) - startKey(a);
  if (diff !== 0) return diff;
  return SAME_DAY_ORDER.indexOf(a) - SAME_DAY_ORDER.indexOf(b);
}
