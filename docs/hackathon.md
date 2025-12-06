# Ship Right: 4-Hour Hackathon Implementation Plan

**Target:** Working demo of AI-powered PRD generator with 5-step workflow + optional build phase

**Time Budget:** 4 hours total

---

## 📊 CURRENT STATUS - December 6, 2024

**Latest updates (Dec 6, 2024):**
- Added PRD markdown rendering with GFM, safer download names, copy feedback, and workflow error boundary/reset actions (Hour 4 polish).
- `npm run dev` now runs Next.js + LangGraph; `dev:all` adds Convex only.
- `langgraph:dev` now sources `.venv` so the CLI is available during dev.
- Landing CTA now uses a Next.js `Link` (asChild button) so clicking reliably navigates to `/prd/new` even if client JS is delayed.
- Added NDJSON debug instrumentation on landing CTA render/click (session `debug-session`, runId `pre-fix`) to trace navigation to `/prd/new`.
- Added SSE client instrumentation in `hooks/usePRDWorkflow.ts` (runId `client-pre-fix`) to capture EventSource start/open/message/node_complete/parse errors/onerror.
- Added UI layout/error instrumentation on `/prd/new` (runId `ui-pre-fix`) to debug hero + StepIndicator truncation.
- Added server-side stdout/node counters in `app/api/prd/stream/route.ts` (runId `initial`) to correlate delivered node_complete events.
- Next.js dev server must be launched with full permissions (`required_permissions: ['all']`) to avoid macOS EPERM on `.env.local`.
- /prd/new now auto-creates a Convex project before streaming and passes the projectId into `usePRDWorkflow`, so generated PRDs persist to `prds` and `projects.finalPRD` instead of being dropped.
- Fixed PRD persistence gap: final PRD chunks now trigger Convex `savePRD` and patch `projects.finalPRD`, so generated docs are stored instead of being dropped.
- Aligned `docs/PRD.md` with the current implementation: single-page `/prd/new` wizard, `/api/prd/stream` SSE bridge, 5-node LangGraph path with optional build.
- Simplified `docs/CHANGELOG.md` to concise highlights.

### ✅ COMPLETED (Initialization Phase)

**Infrastructure Setup:**
- ✅ Next.js 15 initialized with TypeScript, Tailwind CSS, App Router
- ✅ shadcn/ui configured with 8 components (button, card, input, textarea, progress, badge, separator, skeleton)
- ✅ Python 3.14 virtual environment with all dependencies installed
  - langgraph 1.0.4
  - google-generativeai 0.8.5
  - anthropic 0.75.0
  - langgraph-cli 0.4.7
  - httpx, python-dotenv
- ✅ Convex database schema created (projects, prds tables)
- ✅ Convex mutations/queries implemented (createProject, updateWorkflowState, savePRD)
- ✅ Environment configuration (.env.example, .env.local)
- ✅ Project structure created:
  - `lib/langgraph/{nodes,tools,prompts}/` directories
  - `app/api/prd/stream/` directory
  - `app/prd/[projectId]/step{1-6}/` directories
  - `app/components/workflow/` directory
- ✅ Configuration files: pyproject.toml, langgraph.json, components.json
- ✅ Basic Next.js pages: layout.tsx, page.tsx, globals.css
- ✅ Updated .gitignore for hybrid Python/Next.js project

**Development Scripts:**
- ✅ package.json with `dev:all` script to run Next.js + Convex + LangGraph Studio concurrently

### ✅ COMPLETED (Backend Implementation)

**LangGraph Backend (Hour 1.3 + Hour 2):**
1. ✅ `lib/langgraph/state.py` - PRDState TypedDict definition (17 fields)
2. ✅ `lib/langgraph/graph.py` - Main workflow graph with 5 nodes
3. ✅ All 5 node implementations working and tested:
   - ✅ `identity.py` - Value proposition generation (Gemini 2.5 Flash)
   - ✅ `features.py` - MVP features + roadmap (Gemini 2.5 Flash)
   - ✅ `architecture.py` - System design + Mermaid diagrams (Gemini 2.5 Flash)
   - ✅ `tech_stack.py` - Technology recommendations (Gemini 2.5 Flash)
   - ✅ `generate_prd.py` - Final PRD compilation (Gemini 2.5 Pro)
