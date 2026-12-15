# Logs

One file per chapter you grill: `chNN.md`. This is the actual curriculum — the
chapters are the map, the logs are the proof you walked it.

Create them as you go. Use the template below.

## Template

```markdown
# ch09 · Replication — grill log

Date: 2026-12-15 · Level: normal · Score: 8/12 (R1 3, R2 2, R3 1, R4 2)

## Broke on
Quorum math under a partition — I said R+W>N gives consistency, but could not
explain why a sloppy quorum with hinted handoff can still return stale data.

## Number I forgot
Cross-region RTT — said 20 ms, it is ~100 ms.

## Trade-off I could not defend
Multi-leader vs single-leader for offline edits.

## Design I would change
My write path used sync replication to two replicas across regions. At 100 ms per
cross-region RTT that is 200 ms added to every write. I would keep one in-region
sync replica and go async cross-region, accepting a bounded loss window.

## Next action
Re-read DDIA ch5 "Problems with Replication Lag"; redo the ch09 build task with
synchronous_commit=remote_write and measure the latency delta.
```

## Rules

- **Write it the same day.** A log written a week later is fiction.
- **Name the specific gap.** "I was weak on replication" is useless. "I could not
  explain why R+W>N fails without read repair" is a study plan.
- **Log the number you forgot**, every time. Those compound.
- **Log the design you would change.** That is the transfer from knowledge to
  judgment.
- **One next action.** Not five.
