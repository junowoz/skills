# skills

Skills for coding agents, by [junowoz](https://github.com/junowoz): design, motion, code, product, writing and video. They work with Claude Code, Codex, Gemini and other agents that read `SKILL.md`.

Few skills, each with a clear job. Each rule says why, and most show a bad and a good example.

## Install

```bash
npx skills add junowoz/skills --skill design-fix-layout   # one
npx skills add junowoz/skills --list                      # see all
npx skills add junowoz/skills                             # choose from a list
```

Then ask in your own words ("this screen looks misaligned"), or name the skill.

## Skills

Names follow `area-verb-object`.

### Design

| Skill | What it does |
|---|---|
| `design-set-direction` | Decides what a new screen is for, what comes first and what makes it recognizable |
| `design-fix-layout` | Finds and fixes alignment, spacing and overflow, with measurements |
| `design-set-type-and-color` | Type scale, color roles, dark mode, measured contrast |
| `design-make-accessible` | Keyboard, focus, screen reader, forms, zoom, against WCAG 2.2 AA |
| `design-build-data-view` | Tables, long lists, charts, bulk actions, canvases |
| `design-polish-screen` | Final pass on a finished screen, removing what looks generic |
| `design-test-screen` | Tries to break a screen with real use: long data, sizes, states |

### Motion

| Skill | What it does |
|---|---|
| `motion-animate-ui` | Decides, builds, fixes and reviews interface motion, with recipes for common interactions |

### Writing

| Skill | What it does |
|---|---|
| `writing-write-interface-copy` | Buttons, errors, confirmations, empty states, dates and plurals |
| `writing-remove-ai-tone` | Makes a text sound like a person wrote it |

### Product

| Skill | What it does |
|---|---|
| `product-design-paywall` | Designs and reviews a paywall, with its numbers |

### Code

| Skill | What it does |
|---|---|
| `code-ship-change` | Takes a change from request to a reviewed pull request |
| `code-prepare-launch` | Checks a product before launch |
| `code-improve-codebase` | Finds what is worth improving in a project, writes plans, untangles the structure |
| `code-speed-up-ci` | Makes CI faster and keeps what it protects |

### Mobile and App Store

| Skill | What it does |
|---|---|
| `mobile-launch-app` | Takes an app from build to release |
| `app-store-set-up-account` | Sets up an Apple Developer account, agreements, tax and signing |

### Agents

| Skill | What it does |
|---|---|
| `agents-write-instructions` | Writes and trims `CLAUDE.md`, `AGENTS.md`, prompts and skills |
| `agents-learn-corrections` | Turns your corrections into rules, in the right place |
| `agents-work-alone` | Finishes a task while you are away, with limits, proof and a short report |
| `agents-close-session` | Ends a session with nothing lost |

### Video

| Skill | What it does |
|---|---|
| `video-animate-explainer` | Makes an animated video that explains an idea |
| `video-edit-recording` | Turns a recording into a finished video |

## How it is made

- A rule stays only if the result is better with it: [docs/testing.md](docs/testing.md).
- Daily corrections become rules: [CONTRIBUTING.md](CONTRIBUTING.md).
- Design skills hold method. For work in the junowoz identity, the values live in `junowoz/design`. In your project, your tokens win.

## License

[MIT](LICENSE). Some video kits use Remotion, which has its own license for companies.

## Checks

There is no GitHub Actions. Before a pull request run `bash scripts/check.sh`.