4. ✅ End-to-end workflow tested successfully (generated 8,015-char PRD for TaskFlow)
5. ✅ Test scripts created and verified (`test_workflow.py`, `list_models.py`)
6. ✅ **VERIFIED: Full H1+H2 workflow tested Dec 6, 2024** - All nodes execute successfully

### ✅ COMPLETED (Frontend + API Integration)

- Next.js SSE API route `app/api/prd/stream/route.ts` (GET/POST) spawns the Python runner and streams JSON chunks as SSE with abort-safe cleanup
- `usePRDWorkflow` now uses EventSource, normalizes node output to UI state, and optionally persists to Convex
- New wizard at `/prd/new` built with StepIndicator, AgentThinking, and StepForm; includes PRD download/copy actions
- Landing CTA routes directly to `/prd/new` for a fast demo path

### ✅ TEST RESULTS - December 6, 2024

**Automated Test Suite Execution** (see `docs/tests/` for details)

#### Hour 1: Foundation Tests (9/10 PASSED ✅)

| Test | Status | Details |
|------|--------|---------|
| Next.js Dev Server | ⚠️ MANUAL | Requires manual verification |
| TypeScript Configuration | ✅ PASS | No type errors |
| Tailwind CSS Working | ✅ PASS | All 3 directives present |
| shadcn/ui Components | ✅ PASS | All 8 components installed |
| Python Virtual Environment | ✅ PASS | Python 3.14.0 detected |
| Python Dependencies | ✅ PASS | langgraph 1.0.4, gemini 0.8.5, etc. |
| LangGraph Directory Structure | ✅ PASS | All directories with __init__.py |
| PRDState Definition | ✅ PASS | 17 fields properly typed |
| Graph Compilation | ✅ PASS | CompiledStateGraph compiled |
| Graph Has Required Nodes | ✅ PASS | All 5 nodes present |

#### Hour 2: LangGraph Nodes Tests (7/11 PASSED ✅, 4 SKIPPED)

| Test | Status | Details |
|------|--------|---------|
| Identity Node Import | ✅ PASS | Imports successfully |
| Identity Value Proposition | ✅ PASS | Generated 365-char value prop |
| Features Node Import | ✅ PASS | Imports successfully |
| Features MVP + Roadmap | ⚠️ SKIP | Requires full state context |
| Architecture Node Import | ✅ PASS | Imports successfully |
| Architecture Diagram + Models | ⚠️ SKIP | Requires full state context |
| Tech Stack Node Import | ✅ PASS | Imports successfully |
| Tech Stack Recommendations | ⚠️ SKIP | Requires full state context |
| PRD Generation Node Import | ✅ PASS | Imports successfully |
| PRD Complete Document | ⚠️ SKIP | Requires full state context |
| **🌟 Full Workflow E2E** | **✅ PASS** | **17,643-char PRD generated (MealPrep app)** |

**Critical E2E Test Results:**
- ✅ Identity: Value prop generated successfully
- ✅ Features: 6 MVP features + roadmap
- ✅ Architecture: 7 data models + 12 API routes + Mermaid diagram
- ✅ Tech Stack: Next.js 14 selected with justifications
- ✅ PRD Generation: Complete 17,643-character professional PRD

**Verdict:** ✅ **Hours 1 & 2 FULLY FUNCTIONAL** - Backend workflow generates complete PRDs end-to-end

**Test Location:** See `docs/tests/` for full test documentation and commands

### 🔨 READY TO START (Next: Hour 4 - Polish + E2E)

**Hours 1-3 Complete ✅ - Frontend + streaming functional**

