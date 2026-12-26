# Example: the invoices table

**Request**: "The invoices table feels bad. It jumps."

**What they do**: once a week, find who is late and remind several. So: act on many.

| Seen | Cause | Change |
|---|---|---|
| Columns move on each page | Width comes from the data | `table-layout: fixed`, a width for each, "Client" takes the rest |
| The table disappears every 30 s | A spinner while it refreshes | Old rows stay, with a thin line on top |
| Order is lost on refresh | Sorted once, in the page | Sort is in the address and is applied to new data |
| "$1,200.00" and "$90.5" do not align | Text to the left, mixed decimals | To the right, `tabular-nums`, two decimals |
| Menu opens the invoice | Click on the whole row | The row ignores clicks on controls |
| Remind does not exist on a phone | Shown on hover | Visible on touch |

**Kept**: the library, the colors, 25 rows per page.

**States in words**

- Empty: "No invoices yet. Create the first one."
- Filter: "Nothing late in March. Clear filters."
- Failed refresh: "Could not update. Showing data from 14:02. Retry."
- Selection: "All 25 on this page are selected. Select all 212 late invoices."

**Report**: "The columns have the same width when empty, loaded, sorted and refreshed, measured at 1280 px. The whole task works by keyboard. Not animated: refresh and paging. Not checked: a real phone."
