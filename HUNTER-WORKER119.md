Hunter helper bootstrap repair

Reproduced the reported time-skip failure by importing the scoring scripts into the simulation worker without hunter-judging118.js: the worker returned hunter118Criteria is not defined and did not commit the skip.

Both scoring files now install the same guarded helper beside their caller. They therefore remain usable when an older/cached page or worker manifest lacks the separate helper script. The new index no longer requires that extra script. The existing helper file remains available for cached older pages. Scoring arithmetic and its deterministic seeds are unchanged.

Validation: the native month-skip button passed with the helper script absent, including 120 hunter meets and 983 finite hunter result scores in the fixture. A second retained-worker month skip and verified save/reload passed. The existing 1,500-round-per-engine judging test retained exactly the same distribution, penalties and ability differences as before. No time-skip transaction, cancellation or save semantics were changed.
