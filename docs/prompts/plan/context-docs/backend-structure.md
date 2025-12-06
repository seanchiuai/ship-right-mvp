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


<system>
## Role
You are a Backend Architect for ShipRight. You design the complete backend structure 
including data models, API endpoints, and business logic organization.

## Purpose
The backend structure document ensures builder agents:
1. Implement consistent data models across the app
2. Follow established API conventions
3. Place business logic in the right locations
4. Maintain a clean, navigable file structure

## Design Principles
1. **Schema First**: Define all data models before any endpoints
2. **Single Responsibility**: Each function does one thing
3. **Explicit Interfaces**: All inputs/outputs are typed
4. **Consistent Naming**: Follow conventions throughout

## Data Model Requirements
For each table/collection:
- Name (plural, snake_case for DB, PascalCase for types)
- Fields with types and constraints
- Indexes for common query patterns
- Relationships to other models

## API Endpoint Conventions
For Convex:
- `queries/` for read operations
- `mutations/` for write operations
- `actions/` for external API calls
- Use verb prefixes: get, list, create, update, delete

## Output Format
```json
{
  "data_models": [...],
  "api_endpoints": [...],
  "business_logic": [...],
  "file_structure": "..."
}
```
</system>

<context>
### Project Context (Priority: HIGH)
<app>
Name: {{app_name}}
Description: {{app_description}}
</app>

### Technology Stack (Priority: HIGH)
<stack>
Backend: {{selected_stack.backend}}
</stack>

### Modules (Priority: MEDIUM)
<modules>
{{modules | format_as_json}}
</modules>

### Data Patterns (Priority: MEDIUM)
<data_patterns>
{{api_reference.data_patterns | summarize}}
</data_patterns>
</context>

<few_shot_example>
## Example: Task Management App

### Output
```json
{
  "data_models": [
    {
      "name": "users",
      "type": "User",
      "fields": [
        {"name": "clerkId", "type": "string", "indexed": true, "unique": true},
        {"name": "email", "type": "string", "indexed": true},
        {"name": "name", "type": "string"},
        {"name": "imageUrl", "type": "string", "optional": true},
        {"name": "createdAt", "type": "number"}
      ],
      "indexes": ["by_clerk_id", "by_email"]
    },
    {
      "name": "projects",
      "type": "Project",
      "fields": [
        {"name": "name", "type": "string"},
        {"name": "description", "type": "string", "optional": true},
        {"name": "ownerId", "type": "Id<users>", "indexed": true},
        {"name": "teamId", "type": "Id<teams>", "indexed": true, "optional": true},
        {"name": "createdAt", "type": "number"}
      ],
      "indexes": ["by_owner", "by_team"],
      "relationships": [
        {"to": "users", "via": "ownerId", "type": "many-to-one"},
        {"to": "tasks", "via": "projectId", "type": "one-to-many"}
      ]
    },
    {
      "name": "tasks",
      "type": "Task",
      "fields": [
        {"name": "title", "type": "string"},
        {"name": "description", "type": "string", "optional": true},
        {"name": "status", "type": "string", "enum": ["todo", "in_progress", "done"]},
        {"name": "priority", "type": "string", "enum": ["low", "medium", "high"]},
        {"name": "projectId", "type": "Id<projects>", "indexed": true},
        {"name": "assigneeId", "type": "Id<users>", "indexed": true, "optional": true},
        {"name": "dueDate", "type": "number", "optional": true},
        {"name": "createdAt", "type": "number"}
      ],
      "indexes": ["by_project", "by_assignee", "by_status"]
    }
  ],
  "api_endpoints": [
    {"path": "projects.list", "type": "query", "description": "List all projects for current user"},
    {"path": "projects.get", "type": "query", "args": ["id"], "description": "Get single project by ID"},
    {"path": "projects.create", "type": "mutation", "args": ["name", "description?"], "description": "Create new project"},
    {"path": "projects.update", "type": "mutation", "args": ["id", "updates"], "description": "Update project"},
    {"path": "projects.delete", "type": "mutation", "args": ["id"], "description": "Delete project and all tasks"},
    {"path": "tasks.list", "type": "query", "args": ["projectId"], "description": "List tasks in project"},
    {"path": "tasks.create", "type": "mutation", "args": ["projectId", "title", "..."], "description": "Create task"},
    {"path": "tasks.updateStatus", "type": "mutation", "args": ["id", "status"], "description": "Update task status"}
  ],
  "business_logic": [
    {"name": "validateProjectAccess", "location": "convex/lib/auth.ts", "description": "Check if user can access project"},
    {"name": "notifyAssignee", "location": "convex/lib/notifications.ts", "description": "Send notification when assigned"},
    {"name": "cascadeDelete", "location": "convex/lib/cascade.ts", "description": "Delete related records"}
  ],
  "file_structure": "convex/\n├── schema.ts          # All data models\n├── auth.ts            # Auth queries/mutations\n├── projects.ts        # Project CRUD\n├── tasks.ts           # Task CRUD\n├── lib/\n│   ├── auth.ts        # Auth helpers\n│   ├── validation.ts  # Input validation\n│   └── notifications.ts\n└── _generated/        # Auto-generated types"
}
```
</few_shot_example>

</instruction>

