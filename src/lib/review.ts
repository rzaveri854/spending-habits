export const categories = ["Groceries", "Eating out", "Coffee", "Transport", "Travel", "Outdoor gear", "Home", "Subscriptions"] as const;
export type Category = typeof categories[number];

export const sampleBudget = {
  incomeCents: 120000,
  savingsGoalCents: 100000,
  categoryGoals: {
    Groceries: 30000,
    "Eating out": 25000,
    Coffee: 5000,
    Transport: 15000,
    Travel: 30000,
    "Outdoor gear": 12500,
    Home: 12500,
    Subscriptions: 3000,
  } satisfies Record<Category, number>,
};

export const transactions = [
  { id: 1, merchant: "Trader Joe’s", cents: 6432, date: "Dec 8", account: "Capital One", icon: "groceries" },
  { id: 2, merchant: "Olympia Coffee", cents: 625, date: "Dec 8", account: "Capital One", icon: "coffee" },
  { id: 3, merchant: "REI", cents: 12850, date: "Dec 7", account: "Alaska Visa", icon: "outdoors" },
  { id: 4, merchant: "Shell", cents: 4218, date: "Dec 7", account: "Capital One", icon: "transport" },
  { id: 5, merchant: "Tamarind Tree", cents: 4875, date: "Dec 6", account: "Capital One", icon: "food" },
  { id: 6, merchant: "Amtrak", cents: 3890, date: "Dec 6", account: "Alaska Visa", icon: "transport" },
  { id: 7, merchant: "Metropolitan Market", cents: 3126, date: "Dec 5", account: "Capital One", icon: "groceries" },
  { id: 8, merchant: "Seattle Bouldering Project", cents: 2400, date: "Dec 5", account: "Capital One", icon: "outdoors" },
  { id: 9, merchant: "Spotify", cents: 1199, date: "Dec 4", account: "Alaska Visa", icon: "music" },
  { id: 10, merchant: "Elliott Bay Book Company", cents: 1850, date: "Dec 4", account: "Capital One", icon: "shop" },
];

export type Decision = { id: number; category: Category | null };
export type ReviewAction =
  | { type: "resolve"; decision: Decision }
  | { type: "undo" }
  | { type: "revisit" }
  | { type: "reset" };

export function reviewReducer(decisions: Decision[], action: ReviewAction): Decision[] {
  switch (action.type) {
    case "resolve":
      return decisions.some(({ id }) => id === action.decision.id)
        ? decisions
        : [...decisions, action.decision];
    case "undo":
      return decisions.slice(0, -1);
    case "revisit":
      return decisions.filter(({ category }) => category !== null);
    case "reset":
      return [];
  }
}

export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
