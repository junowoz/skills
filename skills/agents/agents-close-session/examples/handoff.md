# Example handoff

Made-up project.

## Status, 2026-01-14
The export feature is live. The biggest open risk: receipts over 10 MB fail with no message.

| Feature | State | Note |
|---|---|---|
| CSV export | Works in production | Opened the file from a live account, 2026-01-14 |
| PDF export | Shipped, not verified live | Needs the font licence key, see below |
| Scheduled export | Not built | Agreed for February |

**Pending for the owner**
1. Add `FONT_KEY` in the hosting settings. Without it the PDF button shows an error.

**Open decisions**
- Keep exports for 7 or 30 days? Recommended: 7, because they hold personal data.

**Known gaps**
- Large receipts: `src/upload/limits.ts`. Not reproduced on iOS.

**Resolved log**
- 2026-01-13. People saw yesterday's total. Cause: the cache key had no date. Fixed in #212.

**Held by others**
- `feature/new-nav`, another session, not merged. It must pull main; it conflicts in `Sidebar.tsx`.

**Next steps**
1. Large receipts. 2. Scheduled export.

---

## The same handoff, written badly

> Finished exports, fixed several bugs and improved performance. Everything is in production. Some items remain.

Which items? The PDF button is broken until a key is added, and this text hides it.
