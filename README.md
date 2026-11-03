# OAuth Compass 🧭
### *Demolishing the Day-2 Production Wall for AI Agent Builders*

🌐 **Live Production Deployment:** [https://oauth-compass-one.vercel.app](https://oauth-compass-one.vercel.app)

**OAuth Compass** is a production-grade developer platform and integrations intelligence system designed for AI agent engineers, integrations architects, and product leads. It bridges the chasm between instant Day-1 sandbox experimentation and agonizing Day-2 production security audits, scope rejections, and review gates.

---

## Table of Contents
1. [The Developer Problem: The "Day-2 Production Wall"](#1-the-developer-problem-the-day-2-production-wall)
2. [Key Product Decisions & Why They Matter](#2-key-product-decisions--why-they-matter)
3. [Ground-Truth Verification Audit (5 Tested Archetypes)](#3-ground-truth-verification-audit-5-tested-archetypes)
4. [How the Live Investigation Agent Works](#4-how-the-live-investigation-agent-works)
5. [System Architecture & Data Schema](#5-system-architecture--data-schema)
6. [Known Limitations & Next-Step Roadmap](#6-known-limitations--next-step-roadmap)
7. [Local Setup & Deployment Instructions](#7-local-setup--deployment-instructions)

---

## 1. The Developer Problem: The "Day-2 Production Wall"

When a developer sets out to connect an AI agent to a 3rd-party SaaS platform (e.g., Slack, GitHub, Linear, Google Workspace, Shopify), the **Day-1 Sandbox experience** is deceptively fast:
- Sign up for a developer portal in 2 minutes.
- Create an OAuth client and set the redirect URL to `http://localhost:3000/callback`.
- Click authorize, receive an authorization code, and exchange it for a token.
- **Total Day-1 time:** ~5 to 15 minutes.

### The "Day-2 Production Wall"
However, when the developer prepares to ship the AI agent to real production customers, they hit an invisible wall of unexpected compliance hurdles:
- **Broad Scope Trap:** Human users casually approve read/write access for interactive desktop apps. But autonomous AI agents running background cron jobs or event loops trigger intense security flags because they operate unattended without a human present at runtime.
- **Security Audit Mandates:** Requesting restricted mailbox or cloud storage scopes on Google Workspace triggers a mandatory annual **CASA (Cloud Application Security Assessment) Tier 2 / 3 audit** conducted by accredited third-party labs (e.g. Bishop Fox, TAC Security), costing **$500 to $5,000+ per year** and taking **3 to 8 weeks**.
- **Enterprise Org Admin Gates:** An engineer builds a GitHub integration with personal credentials, only to find that enterprise prospective customers have "Third-party application access restrictions" enabled—silently blocking the agent until an Organization Owner approves the app in their admin panel.
- **Automated Review Rejection Bots:** Submitting an app to the Shopify App Store or Slack App Directory fails automated bot checks if mandatory compliance webhooks (e.g. GDPR customer redaction) fail HMAC signature validation, even if the agent is strictly read-only!

OAuth Compass solves this by giving engineers **pre-verified integration playbooks**, a **dynamic Scope Sensitivity Matrix**, and an **automated Agent-as-Preparer engine** that drafts reviewer submission justifications and privacy policy clauses upfront.

---

## 2. Key Product Decisions & Why They Matter

### Decision 1: Scope Sensitivity Matrix over Static Timelines
* **The Insight:** Many integration guides publish static statements like *"Google OAuth approval takes 3 days."* In reality, approval difficulty is not a property of the provider—it is a non-linear function of the requested scopes.
* **The Architecture:** In OAuth Compass, every guide features a dynamic **Scope Sensitivity Matrix** divided into three tiers:
  1. `Read-Only / Basic` (0 days to 2 days; basic domain verification).
  2. `Read & Write (Standard Agent)` (1 to 2 weeks; demo video walkthroughs, granular permission defenses).
  3. `Restricted / Admin` (3 to 8 weeks; paid third-party security audits, vulnerability disclosures).
* **Why it matters:** AI builders can make an informed architectural tradeoff on Day 1: *"Can our agent achieve 90% of its value with read-only scopes, avoiding an 8-week CASA Tier 2 audit?"*

### Decision 2: Epistemic Honesty & Confidence Badges
* **The Insight:** LLMs frequently hallucinate developer console paths, parameter names, and review timelines because developer portal UIs change frequently and parts of the review process reside behind authenticated admin logins.
* **The Architecture:** Every claim, step, and blocker in OAuth Compass is stamped with a strict **Epistemic Confidence Badge**:
  - `Verified via Live Probe`: Confirmed by real HTTP GET requests to RFC 8414 and OIDC `.well-known` endpoints.
  - `Backed by Official Docs`: Sourced directly from current public developer documentation.
  - `Reported by Dev Community`: Battle-tested gotchas reported in engineering forums, Discord servers, and issue trackers.
  - `Unverified / Behind Auth Wall`: Explicitly flags requirements hidden behind internal developer consoles or post-login submission screens.
* **Why it matters:** Engineers immediately know which instructions are mathematically verified facts vs. areas where manual exploration is required.

### Decision 3: Shifting the Agent from "Advisor" to "Preparer"
* **The Insight:** Developer tools often provide high-level advice (*"Make sure you explain why you need scopes"*), leaving the tedious, high-stakes prose drafting to the engineer.
* **The Architecture:** OAuth Compass includes a dedicated **Ready-to-Use Agent Artifacts Panel** with 1-click copyable assets:
  1. **Reviewer Submission Justification Draft:** Tailored prose specifically mapping the agent's intended use case to the minimal necessary scopes.
  2. **Privacy Policy Data Usage Clause:** Legal compliance statements guaranteeing no foundation model training on customer data and TLS 1.3 encryption.
  3. **`.env.example` Template:** Exact environment variable definitions.
  4. **OAuth Endpoints Configuration JSON:** Ready to plug into standard OAuth libraries.
  5. **cURL Token Exchange Test Command:** Executable command to verify token issuance in the terminal.
* **Why it matters:** The AI agent prepares all boilerplate, justifications, and configurations upfront; the human engineer only intervenes where strictly necessary (2FA, auth walls, video capture).

---

## 3. Ground-Truth Verification Audit (5 Tested Archetypes)

The table below summarizes our ground-truth findings from live sandbox testing and official documentation auditing across 5 distinct SaaS archetypes:

| App | Archetype | Sandbox Time | Production Approval Wait | Doc Discrepancy & Verification Finding Discovered |
| :--- | :--- | :--- | :--- | :--- |
| **Linear** | Frictionless Dev-First | 5 Mins | **Instant (0 Days)** | **`actor=app` & Rolling Refresh Tokens:** Linear natively supports `actor=app` so autonomous agent actions are attributed to the bot rather than spoofing human users. Refresh tokens are rolling: exchanging `grant_type=refresh_token` returns both a new access token *and* a new refresh token, invalidating the old one. Reusing an old refresh token returns HTTP 400. |
| **GitHub** | Dual Architecture (OAuth vs App) | 10 Mins | **0 Days (Personal) / 1-3 Days (Org Gate)** | **Enterprise Org Restrictions:** Building a GitHub App provides granular scopes (e.g. `pull_requests:write`) instead of coarse `repo` scopes. However, if a user belongs to an Enterprise Cloud Org with Third-Party Restrictions enabled, an Org Owner must approve the installation out-of-band before the agent can access any repos. |
| **Slack** | Manifest-Driven + Strict Directory Gate | 5 Mins | **2 - 4 Weeks (Directory Review)** | **Manifests vs. The 2FA Reviewer Trap:** Creating a sandbox app via declarative `manifest.json` takes <5 minutes and direct install links work immediately with a warning badge. However, public App Directory submission takes 2-4 weeks and reviewers will immediately reject applications if test credentials require SMS 2FA. |
| **Google Workspace** | Scope-Tiered Security Audit | 15 Mins | **3 - 8 Weeks (CASA Tier 2 Audit)** | **100-User Testing Cap & CASA Tier 2:** Testing status allows adding up to 100 specific test Gmail accounts with an "Unverified App" warning. Graduating to production with restricted scopes (`gmail.modify`, `drive`) triggers an annual CASA Tier 2 third-party lab audit ($500–$5,000+), plus an unlisted YouTube video showing the Client ID in the browser URL bar. |
| **Shopify** | Partner Ecosystem & Mandatory Compliance | 15 Mins | **1 - 2 Weeks (App Store Review)** | **Mandatory GDPR Webhook Landmine:** Shopify uses dynamic per-shop subdomains (`{shop}.myshopify.com`). Even if an AI agent is strictly read-only (`read_products`), Shopify automatically rejects any public app submission that fails to verify HMAC-SHA256 signatures on 3 mandatory GDPR webhooks (`customers/data_request`, `customers/redact`, `shop/redact`). |

---

## 4. How the Live Investigation Agent Works

When an evaluator submits an unfamiliar SaaS app name, domain, and agent use case, the backend runs a multi-phase investigation pipeline:

```mermaid
flowchart TD
    A["User Inputs App Name, Domain & Agent Use Case"] --> B["Phase 1: Live HTTP Probing (4s Timeout)"]
    B --> C["Probe /.well-known/openid-configuration"]
    B --> D["Probe /.well-known/oauth-authorization-server"]
    
    C --> E["Extract Discovered Metadata:<br/>Auth Endpoint, Token Endpoint, Scopes, PKCE"]
    D --> E
    
    E --> F["Phase 2: Live Documentation Scrape"]
    F --> G["Fetch Developer Markdown via Jina Reader (r.jina.ai)"]
    
    G --> H["Phase 3: Grounded Gemini 2.5 Flash Synthesis"]
    H --> I["Google Search Grounding Tool Enabled"]
    I --> J["Epistemic Separation:<br/>Live Probe Facts vs Auth-Gated Uncertainties"]
    
    J --> K["Generate Custom Reviewer Justification & Artifacts"]
    K --> L["Validated OAuthGuide JSON + Telemetry Response"]
    L --> M["Client-Side Persistence (localStorage) & Shareable URL"]
```

### Investigation Pipeline Breakdown:
1. **Phase 1: Live Endpoint Probing (`probeWellKnownEndpoints`)**
   - Normalizes the target domain and executes real HTTP `GET` requests with a 4-second timeout using native Node.js `AbortController`.
   - Probes RFC 8414 (`/.well-known/oauth-authorization-server`) and OpenID Connect Discovery (`/.well-known/openid-configuration`).
   - Extracts real authorization endpoints, token endpoints, supported scopes, and PKCE challenge methods.
2. **Phase 2: Parallelized Live Documentation Retrieval (`fetchDocsViaJina`)**
   - Uses `Promise.any` across candidate developer doc URLs (`https://developer.${domain}`, `https://${domain}/developers`, `https://${domain}/docs`) via Jina Reader (`https://r.jina.ai/...`) with an individual 4-second `AbortController` timeout per URL.
   - Resolves with the fastest responding documentation payload without waiting for sequential timeouts.
3. **Phase 3: Two-Stage Gemini 2.5 Flash Synthesis & Reviewer Drafting**
   - **Stage A (Grounded Search):** Calls Gemini API (`gemini-2.5-flash`) with `tools: [{ googleSearch: {} }]` and `temperature: 0.2` without specifying `responseMimeType` to prevent the Gemini API conflict where combining Google Search Grounding with JSON mode throws HTTP 400. Sets `telemetry.geminiGroundingUsed = true`.
   - **Stage B (Strict JSON Retry):** If Stage A returns an error, the system automatically falls back to an immediate retry without `tools` and with `responseMimeType: "application/json"`.
   - **Multi-Part Concatenation:** Concatenates all parts in `content.parts` to handle distributed output chunks returned during grounded search.
   - Enforces epistemic separation: if an approval wait time or form layout is not publicly documented, it must be labeled `Unverified / Behind Auth Wall` and documented in `whatRemainsUncertain`.
   - Generates tailored reviewer justifications and privacy policy clauses specifically defending the agent's minimal scope set.
4. **Phase 4: Resilient Fallback Engine**
   - If `GEMINI_API_KEY` is absent or both Gemini stages fail, the system runs the real live HTTP probes, logs network telemetry, and generates a structured, verified guide from live probe data and established OAuth patterns.
5. **Zero-Database Shareable URL Flow**
   - Custom generated guides are encoded into URL-safe Base64 (`encodeGuidePayload`) with query string resilience (restoring `+` converted to spaces and repairing padding).
   - Opening a shareable link in any browser automatically parses the payload and persists the guide to `localStorage` so the recipient immediately sees the full guide and adds it to their local library.

---

## 5. System Architecture & Data Schema

The project follows a clean Next.js 14 App Router architecture:

```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── investigate/
│   │   │       └── route.ts         # Live RFC 8414 HTTP probe + Gemini Search Grounding
│   │   ├── guides/
│   │   │   └── [slug]/
│   │   │       └── page.tsx         # Interactive Playbook View (Matrix, Artifacts, Audit)
│   │   ├── globals.css              # Dark developer aesthetic Tailwind styles
│   │   ├── layout.tsx               # Root Layout with metadata
│   │   └── page.tsx                 # Home Directory + Hero + Investigator Console
│   ├── components/
│   │   ├── ActorBadge.tsx           # "Agent Prepared" vs "Human Required" badge
│   │   ├── ArtifactsPanel.tsx       # 1-click copyable reviewer justifications & .env
│   │   ├── ConfidenceBadge.tsx      # Epistemic confidence badges (Probe / Docs / Auth Wall)
│   │   ├── DifficultyBadge.tsx      # Easy / Moderate / Hard difficulty indicator
│   │   ├── Footer.tsx               # Global footer
│   │   ├── GuideCard.tsx            # Directory card with Day-1 vs Day-2 comparison
│   │   ├── InvestigatorConsole.tsx  # Live investigation console with 4-step stepper
│   │   └── Navbar.tsx               # Sticky navbar with live RFC 8414 indicator
│   ├── data/
│   │   └── seed-guides.ts           # 5 deeply researched showcase apps (Linear, GitHub, etc.)
│   ├── lib/
│   │   └── guide-utils.ts           # LocalStorage persistence, URL-state encoder, Markdown export
│   └── types/
│       └── oauth-guide.ts           # Strict TypeScript interfaces & schema
```

---

## 6. Known Limitations & Next-Step Roadmap

| Current Limitation | Technical Cause | Next-Step Product Solution |
| :--- | :--- | :--- |
| **Auth-Gated Developer Portals** | Many platforms (e.g. Workday, Salesforce AppExchange, Apple Developer) place application review forms behind paid corporate logins and 2FA. | **Delegated Browser Sessions:** Allow developers to connect an authenticated Playwright/Puppeteer browser session or import a sanitized HAR recording to let the agent inspect post-login submission screens. |
| **Scope Over-Provisioning in Code** | Developers often don't know which exact OAuth scopes their agent's tools actually need until runtime errors occur. | **Static Code Scope Inference:** Analyze the agent's LangChain / LlamaIndex / CrewAI tool definitions or OpenAPI client calls using AST parsing to compute the mathematical minimal scope union. |
| **Dynamic Client Registration (RFC 7591)** | Few SaaS providers expose public RFC 7591 endpoints for automated OAuth client creation. | **Provider CLI Automation:** Provide auto-executing CLI sidecars (e.g. `slack manifest apply`, `shopify app deploy`) directly from the Agent Prepared steps. |

---

## 7. Local Setup & Deployment Instructions

### Prerequisites
- Node.js 18+ (tested on Node v20 and v24)
- npm or yarn

### 1. Clone & Install Dependencies
```bash
git clone <repo-url>
cd oauth-compass
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Add your Gemini API key (supports Gemini 2.5 Flash with Google Search Grounding):
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
> *Note: If `GEMINI_API_KEY` is not provided, the live HTTP endpoint probing engine will still run real live probes against `.well-known` endpoints and return high-fidelity synthesized playbooks with live network telemetry.*

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
npm start
```

---

*OAuth Compass — Built for Lead AI Product Architects & Staff Integrations Engineers.*

