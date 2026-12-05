# 18 · UX heuristics

> Users don't read your interface. They carry a mental model of how it *should*
> work, and they notice every place it doesn't.

## Why this matters

“It feels wrong” is a real observation with no shared vocabulary. Heuristics give
you the vocabulary: which principle is broken, what the user expected, and what
to try instead.

They also keep critique honest. A heuristic audit is not a taste debate. It's a
list: *status is invisible* (H1), *the system uses a word the user doesn't*
(H2), *there's no way back* (H3), *the same action has two names* (H4).

Checkout is the best place to practice because every heuristic is load-bearing
and the cost of failure is measurable in dollars.

## The principle

**Match the user's model, reduce what they must remember, prevent errors before
they happen, and always show what the system is doing.**

Four questions cover most of it:

1. **Can the user tell what state they're in?** (visibility)
2. **Can they predict what happens next?** (mental model)
3. **Can they undo or go back?** (control)
4. **If something fails, can they recover?** (error recovery)

### Nielsen's ten, translated

| # | Heuristic | Checkout failure | Checkout fix |
| --- | --- | --- | --- |
| H1 | Visibility of system status | No step indicator; “processing…” forever | Progress steps, explicit states |
| H2 | Match the real world | “Tender”, “remit”, “SKU” | “Pay now”, “Order total” |
| H3 | User control and freedom | Cancel empties the cart; no back | Back, save for later, confirm destructive |
| H4 | Consistency and standards | “ZIP” then “Postcode”; two button styles | One term, one component |
| H5 | Error prevention | Pre-checked add-ons; format rejection after submit | Constraints up front, sensible defaults |
| H6 | Recognition over recall | Shipping appears only at payment | Full total on every step |
| H7 | Flexibility and efficiency | No express path for returning users | “Pay with saved card”, guest checkout |
| H8 | Aesthetic and minimalist design | Upsells between the user and “Pay” | One primary action per step |
| H9 | Help users recover from errors | “Invalid input” at the top | Field-level message naming the fix |
| H10 | Help and documentation | No delivery estimate or return policy | Inline answers next to the decision |

### The psychology underneath

| Effect | What it means | Design consequence |
| --- | --- | --- |
| **Mental model** | Users expect checkout to be linear and finite | Show steps, keep one column, don't branch silently |
| **Cognitive load** | Every extra field competes for working memory | Remove, defer, or default |
| **Hick's law** | Decision time grows with the number of options | One primary action; group secondary choices |
| **Fitts's law** | Time to hit a target depends on size and distance | 44px targets; destructive actions far from primary |
| **Jakob's law** | Users expect your site to work like other sites | Use familiar checkout patterns; innovate elsewhere |
| **Miller's law** | People chunk information | Group summary, delivery, payment — three chunks |
| **Loss aversion** | Surprise fees feel like a loss | Show the full price as early as possible |

### Trust is a heuristic too

A checkout asks for money. Every unexplained field, missing total, or hidden fee
reads as risk. The fix is not a padlock icon — it's **no surprises**: the total
the user saw on step one is the total they pay on step three.

## Anatomy of a trustworthy checkout

1. **Progress** — where am I, how many steps remain.
2. **Order summary** — items, shipping, tax, total. Visible on every step.
3. **One primary action** — “Continue to payment”, not “Submit”.
4. **Visible labels** — above every field, with helpers for why you need it.
5. **Constraints up front** — formats, delivery windows, accepted cards.
6. **Inline errors** — on blur and submit; an error summary that links to fields.
7. **Exit** — back to cart, save for later, and a non-destructive cancel.
8. **Trust line** — returns, support, security — one sentence, near the button.
9. **Confirmation** — order number, what happens next, how to change it.

## Tailwind in practice

A summary that never hides the total:

```html
<aside class="rounded-card border border-border bg-surface p-5">
  <h2 class="text-sm font-semibold text-ink">Order summary</h2>
  <dl class="mt-3 space-y-2 text-sm">
    <div class="flex justify-between"><dt class="text-ink-muted">Subtotal</dt><dd class="tabular-nums">$84.00</dd></div>
    <div class="flex justify-between"><dt class="text-ink-muted">Shipping</dt><dd class="tabular-nums">Free</dd></div>
    <div class="flex justify-between"><dt class="text-ink-muted">Tax</dt><dd class="tabular-nums">$6.72</dd></div>
    <div class="flex justify-between border-t border-border pt-2 font-semibold">
      <dt>Total</dt><dd class="tabular-nums">$90.72</dd>
    </div>
  </dl>
</aside>
```

