

### 1. Baseline Scope from [plan.md](file:///home/subash/Projects/tutorials/learn/migration_plan/plan.md)
Your evaluation needs to satisfy these anchors:
* **Scale & Delivery:** ~2.1M assets, ~50 TB stored, **~35 TB/month images**, and **~890 TB/month video across ~350M requests** (replacing Adobe AEM Assets / Scene7 / Dynamic Media).
* **Ecosystem:** **40+ downstream integrations** (OMS, POS, Commerce Cloud, Email Marketing, etc.) and upstream ingestion from **ShotFlow Studio (30–40% of volume)**, manual campaign uploads, and **line art / 3D imagery**.
* **AI, Governance & Analytics:** Auto-tagging/classification, color/quality inconsistency checks, **athlete rights & usage compliance**, **rapid takedown workflows**, campaign-linked asset performance, and **MCP-based metrics/automation**.
* **Timeline & Budget:** Phased ~6-month migration ahead of the **April 2028** Adobe renewal; initial **ROM estimate due Dec 18–20**; Stage Gates 1–2 before April, Stage Gate 3 by August; **~\$500K/yr licensing savings** target and **\$200K–\$1M** implementation estimate.

---

### 2. How Aprimo Maps to Your Requirements

#### A. Enterprise DAM, Governance & Rights Management *(Strongest Fit)*
* **Metadata, Taxonomy & Complex Assets:** Aprimo supports deep hierarchical metadata schemas, automated ingestion enrichment, and governance frameworks for **3D models, CGI renderings, and AI-assisted assets**—fitting your line art/3D and ShotFlow-enriched product catalog needs.
* **Athlete Rights, Usage Compliance & Rapid Takedown:** Aprimo has native Digital Rights Management (DRM) with runtime policy enforcement (not just repository-level flags): automated license/expiration tracking, territory/channel restrictions, download agreements, forensic watermarking, and event/webhook-driven unpublishing. For strict post-distribution rights enforcement across external channels, enterprises also sometimes pair Aprimo with specialized rights partners (e.g., FADEL).
* **Color & Brand Quality:** Aprimo's AI brand compliance capabilities scan assets for brand-guideline violations (such as off-brand colors or missing disclosures) and route flagged items into review workflows automatically.

