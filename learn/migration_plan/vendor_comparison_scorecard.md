# DAM Vendor Comparison Scorecard Template

Aligned to [plan.md](file:///home/subash/Projects/tutorials/learn/migration_plan/plan.md) for evaluating **Orange Logic**, **Bynder**, **Aprimo**, **Cloudinary**, and **Amplience** ahead of the **Dec 18–20 ROM**, **Stage Gates 1–2 (before April)**, **Stage Gate 3 (by August)**, and **April 2028** Adobe renewal.

---

## 1. Scoring Rubric & Instructions

Rate each criterion from **1 to 5** based on RFI/RFP responses, live demos, and technical validation:

| Score | Rating | Definition |
| :---: | :--- | :--- |
| **5** | **Exceeds** | Native, enterprise-proven capability at our scale (2.1M+ assets, ~925 TB/mo delivery) with minimal customization. |
| **4** | **Meets Fully** | Native support that meets requirements out-of-the-box or via standard configuration. |
| **3** | **Meets Partially** | Requires middleware, partner add-ons, or moderate custom development to meet requirements. |
| **2** | **Weak Fit** | Significant gaps, unproven at our volume, or relies on unverified roadmap items. |
| **1** | **Does Not Meet** | Missing capability or unacceptable cost/architectural friction. |

**Mandatory Gates (Pass / Fail):** Any vendor failing a **Must-Have** requirement (e.g., ability to support ~890 TB/mo video delivery, Scene7 URL redirection strategy, or rapid rights takedown) must document an approved workaround (such as a hybrid DAM + external CDN/delivery architecture) to advance to RFP.

---

## 2. Weighted Executive Summary

*Multiply each category's average score (1–5) by its weight to calculate the weighted total (max 5.00).*

| Category | Weight | Orange Logic | Bynder | Aprimo | Cloudinary | Amplience |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| 1. Core DAM, Metadata & 3D/Asset Support | 15% | | | | | |
| 2. Dynamic Media, CDN Scale & Scene7 Parity | 20% | | | | | |
| 3. Integrations, ShotFlow & Extensibility | 15% | | | | | |
| 4. AI, Quality Checks, Analytics & MCP | 20% | | | | | |
| 5. Rights, Governance & Rapid Takedown | 10% | | | | | |
| 6. Migration Feasibility & 6-Mo Timeline | 10% | | | | | |
| 7. Commercial Fit & \$500K/yr Savings Target | 10% | | | | | |
| **Weighted Total (Max 5.00)** | **100%** | | | | | |

---

## 3. Detailed Evaluation Criteria

### Category 1: Core DAM, Metadata & 3D/Asset Support (15%)

| ID | Requirement | Priority | Orange Logic | Bynder | Aprimo | Cloudinary | Amplience | Key Evidence / Notes |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 1.1 | Scale to **2.1M+ assets** and **50 TB+** repository without search/UI degradation | Must-Have | | | | | | |
| 1.2 | Flexible hierarchical **metadata & taxonomy** mapping from AEM Assets | Must-Have | | | | | | |
| 1.3 | Support for **virtual product assets (line art, 3D imagery, CGI)** previews & versioning | High | | | | | | |
| 1.4 | Manual campaign upload UX, approval workflows & multi-team governance | High | | | | | | |

### Category 2: Dynamic Media, CDN Scale & Scene7 Parity (20%)

| ID | Requirement | Priority | Orange Logic | Bynder | Aprimo | Cloudinary | Amplience | Key Evidence / Notes |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 2.1 | Image delivery scale (**~35 TB/mo**) with real-time resize, crop, WebP/AVIF transforms | Must-Have | | | | | | |
| 2.2 | Video delivery scale (**~890 TB/mo across ~350M requests**), adaptive bitrate (HLS/DASH) | Must-Have | | | | | | |
| 2.3 | **URL & CDN redirection strategy** to preserve legacy Scene7 links during phased rollout | Must-Have | | | | | | |
| 2.4 | Parity for Scene7 dynamic presets, smart cropping, zoom/spin viewers & image sets | High | | | | | | |
| 2.5 | Support for bring-your-own-CDN or hybrid delivery architecture (if needed) | Medium | | | | | | |

### Category 3: Integrations, ShotFlow & Extensibility (15%)

| ID | Requirement | Priority | Orange Logic | Bynder | Aprimo | Cloudinary | Amplience | Key Evidence / Notes |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 3.1 | **ShotFlow Studio** ingestion integration (30–40% of volume) with automated metadata mapping | Must-Have | | | | | | |
| 3.2 | Modern REST/GraphQL APIs, OpenAPI specs, SDKs & event webhooks for **40+ integrations** | Must-Have | | | | | | |
| 3.3 | Pre-built connectors / patterns for **OMS, POS, Commerce Cloud, Email Marketing** | High | | | | | | |
| 3.4 | Creative/productivity tooling connectors (Adobe Creative Cloud, M365, etc.) | Medium | | | | | | |

### Category 4: AI, Quality Checks, Analytics & MCP (20%)

| ID | Requirement | Priority | Orange Logic | Bynder | Aprimo | Cloudinary | Amplience | Key Evidence / Notes |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 4.1 | Automated image recognition, classification & AI auto-tagging | Must-Have | | | | | | |
| 4.2 | Automated detection of **color inconsistencies** and content quality issues | High | | | | | | |
| 4.3 | **Campaign performance analytics** linked directly to individual assets (reduced manual reporting) | High | | | | | | |
| 4.4 | **MCP (Model Context Protocol)** support for agentic metrics, search & workflow automation | High | | | | | | |
| 4.5 | Credible AI roadmap & pace of innovation (avoiding current Adobe bottlenecks) | High | | | | | | |

### Category 5: Rights, Governance & Rapid Takedown (10%)

| ID | Requirement | Priority | Orange Logic | Bynder | Aprimo | Cloudinary | Amplience | Key Evidence / Notes |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 5.1 | **Athlete rights & usage compliance** tracking (talent, territory, channel, expiration) | Must-Have | | | | | | |
| 5.2 | **Rapid asset takedown** workflow across CDN & 40+ downstream apps (SLA & cache purge) | Must-Have | | | | | | |
| 5.3 | Automated expiration alerts, runtime download/publish blocks & audit trails | High | | | | | | |

### Category 6: Migration Feasibility & 6-Month Timeline (10%)

| ID | Requirement | Priority | Orange Logic | Bynder | Aprimo | Cloudinary | Amplience | Key Evidence / Notes |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 6.1 | Proven AEM / Scene7 **phased migration** tooling (2.1M assets / 50 TB without big-bang cutover) | Must-Have | | | | | | |
| 6.2 | Realistic **~6-month implementation plan** (UAT, 40+ integration cutover, training, governance) | Must-Have | | | | | | |
| 6.3 | Availability of certified implementation partners / SI ecosystem | High | | | | | | |

---

## 4. Commercial & ROM Comparison (Target: Dec 18–20)

*Use this table to normalize vendor quotes on an apples-to-apples basis against the **~\$500K/yr licensing savings** goal and **\$200K–\$1M implementation** budget.*

| Cost Component | Current Adobe Baseline | Orange Logic | Bynder | Aprimo | Cloudinary | Amplience |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Core DAM License (Annual) | | | | | | |
| AI / MCP / Advanced DRM Add-ons (Annual) | | | | | | |
| Storage Cost (**50 TB+**) | | | | | | |
| CDN Egress & Transforms (**~35 TB img + ~890 TB vid / ~350M reqs/mo**) | | | | | | |
| **Total Annual Recurring Cost (ARR)** | | | | | | |
| **Estimated Annual Savings vs. Adobe (Target: ~\$500K)** | *Baseline* | | | | | |
| One-Time Implementation & Migration Services (**Target: \$200K–\$1M**) | *N/A* | | | | | |
| **3-Year Total Cost of Ownership (TCO)** | | | | | | |
| Overage / True-Up Risk (Low / Med / High) | | | | | | |

---

## 5. Architectural & Team Review Notes

* **Single Platform vs. Composable (Hybrid) Check:** If a pure DAM leader (e.g., Aprimo, Orange Logic, Bynder) shows strong governance/DRM/MCP fit but high CDN egress cost on **890 TB/mo video**, or if a media-delivery leader (e.g., Cloudinary, Amplience) excels at **Scene7 parity** but lacks deep **athlete rights/DRM** workflows, capture the hybrid option and combined cost here before Stage Gate 1.
* **Colleague Track Ownership:**
  * Orange Logic: ________________________
  * Bynder: ________________________
  * Aprimo: ________________________
  * Cloudinary: ________________________
  * Amplience: ________________________
