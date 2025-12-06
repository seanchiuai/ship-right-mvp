# Project Requirements Document Prompt

**Phase:** Plan  
**Agent:** Plan Agent (LangGraph)  
**Temporal Activity:** `plan_activity`

---

## Purpose

Consolidate all requirements derived from the app description into a structured, referenceable format.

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
| `requirements` | `object` | Requirements document |
| `requirements.functional` | `array<object>` | Functional requirements with IDs and descriptions |
| `requirements.non_functional` | `array<object>` | Non-functional requirements (performance, security, etc.) |
| `requirements.constraints` | `array<string>` | Technical or business constraints |
| `requirements.assumptions` | `array<string>` | Assumptions made during planning |
| `requirements.traceability` | `object` | Mapping of requirements to modules |

---

## Expected Behavior

- Extract all functional requirements from app description
- Identify implicit non-functional requirements (performance, security, accessibility)
- Document any constraints that affect implementation
- Track assumptions made during analysis
- Create traceability matrix linking requirements to implementing modules
