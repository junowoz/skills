---
name: code-speed-up-ci
description: "Make CI, pre-merge checks, a release script or a merge queue fast without letting them lie, and remove tests that guard no behaviour. Use it when CI or a release command is slow, flaky or hangs, when someone asks to audit, speed up, shard, cache, parallelise or simplify checks, tests, lint, type checks or builds, or to prune useless tests. Also for 'CI lento', 'pipeline demora', 'teste flaky', 'remover testes inúteis' and 'el CI tarda mucho'."
license: MIT
metadata:
  author: junowoz
  summary: "Makes CI faster and keeps what it protects"
---

# Speed up CI

Target: a change gets its result in **under 1 minute at the median and under 2 at p95**. *Why a minute:* past that, people switch task and come back much later, so the real cost of a 6-minute check is far more than 6 minutes. If a project cannot get there (an iOS build, a long end-to-end run), give the lowest number that is honest and what sets that floor.

## Three rules that outrank speed

1. **The full suite runs before anything reaches the main branch.** Selecting tests only narrows the feedback on a pull request. *Why:* a selector is code, and its bugs are silent.
2. **Never hide a failure.** No automatic retry, no wider timeout, no skipped or quarantined test. *Why:* a test that passes on the second try has found a race, and users hit races too. A hung test is a failure: kill the file with a watchdog and report its name.
3. **Never check less to go faster.** Lint rules and required checks stay or grow. Removing a test needs evidence (section 5).

A retry that is already there: take it out in its own change and list the tests it was hiding, so that the owner sees why the board turns red.

- Bad: `retry: 3` on the end-to-end job. Green board, same bug in production.
- Good: run the failing file 50 times, find the shared state, reset it after each file.

## 1. Measure first

Pull the last 150 runs or so and split each job into **waiting, setup and running**, at p50 and p95. Fix the biggest bucket first. If you cannot read the runs, work from the workflow file and what you can time locally, and call each number an estimate with how you got it. Every change ships with before and after from real runs.

- Bad: buying bigger runners because "tests are slow", when 70% of the time is installing packages.
- Good: "p50 6m10s: 40 s waiting, 3m20s setup, 2m10s tests. Starting with setup."

## 2. Budgets

| Part | Budget | How |
|---|---|---|
| Waiting | 5 s | Warm runners; cancel a branch's running job when a new commit lands |
| Setup | 15 s | Tools baked into the image; caches seeded from the main branch, so pull requests start warm; cache the installed packages, not only the download; blobless clone |
| Slowest job | 35 s | No required job waits for another |
| Lint and format | 1 s each | A native linter that reads the existing rules |
| Type check | 5 s | A native or incremental checker |
| Tests | 30 s per shard | Isolate modules, not processes; reset state after each file; random order, to flush out leaks |
| Local hooks | 9 s | Pre-commit formats and lints staged files; pre-push runs the same command as CI |

Fail a job that goes over its budget. *Why:* a pipeline gets slow one second at a time, and nobody reviews one second. Use hooks and not a line in the agent rules file: a hook cannot be forgotten.

## 3. Shape

- Lint, type check, build and tests run in parallel. Small checks share one job that lists every failure, not only the first.
- **Keep the name of the required check.** Branch rules wait for a name. If you split `build` into three jobs, end with one job called `build` that runs always and fails unless each result is `success`. *Why:* a renamed check blocks every merge, and a skipped job counts as passed.
- Run once per change: on pull requests, and on pushes to main only. Both events on one branch double the bill and the wait.
- Install only the browsers that the tests use.
- Build the app once per process, not once per test.
- **Shards:** use all cores before adding machines. Each shard has its own throwaway database. Split any file over 20 s. Balance from file times recorded on the main branch, and prove that the shards together ran every file.
- **Selection, on pull requests only:** run what the diff can reach, and list the inputs that rerun everything (lockfile, config, shared helpers, migrations). Then break something on purpose where the selector should notice, and confirm CI goes red.
- Skip a step only when the same content hash already passed it.

## 4. Changing tools

Change a tool only with a measured reason. Run the old and the new side by side first, and list what the new one misses. Pin the exact version of anything in preview. If the repository's rules forbid changing the toolchain, keep it, apply the shape and the budgets, and list the switch as a proposal with its measured gain.

## 5. Fewer tests, on evidence

Ask one question of each test: **what change a user would notice makes this fail?** No answer means it is a candidate. The usual suspects, with examples, are in `references/tests-that-guard-nothing.md`.

Before deleting many, keep a two-week log. Each time a test fails and you fix something, write whether the **product** was wrong or the **test** was. Files with only the second kind cost time and catch nothing.

**Never delete tests of authorisation, privacy, money, migrations or concurrency** on this evidence. *Why:* they fail rarely, and the one time they do pays for all the runs.

## 6. Release safety

- Build first, start the candidate, check its health, then switch. If the check fails, the previous version keeps serving and someone is alerted.
- Poll for the deployed version at a short interval with a hard deadline, and report the exact step that failed.

## 7. Way of working

- One improvement per pull request, with its numbers.
- Do what needs no owner first. Bring everything that needs an account, a secret or a bigger bill as **one** list with the expected monthly cost.
- End with total CI time and cost, before and after. Use `examples/report.md`.
