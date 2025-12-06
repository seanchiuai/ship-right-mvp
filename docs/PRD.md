# Ship Right: AI-Powered PRD Generator with LangGraph

**For hackathon MVP** - helps non-technical founders create comprehensive Product Requirements Documents through guided AI workflow.

---

## 1. Core Concept

Ship Right transforms app ideas into production-ready PRDs through:
- Interactive multi-step workflow
- Real-time agent visualization
- LangGraph-powered reasoning
- Structured engineering documentation output

**Input:** App idea + founder answers
**Output:** Complete PRD with architecture, tech stack, and implementation plan

---

## 2. Tech Stack

### Application Layer
- **Next.js 15** - Frontend + API routes
- **React** - UI components
- **Tailwind + shadcn/ui** - Styling
- **Convex** - Real-time state/data storage

### Agent Layer
- **LangGraph** - Agent workflow orchestration
- **LangGraph Studio** - Visual debugging (dev only)
- **Vercel AI SDK** - LLM streaming integration
- **Google Gemini** - Primary LLM provider

### Build/Execution Layer
- **E2B** - Secure sandbox environments
- **Claude Code** - AI coding agent in sandboxes
- **Anthropic API** - Powers Claude Code execution

---

## 3. Architecture: LangGraph Workflow (Current)

```
┌───────────────────────────────────────────────────┐
│              LANGGRAPH WORKFLOW (LIVE)            │
│                                                   │
│  Identity → Features → Architecture → Tech Stack  │
│                      ↓                            │
│               Generate PRD → (optional) Build     │
│                                                   │
│  - 5-step linear path is implemented today        │
│  - Build step is a stretch: only executed when    │
│    explicitly triggered and when Anthropic/E2B    │
│    keys are provided                              │
└───────────────────────────────────────────────────┘
```

Each node:
- Processes user input
- Calls LLM with context
- Updates state
- Determines next node
- Streams progress to UI

---

## 4. User Flow (5 Steps)

### Step 0: Project Creation (Landing → Wizard)
- Landing CTA creates a Convex project and routes to `/prd/new` with `projectId`
- Wizard is single-page (no per-step routes)
- All steps stream into one page using EventSource

### Step 1: App Identity
- Inputs: app name, one-liner description, target users, problem
- Output: refined description, personas, value proposition
- Node: `identity`

---

### Step 2: Feature Prioritization
- Inputs: optional desired features
- Output: MVP feature set + 3-phase roadmap
- Node: `features`

---

### Step 3: System Architecture
- Output: Mermaid architecture diagram, data models, API routes
- Node: `architecture`

---

### Step 4: Tech Stack Selection
- Output: recommended stack with justification
- Node: `tech_stack`

---

### Step 5: PRD Generation
- No additional input; compiles all prior state
- Output: final PRD markdown (persisted to Convex)
- Node: `generate_prd`

---

### Step 6: Build (Optional Stretch)
- Triggered only when Anthropic/E2B keys are configured and user opts in
- Output: build logs + optional preview URL
- Node: `build` (not part of default 5-step happy path)

---

## 5. Real-Time Visualization

### Agent Progress UI
Shows current LangGraph execution:

```
✓ Identity Analysis     [COMPLETE]
✓ Feature Prioritization [COMPLETE]
✓ Architecture Design   [COMPLETE]
✓ Tech Stack Selection  [COMPLETE]
✓ PRD Generation        [COMPLETE]
⟳ Build Execution       [IN PROGRESS]
  ├─ Spawning E2B sandbox...
  ├─ Claude Code: Installing dependencies...
  ├─ Claude Code: Creating components...
  ├─ Claude Code: Running tests...
  └─ Deploying app...
```

**Implementation:**
- LangGraph state updates stream to frontend
- Convex reactive queries for real-time UI
- Each node emits progress events
- Build logs stream from E2B + Claude Code
- shadcn/ui Progress + Timeline components

---

## 6. LangGraph Implementation

