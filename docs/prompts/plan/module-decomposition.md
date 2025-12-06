# Module Decomposition Prompt

**Phase:** Plan  
**Agent:** Plan Agent (LangGraph)  
**Temporal Activity:** `plan_activity`

---

## Purpose

Break down the application into smaller, testable, independently-buildable modules. Each module should have clear boundaries, inputs, outputs, and a definition of done.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `app_name` | `string` | The name of the application |
| `app_description` | `string` | The application description |
| `selected_stack` | `object` | The chosen technology stack |
| `tech_docs` | `array<object>` | Tech stack documentation |
| `api_reference` | `object` | API reference documentation |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `modules` | `array<object>` | Array of module definitions |
| `modules[].id` | `string` | Unique module identifier |
| `modules[].name` | `string` | Human-readable module name |
| `modules[].goal` | `string` | What this module accomplishes |
| `modules[].files` | `array<string>` | List of files this module will create/modify |
| `modules[].inputs` | `array<object>` | Dependencies from other modules or external sources |
| `modules[].outputs` | `array<object>` | What this module produces for other modules |
| `modules[].definition_of_done` | `array<string>` | Criteria that must pass for module completion |
| `modules[].checkpoints` | `array<string>` | Intermediate verification points |
| `modules[].estimated_complexity` | `string` | low/medium/high complexity rating |

---

## Expected Behavior

- Create modules that are as independent as possible
- Each module should be completable in a single builder session
- Files should not be touched by multiple modules (to prevent merge conflicts)
- Order modules from foundational to feature-specific
