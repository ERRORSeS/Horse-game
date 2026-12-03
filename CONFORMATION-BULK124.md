# One-time conformation actions

Registries has a collapsed **Conformation shows · All horses** section. Select a currently available show and press **Register all to [show]** to replace this month's conformation entries for all eligible horses. Existing rules for sex, retirement, pregnancy and annual show month remain in force. Ineligible horses are counted in the result message.

**Don't show all horses** scratches only the current month’s pending conformation registrations. Future entries are preserved. It does not remove completed results or entries in sporting competitions.

Both actions suppress automatic conformation registration for the rest of the current month, including after saving/reloading. They never modify the individual recurring schedule. Automatic entries resume when that schedule is next due. The selected show remains selected across redraws.

Validation: `node tests/conformation-bulk124-browser.cjs` exercises native collapsed controls, replacement without duplicates, both eligible sexes and a skipped gelding, unchanged schedules, save/reload of overrides and scratches, future-entry preservation, next-month automatic resumption, invalid seasonal-choice isolation, and a real worker month skip producing results and the next recurring entries. JavaScript syntax and diff checks pass.
