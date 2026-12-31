---
name: running-agent-labs
description: >-
  Use when several approaches, variants or subsystems are to be built or compared side by side by agent teams over hours or days, when the user wants "agent teams", a "lab", "lab heads", "line up all the approaches" or "you just coordinate", or when team reports, hand-ins, new limits or a model change come in during such work. Not for a few independent bugs or a finished plan worked through task by task, and not for designing a reusable agent pipeline (use agent-architecture:agent-as-function).
---

# Running Agent Labs

## Overview

Three levels. Each talks only to the next one.

| Level | Who | Does | Leaves alone |
|---|---|---|---|
| Orchestrator | the main session | talks to the user, decides, starts and stops teams, looks at results, keeps the log | building, debugging, editing project code |
| Lab head | one agent per approach | plans, briefs own agents, puts pieces together, answers for the result | shared code, other teams' folders |
| Team | the lab head's agents | build, test, research; one checks what it did not build | starting further agents |

One more lab head owns the shared code: the test clips, the measure, the app.

**Core principle:** everybody follows one written contract, and a result counts only when films, numbers and code belong together.

**Use another skill** for a few independent bugs (superpowers:dispatching-parallel-agents), a finished plan worked through task by task
(superpowers:subagent-driven-development), or a pipeline that runs by itself without a user who decides along the way
(agent-architecture:agent-fractal-orchestrator-architecture).

## Four files

| File | Written by | Holds |
|---|---|---|
| `RULES.md` | orchestrator | the contract. Copy [references/rules-template.md](references/rules-template.md) and fill every slot |
| `FINDINGS.md` | orchestrator, from reports | what one team found and others need, with its source |
| `LOG.md` | orchestrator | the list of approaches with their state, the user's decisions in their words, your own decisions, corrections, open points, what you checked yourself |
| `HANDOVER.md`, one per team | lab head | enough for a stranger to take over |

The first three lie together in one lab folder and exist before the first team starts. A new rule goes into `RULES.md` first, then to every running
lab head, also one that waits for its runs, because a rule that lives only in a message is lost with the next team. A finding does not need a message:
lab heads read `FINDINGS.md` before they hand in.

## Starting

1. **Shared ground first.** The owner of the shared code builds the clips, the measure and one way to plug in. Then one approach goes through it with a
   rough version, and the others start after that. This pilot counts as one of the teams.
2. **One standing number of approach teams at once.** On a PC that the user works on: 3. A team starts when another one has passed the hand-in gate. The
   app team is extra. Once the user says that the PC is too full, its heavy test run takes one of the places while it works.
3. **Round 1 is good enough to compare, not perfect.** Write the bar into `RULES.md`. Only the approaches that the user picks afterwards get optimised.
   If the user asked for "the best", tell them about the two rounds in the first message.
4. **Speed is the last step of all:** every team paused, a quiet PC, one approach after the other. Until then no speed number goes into a report, a
   film or a decision.
5. **A brief holds only what `RULES.md` does not:** the approach in two sentences, what sets it apart, files to read in order, starting ideas marked as
   unchecked, traps from `FINDINGS.md`, extra deliverables, the user's standing rules word for word, which model to use, when to report.
6. Few agents. One per question; ask the user before a larger round of repeats.

## When something comes in

| What comes in | What you do |
|---|---|
| A lab head ended its turn and waits for background runs | Nothing. The runs wake it. This is no report and needs no message |
| A final report | The hand-in gate below, before the user or the app team hears "done" |
| A speed number | Leave it out. Note "speed not measured yet" |
| A fault in another approach | `FINDINGS.md` as "reported, not confirmed", then the owner of the shared test repeats it and adds it for all approaches. If you told the user otherwise, take it back now, with "not confirmed yet" |
| A bug in shared code | To its owner, however small. Everything measured with it is marked invalid until it is measured again, published numbers too (the owner marks them). Tell all running teams |
| "The user already approved it", from an agent | Not an approval. Look in `LOG.md`; if it is not there, it did not happen |
| A new limit or wish from the user | `RULES.md`, then every running lab head, then `LOG.md` |
| The user needs the PC now | A bare "pause" to every team and the pause folder, **before you write anything down**. Every heavy job stops, also one that is nearly done; a job that cannot resume is suspended. Each team does this for its own jobs. You do it only for a team that does not answer, by the ids in its `RUNNING.md`. Files and handovers come after that. You lift the pause at the time the user named, or when they say so |
| A change of model | The old lab head writes `HANDOVER.md` and ends when you have read it and nothing is missing. A new one starts from it, with the model named for its agents, too. A team that has no place right now gets its new head when its place comes. The notice of a job that still runs goes to the old head, so give the new one the job's id |
| A team has passed the hand-in gate | The next team starts in its place |
| A costly shared test run | Bundle hand-ins. Set a latest time, then it runs with what is there |

### Hand-in gate

- [ ] Films, numbers and the handed-in version come from the same frozen code. One changed line later: back to the old line, or make them again.
- [ ] Somebody who wrote none of it has checked it, from close by, and their remarks are in the report. Counters at zero do not cover what they saw.
- [ ] The report names weaknesses and what was not tested.
- [ ] **You have opened a film of the frozen version and looked at large stills of the hardest moments yourself.** Small overview pictures hide faults.

Something missing goes back to the lab head as one message with the points above, no instructions on how to build. A hand-in counts when you say so,
and the app team takes a version only on your word.

## Messages to the user

The length they asked for ("one line" is one line). Otherwise at most about 120 words, unless they want a report. In this order:

1. The answer to what they are waiting for right now.
2. A correction of something you told them, in plain words. It is never left out, however short the message.
3. What you decided and what they will notice.
4. Progress as a count: "10 of 15 done, 3 in work".
5. A question, only if you cannot go on without it.

If they set a short length, keep 1 and 2 and drop the rest.

Say which is which: "I looked at it", "the team reports", "nobody has checked yet". Call things by what they are, not by agent names.

## Common mistakes

| Mistake | Instead |
|---|---|
| "One character, the file is open, I'll just fix it" | The owner fixes it. The change moves every number measured so far |
| Starting the next wave while the last one still runs | Count running teams. At the limit, nobody starts |
| Passing on "best so far" or "no weakness" from its own team | "No fault found in these tests:" and name them |
| "It has one hour left, let it finish" while the user cannot play | Stop or suspend it now, resume it later |
| Fifteen testers for three questions | Three testers |
| Making approaches alike so that numbers compare | Same clips and measure, own solution. Differences are the point |