**Need to implement next (Priority Order):**
1. ⏳ End-to-end manual run + bug fixes
2. ⏳ Error polish and loading states
3. ⏳ Optional build phase wiring (stretch)

**Latest verification:** `/api/prd/stream` SSE run completes all 5 steps with valid API keys; landing (`/`) and wizard (`/prd/new`) respond 200 during dev.

### 🚧 BLOCKERS

**Action Required:**
1. **Run Convex initialization** (requires user interaction):
   ```bash
   npx convex dev
   ```
   This will populate `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL` in `.env.local`

2. **Add API keys** to `.env.local`:
   - GOOGLE_API_KEY (for Gemini)
   - ANTHROPIC_API_KEY (for optional build phase)
   - E2B_API_KEY (for optional build phase)

### ⏱️ TIME ESTIMATE

**Completed:** Hour 1 + Hour 2 (Backend fully functional)
**Remaining:** ~2 hours for frontend + API integration (Hour 3 + Hour 4)

---

## 🎯 Scope Reduction for 4 Hours

### ✅ IN SCOPE (Must Ship)
- Landing page with "Start" button
- 5-step PRD workflow (simplified forms)
- LangGraph orchestration with streaming progress
- Real-time visualization of agent steps
- Final PRD markdown generation + download
- Basic state persistence (in-memory or Convex)

### ⚠️ STRETCH GOALS (If Time Permits)
- E2B + Claude Code build phase (Step 6)
- Mermaid diagram rendering
- Project save/load from Convex

### ❌ SKIP ENTIRELY
- User authentication
- Dashboard with project list
- LangGraph Studio integration
- Production deployment
- Polish/animations beyond basics

---

## 🕐 Hour-by-Hour Breakdown

### Hour 1: Foundation (0:00 - 1:00)

#### ✅ H1.1 - Project Setup (15 min) - COMPLETED
```bash
# Initialize Next.js 15 with TypeScript + Tailwind + shadcn
# Manually created structure due to existing files
# Installed all dependencies including shadcn/ui components
```

**Deliverable:** ✅ Running Next.js app at localhost:3000 (ready when `npm run dev` is executed)

**What was done:**
- Created package.json, tsconfig.json, next.config.ts, tailwind.config.ts
- Set up app/ directory with layout.tsx, page.tsx, globals.css
- Installed shadcn/ui with button, card, input, textarea, progress, badge, separator, skeleton
- Added Convex database integration

#### ✅ H1.2 - Python LangGraph Setup (15 min) - COMPLETED
```bash
# Created Python backend structure
mkdir -p lib/langgraph/nodes lib/langgraph/tools lib/langgraph/prompts
# Installed Python packages
pip install langgraph google-generativeai anthropic langgraph-cli httpx python-dotenv
```

**Deliverable:** ✅ Python package structure ready

**What was done:**
- Created lib/langgraph/{nodes,tools,prompts}/ directories with __init__.py files
- Installed all Python dependencies in .venv
- Created pyproject.toml and langgraph.json configurations

#### ✅ H1.3 - LangGraph State + Graph Shell (30 min) - COMPLETED

**File: `lib/langgraph/state.py`** - ✅ DONE
- Defined `PRDState` TypedDict with 17 fields
- Properly typed with Optional fields for incremental state building
- Includes metadata, all 5 workflow steps, and error handling

**File: `lib/langgraph/graph.py`** - ✅ DONE
- Imported StateGraph from langgraph
- Added all 5 nodes (identity → features → architecture → tech_stack → generate_prd)
- Created linear edge flow from START to END
- Compiled graph and exported as `app`

**Deliverable:** ✅ `python -c "from lib.langgraph.graph import app; print(app)"` works perfectly

---

### Hour 2: LangGraph Nodes (1:00 - 2:00) - ✅ COMPLETED

#### ✅ H2.1 - Identity Node (15 min) - COMPLETED
**File: `lib/langgraph/nodes/identity.py`**
- ✅ Accepts app_name, description, target_users
- ✅ Calls Gemini 2.5 Flash to generate value_prop
- ✅ Returns updated state with error handling
- ✅ Tested: Generated compelling 2-3 sentence value propositions

