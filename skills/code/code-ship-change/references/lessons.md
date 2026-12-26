# Lessons, with their proof

Measured on about 400 agents in one product over five days in December 2026, with Claude models. Your numbers will differ; the reasons should not. Acceptance by the writer is weaker than proof; the counts are within 5%.

| Lesson | Proof | Rule |
|---|---|---|
| A green check does not mean ready | 7 times the full check passed, and the next look found blocking defects. Once neither the development server nor the build started | start both inside the check command |
| Test doubles lie when they are kinder than production | two pull requests repaired database limits that the fake accepted | the fake refuses what production refuses |
| Repairing the named case repeats the round | "an agent changes what a person decided" came back in 8 reports | one rule in the shared write path, and a test that fails for any write tool that declares no rule |
| The next blocker was already written down | 4 times it stood under "not checked" or "still open" | each such line gets a decision before the merge |
| "Done" was not true | 5 reports each had one false claim, found by another agent | the writer's report is a claim to check |
| Agents collide | shared folder, port, sign-in and test files broke runs; full checks run together failed on timeouts | own copy, port, database and browser address; 3 at once |
| Making the call finds more than reading | the same model found 8 permission holes when told to call the real route, and none when reading | attackers call; they do not only read |
| Reviewers with steps are rarely wrong | 255 code findings, 2 rejected outright | no finding without steps |
| Proof pays most on repairs | proving findings rejected 1 of 50, and none of the 79 in the trial was wrong; proving repairs found 8 blocking defects | findings are proved only when blocking and not run; always a new agent on a blocking repair |
| A review of the diff misses old defects | 45 of 49 real findings of the whole-app hunters were already published | one `qa-hunter` for each release |
| More roles are not more defects | trial, 12 planted defects in 443 lines: three specialists found 12, code and screen alone 12, one Opus agent without a role 11. 19 of 33 findings of the three were repeats | two reviewers up to 500 lines; attackers only above |
| Only the real screen shows layout defects | the one defect the lone agent missed was two buttons that touch | a changed screen is opened and measured |
| Finished screens with tidy data hide the journey | several reviewers passed it; a person then used it with a real account and found about 30 problems | walk from the first click, with data shaped like the real source |
| Copies of one agent repeat each other | 3 QA agents reported the same 2 defects, 4 hunters the same one | one agent for each lens |
| A design verdict says nothing | "needs work" 10 times out of 10 | ask for a list, never for a verdict |
| Haiku measures well and judges badly | 5 long audits had to be done again on a larger model | Haiku collects and edits; it does not judge |
| Large pull requests hide defects | 15 of the last 40 were over 1,500 lines | split |

Average cost of one agent, in thousands of tokens: code 184, access 278, money 234, screen 196, QA 217, prover about 190. In the trial, code and screen reviewer together took 342 and 13 minutes of agent time; three specialists 488 and 18. A risky change over 500 lines: 0.5 to 1.5 million.
