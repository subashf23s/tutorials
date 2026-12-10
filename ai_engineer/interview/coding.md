# Coding round

One problem a week, ~45 minutes, for 78 weeks. That is 75 problems — enough for
remote AI product loops, which lean practical and rarely go past medium.

Do not grind DP. Do not do a 300-problem sheet. The coding round is a screening
gate, not the job.

## The path

| Weeks | Focus | Problems | Target |
| --- | --- | --- | --- |
| 1–8 | Arrays, strings, two pointers | 8 | O(n) with one pass; no nested loops |
| 9–16 | Hashing, frequency maps | 8 | Recognise "seen before" instantly |
| 17–24 | Stacks, queues, monotonic stack | 8 | Bracket/next-greater patterns |
| 25–32 | Linked lists, fast/slow pointers | 8 | Pointer surgery without bugs |
| 33–40 | Binary search, sorting, intervals | 8 | Off-by-one eliminated |
| 41–48 | Trees, BFS/DFS, recursion | 8 | Iterative and recursive both |
| 49–56 | Heaps, top-k, streaming | 7 | `heapq` fluency |
| 57–64 | Graphs, union-find, topological sort | 8 | Grid + adjacency list |
| 65–72 | Practical AI coding | 6 | Small RAG/retry/streaming functions |
| 73–78 | Mixed timed sets | 6 | 2 problems in 45 min |

## Practical AI coding (weeks 65–72)

This is the round that actually appears in LLM product interviews. Expect a small,
self-contained task with a real constraint:

1. Stream tokens from an API and yield them as SSE, with cancellation.
2. Parse and repair a malformed JSON response into a Pydantic model.
3. Retry with exponential backoff + jitter, honouring `Retry-After`.
4. Chunk a markdown document on headings with a token budget and overlap.
5. Merge two ranked result lists with reciprocal rank fusion.
6. Implement a tool-calling loop with a max-step budget and loop detection.

Each of those exists in your P02/P03/P04/P07 code. Practise writing it from a blank
file, 20 minutes, no autocomplete.

## Rules

- **Blank file, then hints.** Struggle for 15 minutes before looking anything up.
- **Say the complexity out loud.** Interviewers score narration.
- **Write the tests first** for the practical AI problems. It reads as senior.
- **One problem, one pattern.** If you solved it and cannot name the pattern, redo it
  in a month.
- **Spaced review.** Every fourth week, redo one problem from three weeks ago.

## What to skip

- Dynamic programming beyond a single 1-D example.
- Bit manipulation, tries, segment trees, advanced graph algorithms.
- Competitive-programming input parsing.
- Anything requiring a whiteboard and no editor.

## Log

Keep a one-line entry per problem: date, pattern, solved-without-hint (y/n), time.
At month 15, the "solved without hint" rate is your readiness signal. Below 70%,
spend two extra weeks before applying broadly.