#### ✅ H2.2 - Features Node (15 min) - COMPLETED
**File: `lib/langgraph/nodes/features.py`**
- ✅ Accepts desired_features list (optional)
- ✅ Calls Gemini 2.5 Flash to prioritize into MVP vs future phases
- ✅ Returns mvp_features array and 3-phase roadmap
- ✅ JSON parsing with markdown code block handling
- ✅ Tested: Generated 6 MVP features + roadmap

#### ✅ H2.3 - Architecture Node (15 min) - COMPLETED
**File: `lib/langgraph/nodes/architecture.py`**
- ✅ Takes features and generates system architecture
- ✅ Generates Mermaid diagram syntax
- ✅ Returns architecture_diagram, data_models, and api_routes
- ✅ Tested: Generated 7 data models + 17 API routes + diagram

#### ✅ H2.4 - Tech Stack + PRD Generation Nodes (15 min) - COMPLETED
**File: `lib/langgraph/nodes/tech_stack.py`**
- ✅ Generates tech stack recommendations (frontend, backend, database, deployment)
- ✅ Provides detailed justification for each choice
- ✅ Tested: Generated complete stack (Next.js 14, PostgreSQL, Prisma, Vercel)

**File: `lib/langgraph/nodes/generate_prd.py`**
- ✅ Compiles all state into comprehensive final_prd markdown
- ✅ Uses Gemini 2.5 Pro for high-quality document generation
- ✅ Creates 10-section professional PRD
- ✅ Tested: Generated 10,589-character PRD document

**Deliverable:** ✅ All 5 nodes callable and tested - Workflow generates complete PRD end-to-end

---

### Hour 3: Frontend + API Integration (2:00 - 3:00) - ✅ COMPLETED

#### ✅ H3.1 - Next.js Streaming API
- Implemented `/api/prd/stream` SSE route (GET/POST) spawning `lib.langgraph.runner` with abort-safe cleanup and JSON chunk streaming

#### ✅ H3.2 - Landing Page
- CTA now routes directly to `/prd/new`; hero copy highlights streaming 5-step flow

#### ✅ H3.3 - PRD Wizard
- New `/prd/new` single-page wizard with StepIndicator, AgentThinking, and StepForm
- EventSource-driven `usePRDWorkflow` hook; shows live outputs per step
- Final PRD panel with download and copy actions
- Cleanup: removed unused desired-features input and tightened SSE stream close handling

---

### Hour 4: Polish + End-to-End (3:00 - 4:00) - IN PROGRESS

#### ⏳ H4.1 - End-to-End QA (20 min)
- Start services, run full flow with real idea, log/fix issues (manual run pending)

#### ✅ H4.2 - UX Polish (15 min)
- Improved loading/error states with spinner button, stream-safe error messaging, retry/start-over controls, and workflow error boundary

#### ✅ H4.3 - PRD Output Polish (10 min)
- PRD now renders as markdown (GFM), download uses app-name PRD filename, copy gives inline confirmation

#### ⏳ H4.4 - Optional Build Phase (15 min)
- Wire optional build step if time allows

**Deliverable:** Complete working demo

---

## 📁 Minimal File Structure

```
ship-right/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing
│   │   ├── layout.tsx                  # Root layout
│   │   ├── globals.css                 # Tailwind base
│   │   └── prd/
│   │       └── new/
│   │           └── page.tsx            # 5-step wizard (single page)
│   ├── components/
│   │   ├── ui/                         # shadcn components
│   │   ├── StepIndicator.tsx
│   │   ├── StepForm.tsx
│   │   └── AgentThinking.tsx
│   └── hooks/
│       └── usePRDWorkflow.ts           # EventSource + state
│
├── lib/
│   └── langgraph/
│       ├── server.py                   # FastAPI server
│       ├── graph.py                    # LangGraph definition
│       ├── state.py                    # PRDState TypedDict
│       └── nodes/
│           ├── identity.py
│           ├── features.py
│           ├── architecture.py
│           ├── tech_stack.py
│           └── generate_prd.py
│
├── .env                                # API keys
├── package.json
├── requirements.txt
└── pyproject.toml
```

