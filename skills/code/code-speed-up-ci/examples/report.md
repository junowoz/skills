# Example report

Numbers are made up to show the shape.

| | Before | After |
|---|---|---|
| p50 | 6m10s | 0m52s |
| p95 | 11m40s | 1m48s |
| Waiting / setup / running (p50) | 40 s / 3m20s / 2m10s | 4 s / 13 s / 35 s |
| Test files | 412 | 377 |

1. **Setup, 3m20s to 13 s.** Tools in the image, installed packages cached from the main branch. Hit rate over 60 runs: 97%.
2. **Tests, 2m10s to 35 s.** Four shards. Checked: the four lists together are the 377 files, each once.
3. **35 files removed.** 21 asserted their own mock, 9 pinned call order, 5 were duplicates. None touched access, money or migrations. List in the pull request.
4. **Selector checked.** I broke the price formula on a branch: CI went red in 41 s.

Needs the owner: larger runners, about $40 a month, would save 9 s more. I do not recommend it yet.
