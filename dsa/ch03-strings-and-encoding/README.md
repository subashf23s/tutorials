# 03 · Strings & encoding

> A string is a sequence of code units with an encoding contract. Get the contract wrong and every index, length, and slice is a lie.

JavaScript strings are sequences of **UTF-16 code units**, not characters. That single fact explains most string bugs:

```ts
'🌍'.length            // 2
'🌍'[0]                // '\ud83c' — half a surrogate pair
[...'🌍'].length        // 1
'naïve'.length          // 5
```

The last one looks harmless until you count bytes: `naïve` is 6 bytes in UTF-8, because `ï` needs two. If you are sizing a buffer, writing a wire format, or slicing at a byte offset, the encoding is the data model.

This chapter implements UTF-8 from scratch, measures the cost of string building, and introduces the rope — a tree that makes concatenation and splitting cheap.

## Why this chapter

Strings are the most-used data structure that developers never study. The costs are real:

- repeated `+=` in a loop can turn an O(n) job into O(n²);
- slicing a large string copies the tail;
- indexing by UTF-16 code unit can split a surrogate pair or a grapheme cluster;
- assuming one byte per character corrupts data at the first non-ASCII input.

You should leave this chapter able to:

- encode and decode UTF-8 by hand, including surrogate pairs and malformed input;
- explain the difference between code points, code units, bytes, and graphemes;
- choose between `+=`, a builder, and a rope with a reason;
- implement a persistent rope with `charAt`, `split`, and `concat`.

## Encodings in one page

### Code points

Unicode assigns every character a **code point**, an integer in `[0, 0x10FFFF]`. Excluded from that range are the surrogate code points `0xD800–0xDFFF`, which exist only to make UTF-16 work.

Notation: `U+0041` is `A`, `U+00EF` is `ï`, `U+65E5` is `日`, `U+1F30D` is `🌍`.

### UTF-16

UTF-16 stores each code point in one or two 16-bit units:

- `U+0000–U+FFFF` (except surrogates): one unit, the value itself;
- `U+10000–U+10FFFF`: two units, a **surrogate pair**.

For a code point $c \ge 0x10000$:

