# App Flow Chart Document Prompt

**Phase:** Plan  
**Agent:** Plan Agent (LangGraph)  
**Temporal Activity:** `plan_activity`

---

## Purpose

Create a visual/textual representation of the application's user flows and state transitions.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `app_name` | `string` | Application name |
| `app_description` | `string` | Application description |
| `modules` | `array<object>` | Module definitions |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `flow_chart` | `object` | Flow chart document |
| `flow_chart.user_journeys` | `array<object>` | Primary user journeys through the app |
| `flow_chart.screens` | `array<object>` | List of screens/pages with descriptions |
| `flow_chart.transitions` | `array<object>` | How users move between screens |
| `flow_chart.mermaid_diagram` | `string` | Mermaid.js diagram code for visualization |

---

## Expected Behavior

- Map all primary user journeys from entry to completion
- Identify all unique screens/pages in the application
- Document navigation paths and triggers
- Generate valid Mermaid.js diagrams for visual representation
