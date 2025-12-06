# Stack Analysis Prompt

**Phase:** Research  
**Agent:** Research Agent (LangGraph)  
**Temporal Activity:** `research_activity`

---

## Purpose

Analyze the user's app description and automatically select the optimal technology stack for the project. The agent must understand the app requirements and recommend technologies that fit the project's needs.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `app_name` | `string` | The name of the application provided by the user |
| `app_description` | `string` | A detailed description of what the app should do |
| `available_stacks` | `object` | Pre-defined list of supported technology options for frontend, backend, auth, storage, and APIs |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `selected_stack` | `object` | The chosen technologies containing: `frontend`, `backend`, `auth`, `storage`, `external_apis` |
| `reasoning` | `string` | Explanation of why each technology was selected |
| `complexity_assessment` | `string` | Rating of project complexity (low/medium/high) with justification |

---

## Expected Behavior

- Parse the app description to identify key features (e.g., real-time data, user authentication, file uploads)
- Match features to appropriate technologies from the available stacks
- Consider trade-offs between simplicity and capability
- Default to the core stack (Next.js, React, Tailwind, Convex) unless requirements demand otherwise
