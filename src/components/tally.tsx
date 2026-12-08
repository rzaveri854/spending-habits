"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useReducer, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDownLeft, ArrowRight, CalendarDays, Check, ChevronRight, Coffee, Compass, CreditCard, Fuel, House, List, Music2, ReceiptText, RotateCcw, Settings2, ShoppingBag, ShoppingBasket, Utensils } from "lucide-react";
import { Button } from "./ui/button";
import { BudgetForm } from "./budget-form";
import { budgetStorageKey, defaultBudget, isValidBudget, type Budget } from "../lib/budget";
import { categories, money, reviewReducer, sampleBudget, transactions, type Category, type Decision, type ReviewAction } from "../lib/review";

const nav = [
  { name: "Home", href: "/", icon: House },
  { name: "Review", href: "/review", icon: ReceiptText },
  { name: "History", href: "/history", icon: List },
  { name: "Settings", href: "/settings", icon: Settings2 },
];
const icons = { groceries: ShoppingBasket, coffee: Coffee, outdoors: Compass, transport: Fuel, food: Utensils, music: Music2, shop: ShoppingBag };
const ReviewContext = createContext<{ decisions: Decision[]; dispatch: (action: ReviewAction) => void }>({ decisions: [], dispatch: () => {} });
const BudgetContext = createContext({
  budget: defaultBudget,
  ready: false,
  saveBudget: (_budget: Budget): boolean => false,
});
const storageKey = "tally.review.v1";

export function Shell({ children }: { children: ReactNode }) {
  const [decisions, update] = useReducer(reviewReducer, []);
  const [ready, setReady] = useState(false);
  const [budget, setBudget] = useState(defaultBudget);
  const pathname = usePathname();
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(saved)) {
        for (const item of saved) {
          if (item && transactions.some(({ id }) => id === item.id) && (item.category === null || categories.includes(item.category))) {
            update({ type: "resolve", decision: { id: item.id, category: item.category } });
          }
        }
      }
    } catch { /* An unavailable browser store leaves the sample session in memory. */ }
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(budgetStorageKey) ?? "null");
      if (isValidBudget(saved)) setBudget(saved);
    } catch { /* Use default settings if storage is unavailable. */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(storageKey, JSON.stringify(decisions)); } catch { /* Keep the current session usable. */ }
    }
  }, [ready, decisions]);
  function saveBudget(next: Budget) {
    try {
      localStorage.setItem(budgetStorageKey, JSON.stringify(next));
      setBudget(next);
      return true;
    } catch {
      return false;
    }
  }
  const pending = transactions.length - decisions.filter(({ category }) => category !== null).length;
  return (
    <BudgetContext.Provider value={{ budget, ready, saveBudget }}>
    <ReviewContext.Provider value={{ decisions, dispatch: update }}>
      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">Ⅲ</span>tally<span>.</span></Link>
          <span className="sample">Sample data</span>
        </div>
      </header>
      <main>{children}</main>
      <nav className="bottom-nav" aria-label="Main navigation">
        <div className="nav-inner">
          {nav.map(({ name, href, icon: Icon }) => (
            <Link href={href} key={href} aria-current={pathname === href ? "page" : undefined}>
              <span className="nav-icon"><Icon size={20} strokeWidth={1.8} />{name === "Review" && pending > 0 && <i />}</span>
              {name}
            </Link>
          ))}
        </div>
      </nav>
    </ReviewContext.Provider>
    </BudgetContext.Provider>
  );
}

