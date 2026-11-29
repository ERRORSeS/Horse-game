# Creator randomization

The free horse creator now includes:
- Random name: rerolls only the name, using the existing varied name generator and avoiding the current name and occupied horse names.
- Randomize section: a button inside every expandable section; only its own form controls change.
- Randomize whole horse: chooses a surprise type, or a selected foal/youngster (0–2), green (3–5), developing (6–9), schoolmaster (8–18), or broodmare/stud (10–20) preset.

Whole rolls vary breed, sex, age, schooling, movement, potential, temperament, valid personality traits, coat, markings, scope, size, equipment and care. Foals remain unstarted with zero technical schooling. Young-horse current schooling is bounded by age; mature size and foal height agree. Breeding presets select mares or stallions. Coat combinations use the existing breed-aware generator and coat validation. Pedigree rolls use only existing horses old enough to be parents. Written notes remain unchanged.

Randomization edits the unsaved form; no horse is added and no money is spent until the user presses Create & open profile. The existing free creation and save pipeline is retained.

Validation: `node tests/creator-random122-browser.cjs` checks native name/section isolation, 125 generated presets, numeric and coat validity, trait exclusions, notes preservation, no pre-create career changes, native creation and save/reload, and dark-mode mobile layout. `GAME_URL=http://localhost:8134 node tests/horse-creator121-browser.cjs` and `node tests/coat94-marking-source.cjs` pass.
