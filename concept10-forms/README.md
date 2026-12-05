# 10 · Forms

> Every field is a cost. The best form design is subtraction.

## Why this matters

A form is the highest-friction surface in most products. Users tolerate it only
because they want the thing on the other side. Each unnecessary field adds
abandonment, and each unclear error adds support tickets.

The two most common failures are structural, not visual:

1. **Asking for things you don't need.** "Phone number" with no explanation.
2. **Hiding the label in the placeholder.** The label disappears the moment typing
   starts, exactly when the user needs it.

## The principle

**Ask for less, label visibly, and validate late and specifically.**

- **Less:** question every field. Can you infer it? Ask later? Make it optional?
- **Visible labels:** above the field, always present, programmatically linked.
- **Late validation:** on blur and on submit — not on every keystroke.
- **Specific errors:** say what's wrong and how to fix it, next to the field.

### Label, placeholder, helper

| Element | Job | Never use it for |
| --- | --- | --- |
| **Label** | Name the field, permanently | — |
| **Placeholder** | Show format or an example | The label |
| **Helper text** | Explain constraints before typing | Error messages |
| **Error text** | Explain what failed and how to fix it | General instructions |

A good pattern:

```
Work email
you@company.com                    ← placeholder: example only
We'll send the invoice here.       ← helper: why we ask
[ input ]
```

### Required vs optional

Mark the **minority**. If 8 of 10 fields are required, mark the 2 optional ones
as "(optional)" — don't sprinkle ten asterisks.

### Validation timing

| Moment | Rule |
| --- | --- |
| While typing | Clear an existing error; don't raise a new one |
| On blur | Validate that field, show its error |
| On submit | Validate all, focus the first invalid field |
| On success | Confirm clearly; don't silently reset |

Errors must **never clear the user's input**, and must be announced to screen
readers (`aria-invalid`, `aria-describedby`, `role="alert"` on the message).

### Layout

- **One column.** Multi-column forms increase skipped fields and misreads. The
  exception is tightly related short fields (city / state / ZIP).
- **Field width should hint at content length.** A ZIP code doesn't need 600px.
- **Group related fields** with `fieldset` + `legend` (radios, addresses).
- **Input types matter on mobile:** `type="email"`, `type="tel"`, `type="url"`,
  `inputmode="numeric"` for codes.
- **Autocomplete:** `autocomplete="email"`, `"name"`, `"one-time-code"`. This is a
  large, invisible usability win.

### Passwords

- Allow paste and password managers.
- Show the requirements **before** typing, not as a rejection afterwards.
- Offer a show/hide toggle (it's not a security hole; it's a usability feature).
- Don't cap length silently. Don't block special characters.

## Anatomy of a signup form

1. **Heading** — one line, states the benefit.
2. **Field group** — one column, `space-y-5`.
3. **Label** — `text-sm font-medium`, above the input, `for` matches `id`.
4. **Input** — 44px tall, `px-3 py-2.5`, border, radius, focus ring.
5. **Helper text** — `text-sm text-neutral-500`, below.
6. **Error** — red text + red border, icon, `role="alert"`.
7. **Submit** — primary, full width on mobile, disabled only with a visible reason.
8. **Trust line** — "No card required" beats a wall of legal text.

## Tailwind in practice

A field with a visible label, helper, and error wiring:

```html
<div>
  <label for="email" class="block text-sm font-medium text-neutral-900">
    Work email
  </label>

  <input
    id="email"
    name="email"
    type="email"
    autocomplete="email"
    aria-describedby="email-help email-error"
    aria-invalid="true"
    class="mt-1.5 block w-full rounded-lg border border-red-300 bg-white px-3 py-2.5 text-sm
           text-neutral-900 shadow-sm outline-none
           focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
  />

  <p id="email-help" class="mt-1.5 text-sm text-neutral-500">
    We'll send the invoice here.
  </p>
  <p id="email-error" role="alert" class="mt-1.5 text-sm font-medium text-red-600">
    That address is missing an @. Try name@company.com.
  </p>
</div>
```

Short fields get short boxes:

```html
<input class="w-24 ..." inputmode="numeric" autocomplete="postal-code" />
```

## Naive vs refined

| Decision | Naive | Refined |
| --- | --- | --- |
| Labels | Placeholder only | Visible, above, linked with `for`/`id` |
| Field count | 8 | 4 (2 required, 1 optional, 1 derived) |
| Layout | 3 columns | One column |
| Validation | Red border on every keystroke | On blur + submit, specific copy |
| Error copy | "Invalid input" | "That address is missing an @…" |
| Required | Asterisk on all 8 | None required except email + password |
| Submit | Disabled, no explanation | Enabled; validates on submit |
| Input types | All `type="text"` | `email`, `password`, `autocomplete` set |

**The cost of refined:** fewer fields means some data arrives later (or via
enrichment), and inline validation takes more code than a server-side error dump.
Both are worth it; the form is the product for those 40 seconds.

## Common mistakes

1. **Placeholder as label.** It vanishes on focus and fails screen readers.
2. **Validating on every keystroke.** The field is "wrong" before it's finished.
3. **Generic errors.** "Invalid input" tells the user nothing.
4. **Clearing input on error.** Never.
5. **Disabled submit with no reason.** The user can't tell what's missing.
6. **Multi-column everything.** Increases skipping and reading errors.
7. **Asterisks everywhere.** Mark the minority instead.
8. **Blocking paste.** Breaks password managers and angers everyone.

## Exercise — 45 min

**Part A (15 min).** List every field in the naive form and answer: is it
required? Can it be inferred, deferred, or removed? Cut it from 8 to 4.

**Part B (30 min).** Rebuild the form:
- Visible labels, one column, 44px inputs.
- Email validates on blur only; error copy names the fix.
- Password requirements shown before typing.
- Submit stays enabled; on submit, focus the first invalid field.

Then navigate the whole form with the keyboard and a screen reader (or the
accessibility inspector). Every field must announce its label and error.

## Self-check rubric

- [ ] Every input has a visible `<label>` linked by `for`/`id`.
- [ ] Errors appear on blur/submit, not on first keystroke.
- [ ] Error copy says what's wrong and how to fix it.
- [ ] Inputs are at least 44px tall and full-width on mobile.
- [ ] Tab order is logical and focus is always visible.

## Go deeper

- GOV.UK Design System — Text input, Error message, and Error summary patterns.
  The most rigorously tested form guidance available.
- *Forms that Work* — Caroline Jarrett & Gerry Gaffney.
