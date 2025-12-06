# ShipRight MVP: Autonomous App-Building System

ShipRight is an AI software engineer that produces production-grade apps with minimal hallucination, tight feedback loops, reusable context, and durable execution.

Combines **Temporal Cloud** for workflow durability with **LangGraph** for agent reasoning.

---

## 1. What ShipRight Is

ShipRight:
- takes a name and description as input
- researches the right stack
- creates modular plans and tests
- writes and fixes code inside secure sandboxes
- verifies correctness
- deploys the final app

### Core Stack
- **Next.js, React, Tailwind, Convex** — app framework
- **E2B** — sandbox execution
- **Temporal Cloud** — workflow orchestration and durability
- **LangGraph** — agent reasoning loops

---

## 2. End-to-End Flow (RPI Pipeline)

Pipeline is cyclical. Temporal orchestrates outer workflow; LangGraph handles reasoning within each phase.

```
┌─────────────────────────────────────────────────────┐
│                 TEMPORAL WORKFLOW                    │
│                                                     │
│  ┌──────────┐   ┌──────────┐   ┌──────────────┐   │
│  │ Discovery│ → │ Research │ → │    Plan      │   │
│  │ (Input)  │   │ Activity │   │   Activity   │   │
│  └──────────┘   └──────────┘   └──────────────┘   │
│       │              │                │            │
│       ▼              ▼                ▼            │
│  ┌──────────┐   ┌──────────┐   ┌──────────────┐   │
│  │Name+Desc │   │LangGraph │   │  LangGraph   │   │
│  │  Form    │   │  Agent   │   │    Agent     │   │
│  └──────────┘   └──────────┘   └──────────────┘   │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │            Implement Activity                 │  │
│  │     LangGraph Orchestrator + Builders         │  │
│  └──────────────────────────────────────────────┘  │
│                         │                          │
│                         ▼                          │
│  ┌──────────────────────────────────────────────┐  │
│  │              Deploy Activity                  │  │
│  │          (Final Output to User)               │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

### Pipeline Phases
1. **Discovery** — Name + Description input (no conversation)
2. **Research** — Stack Selection (auto, no user confirmation)
3. **Plan** — Docs, Modules, Tests, Dependency Graph (auto)
4. **Implement** — Multi-sandbox Build + Verification
5. **Deploy** — Live preview for user

---

## 3. Orchestration Architecture

### Temporal Cloud (Outer Shell)
Temporal owns:
- Workflow state and history
- Crash recovery and replay
- Activity scheduling and retries
- Sandbox lifecycle coordination

Each phase is a **Temporal Activity**. If server crashes mid-build, Temporal replays from last checkpoint.

### LangGraph (Inner Reasoning)
LangGraph owns:
- Agent decision loops
- Multi-step reasoning within a phase
- Tool calling and response handling

LangGraph graphs run *inside* Temporal activities.

### Why Hybrid?
| Concern | Temporal | LangGraph |
|---------|----------|-----------|
| Crash recovery | ✅ | ❌ |
| Cyclic reasoning | ❌ | ✅ |
| Retry policies | ✅ | ❌ |
| Conditional branching | Basic | ✅ |

---

## 4. Discovery Phase (MVP)

**CLI-first approach. No web UI.**

**Temporal Activity:** `discovery_activity`

### 4.1 CLI Interface

```bash
# Basic usage
python -m shipright --name "TodoApp" --description "A simple todo list with categories"

# With description file
python -m shipright --name "TodoApp" --description-file ./spec.md

