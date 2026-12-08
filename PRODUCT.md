# Tally

Tally is a mobile-first personal budgeting app built around daily transaction review. Users choose how to categorize their spending and approve each transaction.

## First milestone

- Four routes with persistent bottom navigation. Home, Review, History and Settings.
- Ten fictional transactions. Each review card shows merchant, amount, date and account.
- Manual category selection, approval, deferral, undo, swipe actions, progress and a completion state.
- Keep review decisions separate from the original transactions. Store monetary amounts in integer cents.

## Later milestones

Add Supabase authentication and persistence, editable categories and monthly targets, user-defined merchant rules, expense splitting, reimbursement matching, transaction imports and account synchronization. A rule may suggest a category, and the user still approves it. Reimbursements offset expenses and internal transfers are excluded from spending.
