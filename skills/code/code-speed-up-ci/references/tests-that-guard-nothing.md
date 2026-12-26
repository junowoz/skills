# Tests that guard nothing

A good test fails when the product breaks a promise, and stays quiet otherwise. Five kinds do not.

## 1. It checks a deletion
```ts
it("no longer exports legacyLogin", () => expect(auth.legacyLogin).toBeUndefined());
```
Nobody brings the old function back by accident, and if someone brings it back on purpose this test is in the way. **Delete.**

## 2. Nothing you write can make it fail
```ts
const save = vi.fn().mockResolvedValue({ ok: true });
expect(await save()).toEqual({ ok: true });   // tests the mock
```
The same goes for testing the framework, or what the type checker already proves. **Delete.**

## 3. It repeats the code
```ts
expect(total(items)).toBe(items.reduce((s, i) => s + i.price * i.qty, 0));
```
If the formula is wrong, both sides are wrong and it passes. **Rewrite with a literal** worked out by hand:
```ts
expect(total([{ price: 1999, qty: 2 }, { price: 500, qty: 1 }])).toBe(4498);
```

## 4. It pins the inside
Order of internal calls, private state, which helper ran, a snapshot of a whole tree. It fails on each refactor, so people learn to update it without reading. **Rewrite against what the caller sees.**
- Bad: `expect(repo.findById).toHaveBeenCalledBefore(cache.set)`
- Good: `expect(await getUser(1)).toEqual(user)` twice, and the second call works with the database stopped.

## 5. Another test already covers it
Two files that fail together, always. Keep the one closer to the user.

## After deleting
- Code that only a deleted test used goes too.
- If a deleted test also covered something real, that part comes back as its own test first.
- Write the pattern into the project's rules file, with one line of why, so it does not return.