### State Schema
```python
from typing import TypedDict, List, Annotated
from langgraph.graph import StateGraph

class PRDState(TypedDict):
    # Step 1
    app_name: str
    description: str
    target_users: str
    value_prop: str
    
    # Step 2
    desired_features: List[str]
    mvp_features: List[dict]
    roadmap: dict
    
    # Step 3
    architecture_diagram: str  # Mermaid
    data_models: List[dict]
    api_routes: List[dict]
    
    # Step 4
    tech_stack: dict
    stack_justification: str
    
    # Step 5
    final_prd: str
    
    # Step 6 (Build)
    sandbox_ids: List[str]
    build_logs: List[dict]
    deployed_url: str | None
    build_status: str  # "pending", "building", "complete", "failed"
    
    # Meta
    current_step: int
    messages: Annotated[list, "conversation history"]
```

### Graph Definition (Implemented)
```python
from langgraph.graph import StateGraph, END
from lib.langgraph.nodes import (
    identity, features, architecture, tech_stack, generate_prd,
    # build is optional
)

workflow = StateGraph(PRDState)

workflow.add_node("identity", identity)
workflow.add_node("features", features)
workflow.add_node("architecture", architecture)
workflow.add_node("tech_stack", tech_stack)
workflow.add_node("generate_prd", generate_prd)

# Optional build branch (stretch)
# workflow.add_node("build", build)

workflow.add_edge("identity", "features")
workflow.add_edge("features", "architecture")
workflow.add_edge("architecture", "tech_stack")
workflow.add_edge("tech_stack", "generate_prd")

# Build only if explicitly requested (disabled by default)
# def should_build(state: PRDState) -> str:
#     return "build" if state.get("start_build") else END
# workflow.add_conditional_edges("generate_prd", should_build, {"build": "build", END: END})
# workflow.add_edge("build", END)

workflow.set_entry_point("identity")
app = workflow.compile()
```

### Node Example
```python
async def features_node(state: PRDState):
    """Prioritize features into MVP roadmap"""
    
    # LLM call with structured output
    response = await client.chat.completions.create(
        model="gemini-2.0-flash-exp",
        messages=[
            {"role": "system", "content": FEATURES_PROMPT},
            {"role": "user", "content": format_features_input(state)}
        ],
        tools=[prioritize_features_tool, estimate_complexity_tool]
    )
    
    # Extract results
    mvp_features = extract_mvp(response)
    roadmap = build_roadmap(response)
    
    # Update state
    return {
        **state,
        "mvp_features": mvp_features,
        "roadmap": roadmap,
        "current_step": 2
    }
```

### Build Node Example
```python
from e2b_code_interpreter import Sandbox
from anthropic import Anthropic

async def build_node(state: PRDState):
    """Build app in E2B sandbox using Claude Code"""
    
    # Create E2B sandbox
    sandbox = await Sandbox.create()
    
    # Prepare context from PRD
    build_context = {
        "prd": state["final_prd"],
        "tech_stack": state["tech_stack"],
        "architecture": state["architecture_diagram"],
        "features": state["mvp_features"]
    }
    
    # Initialize Anthropic client
    anthropic = Anthropic()
    
    # Stream Claude Code execution
    build_logs = []
    
    with anthropic.messages.stream(
        model="claude-sonnet-4-20250514",
        max_tokens=4096,
        messages=[{
            "role": "user",
            "content": f"""You are Claude Code building an app in an E2B sandbox.

PRD: {build_context['prd']}
Tech Stack: {build_context['tech_stack']}
Architecture: {build_context['architecture']}

Build the MVP with all features. Use bash commands and file operations.
Test as you build. Deploy when ready."""
        }],
        tools=get_e2b_tools(sandbox)
    ) as stream:
        for event in stream:
            if event.type == "content_block_delta":
                build_logs.append({
                    "type": "output",
                    "content": event.delta.text
                })
            elif event.type == "tool_use":
                # Claude Code executing in sandbox
                result = await execute_in_sandbox(sandbox, event)
                build_logs.append({
                    "type": "tool_execution",
                    "tool": event.name,
                    "result": result
                })
    
    # Get deployed URL from sandbox
    deployed_url = await sandbox.get_url()
    
    return {
        **state,
        "sandbox_ids": [sandbox.id],
        "build_logs": build_logs,
        "deployed_url": deployed_url,
        "build_status": "complete",
        "current_step": 6
    }
```

