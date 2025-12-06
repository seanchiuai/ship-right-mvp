# Just Start: 4-Hour Hackathon Implementation Plan

**Target:** Working demo of AI-powered PRD generator with 5-step workflow + optional build phase

**Time Budget:** 4 hours total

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

#### H1.1 - Project Setup (15 min)
```bash
# Initialize Next.js 15 with TypeScript + Tailwind + shadcn
npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# Install shadcn/ui
npx shadcn-ui@latest init

# Add key components
npx shadcn-ui@latest add button card input textarea progress tabs badge
```

**Deliverable:** Running Next.js app at localhost:3000

#### H1.2 - Python LangGraph Setup (15 min)
```bash
# Create Python backend structure
mkdir -p lib/langgraph/nodes lib/langgraph/tools
touch lib/langgraph/{graph.py,state.py,__init__.py}
touch lib/langgraph/nodes/{__init__.py,identity.py,features.py,architecture.py,tech_stack.py,generate_prd.py}

# Initialize Python env
python -m venv .venv
source .venv/bin/activate
pip install langgraph google-generativeai python-dotenv fastapi uvicorn
```

**Deliverable:** Python package structure ready

#### H1.3 - LangGraph State + Graph Shell (30 min)

**File: `lib/langgraph/state.py`**
- Define `PRDState` TypedDict with all fields
- Keep it simple - strings for everything initially

**File: `lib/langgraph/graph.py`**
- Import StateGraph
- Add all 5 nodes (identity → features → architecture → tech_stack → generate_prd)
- Basic linear edges
- Compile graph

**Deliverable:** `python -c "from lib.langgraph.graph import app; print(app)"` works

---

### Hour 2: LangGraph Nodes (1:00 - 2:00)

#### H2.1 - Identity Node (15 min)
**File: `lib/langgraph/nodes/identity.py`**
- Accept app_name, description, target_users
- Call Gemini to generate value_prop and refined description
- Return updated state

#### H2.2 - Features Node (15 min)
**File: `lib/langgraph/nodes/features.py`**
- Accept desired_features list
- Call Gemini to prioritize into MVP vs Phase 2/3
- Return mvp_features and roadmap

#### H2.3 - Architecture Node (15 min)
**File: `lib/langgraph/nodes/architecture.py`**
- Take features and generate component list
- Generate basic Mermaid diagram (text)
- Return architecture_diagram and data_models

#### H2.4 - Tech Stack + PRD Generation Nodes (15 min)
**File: `lib/langgraph/nodes/tech_stack.py`**
- Generate tech stack recommendations based on architecture

**File: `lib/langgraph/nodes/generate_prd.py`**
- Compile all state into final_prd markdown
- This is the "money" output

**Deliverable:** All 5 nodes callable, tested with mock state

---

### Hour 3: Frontend + API Integration (2:00 - 3:00)

#### H3.1 - FastAPI Backend (20 min)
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

#### H3.2 - Landing Page (10 min)
**File: `src/app/page.tsx`**
- Hero section: "Just Start - AI-Powered PRD Generator"
- Big "Create PRD" button
- Routes to /prd/new

#### H3.3 - PRD Wizard Component (30 min)
**File: `src/app/prd/new/page.tsx`**
- Single page with 5 progressive steps
- Each step shows form + current agent thinking
- Step indicators (✓ complete, ⟳ processing, ○ pending)

**Components needed:**
- `StepIndicator.tsx` - Shows 1-5 progress
- `StepForm.tsx` - Generic form wrapper
- `AgentThinking.tsx` - Shows streaming LLM output

**Deliverable:** Can navigate through all 5 steps manually

---

### Hour 4: Polish + End-to-End (3:00 - 4:00)

#### H4.1 - Wire Up Streaming (20 min)
**File: `src/hooks/usePRDWorkflow.ts`**
- EventSource to Python backend
- Update React state on each stream chunk
- Handle loading/error states

#### H4.2 - PRD Output Page (15 min)
**File: `src/app/prd/new/page.tsx` (step 5 section)**
- Render final PRD as markdown
- "Download as Markdown" button
- "Copy to Clipboard" button

#### H4.3 - End-to-End Testing (15 min)
- Start Python backend: `uvicorn lib.langgraph.server:app --port 8000`
- Start Next.js: `npm run dev`
- Run through full flow with real app idea
- Fix any integration issues

#### H4.4 - Demo Polish (10 min)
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