$$
\begin{aligned}
c' &= c - 0x10000 \\
\text{high} &= 0xD800 + (c' \gg 10) \\
\text{low}  &= 0xDC00 + (c' \mathbin{\&} 0x3FF)
\end{aligned}
$$

Decoding reverses it:

$$
c = 0x10000 + ((\text{high} - 0xD800) \ll 10) + (\text{low} - 0xDC00).
$$

This is why `'🌍'.length === 2`: the string holds two code units. It is one code point and one grapheme, but two UTF-16 units, and four UTF-8 bytes.

### UTF-8

UTF-8 stores a code point in 1–4 bytes:

| Code point range | Bytes | Bit pattern |
| --- | --- | --- |
| `U+0000–U+007F` | 1 | `0xxxxxxx` |
| `U+0080–U+07FF` | 2 | `110xxxxx 10xxxxxx` |
| `U+0800–U+FFFF` | 3 | `1110xxxx 10xxxxxx 10xxxxxx` |
| `U+10000–U+10FFFF` | 4 | `11110xxx 10xxxxxx 10xxxxxx 10xxxxxx` |

Continuation bytes always start with `10`; the lead byte tells you how many follow. That makes UTF-8 self-synchronizing: after a corruption you can find the next lead byte, which is why it survives truncation better than UTF-16.

### Strictness matters

A correct decoder rejects:

- a continuation byte where a lead byte is expected (`0x80`);
- a truncated sequence (`0xC3` at end of input);
- an invalid continuation (`0xC3 0x28`);
- overlong encodings (encoding `/` as two bytes);
- surrogate code points encoded in UTF-8 (`0xED 0xA0 0x80`);
- code points above `U+10FFFF` (`0xF5 ...`).

The reference decoder in `src/algorithms/encoding/utf8.ts` throws on all of these. Tests compare its output with `TextEncoder`, which is the ground truth in the browser and Node.

## String building: three strategies

### `+=` in a loop

```ts
let out = '';
for (const part of parts) out += part;
```

Conceptually each `+=` allocates a new string and copies the old prefix. With `n` parts of length `w`, the copies are

$$
w + 2w + 3w + \dots + nw = \Theta(n^2 w).
$$

Engines optimize some cases (rope-like internal representations, in-place append when the string is uniquely owned), so the observed cost can be much better than the model. But the model is the guarantee you can rely on, and the quadratic shape appears in enough real workloads — especially across function boundaries — that the builder exists.

### Builder

Keep an array of parts and join once:

$$
\text{cost} = O\!\left(\sum_i |p_i|\right) \text{ plus one materialization.}
$$

The `StringBuilder` in this chapter counts materializations in `copyCount`, so a test can prove the whole result was built once rather than once per append.

### Rope

A rope is a binary tree whose leaves hold string chunks and whose internal nodes cache the total length of the left subtree:

```ts
type RopeNode =
  | { kind: 'leaf'; text: string; length: number }
  | { kind: 'branch'; left: RopeNode; right: RopeNode; length: number; weight: number };
```

`weight` is the length of the left subtree. To find index `i`:

- if `i < weight`, descend left;
- otherwise descend right with `i - weight`.

To **split** at index `i`, walk down and cut one leaf if necessary, rebuilding only the path to the root. To **concat**, make a new branch. Neither operation copies the payload.

With balanced chunks, `charAt` is O(log n) and `split`/`concat` are O(log n) plus the depth of the rebuilt path. `toString` is O(n) and is the only operation that flattens everything.

Ropes are the data structure behind text editors and some document formats: editing a 10 MB buffer should not copy 10 MB.

## Invariants

- **UTF-8 round trip:** for every valid string `s`, `decodeUtf8(encodeUtf8(s)) === s`.
- **UTF-8 strictness:** malformed byte sequences throw; they are never silently replaced.
- **Surrogates:** a high surrogate must be followed by a low surrogate; lone surrogates are rejected by the encoder.
- **Builder:** `length` equals the sum of appended lengths; `toString()` does not change the parts.
- **Rope length:** for a branch, `length === left.length + right.length` and `weight === left.length`.
- **Rope split:** for every `i` in `[0, length]`, `left.toString() + right.toString()` equals the original, with `left.length === i`.

The split invariant is the one that catches most rope bugs. Test it at every boundary, including 0 and `length`.

## Complexity

| Operation | `+=` loop | Builder | Rope (balanced) |
| --- | --- | --- | --- |
| append one part | O(total) | O(1) amortized | O(1) new root |
| build `n` parts | O(n²) worst | O(n) | O(n) |
| index `i` | O(1) | O(1) after join | O(log n) |
| split at `i` | O(n) | O(n) | O(log n) |
| concat two strings | O(n + m) | O(n + m) | O(1) |
| flatten | already flat | O(n) | O(n) |

Space: builder O(n) parts plus the result; rope O(n) payload plus O(number of chunks) nodes.

UTF-8 encode/decode is O(n) in the number of code units, with a small constant. Watch for `String.fromCharCode` in a loop: it is fine for ASCII, but building a large string by repeated concatenation reintroduces the quadratic problem. Production codecs write into a preallocated buffer.

## Grapheme clusters

Even code points are not "characters" to a user. `é` can be one code point (`U+00E9`) or two (`e` + combining acute, `U+0065 U+0301`). An emoji can be a sequence of code points joined by zero-width joiners. The user-perceived unit is a **grapheme cluster**, and segmenting those correctly needs Unicode tables (see `Intl.Segmenter`).

This chapter stops at code points and encoding. That is the layer where storage and wire formats live. If your UI truncates by code unit or even by code point, it can still split a grapheme. Say so in the code comment; do not pretend `slice` is character-safe.

## Exercises

Open `exercises/ch03.ts`.

1. **`encodeUtf8`** — produce a `Uint8Array` of UTF-8 bytes. Handle surrogate pairs and reject lone surrogates.
2. **`decodeUtf8`** — reverse it. Validate lead bytes, continuation bytes, truncation, overlong forms, surrogates, and the `U+10FFFF` ceiling.
3. **`StringBuilder`** — append parts, track total length, and materialize on demand. `copyCount` must stay 0 until `toString()`.
4. **`concatCost`** — return the concatenated string and the number of characters copied by naive `+=`, so the quadratic shape is measurable.
5. **`Rope`** — implement `fromString(text, chunkSize)`, `length`, `charAt`, `split`, `toString`, and `concat`.

```bash
npm run test:exercises -- ch03
```

### Self-check

- Why does `'🌍'.length` return 2 while `[...'🌍'].length` returns 1?
- Which malformed UTF-8 inputs does a naive decoder accept, and what damage can each cause downstream?
- A rope with one-character leaves has depth O(n). What does that do to `charAt`, and how do you prevent it?
- When is `+=` actually fine in JavaScript, and why is "the engine optimizes it" not a complexity argument?
- How many bytes does `'é'` take in UTF-8, and does the answer depend on how the string was typed?

## Further reading

- Unicode Standard, Chapter 3 — conformance and the encoding forms.
- Rob Pike and Ken Thompson, "Hello World or Καλημέρα κόσμε or こんにちは 世界" — the origin of UTF-8.
- Boehm, Atkinson, and Plass, "Ropes: an Alternative to Strings" (1995).
- `TextEncoder` / `TextDecoder` documentation — the platform implementations to compare against.
