# Context Bundle Regeneration Prompt

**Phase:** Recovery  
**Agent:** Recovery Agent (LangGraph)  
**Temporal Activity:** `implement_activity` (failure path)

---

## Purpose

Generate a new, improved context bundle for a fresh builder agent after a failure. The new bundle should address identified gaps and include failure learnings.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `module` | `object` | The module to retry |
| `failure_summary` | `object` | Summary of previous failure |
| `original_context_bundle` | `object` | The context bundle that led to failure |
| `context_gaps` | `array<string>` | Identified gaps in context |
| `all_context_documents` | `object` | Full context documents (to extract more if needed) |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `new_context_bundle` | `object` | Regenerated context bundle |
| `new_context_bundle.core_context` | `object` | Essential context for the module |
| `new_context_bundle.additional_context` | `object` | New context addressing gaps |
| `new_context_bundle.failure_learnings` | `array<string>` | Key learnings from failure to avoid |
| `new_context_bundle.constraints` | `array<string>` | Explicit constraints based on what didn't work |
| `changes_made` | `array<string>` | What changed vs. original bundle |

---

## Expected Behavior

- Address all identified context gaps
- Include failure learnings prominently
- Keep bundle size reasonable (don't overload)
- Add explicit constraints to avoid past mistakes
