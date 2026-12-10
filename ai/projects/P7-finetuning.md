# P7 · Fine-tuning

**Status:** Planned · **Sessions:** 8–12 · **Type:** Elective

## Goal

Fine-tune a small model on a task-specific dataset, evaluate it against the RAG +
prompting baseline with the P4 harness, and publish an honest verdict. The expected
answer is "fine-tuning was the wrong tool" — that is a finding, not a failure.

## Why

Fine-tuning appears in every roadmap including your notes, and is almost always
proposed for the wrong problem. Knowing the difference between *knowledge*
(RAG), *behaviour/format* (fine-tuning), and *preference* (RLHF, out of scope)
is a senior signal. Doing it once with real numbers is how you earn that claim.

## Build

1. **Pick the narrow task.** Something the base model does badly *by form*, not by
   knowledge. Good candidates from your own data: emitting strict citation JSON,
   classifying question type for routing, rewriting queries into the corpus's
   terminology, or producing Nepali/English mixed answers in a fixed register.
2. **Curate the dataset.** 300–800 examples, from P1–P5 traces plus hand-authored
   seeds. Deduplicate, hold out 15% as a test split *before* any training. Write a
   data card: source, license, collection method, known gaps.
3. **Baseline first.** Run the eval with the base model + your best prompt. Record
   it. Without this row the whole phase is unfalsifiable.
4. **Train.** QLoRA on a small open model (`Qwen3-0.6B` or `1.7B`) on a free Colab
   T4 or Kaggle GPU. r=16, target the attention projections, 1–3 epochs, LR sweep of
   three values. Log loss and eval loss; stop before overfitting. Export the adapter.
5. **Evaluate.** Same harness, same golden set, base vs tuned. Report per-metric
   deltas and the failure cases the fine-tune introduced (usually: worse at
   refusing, worse at general questions).
6. **Serve and compare.** Ollama Modelfile with the adapter, or `peft` + `transformers`.
   Measure tokens/sec and memory vs base. Add it to the P1 provider abstraction as
   another provider — which is the real payoff of P1.
7. **Verdict.** Which task improved, by how much, at what cost (train time, GPU
   minutes, serving memory), and whether you would ship it. Be specific about the
   cases where RAG + prompt was equal or better.

## Deliverable

```
finetune/
  data/              # train/valid/test jsonl + data card
  train.py           # QLoRA config, seeds, logging
  eval.md            # base vs tuned table, per-metric
  Modelfile          # serving config
  RESULTS.md         # verdict and recommendation
```

## Done when

- [ ] Test split held out before training and never touched during tuning.
- [ ] Base-vs-tuned table for every P4 metric, plus latency and memory.
- [ ] Adapter serves through the P1 client interface.
- [ ] `RESULTS.md` states a ship/no-ship decision with a number behind it.
- [ ] Blog published.

## Numbers to record

| Metric | Why |
| --- | --- |
| Base vs tuned score per metric | The only thing that matters |
| Refusal-rate change | The usual regression |
| GPU minutes and peak memory | The cost side |
| Tokens/sec, base vs tuned, same hardware | Serving viability |
| Train set size and effective epochs | Reproducibility |

## Blog angle

"When fine-tuning is the wrong answer." If it did work, "the one task fine-tuning
actually fixed". Either version needs the base-model baseline row to be credible.

## Kill criteria

If free GPU access fails, fall back to a tiny model on CPU with a 200-example
dataset and 1 epoch. The comparison, not the quality of the tuned model, is the
deliverable. Do not rent a GPU for this phase.

## Resources

See `../resources.md` → P7.
