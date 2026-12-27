# Detect

Search patterns, then the checklist for the read that follows. A hit is a lead. Read it in context and check the do-not-flag list in `SKILL.md` before you change anything.

`scripts/` is inside this skill's folder. Start with the script, which covers the highest-confidence text tells with few false positives:

```bash
node scripts/scan.mjs docs apps/site/src          # report, exit 0
node scripts/scan.mjs --strict docs               # exit 1 on any hit, for a check step
node scripts/scan.mjs --json docs > hits.json     # machine-readable
```

It skips test, fixture and seed files (pass `--tests` to include them), code fences in Markdown, inline code spans and URLs. A line containing `ai-tone-ignore` is skipped.

The ripgrep commands below cast a wider net. Run them from the repo root. `-i` ignores case, `-n` prints line numbers. The glob excludes tests and build output.

```bash
X=(--glob '!**/*.test.*' --glob '!**/node_modules/**' --glob '!**/dist/**')
```

## Text

```bash
# Contrast nobody drew, staged run-ups, signposted endings
rg -n -i "${X[@]}" "(it'?s|this is|that'?s) not (just|only|merely) " .
rg -n -i "${X[@]}" "\bnot (just|only|merely) (a|an|the) .{0,50}\bbut\b" .
rg -n -i "${X[@]}" "\bhere'?s (the|what|why) " .
rg -n -i "${X[@]}" "\b(in conclusion|to sum up|in summary|ultimately,)" .
rg -n -i "${X[@]}" "\bit'?s (worth|important to) (noting|note|mentioning|remember)" .

# Teacher voice and chat residue
rg -n -i "${X[@]}" "\blet'?s (dive|delve|unpack|break|explore)\b|\bimagine a world\b" .
rg -n -i "${X[@]}" "\b(as an ai|i hope this helps|great question|happy to help)\b" .

# Vocabulary clusters (medium confidence: read every hit, many are literal)
rg -i -o --no-filename --no-line-number "${X[@]}" "\b(delve|tapestry|testament|pivotal|vibrant|intricate|underscore|showcas\w*|foster\w*|leverag\w*|multifaceted|holistic|seamless\w*|effortless\w*|supercharg\w*|empower\w*|robust|blazing\w*|stunning|elevate|streamline\w*|cutting-edge|game-?chang\w*)\b" . | tr A-Z a-z | sort | uniq -c | sort -rn
rg -n -i "${X[@]}" "\b(quietly|genuinely|truly|fundamentally|deeply|at its core)\b" .

# Unnamed authority and fake precision
rg -n -i "${X[@]}" "\b(experts|studies|research|many users|critics) (say|show|suggest|agree|report)\b" .
rg -n -i "${X[@]}" "\b\d{1,3}(,\d{3})+\+? (users|teams|crews|customers|companies)\b" .

# Formatting
rg -n "${X[@]}" --type md "^\s*[-*] \*\*[^*]+(:\*\*|\*\*:)" .          # bold-label bullets
rg -n "${X[@]}" --type md "^#{1,6} +([A-Z][a-z]+ ){2,}[A-Z][a-z]+" .     # Title Case headings
rg -n "${X[@]}" "[\x{1F300}-\x{1FAFF}\x{2600}-\x{26FF}\x{2705}\x{2728}\x{274C}\x{2B50}]" .  # emoji, not check marks
rg -c "${X[@]}" --type md "—" .                                           # em dashes per file

# Commit history
git log -50 --format='%h %s' | rg -i "(introduc|comprehensive|enhance|streamline|robust|[\x{1F300}-\x{1FAFF}])"
```

For dashes, compare the count to the word count (`wc -w`). More than about one per 300 words in prose is a finding; a single dash never is. The script speaks only above two per 300, to stay quiet on doubtful cases.

## Review checklist

- [ ] Claim list written; every claim has a source in the input or is marked `unsupported`.
- [ ] No fact, number, date, name, quote or praise was added in the rewrite.
- [ ] First and last sentence of each paragraph read; repeated openers and closers removed.
- [ ] Substance check done: no paragraph could be pasted into another product's doc unchanged.
- [ ] Script and searches run; every hit read in context against the do-not-flag list.
- [ ] Voice kept: same person, register and product vocabulary.
- [ ] Rewrite checked again for new triads, dashes and closing lines.
- [ ] Commit and pull request text: imperative subject, a short why, no attribution where forbidden.