A progress indicator with real state, not just color:

```html
<ol class="flex items-center gap-2 text-sm" aria-label="Checkout progress">
  <li class="flex items-center gap-2 text-ink-muted">
    <span class="grid size-6 place-items-center rounded-full bg-success-soft text-success">✓</span>
    Cart
  </li>
  <li aria-current="step" class="flex items-center gap-2 font-semibold text-ink">
    <span class="grid size-6 place-items-center rounded-full bg-brand text-on-brand">2</span>
    Details
  </li>
  <li class="flex items-center gap-2 text-ink-subtle">
    <span class="grid size-6 place-items-center rounded-full border border-border">3</span>
    Payment
  </li>
</ol>
```

An error summary that is actually useful:

```html
<div role="alert" class="rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm">
  <p class="font-semibold text-danger">2 fields need attention</p>
  <ul class="mt-2 list-disc space-y-1 pl-5 text-danger">
    <li><a href="#email" class="underline">Email: missing an @</a></li>
    <li><a href="#zip" class="underline">ZIP: use 5 digits</a></li>
  </ul>
</div>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Total | Appears at payment, with new fees | Full total on every step |
| Steps | No indicator, nine screens | Three labeled steps |
| Add-ons | Pre-checked, buried | Opt-in, clearly priced |
| Labels | Placeholders only | Visible labels + helpers |
| Errors | “Invalid input” at the top | Error summary + field message |
| Exit | “Cancel” empties the cart | Back, save for later, confirm |
| Primary | Four equal buttons | One primary action per step |
| Trust | “Secure” badge only | Delivery window + returns |

**The cost of refined:** fewer upsells, more upfront information that may reduce
conversion of add-ons, and real error-handling code. The trade is fewer abandoned
carts and fewer support tickets — and a checkout that survives a redesign.

## Common mistakes

1. **Revealing cost late.** Drip pricing is both a heuristic failure and, in many
   places, illegal.
2. **Pre-checked extras.** A dark pattern that trades trust for a small lift.
3. **Countdown timers that reset.** Fake urgency is recognizable.
4. **No progress indicator.** Users can't estimate the remaining effort.
5. **One long form.** Chunk it, but don't create nine screens either.
6. **Placeholder labels.** They vanish exactly when needed.
7. **Disabled “Pay” with no reason.** The user can't see what's missing.
8. **Generic errors.** “Something went wrong” isn't recovery.
9. **Destructive cancel.** “Cancel” must not delete the cart without asking.
10. **Too many primary buttons.** Hick's law at the worst moment.

## Exercise — 45 min

1. Audit the naive checkout against all ten heuristics. For each violation, write
   the heuristic number, the user's expectation, and the smallest fix.
2. Rank the violations by **cost to the user**, not by how easy they are to fix.
3. Rebuild the top three: show the full total early, add a progress indicator, and
   replace the error handling with a summary + inline messages.
4. Add one piece of error prevention: constrain an input, default a value, or
   remove a field.
5. Test the flow with only the keyboard and with the screen reader. Status and
   errors must be announced.

## Self-check rubric

- [ ] The user can always see the current step and the full total.
- [ ] Each step has exactly one primary action.
- [ ] Every field has a visible label and a reason to exist.
- [ ] Errors name the field, the problem, and the fix.
- [ ] Back and exit are available and non-destructive.
- [ ] No pre-checked paid extras, no fake urgency.
- [ ] The confirmation says what happens next.

## Go deeper

- Jakob Nielsen — “10 Usability Heuristics for User Interface Design” (NN/g).
- *Don't Make Me Think* — Steve Krug. The chapter on checkout is short and exact.
- Baymard Institute — checkout usability research; the largest public body of
  evidence on this exact screen.
- *Laws of UX* — Jon Yablonski, for Fitts, Hick, Jakob, and Miller in practice.