#### B. AI Capabilities & MCP Support *(Strong Alignment)*
* **Core AI & Assistant:** Provides AI auto-tagging/classification, AI-generated/modified asset detection, natural-language smart search, and **Compass** (Aprimo's context-aware AI assistant for workflow guidance).
* **Smart Transform:** Supports AI-driven variant generation (resizing, background changes, object removal, localization) linked back to the master source asset.
* **MCP Server (`Model Context Protocol`):** Aprimo offers a native **MCP Server** that exposes DAM search, metadata/compliance checks, and work-item capabilities as callable tools for external AI agents (e.g., Microsoft Copilot Studio or custom agents). *Note:* Aprimo typically gates MCP Server access under its **AI Elite** tier/add-on.
* **Analytics:** Tracks asset reuse, time-to-adoption, search trends, and lifecycle/compliance status across channels and regions.

#### C. Dynamic Media, CDN & Scene7 Replacement *(Needs Deep Technical Validation)*
* **Intelligent Media Delivery:** Aprimo provides CDN-backed on-the-fly transformations (resizing, cropping, WebP/AVIF format shifting) and adaptive bitrate video streaming (HLS/DASH) so you can "publish once, adapt everywhere."
* **Key Watch-Out vs. Scene7 & Cloudinary/Amplience:**
  * Your **890 TB/month video + 350M requests/month** bandwidth profile is massive. In Aprimo (unlike pure-play media delivery platforms like Cloudinary), CDN egress/transformation volume and interactive Scene7-style viewers (e.g., 360-spin sets, complex zoom/image sets) can drive architecture complexity and overage costs.
  * **URL Redirection:** Migrating off Scene7 dynamic URL parameters (`?wid=...`, presets, image sets) requires an explicit edge/CDN URL-rewriting layer or redirect mapping so your 40+ downstream consumers (POS, OMS, Commerce Cloud, email) do not break during a phased rollout.

#### D. Integrations & Ingestion *(40+ Systems + ShotFlow)*
* **APIs & Connectors:** Aprimo provides REST APIs, an OpenAPI spec, webhooks, and iPaaS/middleware support (e.g., OneTeg, CI Hub for Adobe Creative Cloud/M365).
* **ShotFlow Pipeline:** ShotFlow typically sits upstream for studio sample/shoot management and pushes approved assets + SKU/talent/campaign metadata into Aprimo via API/connector automation. Verify whether a pre-built connector or custom middleware is required for your specific ShotFlow schema.

#### E. Commercial & Cost Structure
* **Pricing Model:** Aprimo uses custom enterprise quotes, often structured around **unlimited users** on the core DAM while pricing modules separately (e.g., Planning/MRM, Spend, **AI Elite**, storage, and CDN bandwidth/delivery tiers).
* **ROM Reality Check:** Public enterprise benchmarks show median contracts around **\$50K/yr** and large enterprise deployments scaling from **\$100K–\$250K+/yr**—though **50 TB storage + ~925 TB/month combined CDN egress (35 TB image + 890 TB video)** will heavily influence your quote. Make sure CDN bandwidth and AI Elite licensing are included in the quote so you can accurately validate the **\$500K/yr savings** target against Adobe.

---

### 3. Positioning Aprimo vs. Your Colleagues' Vendors
Use these contrasts when comparing notes across the team:
* **vs. Orange Logic:** Both are heavy enterprise DAM/governance contenders; Aprimo leans into marketing operations/planning + AI governance + native MCP, whereas Orange Logic is often evaluated for ultra-customizable taxonomy and massive media archives.
* **vs. Bynder:** Aprimo is typically stronger for complex enterprise rights governance, compliance workflows, and planning; Bynder emphasizes fast UX/brand-portal adoption.
* **vs. Cloudinary / Amplience:** Cloudinary (and Amplience for commerce content) excels at developer-first dynamic media transformations, Scene7 URL parity, and extreme CDN delivery scale—whereas Aprimo excels at upstream governance, DRM, and marketing ops. *One architecture question to keep open with your team: whether Aprimo handles all 890 TB/mo delivery natively at target cost, or if you pair an enterprise DAM with a dedicated delivery/CDN layer.*

---

### 4. RFI & Dec 18–20 ROM Checklist for Aprimo
Ask Aprimo directly for written specs and ballpark pricing on these items before Dec 18–20:
1. **Bandwidth & Storage ROM:** Provide itemized annual pricing for **2.1M assets, 50 TB storage, 35 TB/mo image delivery, and 890 TB/mo video delivery (350M requests/mo)**—clarifying CDN egress overage rates and whether an external CDN (e.g., Akamai/Cloudflare/Fastly) is supported or included.
2. **Scene7 / Dynamic Media Parity:** Confirm native support for **3D/line-art previews**, spin/image sets, and **edge URL rewriting/redirection** to maintain legacy Scene7 URLs during a 6-month phased migration.
3. **AI Elite & MCP Licensing:** Confirm what is included in base DAM vs. **AI Elite** (specifically **Aprimo MCP Server**, Compass, color/brand compliance scanning, and Smart Transform) and clarify how MCP exposes **campaign performance analytics** back to external agents/BI tools.
4. **Athlete Rights & Rapid Takedown SLA:** Demonstrate how expiration/territory rules propagate to published CDN URLs and 40+ downstream endpoints (cache invalidation latency and automated unpublish webhooks).
5. **ShotFlow & 40+ Integrations:** Confirm existing connectors/accelerators for **ShotFlow**, OMS/POS, Commerce Cloud, and Email platforms, plus estimated professional services effort to stay within your **\$200K–\$1M** migration budget and **6-month** phased timeline.

If you'd like, I can draft an **Aprimo RFI questionnaire** or a **comparison scorecard template** directly in your workspace so you and your colleagues can score all five vendors side by side.