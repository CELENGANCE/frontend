import { GoalItem } from "@/types/goal";

export const DEFAULT_GOAL_IMAGE = "/images/Vector@2x.webp";

export function resolveGoalImage(imageUrl?: string): {
  src: string;
  isDefaultLogo: boolean;
} {
  const trimmed = imageUrl?.trim();
  if (!trimmed || trimmed === DEFAULT_GOAL_IMAGE) {
    return { src: DEFAULT_GOAL_IMAGE, isDefaultLogo: true };
  }
  return { src: trimmed, isDefaultLogo: false };
}

export function formatGoalRupiah(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
}

export const INITIAL_GOALS: GoalItem[] = [
  {
    id: "erok",
    slug: "erok",
    title: "Erok",
    category: "Vehicle",
    currentAmount: 24000000,
    targetAmount: 33000000,
    progressPercentage: 74,
    imageUrl: "/images/goals/erok.svg",
    lastUpdatedDate: "Sep, 20",
    lastUpdatedTime: "10:15am",
    savingTips: [
      "Mission: Save Rp75.000 per day for 120 days to meet a goal.",
      "Allocate 20% of monthly income directly to your vehicle fund.",
      "Cut unnecessary subscription, save more.",
      "Compare dealer promos and cashback offers before checkout.",
    ],
    balanceHistory: [
      { month: "Jan", balance: 8500000 },
      { month: "Feb", balance: 12000000 },
      { month: "Mar", balance: 15200000 },
      { month: "Apr", balance: 18400000 },
      { month: "May", balance: 21100000 },
      { month: "Jun", balance: 24000000 },
    ],
    contributions: [
      {
        id: "erok-1",
        goalId: "erok",
        type: "Income",
        label: "Erok",
        date: "2026-09-02",
        time: "08:40am",
        amount: 4000000,
      },
      {
        id: "erok-2",
        goalId: "erok",
        type: "Income",
        label: "Erok",
        date: "2026-09-18",
        time: "05:30pm",
        amount: 2500000,
      },
    ],
  },
  {
    id: "jersey-emyu",
    slug: "jersey-emyu",
    title: "Jersey Emyu",
    category: "Clothing",
    currentAmount: 0,
    targetAmount: 1200000,
    progressPercentage: 0,
    imageUrl: "/images/goals/jersey-emyu.svg",
    lastUpdatedDate: "Sep, 15",
    lastUpdatedTime: "04:10pm",
    savingTips: [
      "Mission: Save Rp20.000 per day for 60 days to meet a goal.",
      "Skip eating out twice a week.",
      "Set aside spare change from weekly transport budget.",
      "Watch official store seasonal sales for up to 20% off.",
    ],
    balanceHistory: [
      { month: "Jan", balance: 0 },
      { month: "Feb", balance: 100000 },
      { month: "Mar", balance: 50000 },
      { month: "Apr", balance: 0 },
      { month: "May", balance: 0 },
      { month: "Jun", balance: 0 },
    ],
    contributions: [],
  },
  {
    id: "animal-farm",
    slug: "animal-farm",
    title: "Animal Farm",
    category: "Book",
    currentAmount: 0,
    targetAmount: 45000,
    progressPercentage: 0,
    imageUrl: "/images/goals/animal-farm.svg",
    lastUpdatedDate: "Sep, 14",
    lastUpdatedTime: "07:30pm",
    savingTips: [
      "Mission: Save Rp5.000 per day for 9 days to meet a goal.",
      "Brew coffee at home once this week to fund it immediately.",
      "Check bookstore voucher promos before purchasing.",
      "Build a monthly reading fund for future books.",
    ],
    balanceHistory: [
      { month: "Jan", balance: 0 },
      { month: "Feb", balance: 0 },
      { month: "Mar", balance: 10000 },
      { month: "Apr", balance: 10000 },
      { month: "May", balance: 0 },
      { month: "Jun", balance: 0 },
    ],
    contributions: [],
  },
  {
    id: "dust-la-stella",
    slug: "dust-la-stella",
    title: "Dust La Stella",
    category: "Clothing",
    currentAmount: 138000,
    targetAmount: 999000,
    progressPercentage: 14,
    imageUrl: "/images/goals/dust-la-stella.svg",
    lastUpdatedDate: "Sep, 20",
    lastUpdatedTime: "12:57pm",
    savingTips: [
      "Mission: Save Rp20.000 per day for 304 days to meet a goal.",
      "Cut unnecessary subscription, save more.",
      "Skip eating out twice a week.",
      "Take advantage of promotions and discounts.",
    ],
    balanceHistory: [
      { month: "Jan", balance: 10000 },
      { month: "Feb", balance: 40000 },
      { month: "Mar", balance: 20000 },
      { month: "Apr", balance: 15000 },
      { month: "May", balance: 15000 },
      { month: "Jun", balance: 45000 },
    ],
    contributions: [
      {
        id: "dls-1",
        goalId: "dust-la-stella",
        type: "Income",
        label: "Dust La Stella",
        date: "2026-09-05",
        time: "09:17am",
        amount: 38000,
      },
      {
        id: "dls-2",
        goalId: "dust-la-stella",
        type: "Income",
        label: "Dust La Stella",
        date: "2026-09-20",
        time: "12:57pm",
        amount: 100000,
      },
    ],
  },
  {
    id: "kuku-funky",
    slug: "kuku-funky",
    title: "Kuku Funky",
    category: "Other",
    currentAmount: 0,
    targetAmount: 100000,
    progressPercentage: 0,
    imageUrl: "/images/goals/kuku-funky.svg",
    lastUpdatedDate: "Sep, 12",
    lastUpdatedTime: "02:45pm",
    savingTips: [
      "Mission: Save Rp10.000 per day for 10 days to meet a goal.",
      "Skip one iced beverage order this week.",
      "Look for bundle discounts on nail art sets.",
      "Keep a small lifestyle treat budget each month.",
    ],
    balanceHistory: [
      { month: "Jan", balance: 0 },
      { month: "Feb", balance: 0 },
      { month: "Mar", balance: 0 },
      { month: "Apr", balance: 15000 },
      { month: "May", balance: 10000 },
      { month: "Jun", balance: 0 },
    ],
    contributions: [],
  },
  {
    id: "hacipupu",
    slug: "hacipupu",
    title: "Hacipupu",
    category: "Other",
    currentAmount: 0,
    targetAmount: 185000,
    progressPercentage: 0,
    imageUrl: "/images/goals/hacipupu.svg",
    lastUpdatedDate: "Sep, 10",
    lastUpdatedTime: "06:20pm",
    savingTips: [
      "Mission: Save Rp15.000 per day for 13 days to meet a goal.",
      "Cut unnecessary subscription, save more.",
      "Set a dedicated collectible allowance per quarter.",
      "Take advantage of promotions and discounts.",
    ],
    balanceHistory: [
      { month: "Jan", balance: 0 },
      { month: "Feb", balance: 20000 },
      { month: "Mar", balance: 20000 },
      { month: "Apr", balance: 0 },
      { month: "May", balance: 0 },
      { month: "Jun", balance: 0 },
    ],
    contributions: [],
  },
];

