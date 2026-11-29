# Horse creation and synchronized manual ages

Your Horses now has **Create a horse · Free**. The modal follows the existing light/dark palette and uses expandable sections. It edits identity, age, breed, sex, current/mature height, breeder and notes; all coat primaries, shades, patterns, expression and face/leg markings; temperament and mutually exclusive traits; scope, individual movement, technical skills, riding attributes, learned behaviors, natural traits, confidence, behavior, fatigue, aid education and discipline potential; existing sire/dam, equipment, health genetics, conformation, body condition, mood, soundness and routine care. A horse starts with no fabricated competition history or active illness. Creation costs $0 and opens the owned profile. Cancel/invalid input never inserts a partial horse.

Owned profiles have an Edit age section. The existing optional stat editor also edits age. Both write age, birthYear, birthDate, ageMonths and the coat birth clock together. Load repairs old owned-horse birth clocks that contradict their displayed whole-year age before growth/eligibility hydration. Calendar-year aging remains unchanged; actual class schooling, age, education and health rules remain in effect.

Validation:
- `node tests/horse-creator121-browser.cjs`: native creation, selection, persistence, synchronized career/NPC/coat ages, young-horse high-class restriction, old-save repair, cancel/invalid isolation, both age editors.
- `node tests/ranking-age86.test.cjs`: age-dependent schooling across disciplines.
- `node tests/coat94-marking-source.cjs`: original protected marking/inheritance code unchanged.
- Existing `tests/update85.test.cjs` is blocked by its obsolete assumption that resetGame creates a starter horse; current new games deliberately start empty.
