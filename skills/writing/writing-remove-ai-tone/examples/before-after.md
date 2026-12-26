# Before and after

Each rewrite starts from the claims, not from the sentences.

## 1. README intro

**Before**
> In today's fast-paced world, managing backups can be challenging. Snapkeep is a powerful, seamless solution that empowers teams to effortlessly protect what matters most.

**Claims with a source:** it makes backups; it copies Postgres to S3 every hour (from the code).
**No source:** powerful, seamless, effortless.

**After**
> Snapkeep copies a Postgres database to S3 every hour and tests each copy by restoring it.

Why: the reader learns what it does, to what, and how often. The restore test was in the code and never mentioned, which is the usual price of generic text.

## 2. Report for a client

**Before**
> We are thrilled to report that the project was a resounding success! Not only did we repaint the facade, but we also transformed the entire look of the property.

**After**
> We repainted the facade on May 4 and 5: two coats, colour RAL 9010. `[Missing: photo of the north side]`

Why: praise for your own work is not information. The gap is shown so that someone fills it, and no fact is invented to hide it.

## 3. Pull request

**Before**
> ## 🚀 Overview
> This PR introduces comprehensive improvements to the robust authentication flow, enhancing the overall user experience.

**After**
> Keep people signed in after a password change
>
> Changing the password ended every session, including the current one. Now only the other sessions end.

Why: the reviewer needs the behavior before and after. The old text would fit any pull request.

## 4. Leave this alone

> The pump is robust to dry running for about 30 seconds.

"Robust" is on many lists of AI words. Here it is the technical claim, with a number. Do not touch it.
