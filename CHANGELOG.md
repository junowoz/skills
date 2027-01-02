![Changelog: what changed in each skill, and why](docs/img/skills-changelog.jpg)

# Changelog

What changed for the people who use these skills, newest first. Each entry says why, and what to do after you update.

```bash
npx skills update                          # skills that you installed one by one
claude plugin marketplace update junowoz   # the Claude Code plugins
```

## 2027-01-02: The page you asked for, not its login

Skills: `design-fix-layout`, `design-test-screen`, `design-make-accessible`

- `--cookie` now signs in the whole site. The cookie was sent only to addresses in the folder of the page, so an app that asks `/api/session` who you are got no cookie and showed its login, and the scripts measured that. You can also repeat `--cookie`, for an app that needs more than one.
- A page that sends the browser to its login is now an error. Before, a tidy login page came back as clean, and looked like an answer about the screen behind it. When the browser ends at any other address, the script says which one it measured.
- The layout audit reads apps that hold the whole page in one fixed box. It took that box for an overlay and skipped everything in it, unless you passed `--root main`. Bars, dialogs and toasts are still left out, and the audit now says how many controls it did not measure.

- `--state file.json` (a Playwright storage state) signs in an app whose login is more than a cookie.
- The layout audit names a choice or a tab whose words are cut, such as a period that reads "This ...".
- The access checker no longer reports a tag named in a comment, a table row that already holds a link or a button, or a press that a keyboard can reach. Where it cannot see the control it warns.
- `design-fix-layout` covers every screen and flow, more causes of jumps and what the score does not see. `design-test-screen` keeps the send button and the keyboard in place on a phone.

**After you update**: run the audit again on apps that came back clean without `--root`, and on pages behind a login. Some of those results were about nothing.

## 2027-01-01: Content that jumps, research that decides

Skills: `design-fix-layout`, `design-set-direction`, `design-polish-screen`, `design-set-type-and-color`, `motion-animate-ui`, `agents-write-instructions`, `video-animate-explainer`

**New**

- `design-fix-layout` finds what moves by itself. `find-shifts.js` loads a page on a slow connection with an empty cache, presses what you tell it to, and names each element that jumped, how far and when. A page that stands still when you measure it may have jumped while it loaded, and the old rule had no tool.
- `design-set-direction` answers research with one recommendation and its evidence, or with a one-page brief for another agent. A list of options gave the work back to the person who asked. It also says when to build a component and when to install one.
- `agents-write-instructions` covers skills: when one is worth it, when to merge two, and when to delete one because models no longer need it.
- Claude Code can install one plugin for each area.

**Changed**

- `motion-animate-ui` says which jobs edit code and which only report, and gives an order for a whole app: take out first and add last.
- Its notes on the Motion library depend on the installed version. Since 14.2, `x` and `y` are accelerated, so the old cure of writing the whole `transform` is now only noise.
- No skill points to a private repository any more. They read the design system of the project they are in, whatever it is.

**After you update**: nothing. No name changed.

## 2026-12-27: Checkers that no longer pass without checking

Skills: `design-make-accessible`, `design-polish-screen`, `design-set-type-and-color`, `motion-animate-ui`, `writing-remove-ai-tone`, `writing-write-interface-copy`, `agents-write-instructions`

- An empty folder or a wrong path is now an error. Before, a checker that had read nothing said that all was well, which is worse than having no checker.
- `motion-animate-ui` takes motion out as well as adding it, and gives the name of an effect from a description.

## 2026-12-27: Each skill tried with and without

Skills: `design-test-screen`, `design-build-data-view`, `design-make-accessible`, `design-polish-screen`, `design-set-direction`, `design-set-type-and-color`, `motion-animate-ui`, `product-design-paywall`, `writing-remove-ai-tone`, `writing-write-interface-copy`, `code-improve-codebase`, `code-prepare-launch`, `code-speed-up-ci`, `agents-learn-corrections`, `agents-write-instructions`

- Fifteen skills got the same request twice, once without the skill. What made no difference was cut or rewritten.
- `design-test-screen` had made a screen worse: it brought a Refund button out of a hover state and left it at one tap. A fix that makes a costly action easier to reach now also adds an undo or a confirmation, and the skill tries a blind tap and a double tap.

## 2026-12-26: The first 23 skills

Skills: `agents-close-session`, `agents-learn-corrections`, `agents-work-alone`, `agents-write-instructions`, `app-store-set-up-account`, `code-improve-codebase`, `code-prepare-launch`, `code-ship-change`, `code-speed-up-ci`, `design-build-data-view`, `design-fix-layout`, `design-make-accessible`, `design-polish-screen`, `design-set-direction`, `design-set-type-and-color`, `design-test-screen`, `mobile-launch-app`, `motion-animate-ui`, `product-design-paywall`, `video-animate-explainer`, `video-edit-recording`, `writing-remove-ai-tone`, `writing-write-interface-copy`

- One collection for design, motion, writing, product, code, mobile, agents and video, with one owner for each rule.