# Interactive mode (prompts for input)
python -m shipright --interactive
```

### 4.2 Input Collection
- **App name** — CLI argument or interactive prompt
- **App description** — CLI argument, file, or interactive prompt

### 4.3 Output
- Structured spec (JSON/Markdown) passed to Research phase
- Progress logs to stdout
- Final deployed URL printed on completion

No user feedback loop. Input → next phase immediately.

---

## 5. Research Phase

**Agent:** Research Agent (LangGraph)
**Temporal Activity:** `research_activity`

Steps:
1. Analyze user spec from Discovery
2. Auto-select stack (frontend, backend, auth, storage, APIs)
3. Generate tech stack docs

### 5.1 Tech Stack Docs
Markdown docs describing:
- What each technology is
- Why it fits this project
- Best practices

### 5.2 API Reference Docs
Reusable docs for:
- Auth patterns
- Data/query patterns
- Common UI components

**No user confirmation. Auto-proceeds to Plan.**

---

## 6. Plan Phase

**Agent:** Plan Agent (LangGraph)
**Temporal Activity:** `plan_activity`

Breaks work into smaller, testable artifacts.

### 6.1 Modular Implementation Docs
Each module doc includes:
- Goal
- Files touched
- Inputs/outputs
- Definition of done
- Checkpoints

### 6.2 Parallel Execution Graph
- Shows dependencies
- Shows parallelizable work
- Used by Temporal to schedule sandbox activities

### 6.3 Tests (TDD)
For each module:
- Unit tests
- Integration tests

Module "done" when tests pass.

### 6.4 Context Documents
Generated by Plan Agent:
1. App flow chart
2. Backend structure
3. Frontend guidelines
4. Project requirements
5. Tech stack summary

**No user confirmation. Auto-proceeds to Implement.**

---

## 7. Implement Phase (Build)

**Agents:** Orchestrator + Builder + Tester (all LangGraph)
**Temporal Activity:** `implement_activity`

### 7.1 Temporal Orchestration
Temporal handles:
- Reading parallel execution graph
- Spawning E2B sandbox activities
- Tracking completion status
- Coordinating merges
- Retry policies on failure

### 7.2 Builder Agents (LangGraph in E2B)
Inside each sandbox:
- Load relevant docs via Context Bundles
- Write/modify code
- Run module-specific tests
- Fix code until tests pass

### 7.3 GitHub Integration
When modules complete:
1. Temporal activity opens PR
2. CI runs
3. Merge to main

---

## 8. Deploy (Final Phase)

**Temporal Activity:** `deploy_activity`

Steps:
1. Deploy final build to hosting
2. Expose live preview URL
3. **User sees finished app**

This is where user interaction happens — viewing the deployed result.

---

## 9. The Loop: Clean Restart + Compaction

When something fails:
1. Summarize failure concisely
2. Generate new Context Bundle
3. Respawn fresh builder agent with clean context

Temporal tracks which modules succeeded, retries target only failed work.

---

## 10. Tech Stack Summary

### Application Layer
| Technology | Role |
|------------|------|
| Next.js + React | Frontend framework |
| Tailwind | Styling |
| Convex | Real-time backend |

### Orchestration Layer
| Technology | Role |
|------------|------|
| Temporal Cloud | Workflow durability, retries, crash recovery |
| LangGraph | Agent reasoning loops |

### Execution Layer
| Technology | Role |
|------------|------|
| E2B | Secure sandbox microVMs |

---

## 11. Implementation Architecture

```
┌────────────────────────────────────────────────────────────┐
│                     TEMPORAL CLOUD                         │
│  ┌──────────────────────────────────────────────────────┐ │
│  │              ShipRight Workflow                       │ │
│  │                                                       │ │
│  │  Activities:                                          │ │
│  │  • discovery_activity  → Name + Description Form      │ │
│  │  • research_activity   → LangGraph Research Agent     │ │
│  │  • plan_activity       → LangGraph Plan Agent         │ │
│  │  • implement_activity  → LangGraph Build Orchestrator │ │
│  │  • deploy_activity     → Deployment scripts           │ │
│  │                                                       │ │
│  │  No human signals in MVP flow                         │ │
│  └──────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
            │
            ▼
┌────────────────────────────────────────────────────────────┐
│                      LANGGRAPH                             │
│  ┌─────────────┐ ┌─────────────────────────────────────┐  │
│  │  Research   │ │              Plan                    │  │
│  │    Agent    │ │              Agent                   │  │
│  └─────────────┘ └─────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────┐  │
│  │              Build Orchestrator                      │  │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌───────────┐  │  │
│  │  │Builder 1│ │Builder 2│ │Builder N│ │  Tester   │  │  │
│  │  │  (E2B)  │ │  (E2B)  │ │  (E2B)  │ │           │  │  │
│  │  └─────────┘ └─────────┘ └─────────┘ └───────────┘  │  │
│  └─────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
            │
            ▼
┌────────────────────────────────────────────────────────────┐
│                       CONVEX                               │
│  • Projects    • Files    • Executions    • Messages       │
│  • Context Bundles        • Test Results                   │
└────────────────────────────────────────────────────────────┘
```

---

## 12. Summary

ShipRight MVP is an autonomous software factory that:

- **Takes** name + description via CLI as only user input
- **Researches** optimal technology stacks automatically
- **Plans** modular, test-first implementations automatically
- **Builds** safely in parallel sandboxes
- **Deploys** production-ready applications
- **Recovers** from failures automatically via Temporal durability

User runs one command, gets a deployed app URL.

---

## MVP Scope: What's Excluded

Removed for hackathon MVP:
- Web UI (CLI-first approach)
- Discovery conversation (replaced with CLI args)
- Taste/preferences system
- Human review signals mid-workflow
- Vision/Tactile verification agents
- Security guidelines generation
- Long-wait human feedback loops