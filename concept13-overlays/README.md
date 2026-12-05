# 13 · Overlays

> An overlay is a context switch the user didn't ask for. Earn it.

## Why this matters

Modals, drawers, popovers, and toasts are the most overused patterns in
interface design. They're easy to add and expensive to get wrong: a modal that
traps focus badly makes the app unusable with a keyboard; a toast that carries a
decision disappears before the user can act; a confirm dialog with "OK / Cancel"
tells nobody what will happen.

The rule is simple: **use the least disruptive layer that solves the problem,
and always provide an exit.**

## The principle

**Pick the smallest surface that matches the job, then handle focus, dismissal,
and motion.**

### Choosing the surface

| Surface | Use for | Examples |
| --- | --- | --- |
| **Inline** | Anything that fits in the flow | Inline edit, expanding row |
| **Popover** | Lightweight, contextual choices | Menus, filters, date picker |
| **Drawer** | Detail or forms that need context | Record preview, filters panel |
| **Modal** | A decision that must block progress | Destructive confirm, payment |
| **Toast** | Non-blocking status after an action | "Invoice sent", with Undo |
| **Full page** | Complex, multi-step tasks | Onboarding, checkout |

If you're reaching for a modal, first ask whether a drawer or an inline pattern
would do. If you're reaching for a toast to deliver a *decision*, use a dialog
instead.

### Modal rules

A modal must:

1. **Trap focus** while open.
2. **Move focus in** — to the first sensible control, never the destructive one.
3. **Close on Escape** and on scrim click (unless the action is destructive and
   in progress).
4. **Restore focus** to the trigger on close.
5. **Be labeled** — `aria-labelledby` pointing at the title, `aria-describedby`
   for the body.
6. **Lock background scroll.**
7. **Not stack.** One modal, maximum. A modal on a modal is a design smell.

Use the native `<dialog>` element with `showModal()`. It gives you focus
containment, Escape handling, and an inert background for free.

### Destructive confirmation

- **Name the object:** "Delete invoice #1042?"
- **State the consequence:** "This removes the payment history too."
- **Use the verb as the button label:** "Delete invoice", not "OK".
- **Focus the safe option** (Cancel) when the dialog opens.
- **Offer undo** when the action isn't truly irreversible. A toast with Undo is
  often better than a confirm dialog at all.

### Motion

- 150–250ms, ease-out on enter, ease-in on exit.
- Animate opacity plus a small transform (scale 0.98→1, or 8px translate).
- Respect `prefers-reduced-motion`: fade only, or no animation.
- Never animate longer than the user's patience for the action.

## Anatomy of a dialog

1. **Scrim** — dark, semi-transparent, `backdrop:bg-neutral-900/40`.
2. **Panel** — max-width ~28rem, centered, radius, shadow.
3. **Title** — the decision, specific.
4. **Body** — consequence, in one or two sentences.
5. **Actions** — cancel first (safe), destructive last (committed).
6. **Close affordance** — an X only if the dialog isn't a hard confirm.
7. **Focus ring** — visible on every control.

## Tailwind in practice

A native dialog with a safe default:

```html
<dialog
  id="confirm"
  class="w-[calc(100%-2rem)] max-w-md rounded-2xl border border-neutral-200 p-0
         backdrop:bg-neutral-900/40 backdrop:backdrop-blur-sm"
  aria-labelledby="confirm-title"
  aria-describedby="confirm-body"
>
  <form method="dialog" class="p-6">
    <h2 id="confirm-title" class="text-lg font-semibold">Delete invoice #1042?</h2>
    <p id="confirm-body" class="mt-2 text-sm text-neutral-600">
      This removes the invoice and its payment history. This can't be undone.
    </p>
    <div class="mt-6 flex justify-end gap-2">
      <button value="cancel" class="rounded-lg border px-4 py-2 text-sm font-semibold">
        Cancel
      </button>
      <button value="confirm" class="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">
        Delete invoice
      </button>
    </div>
  </form>
</dialog>
```

```js
const dialog = document.getElementById("confirm");
dialog.showModal();
dialog.querySelector('[value="cancel"]').focus(); // safe default
```

A toast with an action:

```html
<div role="status" class="fixed bottom-4 right-4 flex items-center gap-3 rounded-lg bg-neutral-900 px-4 py-3 text-sm text-white shadow-lg">
  Invoice deleted
  <button class="font-semibold underline">Undo</button>
</div>
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Surface | Modal for everything | Modal only for the destructive decision |
| Scrim | Too light to separate layers | Dark + blur, clearly modal |
| Actions | "OK" / "Cancel" | "Delete invoice" / "Cancel" |
| Focus | Stays behind the overlay | Moves to Cancel, trapped, restored |
| Dismissal | No close, no Escape | Escape, scrim click, explicit cancel |
| Feedback | Nothing after confirm | Toast with Undo |
| Stacking | Two modals | One layer at a time |

**The cost of refined:** focus management and scroll locking are real code, and
toasts need a queue so they don't collide. That's the price of not breaking
keyboard users.

## Common mistakes

1. **Modal for non-blocking content.** Use a drawer or inline.
2. **No Escape / no close.** Traps users.
3. **Focus left behind the dialog.** Screen readers read the page, not the modal.
4. **Focus lands on the destructive button.** Enter = disaster.
5. **"OK" / "Cancel".** Ambiguous.
6. **Toast for an error that needs action.** It disappears.
7. **Stacked modals.** Nobody knows which layer they're in.
8. **No focus restore.** After closing, the user is back at the top of the page.

## Exercise — 45 min

1. Open the refined demo and delete the invoice with the keyboard only:
   Tab to the trigger, Enter, Tab to Cancel, Escape. Note where focus returns.
2. Rebuild the naive modal using `<dialog>` and `showModal()`.
3. Replace "OK / Cancel" with a consequence-naming pair. Focus Cancel on open.
4. Add a toast with Undo after confirmation. Undo must restore the invoice.
5. Test with `prefers-reduced-motion: reduce`. The dialog must not animate.

## Self-check rubric

- [ ] The dialog is labeled and described for screen readers.
- [ ] Focus moves in, stays trapped, and returns to the trigger.
- [ ] Escape and scrim click both close it.
- [ ] The destructive button is not the default focus.
- [ ] Feedback after the action is non-blocking and has an exit (Undo or dismiss).

## Go deeper

- ARIA Authoring Practices — Dialog (Modal) pattern.
- MDN — `<dialog>` element and `showModal()`.
- Nielsen Norman Group — "Modal & Nonmodal Dialogs: When (& When Not) to Use Them."