export function slugifyGoalTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const CUSTOM_GOALS_STORAGE_KEY = "celengance_custom_goals";

export function loadStoredCustomGoals(): GoalItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_GOALS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GoalItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomGoal(newGoal: GoalItem): void {
  if (typeof window === "undefined") return;
  const existing = loadStoredCustomGoals();
  const updated = [newGoal, ...existing.filter((g) => g.slug !== newGoal.slug)];
  localStorage.setItem(CUSTOM_GOALS_STORAGE_KEY, JSON.stringify(updated));
}

export function getGoalBySlug(slug: string): GoalItem {
  const normalized = decodeURIComponent(slug).toLowerCase();
  const customGoals = loadStoredCustomGoals();
  const allGoals = [...customGoals, ...INITIAL_GOALS];
  const found = allGoals.find(
    (g) => g.slug === normalized || g.id === normalized
  );
  if (found) return found;

  const fallbackTitle = decodeURIComponent(slug)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  return {
    id: normalized,
    slug: normalized,
    title: fallbackTitle || "Savings Goal",
    category: "Other",
    currentAmount: 0,
    targetAmount: 1000000,
    progressPercentage: 0,
    imageUrl: DEFAULT_GOAL_IMAGE,
    lastUpdatedDate: "Sep, 20",
    lastUpdatedTime: "12:00pm",
    savingTips: INITIAL_GOALS[3].savingTips,
    balanceHistory: INITIAL_GOALS[3].balanceHistory.map((pt) => ({
      month: pt.month,
      balance: 0,
    })),
    contributions: [],
  };
}
