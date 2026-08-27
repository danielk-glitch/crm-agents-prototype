# Automation Treatment Usability Test — Plan

## Objective
Determine which of the three automation treatments — **Single thread**, **Overlay**, **Thread** — should ship, based on how intuitively each supports the full automation lifecycle: creation → discovery/management → monitoring a recurring automation → drilling into a specific run → understanding scope (this-run-only vs. all-future-runs) → tracking completed/paused state.

## Participants
- **Who:** Internal proxies who talk to users about automations regularly — CS, support, sales, onboarding. They won't have authentic end-user vocabulary, so treat results as **directional, not final validation** (see Limitations).
- **N:** 6 participants. Within-subject design means each person generates 3x the data (one pass per treatment), so 6 people = 18 treatment-exposures, enough to see consistent patterns without over-recruiting internally.
- **Screener:** has fielded at least a few real user questions about automations/scheduling in the last 3 months; excludes anyone who helped design or spec these three treatments (too much prior exposure biases task performance).

## Design
- **Within-subject, counterbalanced.** Each participant does the full task set on all 3 treatments, in one session.
- **Order:** Latin-square across the 6 participants so each treatment appears first/second/third twice — controls for learning effects, which matter a lot here since tasks 2 and 3 partially repeat mechanics from task 1.
- **Scenario rotation:** use 3 equivalent-but-distinct automation scenarios (e.g., "daily lead follow-up," "weekly pipeline report," "price-drop alert") — one per treatment block per participant — so no one solves the literal same task three times and just gets faster from memorization rather than the design being clearer.

## Session structure (60 min, moderated, remote, think-aloud)
1. **Intro (5 min)** — context-setting, no mention of "version 1/2/3" language; moderator manually switches the treatment toggle out of participant view between blocks.
2. **Three task blocks (~15 min each)** — same task list run against a different treatment + scenario each time:
   - **T1 Create** — "Set up a new automation using AI" from the settings automations page.
   - **T2 Discover** — "You just created it — now, without me telling you, show me where you'd go to check on it later."
   - **T3 Scan history** — "This has run a few times — find [specific date]'s run and tell me what happened."
   - **T4 Scoped edit** — "Ask it to redo just that run with a small tweak, without changing how it runs in the future." *(comprehension check — the highest-risk task)*
   - **T5 Routine-level edit** — "Now change something so every future run behaves differently."
   - **T6 Status literacy** — "Find one that's paused, and one that's finished."
3. **Comparative wrap-up (10 min)** — side-by-side recall: "Which of the three did you just use would you want to live with daily, and why?" Force-rank all 3.

## Metrics & decision rubric
Per task, per treatment:
- **Success** (completed unassisted / with a hint / failed)
- **SEQ** (1–7 ease rating, asked immediately after each task)
- **T4 comprehension** scored correct/incorrect ("what happens to next week's run?") — this is the make-or-break metric, since it's the one thing a wrong mental model actively breaks trust in the product
- **Time-on-task** (directional only, n is small)

Roll these into a simple weighted scorecard per treatment (T4 comprehension weighted highest, then T3 scan speed/success, then overall SEQ average, then final ranking) to produce a defensible "ship this one" recommendation rather than a purely qualitative call.

## Materials to prep before fielding
- Hide/relabel the dev-facing treatment toggle so it's moderator-only.
- Pre-seed each of the 3 demo automations with realistic run history (including one error state and one paused state) if not already present.
- Moderator script + consent/recording setup.
- 1 pilot session (internal, not counted in the 6) to catch timing issues and confirm the scenario rotation doesn't tip participants off.

## Timeline
- Prep + pilot: 2 days
- Fielding (6 sessions): 2–3 days, internal recruits move fast
- Synthesis + scorecard + readout: 2 days
- **Total: ~1 week**

## Limitation to flag in the readout
Internal proxies will likely outperform real users on vocabulary-dependent tasks (T4 especially — "routine" vs. "run" vs. "automation" is jargon even we're inconsistent about). Recommend treating this round's winner as provisional and running a lightweight 3–4 person follow-up with actual agents/ISAs before fully committing engineering resources, especially if the internal results are close between treatments.
