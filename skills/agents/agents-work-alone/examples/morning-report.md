# Example report (invented project)

**One decision for you.** The export still skips invoices in draft. I left it so, because the help page says "sent invoices". If drafts should be in, it is one line in `export.ts`.

**Ready, not merged:** pull request 214, at `9c2e1f0`. Checks are green. Nothing is running.

**What is different**
- The CSV export no longer stops at 1,000 rows. Open Invoices, choose "All time", press Export: the file has 3,412 rows.
- While it is prepared, the button says "Preparing" and the page can be used.

**Proof**
- Seen: export of 0, 1, 1,000, 1,001 and 3,412 test invoices, at 1280 and 390 px.
- By tests only: accents and commas in client names.
- Not checked: Safari, and opening the file in Excel.

**Chosen for you**
- Dates in the file are `2026-03-14`, so that every spreadsheet reads them.

**Tried and taken back**
- Sending the file by email. It needed a new service, and no one asked for it.

**Not built**
- Remember the last chosen period. Two people asked in the issues (81, 97). About 40 lines.

---

**Why it works:** the question is first, the result can be seen in one step, and "seen" is kept apart from "tested" and "not checked".
