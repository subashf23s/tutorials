# P2 · Transformer from scratch

**Status:** Planned · **Sessions:** 8–12 · **Type:** Core

## Goal

Build a small GPT on CPU: tokenizer, attention, training loop, sampling, KV cache.
Not to become a researcher — to stop treating context windows, token counts, and
"why is this slow" as arbitrary.

## Why

Every cost and latency number in the capstone traces back to this phase. Knowing
that attention is quadratic in sequence length, that the KV cache trades memory for
time, and that tokenization explains why Nepali text costs more tokens than English
is what separates "I called an API" from "I can budget a system".

## Build

1. **Tokenizer.** Implement byte-level BPE (or work through `minbpe` and then
   reimplement it). Train it on your capstone corpus. Report vocabulary size and
   tokens-per-word for English vs Nepali/Devanagari. This is the multilingual
   surprise you will use in the blog.
2. **Attention.** Implement scaled dot-product attention by hand, then multi-head,
   then causal masking. Verify against `torch.nn.functional.scaled_dot_product_attention`
   on random tensors.
3. **Model.** A ~2M-parameter decoder-only transformer: embeddings, N blocks,
   layernorm, MLP, residual. No `transformers` import. Same code shape as
   `nanoGPT/model.py`.
4. **Train.** Character- or BPE-level on a small public corpus (project Gutenberg
   text or your own notes). CPU only. Log loss per step, plot it, overfit a
   single batch first to prove correctness.
5. **Sample.** Temperature, top-k, top-p, repetition penalty. Generate 200 tokens
   and read them. Coherent-ish is the bar, not good.
6. **KV cache.** Add inference caching. Measure tokens/sec with and without, and
   memory growth vs context length. Write the numbers down.
7. **Cost model.** Produce a one-page table: attention FLOPs and KV-cache memory
   as a function of context length, at 1k/4k/16k/128k. Compare against a hosted
   model's pricing page and explain the gap.

## Deliverable

```
tiny-gpt/
  tokenizer.py     # BPE train + encode/decode, round-trip tests
  model.py         # attention, blocks, GPT
  train.py         # CPU loop, checkpointing, loss log
  sample.py        # temperature/top-k/top-p
  kv_cache.py      # cached generation + benchmark
  COSTS.md         # the context-length cost table
tests/             # attention vs torch, tokenizer round-trip, cache equivalence
```

## Done when

- [ ] Tokenizer round-trips arbitrary UTF-8, including Devanagari, without loss.
- [ ] Attention matches the torch reference within tolerance.
- [ ] Training loss curve is saved as an image and shows descent.
- [ ] Cached and uncached generation produce identical tokens.
- [ ] `COSTS.md` exists with real measured numbers and one paragraph of explanation.
- [ ] Blog published.

## Numbers to record

| Metric | Why |
| --- | --- |
| tokens/word, English vs Nepali | Justifies `bge-m3` and chunk sizing |
| tokens/sec, CPU, batch 1 | Your floor for local generation |
| KV-cache memory at 1k/4k/16k | Explains long-context pricing |
| loss at step 0 / step 500 / final | Proves the model actually learned |

## Blog angle

"I trained a 2M-parameter GPT so I'd stop cargo-culting." The hook is the tokenizer
result: the same sentence in Nepali costs N× the tokens. Then the KV-cache number.

## Kill criteria

Hard timebox: 12 sessions. Drop the cost table comparison to a paragraph if needed.
Do not attempt GPU training, mixed precision, or a bigger model. Do not implement
a second architecture.

## Resources

See `../resources.md` → P2. Karpathy's GPT video plus `nanoGPT/model.py` is the
entire prerequisite.