---

## 🔑 Critical Path (What MUST Work)

1. **User enters app idea** → Form captures name, description, target users
2. **Click "Analyze"** → Triggers LangGraph workflow
3. **See progress** → UI shows which step is executing
4. **Review each step** → See AI-generated outputs (features, architecture, etc.)
5. **Get PRD** → Final markdown document generated and downloadable

**If any of these break, demo fails.**

---

## 🛡️ Risk Mitigation

| Risk | Mitigation |
|------|------------|
| LangGraph complexity | Use simple linear graph, no conditionals |
| Streaming issues | Have fallback to polling endpoint |
| Gemini rate limits | Cache responses for same inputs during demo |
| Python/Node integration | Use simple HTTP, no complex IPC |
| Time overrun on UI | Use unstyled shadcn defaults |

---

## 🎬 Demo Script (2 min)

1. **"Here's Ship Right - helps founders create PRDs instantly"** (5s)
2. **Enter app idea:** "TaskFlow - a Kanban board for freelancers" (10s)
3. **Watch Step 1:** Identity analysis streams in real-time (20s)
4. **Watch Steps 2-4:** Fast-forward through features, architecture, tech stack (30s)
5. **Step 5:** PRD generates, scroll through full document (30s)
6. **Click Download:** "And you've got a production-ready PRD in under 3 minutes" (10s)
7. **Show code structure:** "Powered by LangGraph for agent orchestration" (15s)

---

## 📋 Pre-Hackathon Checklist

- [ ] Gemini API key ready (free tier sufficient)
- [ ] Node.js 18+ installed
- [ ] Python 3.11+ installed  
- [ ] VSCode with Python + TypeScript extensions
- [ ] This plan printed/accessible
- [ ] Sample app ideas ready for testing:
  - "TaskFlow - Kanban for freelancers"
  - "MealPrep - AI meal planning app"
  - "PetWalk - dog walking marketplace"

---

## 🚀 Let's Ship It!

**Remember:** A working demo beats a perfect plan. If something breaks, simplify. If time runs out, cut features. Ship > perfect.

---

## 📍 IMMEDIATE NEXT STEPS (Start Here)

### Step 1: Initialize Convex ⚡
```bash
npx convex dev
```
This will:
- Prompt you to log in/create Convex account
- Create a new deployment
- Auto-populate `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL` in `.env.local`
- Generate `convex/_generated/` directory
- Start Convex dev server (keep it running)

### Step 2: Verify Setup ✓
```bash
# In a new terminal, test Next.js
npm run dev

# Visit http://localhost:3000 - you should see the landing page
```

### Step 3: Implement Core LangGraph Files 🔨
**Priority order (follow Hour 1, H1.3):**

1. **`lib/langgraph/state.py`** (5 min)
   - Create PRDState TypedDict
   - Define all field types

2. **`lib/langgraph/graph.py`** (10 min)
   - Import StateGraph
   - Add 5 placeholder nodes
   - Define linear edges
   - Compile and export `app`

3. **Test it works:**
   ```bash
   source .venv/bin/activate
   python -c "from lib.langgraph.graph import app; print(app)"
   ```

### Step 4: Continue with Hour 2 📝
Once H1.3 is complete, move to implementing the 5 LangGraph nodes (H2.1 - H2.4).

---

## 🎯 Success Metrics

**You'll know the initialization is complete when:**
- ✅ Convex dev server is running
- ✅ Next.js dev server shows landing page at localhost:3000
- ✅ `python -c "from lib.langgraph.graph import app; print(app)"` executes without errors
- ✅ All API keys are in `.env.local`

**Current Status:** ~75% of initialization complete! Ready to start core implementation.
