# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project: Ship Right

AI-powered PRD generator using LangGraph workflow. Next.js frontend + Python LangGraph backend + Convex real-time DB.

**Stack:** Next.js 15 (App Router), React 19, Tailwind, shadcn/ui, Convex, LangGraph, Python 3.14

## Commands

```bash
npm run dev:all      # All services (Next.js + Convex + LangGraph Studio)
npm run dev          # Next.js only (localhost:3000)
npm run convex:dev   # Convex backend
npm run langgraph:dev # LangGraph Studio (localhost:8123)
npm run build        # Production build
npm run lint         # ESLint

source .venv/bin/activate  # Python venv
```

## Architecture

**Hybrid TypeScript/Python:**
- `app/` - Next.js pages/API routes
- `components/ui/` - shadcn/ui (8 components installed)
- `convex/` - Database schema + mutations (projects, prds tables)
- `lib/langgraph/` - Python LangGraph workflow
  - `graph.py` - Main graph (exports `app`, referenced in langgraph.json)
  - `nodes/` - 6 nodes: identity, features, architecture, tech_stack, generate_prd, build
  - `tools/` - LangGraph tools
  - `prompts/` - LLM prompts

**LangGraph workflow:** 5-step linear graph → identity → features → architecture → tech_stack → generate_prd → (optional) build

**State flow:** LangGraph nodes → Convex mutations → Next.js UI

## Environment (.env.local)

```bash
GOOGLE_API_KEY=...        # Gemini (required)
ANTHROPIC_API_KEY=...     # Claude (optional build)
E2B_API_KEY=...           # E2B sandboxes (optional build)
CONVEX_DEPLOYMENT=...     # Auto-populated by npx convex dev
NEXT_PUBLIC_CONVEX_URL=...
```

First setup: Run `npx convex dev` to init Convex, then add API keys to `.env.local`

## File Structure

```
app/                    # Next.js App Router
  page.tsx              # Landing
  prd/[projectId]/step* # Workflow pages (to implement)
  api/prd/stream/       # LangGraph streaming endpoint (to implement)
components/ui/          # shadcn/ui components
convex/
  schema.ts             # DB schema (projects, prds)
  projects.ts           # Mutations/queries
lib/langgraph/          # Python (3.14 in .venv)
  graph.py              # Main workflow
  nodes/                # Node implementations (to implement)
  tools/                # Tools (to implement)
  prompts/              # Prompts (to implement)
```

## Integration Pattern

1. **Python:** Define PRDState TypedDict, StateGraph in `graph.py`, export as `app`
2. **API route:** Stream LangGraph via SSE (`data: ${JSON.stringify(chunk)}\n\n`)
3. **Frontend:** Use EventSource to consume stream, update React state

## Gotchas

- Hybrid codebase: Keep Python in `lib/langgraph/`, TS in `app/`+`components/`
- `langgraph.json` points to `lib/langgraph/graph.py:app`
- Python 3.14 required, activate `.venv` before running Python
- Convex uses reactive queries, update via mutations

## Modularity

**Python:**
- One node = one file, single function
- Shared logic → `tools/`, prompts → `prompts/`
- Use TypedDicts, type hints

**TypeScript:**
- Small components, single responsibility
- Business logic → hooks (`usePRDWorkflow`)
- API routes = orchestrate, not implement¡
- Use Convex types from `convex/_generated/`

**General:** Files <300 lines, pure functions, composition over inheritance


## Important Notes
- Never add backwards compatibility
- Always sacrifice grammar for the sake of conciseness in your responses
- **MANDATORY:** Git commit after every change (small, medium, or big). No exceptions. Commit immediately after completing any change, fix, or update.
- Always constantly update /docs/CHANGELOG.md after pulling in new commits or making new commits. Keep logs concise. Only log information critical information my engineers need to know.
- When a plan finishes executing, update the hackathon.md file in addition to /docs/CHANGELOG.md
- When doing API or external service calls, always use agents in `.claude/agents/` to find find relevant information