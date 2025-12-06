# Dependency Graph Generation Prompt

**Phase:** Plan  
**Agent:** Plan Agent (LangGraph)  
**Temporal Activity:** `plan_activity`

---

## Purpose

Generate a directed acyclic graph (DAG) showing module dependencies, enabling Temporal to schedule parallel sandbox activities where possible.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `modules` | `array<object>` | The module definitions from the Module Decomposition step |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `dependency_graph` | `object` | Graph structure |
| `dependency_graph.nodes` | `array<object>` | Module nodes with id and metadata |
| `dependency_graph.edges` | `array<object>` | Dependencies as `{from: module_id, to: module_id}` |
| `parallel_groups` | `array<array<string>>` | Groups of module IDs that can be executed in parallel |
| `execution_order` | `array<string>` | Topologically sorted list of module IDs |
| `critical_path` | `array<string>` | The longest dependency chain (determines minimum build time) |

---

## Expected Behavior

- Identify all true dependencies (not just ordering preferences)
- Maximize parallelism where modules don't share file dependencies
- Detect and report any circular dependencies as errors
- Provide execution order that respects all dependencies
