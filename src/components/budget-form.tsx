"use client";

import { useState, type FormEvent } from "react";
import { isValidBudget, parseDollars, type Budget } from "../lib/budget";
import { categories } from "../lib/review";
import { Button } from "./ui/button";

export function BudgetForm({ budget, onSave }: { budget: Budget; onSave: (budget: Budget) => boolean }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Budget = {
      incomeCents: parseDollars(String(data.get("income"))),
      categories: { ...budget.categories },
    };
    for (const id of categories) {
      next.categories[id] = {
        name: String(data.get(`name-${id}`)).trim(),
        goalCents: parseDollars(String(data.get(`goal-${id}`))),
      };
    }

    if (!isValidBudget(next)) {
      setError(true);
      setMessage("Use a unique name for each category and enter amounts with up to two decimal places.");
      return;
    }

    const saved = onSave(next);
    setError(!saved);
    setMessage(saved ? "Budget settings saved." : "This browser couldn’t save your settings.");
  }

  const amount = { type: "text", inputMode: "decimal", required: true, pattern: "[0-9]+([.][0-9]{1,2})?" } as const;

  return (
    <form className="budget-form" onSubmit={submit} onChange={() => setMessage("")} aria-label="Monthly budget settings">
      <label className="budget-field">Monthly income ($)
        <input {...amount} name="income" defaultValue={(budget.incomeCents / 100).toFixed(2)} />
      </label>
      <h2>Category budgets</h2>
      {categories.map(id => (
        <fieldset className="budget-edit-row" key={id}>
          <legend>{budget.categories[id].name}</legend>
          <label className="budget-field">Category name
            <input name={`name-${id}`} defaultValue={budget.categories[id].name} maxLength={40} required />
          </label>
          <label className="budget-field">Monthly budget ($)
            <input {...amount} name={`goal-${id}`} defaultValue={(budget.categories[id].goalCents / 100).toFixed(2)} />
          </label>
        </fieldset>
      ))}
      <Button className="primary" type="submit">Save budget settings</Button>
      {message && <p role={error ? "alert" : "status"}>{message}</p>}
    </form>
  );
}
