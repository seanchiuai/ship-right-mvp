# Just Start: 4-Hour Hackathon Implementation Plan

**Target:** Working demo of AI-powered PRD generator with 5-step workflow + optional build phase

**Time Budget:** 4 hours total

---

## 📊 CURRENT STATUS - December 6, 2024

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

### 🔨 IN PROGRESS

**Need to implement next (Priority Order):**
1. ⏳ `lib/langgraph/state.py` - PRDState TypedDict definition
2. ⏳ `lib/langgraph/graph.py` - Main workflow graph with 5 nodes
3. ⏳ All 5 node implementations (identity, features, architecture, tech_stack, generate_prd)
4. ⏳ FastAPI server or Next.js API route for streaming
5. ⏳ Frontend wizard components
6. ⏳ Streaming integration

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

**Completed:** ~30 minutes (initialization)
**Remaining:** ~3.5 hours for core implementation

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

#### ⏳ H1.3 - LangGraph State + Graph Shell (30 min) - IN PROGRESS

**File: `lib/langgraph/state.py`** - TO DO
- Define `PRDState` TypedDict with all fields
- Keep it simple - strings for everything initially

**File: `lib/langgraph/graph.py`** - TO DO
- Import StateGraph
- Add all 5 nodes (identity → features → architecture → tech_stack → generate_prd)
- Basic linear edges
- Compile graph

**Deliverable:** `python -c "from lib.langgraph.graph import app; print(app)"` works

---

### Hour 2: LangGraph Nodes (1:00 - 2:00) - NOT STARTED

#### ⏳ H2.1 - Identity Node (15 min) - TO DO
**File: `lib/langgraph/nodes/identity.py`**
- Accept app_name, description, target_users
- Call Gemini to generate value_prop and refined description
- Return updated state

#### ⏳ H2.2 - Features Node (15 min) - TO DO
**File: `lib/langgraph/nodes/features.py`**
- Accept desired_features list
- Call Gemini to prioritize into MVP vs Phase 2/3
- Return mvp_features and roadmap

#### ⏳ H2.3 - Architecture Node (15 min) - TO DO
**File: `lib/langgraph/nodes/architecture.py`**
- Take features and generate component list
- Generate basic Mermaid diagram (text)
- Return architecture_diagram and data_models

#### ⏳ H2.4 - Tech Stack + PRD Generation Nodes (15 min) - TO DO
**File: `lib/langgraph/nodes/tech_stack.py`**
- Generate tech stack recommendations based on architecture

**File: `lib/langgraph/nodes/generate_prd.py`**
- Compile all state into final_prd markdown
- This is the "money" output

**Deliverable:** All 5 nodes callable, tested with mock state

---

### Hour 3: Frontend + API Integration (2:00 - 3:00) - NOT STARTED

#### ⏳ H3.1 - FastAPI Backend (20 min) - TO DO
**File: `lib/langgraph/server.py`**
```python
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
import uvicorn

app = FastAPI()

@app.post("/api/prd/workflow")
async def run_workflow(input: dict):
    # Stream LangGraph execution
    async def stream():
        async for chunk in graph.astream(input):
            yield f"data: {json.dumps(chunk)}\n\n"
    return StreamingResponse(stream(), media_type="text/event-stream")
```

Run on port 8000, Next.js proxies to it.

#### ⏳ H3.2 - Landing Page (10 min) - TO DO
**File: `app/page.tsx`**
- Hero section: "Just Start - AI-Powered PRD Generator"
- Big "Create PRD" button
- Routes to /prd/new

**Note:** Basic landing page already exists, needs enhancement

#### ⏳ H3.3 - PRD Wizard Component (30 min) - TO DO
**File: `app/prd/new/page.tsx`**
- Single page with 5 progressive steps
- Each step shows form + current agent thinking
- Step indicators (✓ complete, ⟳ processing, ○ pending)

**Components needed:**
- `StepIndicator.tsx` - Shows 1-5 progress
- `StepForm.tsx` - Generic form wrapper
- `AgentThinking.tsx` - Shows streaming LLM output

**Deliverable:** Can navigate through all 5 steps manually

---

### Hour 4: Polish + End-to-End (3:00 - 4:00) - NOT STARTED

#### ⏳ H4.1 - Wire Up Streaming (20 min) - TO DO
**File: `hooks/usePRDWorkflow.ts`**
- EventSource to Python backend
- Update React state on each stream chunk
- Handle loading/error states

#### ⏳ H4.2 - PRD Output Page (15 min) - TO DO
**File: `app/prd/new/page.tsx` (step 5 section)**
- Render final PRD as markdown
- "Download as Markdown" button
- "Copy to Clipboard" button

#### ⏳ H4.3 - End-to-End Testing (15 min) - TO DO
- Start Python backend: `uvicorn lib.langgraph.server:app --port 8000`
- Start Next.js: `npm run dev`
- Run through full flow with real app idea
- Fix any integration issues

#### ⏳ H4.4 - Demo Polish (10 min) - TO DO
- Add loading spinners
- Error boundaries
- Ensure graceful handling of API failures
- Test with 2-3 different app ideas

**Deliverable:** Complete working demo

---

## 📁 Minimal File Structure

```
just-start/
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

1. **"Here's Just Start - helps founders create PRDs instantly"** (5s)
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
