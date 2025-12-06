# ShipRight Prompts Registry

A table of contents for all AI prompts in the ShipRight autonomous app-building system.

---

## Research Phase

| Prompt | File | Description |
|--------|------|-------------|
| Stack Analysis | [stack-analysis.md](./research/stack-analysis.md) | Analyzes app description and selects optimal tech stack |
| Tech Stack Documentation | [tech-stack-documentation.md](./research/tech-stack-documentation.md) | Generates docs for each selected technology |
| API Reference Generation | [api-reference-generation.md](./research/api-reference-generation.md) | Creates reusable code patterns for auth, data, and UI |

---

## Plan Phase

| Prompt | File | Description |
|--------|------|-------------|
| Module Decomposition | [module-decomposition.md](./plan/module-decomposition.md) | Breaks app into testable, independent modules |
| Dependency Graph Generation | [dependency-graph-generation.md](./plan/dependency-graph-generation.md) | Creates DAG for parallel execution scheduling |
| Test Generation | [test-generation.md](./plan/test-generation.md) | Generates unit/integration tests (TDD) |

### Context Documents

| Prompt | File | Description |
|--------|------|-------------|
| App Flow Chart | [app-flow-chart.md](./plan/context-docs/app-flow-chart.md) | Documents user journeys and screen transitions |
| Backend Structure | [backend-structure.md](./plan/context-docs/backend-structure.md) | Defines data models, APIs, and business logic |
| Frontend Guidelines | [frontend-guidelines.md](./plan/context-docs/frontend-guidelines.md) | Establishes component and styling conventions |
| Project Requirements | [project-requirements.md](./plan/context-docs/project-requirements.md) | Consolidates functional/non-functional requirements |
| Tech Stack Summary | [tech-stack-summary.md](./plan/context-docs/tech-stack-summary.md) | Quick reference with versions and common patterns |

---

## Implement Phase

| Prompt | File | Description |
|--------|------|-------------|
| Build Orchestrator | [build-orchestrator.md](./implement/build-orchestrator.md) | Coordinates parallel builds and module scheduling |
| Builder Agent | [builder-agent.md](./implement/builder-agent.md) | Writes code to pass module tests in E2B sandbox |
| Tester Agent | [tester-agent.md](./implement/tester-agent.md) | Runs tests and reports detailed results |
| Code Fix | [code-fix.md](./implement/code-fix.md) | Analyzes failures and generates fixes |

---

## Recovery Phase

| Prompt | File | Description |
|--------|------|-------------|
| Failure Summary | [failure-summary.md](./recovery/failure-summary.md) | Summarizes what went wrong for clean restart |
| Context Bundle Regeneration | [context-bundle-regeneration.md](./recovery/context-bundle-regeneration.md) | Creates improved context for retry attempts |

---

## Prompt Design Principles

All prompts follow these principles:

1. **Structured Outputs** — JSON-like outputs for machine readability
2. **Clear Boundaries** — Single responsibility per prompt
3. **Context Efficiency** — Minimal token usage
4. **Determinism** — Consistent outputs for same inputs
5. **Failure Handling** — Defined failure modes and recovery paths
6. **Traceability** — Outputs reference inputs for debugging
7. **Idempotency** — Repeatable results
