# Models and effort

Read in December 2026 from vendor articles, so treat the roles as a starting point and test them on your own work.

## Roles (Claude family, December 2026)

| Work | Start with |
|---|---|
| Drawings, screenshots, 3D, computer control, open problems with a score | Opus 5.6 |
| Fast back and forth where you read each reply | Sonnet 5.6, or Opus at low effort |
| Leading many agents, days of unattended work | Fable 5.2 |
| Search, inventories, running checks, with a clear spec | Haiku 5.5 |

With another vendor, keep the four kinds of work and fill in its models.

## Effort
Medium first. Low for quick tasks with a check. Higher for migrations and hard bugs. Do not carry a setting over from the last model, because the best one moves.

## Compare on your own task
1. Take one real task with a known good answer.
2. Run it on two models at the chosen effort.
3. Compare time, cost and whether the check passes.
4. Keep the cheaper one that passes. Repeat when models change.

## Habits to steer
- Reads too much: ask for narrow searches and small tool outputs.
- Agrees with other agents: ask it to check claims against the code.
- Checks too much on small edits: "Run the tests for what changed once, the full suite once, then stop."
- A quiet terminal usually means a slow command. Wait before you interrupt.
