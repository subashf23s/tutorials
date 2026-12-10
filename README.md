# Tutorials

A collection of self-contained, code-first tutorials. Each topic lives in its own
folder with its own dependencies, build step, and entry point. The [`ai/`](./ai/)
folder is the exception: a project-gated learning plan with no build step.

| Folder | Topic | Start here |
| --- | --- | --- |
| [`frontend-ui-ux/`](./frontend-ui-ux/) | UI/UX design in plain HTML + Tailwind CSS | [`frontend-ui-ux/index.html`](./frontend-ui-ux/index.html) |
| [`animations/`](./animations/) | CSS animation lab: hero, hover, scroll, transitions, text/SVG, performance | [`animations/index.html`](./animations/index.html) |
| [`dsa/`](./dsa/) | Data structures & algorithms lab: 42 chapters (12 live), TypeScript, counted operations | [`dsa/index.html`](./dsa/index.html) |
| [`ai/`](./ai/) | AI engineering track: Python for AI, RAG, evals, agents/MCP, fine-tuning, capstone | [`ai/plan.md`](./ai/plan.md) |
| `system-design/` | System design *(planned)* | — |

## Layout

```
.
├── README.md               # this index
├── .gitignore              # shared ignore rules
├── frontend-ui-ux/         # one topic = one folder
│   ├── README.md
│   ├── plan.md
│   ├── index.html          # course map
│   ├── package.json
│   ├── src/input.css
│   ├── dist/               # generated, gitignored
│   └── concept01-vocabulary/ … concept24-case-study/
├── animations/             # second topic, same shape
│   ├── README.md
│   ├── index.html          # lab index
│   ├── package.json
│   ├── src/input.css       # tokens + shared keyframes
│   ├── dist/               # generated, gitignored
│   └── 01-hero-landing/ … 06-performance/
├── dsa/                    # 42-chapter DSA lab
│   ├── README.md
│   ├── plan.md
│   ├── index.html          # course map
│   ├── package.json
│   ├── src/                # reference implementations + site shell
│   ├── ch01-complexity-and-cost-models/ … ch12-balanced-trees/
│   ├── exercises/          # TODO stubs
│   ├── solutions/          # answer keys
│   └── tests/              # Vitest suites + meta guards
└── ai/                     # AI engineering track (plan, not a runnable lab)
    ├── README.md
    ├── plan.md             # phases, gate contract, skills matrix, stack
    ├── resources.md        # curated reading, phase by phase
    ├── log/                # one build log per gate
    └── projects/           # P0–P8 specs + capstone spec
```

## Running a tutorial

Each topic folder is independent. For the UI/UX course:

```bash
cd frontend-ui-ux
npm install
npm run dev      # rebuild styles on save
npm run serve    # http://localhost:3000 in a second terminal
```

For the animation lab:

```bash
cd animations
npm install
npm run dev      # rebuild styles on save
npm run serve    # http://localhost:3001 in a second terminal
```

For the DSA lab:

```bash
cd dsa
npm install
npm run dev      # http://localhost:3002
npm test         # reference implementations
```

Or build once and open the HTML files directly:

```bash
cd frontend-ui-ux && npm run build
cd animations && npm run build
cd dsa && npm run build
```

## Adding a tutorial

1. Create a folder at the repo root with a short slug: `dsa/`, `system-design/`.
2. Add its own `README.md` with setup instructions and an `index.html` (or app
   entry) so the topic is browsable on its own.
3. Keep its dependencies local — its own `package.json`, build output, and
   scripts. No imports across topic folders.
4. Add one row to the table above.