---

## 7. Integration with Next.js

### API Route Pattern (SSE)
```typescript
// app/api/prd/stream/route.ts
import { NextRequest } from "next/server"
import { spawn } from "node:child_process"

export async function GET(req: NextRequest) {
  // mirror POST; GET is EventSource-friendly
  const body = JSON.stringify(Object.fromEntries(req.nextUrl.searchParams))
  return streamWorkflow(body)
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  return streamWorkflow(body)
}

function streamWorkflow(body: string) {
  const python = spawn("python3", ["-m", "lib.langgraph.runner"])
  python.stdin.write(body)
  python.stdin.end()

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    start(controller) {
      python.stdout.on("data", (data) => {
        controller.enqueue(encoder.encode(`data: ${data.toString().trim()}\n\n`))
      })
      python.stderr.on("data", (data) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: data.toString() })}\n\n`))
      })
      python.on("close", () => controller.close())
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      Connection: "keep-alive",
      "Cache-Control": "no-cache",
    },
  })
}
```

### Frontend Hook (Single-Page Wizard)
```typescript
// hooks/usePRDWorkflow.ts
export function usePRDWorkflow(projectId?: Id<"projects">) {
  const [state, setState] = useState<PRDState | null>(null)
  const [isStreaming, setIsStreaming] = useState(false)

  const startWorkflow = useCallback(async (input: WorkflowInput) => {
    setIsStreaming(true)
    const params = new URLSearchParams({ projectId: projectId ?? "" })
    const es = new EventSource(`/api/prd/stream?${params}`)

    es.onmessage = (event) => {
      const chunk = JSON.parse(event.data)
      setState((prev) => ({ ...prev, ...chunk }))
      if (chunk.type === "node_complete" && chunk.node === "generate_prd" && projectId) {
        // persist final PRD to Convex
        savePRD({ projectId, content: chunk.data.final_prd })
      }
    }

    es.onerror = () => {
      setIsStreaming(false)
      es.close()
    }
  }, [projectId])

  return { state, startWorkflow, isStreaming }
}
```

### Persistence (Convex)
- `projects` table stores workflow state per project and `finalPRD`
- `prds` table stores versioned PRD markdown
- `createProject` mutation runs before streaming; `savePRD` persists the final document when `generate_prd` completes

---

## 8. Development Workflow

### Local Development
```bash
# Start LangGraph Studio (visual debugging)
langgraph dev

# Start Next.js dev server
npm run dev
```

LangGraph Studio provides:
- Visual graph execution
- State inspection at each node
- Tool call debugging
- Replay capabilities

### Production
```bash
# Deploy LangGraph to LangGraph Cloud
langgraph deploy

