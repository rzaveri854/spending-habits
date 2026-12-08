import { categories, sampleBudget, type Category } from "./review";

export type Budget = {
  incomeCents: number;
  categories: Record<Category, { name: string; goalCents: number }>;
};

export const defaultBudget: Budget = {
  incomeCents: sampleBudget.incomeCents,
  categories: Object.fromEntries(categories.map(id => [
    id, { name: id, goalCents: sampleBudget.categoryGoals[id] },
  ])) as Budget["categories"],
};

export const budgetStorageKey = "tally.budget.v1";

export function parseDollars(value: string): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) return NaN;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

export function isValidBudget(value: unknown): value is Budget {
  if (!value || typeof value !== "object") return false;
  const budget = value as Partial<Budget>;
  const validAmount = (cents: unknown) => typeof cents === "number" && Number.isSafeInteger(cents) && cents >= 0;
  if (!validAmount(budget.incomeCents) || !budget.categories) return false;
  const names = new Set<string>();
  for (const id of categories) {
    const category = budget.categories[id];
    if (!category || typeof category.name !== "string" || !validAmount(category.goalCents)) return false;
    const name = category.name.trim();
    if (!name || name.length > 40 || names.has(name.toLowerCase())) return false;
    names.add(name.toLowerCase());
  }
  return true;
}
