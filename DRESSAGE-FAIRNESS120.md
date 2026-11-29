Quick Compete readiness and established schooling

Fresh Quick Compete used the player's untouched generic warm-up values (all 50), while NPCs used physical readiness derived from the horse. It now uses the same physical baseline when no ridden warm-up or round movements have been played. If a real warm-up or part of the round was ridden, its state remains effective. Actual horse attributes take priority over synthetic entry attributes, with fallback values merged per attribute.

The level-relative schooling conversion also compressed strong high-level stats: 90 at Grand Prix's 90 requirement became 55 in the judging components. Established schooling now has an actual-skill-based floor, with a penalty for being below the class requirement. Existing beginner-level normalization is retained, so this does not lower established lower-level scores. Both player and NPC horses use the same correction, including the shared eventing dressage phase.

Natural movement, technical schooling, rider skill, harmony, condition and performed errors still determine marks. Easy mode retains its existing reduced error chances; it does not grant a separate score bonus. Stored completed results are not rewritten. No external helper dependency was added.

Validation

A matched Grand Prix fixture with 90 schooling, 95 natural movement and 90 rider ability received identical player and NPC scores in fresh Quick Compete on Easy. Over 300 fixed rounds, average was 80.02%, range 77.12–82.88%, with no 90% results. Real poor warm-up, fatigue and insufficient schooling each reduced the result. The actual Quick Compete button and save/reload preserved the recorded sheet.

The full dressage/eventing realism suite, movement variation tests, native three-phase eventing/manual Grand Prix/ranking browser flow, competition difficulty distribution checks and two actual worker month skips passed. The older parity fixture now sets the actual horse attributes it intends to match, and its percentage reference follows percentage-to-hundredth rounding order to avoid an equivalent-floating-expression one-cent tie difference.
