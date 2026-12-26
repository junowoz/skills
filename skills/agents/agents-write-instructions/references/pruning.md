# Pruning checklist

Run after a model change, after a bad session and every few weeks. In Claude Code, `/doctor prompt-audit` audits instruction files too (docs read 2026-12-26). Start with `node scripts/check-instructions.mjs <file...>` for the mechanical items. Claude Code's docs advise under 200 lines for each file; the script warns at 150.

## Delete
- [ ] Folder maps and file lists.
- [ ] "Think hard", "be careful", "very important". Set effort in settings.
- [ ] Capital-letter emphasis. Replace it with a reason.
- [ ] Step-by-step procedures. Move them to a skill.
- [ ] Patches for older models ("do not stop early"). Test without them.
- [ ] Anything a formatter, linter, type checker or hook enforces.
- [ ] Rules repeated in another file. Keep one copy, in the broadest file that needs it.
- [ ] Rules that restate the tool's defaults.

## Keep
- [ ] Exact commands for build, test, check and run.
- [ ] Facts the code cannot show: quirks, external systems, where secrets live (never the secrets).
- [ ] Preferences that cost money or trust when broken.
- [ ] One line that says what "done" means here.

## Convert
- [ ] Bans on what cannot be undone, to deny rules or hooks. Keep one sentence with the reason.
- [ ] Commit-message rules, to a commit-msg hook.
- [ ] Temporary-file rules, to `.gitignore` or a cleanup script.
- [ ] Call caps and usage limits, to the skill that uses them.

## Add if missing
- [ ] A reason after each rule.
- [ ] A scope for broad permissions: "fix related bugs in files you touch", not "fix every bug you find".

## Test
1. Save the old file and start a session with the new one.
2. Run three tasks you know well: a small edit, a change over several files, one that touches a limit.
3. Restore a line only if its removal caused a real failure, and write down which.
