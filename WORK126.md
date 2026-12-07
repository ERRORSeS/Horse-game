# Continued training, pregnancy game risks and pasture balance

Draw and side reins are available for ridden training. Their ongoing pressure produces negative learning/relaxation modifiers and confidence loss on completed attempts, with the consequences included in the normal exercise report. The separate competition equipment rules and lunging-surcingle restriction remain in force.

There is no daily training-session quota. Actual sessions are still counted, overlapping activity reservations remain enforced, and training beyond the horse's preferred workload increases fatigue and lowers confidence. Working while tired/exhausted adds confidence loss and existing performance penalties; fatigue does not itself lock the exercise list. Existing medical, age, schooling, incident and environment rules remain. The schedule/report text now describes workload instead of a finite daily stamina allowance.

Pregnant breeding mares can perform ridden training rather than being forced into retirement-only light work. Completed ridden work records pregnancy exposure; new conceptions reset it. At birth, a saved deterministic game-only outcome can add congenital blindness, persistent congenital lameness, or a congenital limb condition. This is explicitly fictional game balance, not a biological claim about riding and congenital disability. Chance grows with recorded work up to 20%; most foals remain unaffected. Conditions persist through save/reload, appear in profiles/health summaries and dashboard counts, and increase fatigue, performance difficulty and conditional rider/horse/rotational fall risk without independently removing age-eligible ridden education. Existing incident and active-treatment restrictions still apply. Pregnancy sport/conformation entry rules are unchanged.

Positive pasture interaction weights increase 50%, negative weights decrease 25%, and existing fight risk decreases 30%. Compatibility, social needs, crowding, relationship history and conflict safeguards still matter. No extra hourly loops or population simulations were introduced.

Validation:
- `node tests/work126-browser.cjs`: work after 100 recorded sessions; ridden draw/side reins; fatigue/pressure confidence loss in actual reports; pregnant riding exposure; 2,000 fictional outcome samples (401 affected, all three conditions represented); persistent conditions and increased fall profiles; native birth exposure handoff/reset; pasture weights and nonzero reduced conflict; save/reload.
- `GAME_URL=http://localhost:8138 node tests/auto-training109-browser.cjs`: real worker day skip, scheduled training, treatment pause/resume, unchanged medical records and calendar formats.
- `node tests/coat94-marking-source.cjs`: protected original marking/inheritance regions unchanged.
- Syntax and diff checks pass.
