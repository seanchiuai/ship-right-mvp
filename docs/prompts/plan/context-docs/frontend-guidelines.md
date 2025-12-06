# Frontend Guidelines Document Prompt

**Phase:** Plan  
**Agent:** Plan Agent (LangGraph)  
**Temporal Activity:** `plan_activity`

---

## Purpose

Establish frontend conventions including component structure, styling approach, and state management patterns.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `app_name` | `string` | Application name |
| `selected_stack` | `object` | Technology stack |
| `ui_patterns` | `object` | UI patterns from API reference |
| `flow_chart` | `object` | App flow chart |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `frontend_guidelines` | `object` | Frontend guidelines document |
| `frontend_guidelines.component_structure` | `string` | How to organize components |
| `frontend_guidelines.naming_conventions` | `object` | Naming conventions for files, components, functions |
| `frontend_guidelines.styling_approach` | `object` | Tailwind patterns, theme variables, responsive breakpoints |
| `frontend_guidelines.state_management` | `object` | How to handle local and global state |
| `frontend_guidelines.file_structure` | `string` | Directory structure for frontend code |

---

## Expected Behavior

- Define clear component organization (atomic design, feature-based, etc.)
- Establish consistent naming conventions across the codebase
- Document Tailwind usage patterns and custom theme configuration
- Specify state management approach (local vs global, tools to use)
- Provide clear directory structure following stack conventions
