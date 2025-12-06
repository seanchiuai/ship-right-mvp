# Just Start: AI-Powered PRD Generator with LangGraph

**For hackathon MVP** - helps non-technical founders create comprehensive Product Requirements Documents through guided AI workflow.

---

## 1. Core Concept

Just Start transforms app ideas into production-ready PRDs through:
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
- **Anthropic Claude** - LLM provider

---

## 3. Architecture: LangGraph Workflow

```
┌─────────────────────────────────────────────────┐
│              LANGGRAPH WORKFLOW                  │
│                                                 │
│  ┌────────────┐    ┌─────────────┐             │
│  │  Identity  │ →  │  Features   │             │
│  │   Node     │    │    Node     │             │
│  └────────────┘    └─────────────┘             │
│         │                  │                    │
│         ▼                  ▼                    │
│  ┌────────────┐    ┌─────────────┐             │
│  │Architecture│ →  │ Tech Stack  │             │
│  │    Node    │    │    Node     │             │
│  └────────────┘    └─────────────┘             │
│                            │                    │
│                            ▼                    │
│                    ┌─────────────┐             │
│                    │  Generate   │             │
│                    │  PRD Node   │             │
│                    └─────────────┘             │
└─────────────────────────────────────────────────┘
```

Each node:
- Processes user input
- Calls LLM with context
- Updates state
- Determines next node
- Streams progress to UI

---

## 4. User Flow (5 Steps)

### Step 1: App Identity
**User Input:**
- App name
- One-sentence description
- Target users
- Core problem solved

**Agent Output:**
- Refined app description
- User personas
- Value proposition

**LangGraph Node:** `identity_node`
- Tool: `analyze_market_fit`
- State: `{name, description, personas, value_prop}`

---

### Step 2: Feature Prioritization
**User Input:**
- Lists desired features
- Marks must-haves vs nice-to-haves

**Agent Output:**
- MVP feature set (ranked)
- Phase 1/2/3 roadmap
- Complexity estimates

**LangGraph Node:** `features_node`
- Tool: `prioritize_features`
- Tool: `estimate_complexity`
- State: `{mvp_features, roadmap, complexity_map}`

---

### Step 3: System Architecture
**User Input:**
- Reviews suggested architecture
- Confirms/adjusts components

**Agent Output:**
- Component diagram (Mermaid)
- Data flow visualization
- API endpoints outline

**LangGraph Node:** `architecture_node`
- Tool: `generate_architecture_diagram`
- Tool: `design_data_models`
- State: `{components, data_models, api_routes}`

---

### Step 4: Tech Stack Selection
**User Input:**
- Preferences (if any)
- Hosting constraints
- Team skills

**Agent Output:**
- Recommended stack with justification
- Alternative options
- Integration patterns

**LangGraph Node:** `tech_stack_node`
- Tool: `recommend_stack`
- Tool: `search_stack_docs` (Context7)
- State: `{primary_stack, alternatives, integrations}`

---

### Step 5: PRD Generation
**No user input - automatic**

**Agent Output:**
- Complete PRD markdown
- Engineering specs
- Implementation checklist
- Downloadable document

**LangGraph Node:** `generate_prd_node`
- Tool: `compile_prd`
- Tool: `generate_specs`
- State: `{final_prd, specs, checklist}`

---

## 5. Real-Time Visualization

### Agent Progress UI
Shows current LangGraph execution:

```
✓ Identity Analysis     [COMPLETE]
✓ Feature Prioritization [COMPLETE]
⟳ Architecture Design   [IN PROGRESS]
  ├─ Analyzing components...
  ├─ Generating diagram...
  └─ Designing data models...
○ Tech Stack Selection  [PENDING]
○ PRD Generation        [PENDING]
```

**Implementation:**
- LangGraph state updates stream to frontend
- Convex reactive queries for real-time UI
- Each node emits progress events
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
    
    # Meta
    current_step: int
    messages: Annotated[list, "conversation history"]
```

### Graph Definition
```python
from langgraph.graph import StateGraph, END

workflow = StateGraph(PRDState)

# Add nodes
workflow.add_node("identity", identity_node)
workflow.add_node("features", features_node)
workflow.add_node("architecture", architecture_node)
workflow.add_node("tech_stack", tech_stack_node)
workflow.add_node("generate_prd", generate_prd_node)

# Add edges
workflow.add_edge("identity", "features")
workflow.add_edge("features", "architecture")
workflow.add_edge("architecture", "tech_stack")
workflow.add_edge("tech_stack", "generate_prd")
workflow.add_edge("generate_prd", END)

# Set entry point
workflow.set_entry_point("identity")

