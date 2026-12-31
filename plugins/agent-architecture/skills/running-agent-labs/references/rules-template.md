# Rules for every team

Template. The orchestrator copies it to `RULES.md`, fills every [slot] and deletes this line. A slot without an answer is a decision still to be made.

## What the user wants
[Their request in their own words. The picture or film that sets the quality bar.]

## The same for all, and free
- **The same:** [test clips, measure, reference, sizes, interface to the app, format of the demo film].
- **Free:** [method, model, data, own representation]. Do what suits your approach best. Do not level the differences out.

## Good enough for round 1
[A threshold and what must look right, for example "95 percent of the reference, nothing flickers, recovers by itself".] Try to fix a weakness for about
[30 minutes], then write it down and go on. Weaknesses and limits are results. Nobody optimises before the user has picked.

## Speed
No speed measurements, no speed numbers in reports or films, no choice made because of one. The PC is shared, so they mean nothing now. The orchestrator
measures all approaches at the very end, one after the other, on a quiet PC.
[If it has to run live: build a live method anyway, and say in words if it stalls.]

## Delivered when
A hand-in goes to the orchestrator. The app team takes a version only on the orchestrator's word.
- [ ] the version for the app, frozen, with checksums or a commit
- [ ] numbers for all clips and the demo film, **made from exactly that version**. A line changed afterwards means making them again
- [ ] the shared test, including the hard cases that others found (`FINDINGS.md`)
- [ ] a check by an agent of yours who wrote none of it, with stills from close by; their remarks stand in the report in their words
- [ ] `NOTES.md`, one page: how it works, good at, bad at, numbers, known problems, sources and licences

## This PC
- [3] approach teams at once. Per team [one] GPU job and [one] heavy CPU job at a time, at most [2 GB] of GPU memory, [below normal] priority.
- Keep [50 GB] of disk free. No window on the screen, no sound.
- Long jobs run in the background, save checkpoints, and can be resumed. **When the orchestrator says "pause", they stop at once.** They also stop by
  themselves as soon as the folder [lab/PAUSE] exists.
- Every heavy job stands in `RUNNING.md` in your folder while it runs: process id, start command, resume command.
- Wait for the notice that a job has ended, or for a lock folder. No loops that ask the system for its processes.
- Stop only processes that your team started, by their id.

## Who writes where
- Your team: [own folders]. Shared code: only its owner, [name]. This file, `FINDINGS.md`, `LOG.md`: only the orchestrator.
- A bug in shared code, however small, goes to its owner with file, line and proof.
- Git: [read only / rules].

## The user's standing rules, word for word
[Copy them from the user's rule files and messages.] Put them into every brief you write.

## How a lab head works
- You lead: plan, brief your own agents, decide, look at the pictures, answer for the result. Your agents know only what your brief says. They run on
  [the model the user chose, otherwise the one of the main session] and start no agents.
- First a rough version that runs from start to end, then tuning.
- End your turn only while background work of yours runs, or when you are done or blocked. The end of a run wakes you.
- Write to the orchestrator when the first version runs, when you are blocked, when you found something other teams need, and with the final report.
- Keep `HANDOVER.md` in your folder up to date from the first hour: goal, state, exact commands, decisions with reasons, what failed, next steps, what is
  still running.
- An approval by the user reaches you only through the orchestrator.

## Final report
State (finished, partial, failed) | how it works, in two sentences for a layperson | numbers with their files | good at, bad at | what the independent check
found | what was not tested | the next step if the user picks it | bugs in shared code. No ranking against other approaches.
