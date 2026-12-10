# P10 · Fine-tune or not

**Month:** 12 · **Stage:** D · **Build hours:** ~24 · **Prereqs:** P05, P07

## Goal

Fine-tune a small model on a behaviour your product actually needs, evaluate it
against the prompt+RAG baseline with your own harness, and publish an honest verdict.

## Why

Fine-tuning is proposed for the wrong problem in almost every roadmap, including the
one you started with. Knowing the split — *knowledge* belongs in retrieval,
*behaviour and format* belong in fine-tuning, *preference* is out of scope — is a
senior signal. Doing it once with numbers is how you earn the claim.

## Build

1. **Pick the task.** Something the base model fails by *form*, not by knowledge.
   Candidates from your own traces: emitting strict citation JSON on the first try;
   classifying ticket intent for routing; rewriting queries into corpus terminology;
   answering in a fixed support register. Pick one and state the success criterion.
2. **Dataset.** 300–800 examples: your P02–P09 traces plus hand-authored seeds.
   Deduplicate. Hold out 15% *before* training. Write a data card: source, license,
   collection method, known gaps, PII check.
3. **Baseline first.** Run the P05 harness with the base model and your best prompt.
   Record it. Without this row the month is unfalsifiable.
4. **Train.** QLoRA on `Qwen3-0.6B` or `1.7B` on a free Colab T4 / Kaggle GPU.
   r=16, attention projections, 1–3 epochs, three learning rates, seed fixed. Log
   train/eval loss. Export the adapter.
5. **Evaluate.** Same harness, same goldens, base vs tuned. Report per-metric deltas
   and the regressions the tune introduced — usually worse refusal behaviour and
   worse answers on general questions.
6. **Serve.** Ollama Modelfile with the adapter, or `peft` + `transformers`. Add it
   as another provider behind the P02 interface — that is the real payoff of month 2.
   Measure tokens/sec and memory vs base.
7. **Verdict.** Which task improved, by how much, at what cost in GPU minutes and
   serving memory, and whether you would ship it. Name the cases where RAG + prompt
   was equal or better.

## Deliverable

```
support-copilot/experiments/finetune/
  data/                # train/valid/test jsonl + data card
  train.py             # QLoRA config, seeds, logging
  Modelfile
  RESULTS.md           # base vs tuned table + verdict
  eval.md              # generated from the P05 runner
```

## Done when

- [ ] Test split held out before training and never used for tuning.
- [ ] Base-vs-tuned table for every P05 metric, plus latency and memory.
- [ ] Adapter runs behind the existing client interface.
- [ ] `RESULTS.md` states ship/no-ship with a number behind it.
- [ ] Post published.

## Numbers to record

| Metric | Why |
| --- | --- |
| Base vs tuned per metric | The only thing that matters |
| Refusal-rate change | The usual regression |
| GPU minutes, peak memory | Cost side of the decision |
| Tokens/sec base vs tuned, same hardware | Serving viability |
| Dataset size, epochs, LR | Reproducibility |

## Demo + post

Post: **"Fine-tuning was the wrong answer"** (or, if it worked, "the one behaviour
fine-tuning actually fixed"). Either version needs the baseline row to be credible.

## Cut lines

If free GPU access fails, use a 200-example set, 1 epoch, CPU, tiny model. The
comparison is the deliverable, not the tuned model's quality. Never rent a GPU for
this month.

## Resources

`../resources.md` → Month 12.
