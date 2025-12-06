# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Just Start** is an AI-powered PRD (Product Requirements Document) generator that uses LangGraph orchestration to guide users through a 5-step workflow. The project combines Next.js frontend with LangGraph backend, using Gemini for PRD generation and optionally Claude Code + E2B for building prototypes.

**Key Stack:**
- Frontend: Next.js 15 (App Router), React 19, Tailwind CSS, shadcn/ui
- Backend: Convex (real-time database), LangGraph (workflow orchestration)
- LLMs: Google Gemini (PRD workflow), Claude Code via Anthropic API (build phase)
- Sandboxing: E2B (optional build execution)
- Python: 3.14 in `.venv` directory

## Development Commands

```bash
# Start all services concurrently (Next.js + Convex + LangGraph Studio)
npm run dev:all

# Individual services
npm run dev              # Next.js dev server (localhost:3000)
npm run convex:dev       # Convex backend
npm run langgraph:dev    # LangGraph Studio (visual debugging)

# Build and lint
npm run build            # Next.js production build
npm run lint             # ESLint check

# Python environment
source .venv/bin/activate  # Activate Python venv
```

## Architecture

### Hybrid TypeScript/Python Structure

This is a **hybrid codebase** with clear separation:

**TypeScript (Next.js + Convex):**
- `app/` - Next.js App Router pages and layouts
- `components/` - React components (shadcn/ui)
- `convex/` - Convex database schema and mutations
- `lib/` (TypeScript utils if created)

**Python (LangGraph):**
- `lib/langgraph/` - LangGraph workflow definitions
  - `graph.py` - Main workflow graph (referenced in `langgraph.json`)
  - `nodes/` - Workflow nodes (identity, features, architecture, tech_stack, generate_prd, build)
  - `tools/` - LangGraph tools (market analysis, feature prioritization, etc.)
  - `prompts/` - LLM prompt templates

### LangGraph Workflow

The core PRD generation workflow is a 5-step linear graph defined in `lib/langgraph/graph.py:app`:

1. **Identity Node** → Analyzes app concept, generates value proposition
2. **Features Node** → Prioritizes features into MVP roadmap
3. **Architecture Node** → Designs system architecture, generates Mermaid diagrams
4. **Tech Stack Node** → Recommends technologies with justification
5. **Generate PRD Node** → Compiles final PRD markdown
6. **Build Node** (optional) → Spawns E2B sandbox with Claude Code for autonomous building

State flows through nodes and is persisted to Convex in real-time.

### Convex Database

Two main tables (see `convex/schema.ts`):
- `projects` - Stores workflow state for each PRD generation session
- `prds` - Stores finalized PRD documents with versioning

Mutations in `convex/projects.ts` and `convex/prds.ts` handle state updates.

## Environment Setup

Required environment variables (see `.env.example`):

```bash
# LLM APIs
GOOGLE_API_KEY=...           # Required: Gemini for PRD workflow
ANTHROPIC_API_KEY=...        # Optional: Claude Code for build phase
E2B_API_KEY=...              # Optional: E2B sandboxes for build phase

# Convex (auto-populated by npx convex dev)
CONVEX_DEPLOYMENT=...
NEXT_PUBLIC_CONVEX_URL=...
```

**First-time setup:**
1. Run `npx convex dev` to initialize Convex (will prompt for login)
2. This auto-populates Convex env vars in `.env.local`
3. Manually add LLM API keys to `.env.local`

## File Structure Conventions

```
ship-right-mvp/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Tailwind base styles
│   ├── prd/[projectId]/step*/    # PRD workflow pages (planned)
│   └── api/prd/stream/           # API routes (planned)
├── components/
│   └── ui/                       # shadcn/ui components (8 installed)
├── convex/
│   ├── schema.ts                 # Database schema
│   ├── projects.ts               # Project mutations/queries
│   ├── prds.ts                   # PRD mutations/queries
│   └── _generated/               # Auto-generated types
├── lib/
│   └── langgraph/                # Python LangGraph code
│       ├── graph.py              # Main workflow (entry point)
│       ├── nodes/                # Workflow node implementations
│       ├── tools/                # LangGraph tools
│       └── prompts/              # LLM prompts
├── .venv/                        # Python 3.14 virtual environment
├── langgraph.json                # LangGraph config (points to graph.py:app)
└── pyproject.toml                # Python dependencies
```

