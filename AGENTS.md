# Working in this repository

- Everything is in English, and public. Anyone may install it, so nothing may depend on, name or hint at the owner's other projects, clients or life.
- Learn from other people's skills and name them in the sources. Do not copy their text, examples or code.
- The rules for names, files and examples are in `CONTRIBUTING.md`. Read it before you change a skill.
- A change to a skill needs an entry in `CHANGELOG.md`, in the newest section or in a new one. Write what changes for the person who uses it and why, not which file you edited.
- `.claude-plugin/marketplace.json` and the marked parts of `README.md` are generated, because two copies drift apart. Change `summary` in the skill or the changelog, then run `node scripts/build.mjs`.
- There is no GitHub Actions. Before a pull request: `bash scripts/check.sh`.
