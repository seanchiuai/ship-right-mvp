# Tech Stack Summary Document Prompt

**Phase:** Plan  
**Agent:** Plan Agent (LangGraph)  
**Temporal Activity:** `plan_activity`

---

## Purpose

Provide a condensed reference of the tech stack for quick lookup during implementation.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `selected_stack` | `object` | Technology stack |
| `tech_docs` | `array<object>` | Tech stack documentation |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `tech_summary` | `object` | Tech stack summary document |
| `tech_summary.stack_table` | `string` | Markdown table of all technologies and their roles |
| `tech_summary.version_pins` | `object` | Specific versions to use for each technology |
| `tech_summary.quick_reference` | `object` | Most common commands and patterns per technology |
| `tech_summary.integration_notes` | `array<string>` | Notes on how technologies integrate |

---

## Expected Behavior

- Create concise, scannable summary of all technologies
- Pin specific versions to ensure reproducibility
- Include most-used commands and patterns for quick reference
- Document integration points between technologies
