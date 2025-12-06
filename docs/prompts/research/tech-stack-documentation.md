# Tech Stack Documentation Prompt

**Phase:** Research  
**Agent:** Research Agent (LangGraph)  
**Temporal Activity:** `research_activity`

---

## Purpose

Generate comprehensive documentation for each selected technology, explaining what it is, why it fits the project, and best practices for using it within this specific application context.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `app_name` | `string` | The name of the application |
| `app_description` | `string` | The application description |
| `selected_stack` | `object` | The technology stack chosen by the Stack Analysis step |
| `complexity_assessment` | `string` | The complexity rating from the previous step |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `tech_docs` | `array<object>` | Array of documentation objects, one per technology |
| `tech_docs[].technology` | `string` | Name of the technology |
| `tech_docs[].overview` | `string` | What this technology is and its role in the project |
| `tech_docs[].rationale` | `string` | Why this technology was chosen for this specific app |
| `tech_docs[].best_practices` | `array<string>` | List of best practices relevant to this project |
| `tech_docs[].gotchas` | `array<string>` | Common pitfalls to avoid |

---

## Expected Behavior

- Generate context-aware documentation (not generic boilerplate)
- Focus on how technologies integrate with each other
- Include project-specific recommendations
- Keep documentation concise but actionable
