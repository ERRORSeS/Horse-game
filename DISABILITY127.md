# Creator work limits and automatic-training mood credit

The free horse creator has a Lifelong conditions section with vision disability, chronic lameness and permanent limb-condition choices. Selected conditions carry either a light-work-only or gentle-groundwork-only allowance. These explicit allowances block serious exercises, jumping and ridden competition even after a manual ridability repair. Groundwork-only horses cannot be ridden. Unrelated existing congenital flags are preserved with their original behavior unless they explicitly carry one of the new work allowances.

Automatic trainers adapt restricted horses to gentle leading without rewriting the saved weekly plan. The final exercise eligibility check sits outside the permissive automatic-training policy, so it cannot bypass a lifelong work allowance. Completed gentle work is recorded. Active treatment still pauses automatic work under the existing policy.

Automatic training previously restored the horse's pre-session mood after its working mood had been chosen, including stale Overly-Active states. Completed work now retains its current care mood instead. A saved actual-work timestamp also lets the care mood distribution/resolver recognize recent completed training and clear unsupported inactivity-based Overly-Active states. Current feed mismatches, inadequate turnout and active pasture-event causes remain valid and explain why the mood can persist. Fatigue, medical and equipment effects are preserved rather than forcing every horse to be happy.

Validation:
- `node tests/disability127-browser.cjs`: native creator controls; light/ground-only eligibility; serious training and competition blocked despite manual overrides; adaptive automatic training with the saved plan unchanged; stale mood cleared; actual feed cause retained; save/reload; real worker day skip with a restricted horse performing gentle work.
- `GAME_URL=http://localhost:8139 node tests/auto-training109-browser.cjs`: actual scheduled day skip and existing treatment/medical guarantees pass.
- `GAME_URL=http://localhost:8139 node tests/creator-random122-browser.cjs`: 125 varied valid creator presets and normal save/reload pass.
- Protected original marking-source checks and syntax/diff checks pass. No extra hourly simulation loops are introduced.