# Deploy Next.js to Vercel
vercel deploy
```

---

## 9. Data Storage (Convex)

### Schema
```typescript
// convex/schema.ts
export default defineSchema({
  projects: defineTable({
    userId: v.string(),
    appName: v.string(),
    currentStep: v.number(),
    workflowState: v.any(), // PRDState
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),
  
  prds: defineTable({
    projectId: v.id("projects"),
    content: v.string(), // Final PRD markdown
    version: v.number(),
    generatedAt: v.number(),
  }),
})
```

### Mutations
```typescript
// convex/prd.ts
export const updateWorkflowState = mutation({
  args: {
    projectId: v.id("projects"),
    state: v.any(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.projectId, {
      workflowState: args.state,
      currentStep: args.state.current_step,
      updatedAt: Date.now(),
    })
  },
})
```

---

## 10. File Structure

```
ship-right/
├── app/
│   ├── page.tsx                  # Landing page
│   ├── prd/
│   │   └── new/page.tsx          # Single-page 5-step wizard
│   ├── components/workflow/
│   │   ├── StepIndicator.tsx
│   │   ├── StepForm.tsx
│   │   └── AgentThinking.tsx
│   └── api/
│       └── prd/
│           └── stream/route.ts   # SSE LangGraph endpoint
│
├── lib/
│   ├── langgraph/
│   │   ├── graph.py              # Workflow definition
│   │   ├── nodes/
│   │   │   ├── identity.py
│   │   │   ├── features.py
│   │   │   ├── architecture.py
│   │   │   ├── tech_stack.py
│   │   │   ├── generate_prd.py
│   │   │   └── build.py          # Build with E2B + Claude Code
│   │   └── tools/
│   │       ├── analyze_market.py
│   │       ├── prioritize.py
│   │       ├── generate_diagram.py
│   │       └── e2b_sandbox.py    # E2B sandbox tools
│   └── convex.ts
│
├── convex/
│   ├── schema.ts
│   └── prd.ts
│
├── langgraph.json                # LangGraph config
└── pyproject.toml                # Python dependencies
```

---

## 11. MVP Scope - What's In

✅ **Included:**
- 5-step guided PRD workflow
- Real-time agent progress visualization
- LangGraph orchestration
- Architecture diagram generation (Mermaid)
- Tech stack recommendations
- Final PRD markdown export
- **Optional Build Phase:**
  - E2B sandbox execution
  - Claude Code autonomous building
  - Live build logs streaming
  - Deployed preview URL
- Project persistence (Convex)

❌ **Excluded (post-hackathon):**
- Multi-user collaboration
- PRD versioning/editing
- Custom templates
- Export to Jira/Linear/etc
- AI chat for clarifications
- Multi-sandbox parallel builds
- Production deployment (beyond preview)

---

## 12. Success Metrics

**Hackathon demo goals:**
1. User completes PRD workflow in < 5 minutes
2. Generated PRD is 80%+ complete (manual review)
3. Architecture diagram renders correctly
4. Agent progress shows all 20+ sub-steps clearly
5. **Build phase (if triggered):**
   - E2B sandbox spawns in < 10 seconds
   - Claude Code produces working prototype
   - Build logs stream in real-time
   - Preview URL loads successfully
6. Zero crashes during demo

**Post-hackathon:**
- PRD quality rated 4+/5 by founders
- 70%+ of users complete all 5 steps
- 30%+ of users try build phase
- Generated PRDs used in actual development
- Build success rate > 60%

---

## 13. Why LangGraph + Hybrid LLM Architecture?

**LangGraph for orchestration:**
- ✅ Explicit workflow state management
- ✅ Visual debugging (Studio)
- ✅ Easy conditional branching
- ✅ Built-in checkpointing

**vs. LangFlow:**
- ✅ Code-first (better for hackathon speed)
- ✅ Better TypeScript integration
- ✅ Production-ready deployment

**vs. Temporal:**
- ✅ Simpler for linear workflows
- ✅ Native LLM integration
- ❌ No crash recovery (acceptable for hackathon)

**Gemini for PRD workflow:**
- ✅ Fast for planning/reasoning tasks
- ✅ Cost-effective for high-volume calls
- ✅ Good structured output
- ✅ Multimodal (future: diagram input)

**Claude Code (via Anthropic API) for building:**
- ✅ Best-in-class coding ability
- ✅ Built for autonomous execution
- ✅ Strong tool use + bash integration
- ✅ Native E2B integration
- ✅ Context awareness for full codebases

**Why not one LLM?**
- Different tasks need different strengths
- Gemini excels at fast iterative planning
- Claude Code excels at autonomous coding
- Hybrid = best of both worlds

---

## Quick Start

```bash
# Install dependencies
npm install
pip install langgraph google-generativeai e2b-code-interpreter anthropic

# Set env vars
GOOGLE_API_KEY=...           # For Gemini (main workflow)
ANTHROPIC_API_KEY=...        # For Claude Code (build phase)
E2B_API_KEY=...              # For sandbox execution
CONVEX_DEPLOYMENT=...

# Run LangGraph Studio
langgraph dev

# Run Next.js
npm run dev
```

Visit `localhost:3000` → Start new project → See LangGraph workflow execute in real-time → (Optional) Click "Build App" to spawn E2B + Claude Code