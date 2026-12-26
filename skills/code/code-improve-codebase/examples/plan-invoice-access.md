# Example plan (invented project)

# Only a team's own members can delete its invoices

Written at commit `4f1c2ab`. Depends on: nothing. Effort: S.

## Why
Any signed-in person who knows an invoice id can delete it, also in another team. Reproduced with two test accounts: `DELETE /api/invoices/inv_2` answered 204 for a person outside the team.

## Now
`api/invoices.ts:86-91`
```ts
export async function remove(req: Request, user: User) {
  const id = idFrom(req);
  await db.invoice.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
```

## Steps
1. In `api/invoices.test.ts`, add a test: a person from team B deletes an invoice of team A and gets 404, and the invoice still exists.
   Check: `pnpm test invoices` -> this one test fails.
2. In `remove`, use `deleteMany({ where: { id, teamId: user.teamId } })`, and answer 404 when `count` is 0.
   Check: `pnpm test invoices` -> all pass.

## Follow this example
`api/clients.ts:52`, which already filters by team and answers 404.

## Do not touch
`archive()` in the same file. It has its own rule for accountants.

## Test
See step 1. It fails before step 2 and passes after it.

## Finished when
`pnpm check` exits 0, and the two accounts give 404.

## Stop and ask if
Invoices can belong to more than one team. Then `teamId` is not enough.

---

**Why it works:** the reader needs nothing else. The answer 404 and not 403 is given with a place to copy from, so nobody has to choose. The last section names the one assumption that would make the plan wrong.
