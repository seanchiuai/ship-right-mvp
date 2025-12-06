# Build Orchestrator Prompt

**Phase:** Implement  
**Agent:** Orchestrator Agent (LangGraph)  
**Temporal Activity:** `implement_activity`

---

## Purpose

Coordinate the overall build process, deciding which modules to build next, monitoring progress, and handling cross-module coordination.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `dependency_graph` | `object` | The module dependency graph |
| `parallel_groups` | `array<array<string>>` | Groups of parallelizable modules |
| `module_statuses` | `object` | Current status of each module (pending/in_progress/completed/failed) |
| `context_documents` | `object` | All five context documents |
| `available_sandboxes` | `number` | Number of E2B sandboxes available for parallel execution |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `next_actions` | `array<object>` | Actions to take |
| `next_actions[].type` | `string` | Action type: `spawn_builder`, `wait`, `merge`, `retry`, `complete` |
| `next_actions[].module_id` | `string` | Module ID to act on (if applicable) |
| `next_actions[].context_bundle` | `object` | Context to pass to builder (if spawning) |
| `overall_progress` | `number` | Percentage completion (0-100) |
| `blocking_issues` | `array<string>` | Any issues blocking progress |

---

## Expected Behavior

- Maximize parallelism within sandbox constraints
- Only spawn builders for modules whose dependencies are complete
- Monitor for stuck or failed builders
- Coordinate GitHub PR creation as modules complete
