Context engineering so far:
From prompts to agents that manage their own context

The state of the art in memory today:
CLAUDE.md, skills, and the memory directory an agent manages itself

Dreaming up the path to continual learning:
Consolidating memory between sessions, out of band.


Intelligence aloe doesn't compound
    - Cold start
    - Domain-specific
    - No Compounding


How agent memory evolved 
CLAUDE.md(Single file memory) ->memory tool(Memory as a tool) ->skills(procedural memory)->memory(files read and written by agents)


/memory
    notes/
    deploy.md
    team-rules.md

The lessons so far
Format -> Reading-> Writing

Scaling memory to many, long-running agents in production
    Concurrent writes
    Lost attribution
    Stale & mixed scopes

Scaling to production
---
Versioning & concurrency

    Versioning
        Every write is attributed to an author, a session, a time -full history to inspect and roll back
    Concurrency
        A content-hash precondition before each write- living in the harness , not inn model

Built for multi-agent systems
    Permissioning:
        Read-only access to shared org knowledge; read-write to an agent's own working memory
    Portability:
        It's just files, with a standalone API on top - memory goes where you go

What teams see with memory
    97% fewer first-pass errors
    30% faster verification
    Focus on the product

Bottleneck - memory over time
---
In-band memory reaches its limits

    split focus
    patterns obfuscated
    Memories go stale


## The Resolution
A second-order process

Introuducing Dreaming
    A batch process that runs out of band - with a single objective of curating memory.

How dreaming works
    Transcripts from agent's daily sessions
    Dreaming (Periodic batch process)
    Updated memory state
    Next day's agent sessions are automatically more intelligent

Three takeaways:
    Do the simple thing
        A good CLAUDE.md, well-defined skills, and agent-written memory already get you a long way.
    Design for many, long running agents
        Proudctionising to a fleet?
        Permissioning, versioning, concurrency, and portability.
    Add dreaming to consolidate memory out of band
        Consolidate and curate memory out of band- verify, organise, enrich between sessions.