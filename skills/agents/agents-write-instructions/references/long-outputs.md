# API notes for long runs

Limits change. Confirm names and numbers in the provider's current docs before you ship.

- **Stream long outputs.** Large output limits time out without streaming.
- **Leave room for the summary step.** Do not fill the context window to its limit.
- **Match cache lifetime to the loop.** When turns are minutes apart, a longer cache avoids paying for the same prompt again.
- **Do not edit earlier messages.** A change breaks the cache from that point on.
- **Check why each response stopped.** Handle at least: finished, cut off by the output limit (continue or raise it), tool requested (run it), refused or paused.
- **Trim tool output** before you return it. Logs and search results fill the window faster than anything else.
