# Security

A skill is text that an agent obeys and code that it may run. So read one before you install it, this one included. Everything here is plain text: nothing is minified or encoded, and no skill installs a hook.

## What the scripts do

- They run on your computer, and only when you or your agent start them.
- The checkers read the files you name and print what they found.
- Those that open a page (`design-fix-layout`, `design-test-screen`, `design-polish-screen`) use a local browser and the address you give. `--click` and `shot --eval` act on that page for real, so use demo data.
- The video kits write in the folder you choose. Their setup installs packages from the public registries and one of them a browser: see their `references/setup.md`.
- None of them sends your code or your results anywhere.

## What never enters this repository

Keys, names of people or clients, private projects, personal paths, real amounts. `scripts/check-skills.mjs` stops emails, keys, personal paths, hidden characters, commands that pipe a download into a shell, and links to other repositories of the owner. Examples use invented names and `example.com`.

## Report a problem

Use [a private report](https://github.com/junowoz/skills/security/advisories/new), not a public issue, for anything that could harm someone: a command that does more than it says, text that could steer an agent, or private data that slipped in. Say which file and what happens.

Only the newest version gets fixes, because that is what `npx skills update` installs.
