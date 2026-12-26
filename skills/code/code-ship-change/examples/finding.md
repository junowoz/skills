# A finding that counts

**Good**

```
blocking · introduced · permission · ran
apps/api/src/routes/invoices.ts:88
A member of another workspace can delete an invoice.
Steps: 1. Sign in as user B (workspace 2). 2. DELETE /api/invoices/<id of workspace 1>.
Expected 404. Got 204, and the invoice is gone after a reload of workspace 1.
Same pattern: receipts.ts:61, exports.ts:40 (read, not run).
```

It names the place, the person, the call, the wrong result and what was read back. The writer can run it in one minute. The last line turns one repair into a rule.

**Bad**

```
The delete endpoint may have security issues. Consider adding more validation and tests.
```

No place, no call, no result. The writer adds a random check and the hole stays.

## The repair

- Weak: `if (invoice.workspaceId !== user.workspaceId) return 404` in `invoices.ts`. Receipts and exports stay open.
- Strong: one `findOwned(table, id, workspaceId)` in the shared data layer, the three routes use it, and one test loops over every delete route with a user from another workspace.
