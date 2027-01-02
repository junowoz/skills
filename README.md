![Skills for agents that design, build, write and ship](docs/img/skills.jpg)

# Skills

Skills for coding agents: design, motion, writing, product, code, mobile and video. They work with Claude Code, Codex, Gemini and other agents that read `SKILL.md`, in any project.

Few skills, each with one job. Each rule says why, and most show a bad and a good example. What can be measured has a script that measures it.

**Latest**

<!-- latest:start, written by scripts/build.mjs -->
- 2027-01-02: [The page you asked for, not its login](CHANGELOG.md#2027-01-02-the-page-you-asked-for-not-its-login)
- 2027-01-01: [Content that jumps, research that decides](CHANGELOG.md#2027-01-01-content-that-jumps-research-that-decides)
- 2026-12-27: [Checkers that no longer pass without checking](CHANGELOG.md#2026-12-27-checkers-that-no-longer-pass-without-checking)
<!-- latest:end -->

[Everything that changed](CHANGELOG.md)

## Install

```bash
npx skills add junowoz/skills                             # choose from a list
npx skills add junowoz/skills --skill design-fix-layout   # one
npx skills update                                         # later, to get what changed
```

In Claude Code you can also take a whole area as a plugin:

```
/plugin marketplace add junowoz/skills
/plugin install junowoz-design@junowoz
```

Choose one of the two ways. With both, each skill is there twice and the agent has to guess.

Then ask in your own words ("this screen looks misaligned"), or name the skill.

## Where to start

| You have | Start with |
|---|---|
| An idea and no screen | `design-set-direction` |
| A screen that works and looks unfinished | `design-polish-screen` |
| Something crooked, too empty, or that jumps | `design-fix-layout` |
| A screen nobody tried on a phone or with real data | `design-test-screen` |
| Motion that feels slow, heavy or too much | `motion-animate-ui` |
| Text that sounds like a machine | `writing-remove-ai-tone` |
| A change to ship | `code-ship-change` |
| A product to launch | `code-prepare-launch` |
| An agent that repeats a mistake | `agents-learn-corrections` |

For work that needs more than one, in order: [docs/workflows.md](docs/workflows.md).

## Skills

Names follow `area-verb-object`, so the name alone says what it does.

<!-- skills:start, written by scripts/build.mjs -->
### Design

| Skill | What it does | Changed |
|---|---|---|
| [`design-build-data-view`](skills/design/design-build-data-view/SKILL.md) | Tables, long lists, charts, bulk actions, canvases | [2026-12-27](CHANGELOG.md#2026-12-27-each-skill-tried-with-and-without) |
| [`design-fix-layout`](skills/design/design-fix-layout/SKILL.md) | Finds and fixes alignment, spacing, overflow and content that jumps, with measurements | [2027-01-02](CHANGELOG.md#2027-01-02-the-page-you-asked-for-not-its-login) |
| [`design-make-accessible`](skills/design/design-make-accessible/SKILL.md) | Keyboard, focus, screen reader, forms, zoom, against WCAG 2.2 AA | [2026-12-27](CHANGELOG.md#2026-12-27-checkers-that-no-longer-pass-without-checking) |
| [`design-polish-screen`](skills/design/design-polish-screen/SKILL.md) | Final pass on a finished screen, removing what looks generic | [2027-01-01](CHANGELOG.md#2027-01-01-content-that-jumps-research-that-decides) |
| [`design-set-direction`](skills/design/design-set-direction/SKILL.md) | Decides what a new screen is for, what comes first, and what to learn from others | [2027-01-01](CHANGELOG.md#2027-01-01-content-that-jumps-research-that-decides) |
| [`design-set-type-and-color`](skills/design/design-set-type-and-color/SKILL.md) | Type scale, color roles, dark mode, measured contrast | [2027-01-01](CHANGELOG.md#2027-01-01-content-that-jumps-research-that-decides) |
| [`design-test-screen`](skills/design/design-test-screen/SKILL.md) | Tries to break a screen with real use: long data, sizes, states | [2027-01-02](CHANGELOG.md#2027-01-02-the-page-you-asked-for-not-its-login) |

### Motion

| Skill | What it does | Changed |
|---|---|---|
| [`motion-animate-ui`](skills/motion/motion-animate-ui/SKILL.md) | Decides, builds, fixes and reviews interface motion, with recipes for common interactions | [2027-01-01](CHANGELOG.md#2027-01-01-content-that-jumps-research-that-decides) |

### Writing

| Skill | What it does | Changed |
|---|---|---|
| [`writing-remove-ai-tone`](skills/writing/writing-remove-ai-tone/SKILL.md) | Makes a text sound like a person wrote it | [2026-12-27](CHANGELOG.md#2026-12-27-checkers-that-no-longer-pass-without-checking) |
| [`writing-write-interface-copy`](skills/writing/writing-write-interface-copy/SKILL.md) | Buttons, errors, confirmations, empty states, dates and plurals | [2026-12-27](CHANGELOG.md#2026-12-27-checkers-that-no-longer-pass-without-checking) |

### Product

| Skill | What it does | Changed |
|---|---|---|
| [`product-design-paywall`](skills/product/product-design-paywall/SKILL.md) | Designs and reviews a paywall, with its numbers | [2026-12-27](CHANGELOG.md#2026-12-27-each-skill-tried-with-and-without) |

### Code

| Skill | What it does | Changed |
|---|---|---|
| [`code-improve-codebase`](skills/code/code-improve-codebase/SKILL.md) | Finds what is worth improving in a project, writes plans, untangles the structure | [2026-12-27](CHANGELOG.md#2026-12-27-each-skill-tried-with-and-without) |
| [`code-prepare-launch`](skills/code/code-prepare-launch/SKILL.md) | Checks a product before launch | [2026-12-27](CHANGELOG.md#2026-12-27-each-skill-tried-with-and-without) |
| [`code-ship-change`](skills/code/code-ship-change/SKILL.md) | Takes a change from request to a reviewed pull request | [2026-12-26](CHANGELOG.md#2026-12-26-the-first-23-skills) |
| [`code-speed-up-ci`](skills/code/code-speed-up-ci/SKILL.md) | Makes CI faster and keeps what it protects | [2026-12-27](CHANGELOG.md#2026-12-27-each-skill-tried-with-and-without) |

### Mobile

| Skill | What it does | Changed |
|---|---|---|
| [`mobile-launch-app`](skills/mobile/mobile-launch-app/SKILL.md) | Takes an app from build to release | [2026-12-26](CHANGELOG.md#2026-12-26-the-first-23-skills) |

### App Store

| Skill | What it does | Changed |
|---|---|---|
| [`app-store-set-up-account`](skills/app-store/app-store-set-up-account/SKILL.md) | Sets up an Apple Developer account, agreements, tax and signing | [2026-12-26](CHANGELOG.md#2026-12-26-the-first-23-skills) |

### Agents

| Skill | What it does | Changed |
|---|---|---|
| [`agents-close-session`](skills/agents/agents-close-session/SKILL.md) | Ends a session with nothing lost | [2026-12-26](CHANGELOG.md#2026-12-26-the-first-23-skills) |
| [`agents-learn-corrections`](skills/agents/agents-learn-corrections/SKILL.md) | Turns your corrections into rules, in the right place | [2026-12-27](CHANGELOG.md#2026-12-27-each-skill-tried-with-and-without) |
| [`agents-work-alone`](skills/agents/agents-work-alone/SKILL.md) | Finishes a task while you are away, with limits, proof and a short report | [2026-12-26](CHANGELOG.md#2026-12-26-the-first-23-skills) |
| [`agents-write-instructions`](skills/agents/agents-write-instructions/SKILL.md) | Writes and trims `CLAUDE.md`, `AGENTS.md`, prompts and skills | [2027-01-01](CHANGELOG.md#2027-01-01-content-that-jumps-research-that-decides) |

### Video

| Skill | What it does | Changed |
|---|---|---|
| [`video-animate-explainer`](skills/video/video-animate-explainer/SKILL.md) | Makes an animated video that explains an idea | [2027-01-01](CHANGELOG.md#2027-01-01-content-that-jumps-research-that-decides) |
| [`video-edit-recording`](skills/video/video-edit-recording/SKILL.md) | Turns a recording into a finished video | [2026-12-26](CHANGELOG.md#2026-12-26-the-first-23-skills) |
<!-- skills:end -->

## How it is made

- **Any project.** Your tokens, components and rules win over every default. Nothing here depends on a private repository.
- **Tested.** A rule stays only if the result is better with it: [docs/testing.md](docs/testing.md).
- **Alive.** Daily corrections become rules, and rules that new models no longer need are removed: [CONTRIBUTING.md](CONTRIBUTING.md).
- **Safe to read before you run.** What the scripts do, and how to report a problem: [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) for the skills. The drawings and the mark in `docs/img` identify this repository and are not part of the license. Some video kits use Remotion, which has its own license for companies.
