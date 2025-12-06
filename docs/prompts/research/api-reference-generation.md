# API Reference Generation Prompt

**Phase:** Research  
**Agent:** Research Agent (LangGraph)  
**Temporal Activity:** `research_activity`

---

## Purpose

Generate reusable API reference documentation for common patterns that Builder Agents will use during implementation. This includes auth patterns, data/query patterns, and UI component patterns.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `app_name` | `string` | The name of the application |
| `app_description` | `string` | The application description |
| `selected_stack` | `object` | The technology stack |
| `tech_docs` | `array<object>` | The generated tech stack docs |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `auth_patterns` | `object` | Authentication patterns documentation |
| `auth_patterns.setup` | `string` | How to set up authentication |
| `auth_patterns.patterns` | `array<object>` | Common auth patterns with code examples |
| `data_patterns` | `object` | Data/query patterns documentation |
| `data_patterns.schema_design` | `string` | How to structure data schemas |
| `data_patterns.query_patterns` | `array<object>` | Common query patterns with code examples |
| `ui_patterns` | `object` | UI component patterns |
| `ui_patterns.components` | `array<object>` | Reusable UI component patterns with code examples |

---

## Expected Behavior

- Generate code snippets that are copy-paste ready
- Use the specific syntax and patterns of the selected technologies
- Include both simple and complex pattern variations
- Ensure patterns are consistent with each other
