One Course have several Lessions,and the lessions can have video or Rich Text Content.

```mermaid
flowchart TD
    A[Start] --> B{Is it working?}
    B -- Yes --> C[Great!]
    B -- No --> D[Debug code]
    D --> B
```

```mermaid
sequenceDiagram
    participant User
    participant Server
    User->>Server: Request Data
    Server-->>User: Return JSON
```

# Video Title: [Insert Video Name]

## Beat List

1. **[Setup]** Environment & Starter Repo
   - **Beat Description:** Open the starter repository, verify Node/pnpm versions, and show the initial folder structure.

2. **[Definition]** Core Concept Overview
   - **Beat Description:** Explain what the problem is and why the standard approach falls short using a quick diagram.

3. **[Walkthrough]** Implementing the Solution
   - **Beat Description:** Live-code the primary function step by step, highlighting type inference along the way.

4. **[Quest]** Learner Exercise
   - **Beat Description:** Prompt the viewer to pause the video and refactor the second handler on their own.

5. **[Reaction]** Reviewing the Output
   - **Beat Description:** Run the test suite, inspect the edge cases, and summarize key takeaways.