app = workflow.compile()
```

### Node Example
```python
async def features_node(state: PRDState):
    """Prioritize features into MVP roadmap"""
    
    # LLM call with structured output
    response = await client.chat.completions.create(
        model="claude-sonnet-4-5",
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

---

## 7. Integration with Next.js

### API Route Pattern
```typescript
// app/api/prd/workflow/route.ts
import { app } from '@/lib/langgraph'

export async function POST(req: Request) {
  const { step, userInput } = await req.json()
  
  // Stream LangGraph execution
  const stream = await app.stream(
    { ...userInput, current_step: step },
    { streamMode: "values" }
  )
  
  // Return SSE stream
  return new Response(
    new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          controller.enqueue(`data: ${JSON.stringify(chunk)}\n\n`)
        }
        controller.close()
      }
    }),
    { headers: { "Content-Type": "text/event-stream" } }
  )
}
```

### Frontend Hook
```typescript
// hooks/usePRDWorkflow.ts
export function usePRDWorkflow() {
  const [state, setState] = useState<PRDState>()
  const [isStreaming, setIsStreaming] = useState(false)
  
  const executeStep = async (step: number, input: any) => {
    setIsStreaming(true)
    
    const eventSource = new EventSource('/api/prd/workflow')
    eventSource.onmessage = (event) => {
      const newState = JSON.parse(event.data)
      setState(newState)
    }
    eventSource.onerror = () => {
      setIsStreaming(false)
      eventSource.close()
    }
  }
  
  return { state, executeStep, isStreaming }
}
```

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
just-start/
├── app/
│   ├── page.tsx                  # Landing page
│   ├── dashboard/
│   │   └── page.tsx              # Project list
│   ├── prd/
│   │   ├── [id]/
│   │   │   ├── step1/page.tsx    # Identity
│   │   │   ├── step2/page.tsx    # Features
│   │   │   ├── step3/page.tsx    # Architecture
│   │   │   ├── step4/page.tsx    # Tech Stack
│   │   │   └── step5/page.tsx    # Generate
│   │   └── components/
│   │       └── WorkflowProgress.tsx
│   └── api/
│       └── prd/
│           └── workflow/route.ts # LangGraph endpoint
│
├── lib/
│   ├── langgraph/
│   │   ├── graph.py              # Workflow definition
│   │   ├── nodes/
│   │   │   ├── identity.py
│   │   │   ├── features.py
│   │   │   ├── architecture.py
│   │   │   ├── tech_stack.py
│   │   │   └── generate_prd.py
│   │   └── tools/
│   │       ├── analyze_market.py
│   │       ├── prioritize.py
│   │       └── generate_diagram.py
│   └── convex.ts
│
├── convex/
│   ├── schema.ts
│   ├── prd.ts
│   └── auth.config.ts
│
├── langgraph.json                # LangGraph config
└── pyproject.toml                # Python dependencies
```

---

## 11. MVP Scope - What's In

✅ **Included:**
- 5-step guided workflow
- Real-time agent progress visualization
- LangGraph orchestration
- Architecture diagram generation (Mermaid)
- Tech stack recommendations
- Final PRD markdown export
- Project persistence (Convex)
- User auth (Clerk)

❌ **Excluded (post-hackathon):**
- Multi-user collaboration
- PRD versioning/editing
- Custom templates
- Export to Jira/Linear/etc
- AI chat for clarifications
- Code generation from PRD
- Cost estimation

---

## 12. Success Metrics

**Hackathon demo goals:**
1. User completes full workflow in < 5 minutes
2. Generated PRD is 80%+ complete (manual review)
3. Architecture diagram renders correctly
4. Agent progress shows all 15+ sub-steps clearly
5. Zero crashes during demo

**Post-hackathon:**
- PRD quality rated 4+/5 by founders
- 70%+ of users complete all 5 steps
- Generated PRDs used in actual development

---

## 13. Why LangGraph?

**vs. Simple LLM calls:**
- ✅ Explicit workflow state management
- ✅ Visual debugging (Studio)
- ✅ Easy to add conditional branching
- ✅ Built-in checkpointing

**vs. LangFlow:**
- ✅ Code-first (better for hackathon speed)
- ✅ Better TypeScript integration
- ✅ Production-ready deployment

**vs. Temporal:**
- ✅ Simpler for linear workflows
- ✅ Native LLM integration
- ❌ No crash recovery (acceptable for hackathon)

---

## Quick Start

```bash
# Install dependencies
npm install
pip install langgraph anthropic

# Set env vars
ANTHROPIC_API_KEY=...
CONVEX_DEPLOYMENT=...
CLERK_SECRET_KEY=...

# Run LangGraph Studio
langgraph dev

# Run Next.js
npm run dev
```

Visit `localhost:3000` → Start new project → See LangGraph workflow execute in real-time