export function Home() {
  const { decisions } = useContext(ReviewContext);
  const assigned = new Map(decisions.map(({ id, category }) => [id, category]));
  const categoryTotals = new Map<Category, number>();
  let unassigned = 0;
  let pending = 0;
  for (const transaction of transactions) {
    const category = assigned.get(transaction.id);
    if (category) {
      categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + transaction.cents);
    } else {
      unassigned += transaction.cents;
      pending++;
    }
  }
  const total = transactions.reduce((sum, txn) => sum + txn.cents, 0);
  const { budget } = useContext(BudgetContext);
  const { incomeCents } = budget;
  const { savingsGoalCents } = sampleBudget;
  const savings = incomeCents - total;
  const savingsGap = savingsGoalCents - savings;
  return (
    <>
      <div className="heading"><div className="eyebrow"><CalendarDays size={15} /> December 2026</div><h1>Your budget</h1></div>
      <section className="summary" aria-labelledby="savings-title">
        <h2 id="savings-title">Savings this month</h2>
        <strong>{money(savings)}</strong>
        <div className="budget-detail">
          <span>{money(savingsGoalCents)} goal</span>
          <span>{savingsGap > 0 ? `${money(savingsGap)} to go` : savingsGap < 0 ? `${money(-savingsGap)} above goal` : "Goal reached"}</span>
        </div>
        <progress aria-label="Monthly savings goal progress" value={Math.min(savingsGoalCents, Math.max(0, savings))} max={savingsGoalCents} />
        <dl className="savings-breakdown">
          <div><dt>Income</dt><dd>{money(incomeCents)}</dd></div>
          <div><dt>Total spending</dt><dd>{money(total)}</dd></div>
        </dl>
        <span>Income minus spending, including transactions awaiting review.</span>
      </section>
      <Link className="review-link" href="/review">
        <span className="tile-icon"><ReceiptText size={21} /></span>
        <span><strong>{pending ? `${pending} transactions to review` : "You’re caught up"}</strong><small>Daily review</small></span>
        <ChevronRight size={20} className="ml-auto" />
      </Link>
      <section className="section">
        <h2>Category budgets</h2>
        {pending > 0 && <p className="muted budget-note">{money(unassigned)} awaiting categorization.</p>}
        <ul className="rows">
          {categories.map(category => {
            const spent = categoryTotals.get(category) ?? 0;
            const { name, goalCents: goal } = budget.categories[category];
            const remaining = goal - spent;
            return (
              <li className="row budget-row" key={category}>
                <div className="budget-detail"><strong>{name}</strong><span>{money(spent)} of {money(goal)}</span></div>
                <progress className={remaining < 0 ? "over-budget" : undefined} aria-label={`${name} budget used`} value={goal ? Math.min(spent, goal) : Number(spent > 0)} max={goal || 1} />
                <span className={remaining < 0 ? "budget-overage" : "muted"}>
                  {remaining < 0 ? `${money(-remaining)} over budget` : remaining === 0 ? "At budget" : `${money(remaining)} left`}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

export function Review() {
  const { budget } = useContext(BudgetContext);
  const { decisions, dispatch } = useContext(ReviewContext);
  const active = transactions.find(txn => !decisions.some(({ id }) => id === txn.id));
  const deferred = decisions.filter(({ category }) => category === null).length;
  const [selection, setSelection] = useState<{ id: number; category: Category }>();
  const category = selection && selection.id === active?.id ? selection.category : undefined;
  const approved = decisions.length - deferred;
  function resolve(nextCategory: Category | null) {
    if (active) {
      dispatch({ type: "resolve", decision: { id: active.id, category: nextCategory } });
      setSelection(undefined);
    }
  }
  const Icon = active ? icons[active.icon as keyof typeof icons] : Check;
  return (
    <>
      <div className="heading"><div className="eyebrow"><CalendarDays size={15} /> December 2026</div><h1>Daily review</h1><p>Give each transaction a place.</p></div>
      <div className="progress-label"><span>Review progress</span><span>{approved} of {transactions.length} approved</span></div>
      <progress aria-label="Review progress" value={approved} max={transactions.length} />
      <AnimatePresence mode="wait" initial={false}>
        {active ? (
          <motion.section key={active.id} className="transaction-card" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.15 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.35}
            onDragEnd={(_, { offset }) => {
              if (offset.x > 90 && category) resolve(category);
              if (offset.x < -90) resolve(null);
            }}>
            <div className="card-meta"><span className="tile-icon"><Icon size={22} /></span><span>{active.date} <span aria-hidden="true">·</span> {active.account}</span></div>
            <h2>{active.merchant}</h2>
            <div className="amount">{money(active.cents)}</div>
            <div className="category-picker" role="group" aria-label="Choose a category">
              <p>Choose a category</p>
              <div className="chips">{categories.map(item => (
                <button key={item} type="button" aria-pressed={category === item} onClick={() => setSelection({ id: active.id, category: item })}>{budget.categories[item].name}</button>
              ))}</div>
            </div>
            <Button className="primary" disabled={!category} onClick={() => category && resolve(category)}>Approve &amp; next <ArrowRight size={17} /></Button>
            <Button className="quiet" onClick={() => resolve(null)}>Review later</Button>
          </motion.section>
        ) : (
          <motion.section key="complete" className="transaction-card complete" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }}>
            <span className="tile-icon"><Check size={26} /></span>
            <h2>{deferred ? "Ready for a break" : "You’re caught up!"}</h2>
            <p className="muted">{deferred ? `${deferred} deferred for later.` : "You’ve approved all ten sample transactions."}</p>
            {deferred > 0 ? <Button className="primary" onClick={() => dispatch({ type: "revisit" })}>Review deferred <ArrowRight size={17} /></Button> : <Link className="button primary" href="/">Back to Home <ArrowRight size={17} /></Link>}
          </motion.section>
        )}
      </AnimatePresence>
      <div className="review-footer">
        {decisions.length > 0 && <Button className="quiet undo" onClick={() => dispatch({ type: "undo" })}><RotateCcw size={15} /> Undo last action</Button>}
        {active && <p className="muted gesture-note">Swipe left to defer or right to approve after choosing a category.</p>}
      </div>
    </>
  );
}

export function History() {
  const { budget } = useContext(BudgetContext);
  const { decisions } = useContext(ReviewContext);
  const [query, setQuery] = useState("");
  const results = transactions.filter(txn => `${txn.merchant} ${txn.account}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <div className="heading"><div className="eyebrow"><CalendarDays size={15} /> December 2026</div><h1>History</h1></div>
      <input className="search" aria-label="Search transactions" placeholder="Search by merchant or account" value={query} onChange={event => setQuery(event.target.value)} />
      <div className="rows">
        {results.map(txn => {
          const decision = decisions.find(({ id }) => id === txn.id);
          const Icon = icons[txn.icon as keyof typeof icons];
          return <div className="row history-row" key={txn.id}><span className="tile-icon"><Icon size={18} /></span><span><strong>{txn.merchant}</strong><small>{txn.date} · {decision?.category ? budget.categories[decision.category].name : decision ? "Deferred" : "Needs review"}</small></span><strong className="ml-auto">{money(txn.cents)}</strong></div>;
        })}
        {!results.length && <p className="muted">No matching transactions.</p>}
      </div>
    </>
  );
}

export function Settings() {
  const { budget, ready, saveBudget } = useContext(BudgetContext);
  const { decisions, dispatch } = useContext(ReviewContext);
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <div className="heading"><h1>Settings</h1></div>
      {ready && <BudgetForm budget={budget} onSave={saveBudget} />}
      <section className="rows">
        <div className="row history-row"><span className="tile-icon"><CreditCard size={19} /></span><span><strong>Sample accounts</strong><small>Capital One and Alaska Visa</small></span></div>
        <div className="row history-row"><span className="tile-icon"><ArrowDownLeft size={19} /></span><span><strong>Review progress</strong><small>Saved in this browser</small></span></div>
      </section>
      {decisions.length > 0 && <div className="section">{confirm ? <><p>Reset your sample review progress?</p><div className="flex gap-3 mt-3"><Button className="outline" onClick={() => { dispatch({ type: "reset" }); setConfirm(false); }}>Reset progress</Button><Button className="quiet" onClick={() => setConfirm(false)}>Cancel</Button></div></> : <Button className="outline" onClick={() => setConfirm(true)}>Reset sample progress</Button>}</div>}
    </>
  );
}
