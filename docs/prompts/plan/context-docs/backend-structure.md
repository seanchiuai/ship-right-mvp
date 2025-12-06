# Backend Structure Document Prompt

**Phase:** Plan  
**Agent:** Plan Agent (LangGraph)  
**Temporal Activity:** `plan_activity`

---

## Purpose

Document the backend architecture including data models, API endpoints, and business logic organization.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `app_name` | `string` | Application name |
| `app_description` | `string` | Application description |
| `selected_stack` | `object` | Technology stack |
| `modules` | `array<object>` | Module definitions |
| `data_patterns` | `object` | Data patterns from API reference |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `backend_structure` | `object` | Backend structure document |
| `backend_structure.data_models` | `array<object>` | Schema definitions with fields and types |
| `backend_structure.api_endpoints` | `array<object>` | API endpoints with methods, paths, and handlers |
| `backend_structure.business_logic` | `array<object>` | Key business logic functions and their locations |
| `backend_structure.file_structure` | `string` | Directory structure for backend code |

---

## Expected Behavior

- Define complete data schemas with all fields, types, and relationships
- Document all API endpoints with expected request/response formats
- Identify and locate key business logic functions
- Provide clear directory structure following stack conventions
