# Long-career saving, dashboard correctness and memory pressure

## Correct current views

Loading a save restored `uiActiveTab` and rendered that panel, but did not update which panel was visible. A save last opened on Horses could therefore leave the initial empty dashboard visible. Rendering now synchronizes the visible panel and selected navigation button with the loaded tab. While storage is still opening, the dashboard displays a loading state instead of false zero totals. A failed load shows save recovery instead of inviting the user to start an empty stable. Dashboard health counts accept older horses without the legacy illness array and include current medical conditions. Competition reports display 20 per page; all saved reports remain accessible.

Navigation captures existing disclosure/selection state and releases the screen being left. Returning rebuilds its controls from current game data. The saved horses, training sessions and history remain intact.

## Saving and memory

Large career saves send the ledger in synchronous batches of at most 64 meets, capturing one atomic snapshot before player input can interleave. The save worker serializes batches and streams gzip output instead of retaining a second complete ledger tree plus one enormous JSON string. The existing IndexedDB transaction and byte-for-byte compressed readback verification remain in place; a failed snapshot leaves the previous stored save untouched and progress dirty for retry.

Freshly decoded device/import snapshots can transfer ownership of their career object into hydration instead of JSON-copying the whole career again. Other callers retain the previous independent-copy behavior. The decoded payload string is released before hydration.

Autosave requests coalesce into an existing scheduled job instead of continually restarting its timer. Input can defer a job for five seconds; an active time skip still takes priority. Save-worker progress refreshes the timeout, and hiding/resuming the tab refreshes it so background suspension is not mistaken for a stuck serializer. Finished/failed workers remove their listeners.

Unchanged ledger fingerprints reuse their existing strings when building the next worker cache, avoiding a second retained copy of the entire serialized history during each skip. Full exact comparisons and nested-repair detection remain unchanged.

Backgrounding terminates only the idle simulation worker and its duplicate ledger cache. An active skip continues atomically. Visible play keeps the established warm-worker reuse; returning to the tab can prewarm the engine again. No simulation step, artificial delay, extra ledger fingerprint scan, ranking limit or result rule was added.

## Evidence

- `tests/stability123-browser.cjs`: stale/fresh dashboard behavior, correct health/horse totals, navigation release/rebuild, all 1,005 reports retained with pagination, 2,200 streamed meets including Unicode, isolated device hydration, injected snapshot failure preserving the previous record, saving during continuous input, repeated background events, actual skip completion while hidden, and reload with the correct visible tab and all persistent records.
- A real career advanced through 63 monthly worker skips, saving after every month, reached year six with three owned horses and 18,677 meets. Its approximately 107 MB serialized state saved and reloaded successfully. The reproducible lifecycle test is `tests/stability123-life-browser.cjs`. Its separate fixed-seed run also passed with 17,829 meets after year-six reload; measurements are in `validation123/lifecycle.json`.
- `validation123/skip-timing.json` compares the previous revision with this revision using that same real six-year save. Simulation outcomes, including result details, are identical. Cold-day timing improved from 3,162 to 1,890 ms; warm-day samples were 1,000–1,060 versus 1,017–1,241 ms; month samples were 1,792–2,445 versus 1,718–2,437 ms. These are shared-host measurements with GC/scheduling variation, not a promise of identical timings on every device. The benchmark checks warm medians against a 25% plus fixed-noise regression bound. The active skip path gains no waiting or additional simulation work.
- Existing background-save115, large-save90, save-recovery96, hunter-worker119, creator-random122, fast-interactions and protected marking-source checks pass.

To regenerate a real fixture and compare timings with an HTTP server running:

```sh
GAME_URL=http://localhost:8135 SAVE_FIXTURE_GZIP=/tmp/stability123-career.gz node tests/stability123-life-browser.cjs
GAME_URL=http://localhost:8135 LIFE_SAVE_GZIP=/tmp/stability123-career.gz node tests/stability123-timing-browser.cjs
```

The changes address reproducible UI, autosave-starvation and memory-amplification paths. They cannot establish that every device-specific browser/OS termination has the same cause.
