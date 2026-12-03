# Conformation movement and inherited aptitude

Conformation movement now uses the average of the horse's seven recorded movement qualities (walk, trot, canter, elasticity, balance, impulsion and expression), scaled from 0–100 to the existing 1–10 judging range. Its existing 15% contribution to the overall score remains unchanged. Mood and personality retain their own judging components rather than substituting for innate movement. Technical training does not replace this aptitude score.

New foals combine both genetic parents' movement independently for each trait. Parent contribution varies mildly around equal weighting, with a centered variation draw; offspring stay close to the parental midpoint (approximately six points at most), sometimes higher and sometimes lower. Values remain in 0–100 and are saved once, not rerolled on display or reload. Existing saved horses' movement is preserved.

Collected/purchased breeding records retain parental movement snapshots. Successful breeding and embryo creation/transfer preserve the relevant genetic parents' snapshots so later sale, NPC listing rotation or save/reload does not erase their contribution. Embryo offspring inherit from the genetic donor and sire, not the recipient. Legacy pregnancies fall back to identifiable owned/NPC parents; if only one is identifiable, its recorded movement supplies the known basis without inventing an unknown parent's data.

Validation:
- `node tests/movement125-browser.cjs`: 1,200 offspring and 8,400 trait values, bounded variation above/below the parental midpoint, persistent values, conformation movement marks and an actual result report, native collection/breeding handlers, departed sire, pregnancy/foal save-reload, and native embryo creation/transfer with a low-movement recipient and higher-movement genetic donor.
- `node tests/realism100.test.cjs`: all 23 existing movement, dressage and eventing checks pass.
- `node tests/coat94-marking-source.cjs`: all eight original protected marking/inheritance source regions remain unchanged.
- Syntax and diff checks pass. No additional simulation steps or monthly population processing are introduced.