## Important Context

### Current Status (per docs/hackathon.md)

**Completed:**
- Next.js 15 + TypeScript + Tailwind setup
- shadcn/ui with 8 components installed
- Convex database schema and mutations
- Python 3.14 venv with all dependencies
- Directory structure created
- Development scripts configured

**Not Yet Implemented:**
- `lib/langgraph/graph.py` and all nodes (core workflow logic)
- Frontend PRD wizard components
- API routes for streaming LangGraph execution
- Integration between Next.js and LangGraph

### LangGraph Integration Pattern

When implementing LangGraph integration, follow this pattern:

1. **Python side** (`lib/langgraph/graph.py`):
   - Define `PRDState` TypedDict with all workflow fields
   - Use `StateGraph` to build workflow
   - Compile graph and export as `app`
   - Configure in `langgraph.json` as `prd_workflow`

2. **Next.js API route** (`app/api/prd/stream/route.ts`):
   - Import and stream LangGraph execution
   - Use Server-Sent Events (SSE) for real-time updates
   - Return chunks as `data: ${JSON.stringify(chunk)}\n\n`

3. **Frontend hook** (`hooks/usePRDWorkflow.ts`):
   - Use `EventSource` to consume SSE stream
   - Update React state on each chunk
   - Handle loading/error states

### shadcn/ui Components Available

Pre-installed components in `components/ui/`:
- button, card, input, textarea, progress, badge, separator, skeleton

Use these for consistent UI. Install additional components via:
```bash
npx shadcn@latest add [component-name]
```

### Python Dependencies

All Python packages are installed in `.venv` (Python 3.14):
- langgraph + langgraph-checkpoint
- google-generativeai (Gemini)
- anthropic (Claude)
- e2b (sandbox execution)
- httpx, python-dotenv

Activate venv before running Python code:
```bash
source .venv/bin/activate
```

## Testing LangGraph Locally

LangGraph Studio provides visual debugging:

```bash
# Start LangGraph Studio
npm run langgraph:dev

# Or directly
langgraph dev
```

This launches a UI at `localhost:8123` (or similar) where you can:
- Visualize graph execution
- Inspect state at each node
- Debug tool calls
- Replay workflows

## Common Gotchas

1. **Hybrid codebase**: Don't mix Python and TypeScript concerns. Keep LangGraph logic in `lib/langgraph/`, Next.js logic in `app/` and `components/`.

2. **LangGraph graph reference**: The `langgraph.json` config points to `lib/langgraph/graph.py:app`, so that file must export a compiled graph named `app`.

3. **Convex real-time**: Convex uses reactive queries. When updating workflow state, use mutations from `convex/projects.ts`.

4. **Python version**: This project requires Python 3.14. Ensure venv is activated when running Python code.

5. **Environment variables**: Convex vars are in `.env.local`, Python reads from same file (configured in `langgraph.json`).

## Design Principles

Per docs/PRD.md, the system is designed to:
- Stream all LLM outputs for real-time feedback
- Show detailed agent progress (which node, which tool, current reasoning)
- Generate structured outputs (Mermaid diagrams, JSON roadmaps)
- Optionally build working prototypes via E2B + Claude Code

When implementing features:
- Keep LangGraph nodes focused and single-purpose
- Use structured outputs from LLMs (via tool calling)
- Stream state updates to Convex for persistence
- Design UI to show agent thinking process, not just results

### Code Modularity

Write modular, reusable code:

**Python (LangGraph):**
- Each node in `lib/langgraph/nodes/` should be a single file with one primary function
- Extract shared LLM logic into `lib/langgraph/tools/`
- Keep prompts in `lib/langgraph/prompts/` as separate modules, not hardcoded strings
- Use type hints and TypedDicts for all state definitions

**TypeScript (Next.js):**
- Components should be small and focused on a single responsibility
- Extract business logic into hooks (e.g., `usePRDWorkflow`, `useConvex`)
- Create reusable UI components in `components/` (use shadcn/ui as base)
- Keep API routes thin - they should orchestrate, not implement
- Use TypeScript types from Convex schema (`convex/_generated/dataModel.d.ts`)

**General:**
- Avoid large monolithic files (>300 lines = consider splitting)
- Prefer composition over inheritance
- Extract constants and configuration into separate files
- Write pure functions when possible for easier testing
