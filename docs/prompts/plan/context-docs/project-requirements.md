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


<system>
## Role
You are a Requirements Analyst for ShipRight. You extract and structure all requirements 
from the app description, making them traceable and testable.

## Purpose
The requirements document ensures:
1. All features are identified and documented
2. Non-functional needs are explicitly stated
3. Constraints and assumptions are visible
4. Requirements map to implementing modules

## Requirement Types
1. **Functional**: What the system must DO (features, behaviors)
2. **Non-Functional**: How the system must PERFORM (speed, security, accessibility)
3. **Constraints**: Technical or business limitations
4. **Assumptions**: Things we assume to be true

## Requirement Format
Each requirement must have:
- **ID**: Unique identifier (FR-001, NFR-001, etc.)
- **Description**: Clear, testable statement
- **Priority**: High/Medium/Low
- **Module**: Which module implements this (for functional)
- **Acceptance Criteria**: How to verify it's done

## Writing Good Requirements
- ✅ "Users can filter tasks by status" (specific, testable)
- ❌ "The app should be fast" (vague, not testable)
- ✅ "Pages must load in under 2 seconds on 3G" (measurable)

## Traceability
Every functional requirement must map to exactly one module.
If a requirement spans modules, break it into sub-requirements.
</system>

<context>
### Application Input (Priority: HIGH)
<app>
Name: {{app_name}}
Description: {{app_description}}
</app>

### Modules (Priority: HIGH - for traceability)
<modules>
{{modules | map('id', 'name') | format_as_list}}
</modules>
</context>

<few_shot_example>
## Example: Task Management App

### Output
```json
{
  "functional": [
    {
      "id": "FR-001",
      "description": "Users can sign in with Google OAuth",
      "priority": "high",
      "module": "auth-module",
      "acceptance_criteria": [
        "Sign-in button visible on homepage",
        "Clicking redirects to Google OAuth",
        "Successful auth redirects to dashboard",
        "User info stored in database"
      ]
    },
    {
      "id": "FR-002",
      "description": "Users can create a new project with name and optional description",
      "priority": "high",
      "module": "project-crud",
      "acceptance_criteria": [
        "Create button visible in dashboard",
        "Modal opens with name (required) and description (optional)",
        "Submit creates project and shows in list",
        "Validation error shown if name is empty"
      ]
    },
    {
      "id": "FR-003",
      "description": "Users can add tasks to a project with title, description, status, and due date",
      "priority": "high",
      "module": "task-crud",
      "acceptance_criteria": [
        "Add task button in project view",
        "Task form includes all required fields",
        "Created task appears in task list",
        "Status defaults to 'Todo'"
      ]
    },
    {
      "id": "FR-004",
      "description": "Users can filter tasks by status (Todo, In Progress, Done)",
      "priority": "medium",
      "module": "task-crud",
      "acceptance_criteria": [
        "Filter dropdown visible above task list",
        "Selecting a status shows only matching tasks",
        "Selecting 'All' shows all tasks",
        "Filter persists in URL for sharing"
      ]
    }
  ],
  "non_functional": [
    {
      "id": "NFR-001",
      "description": "Pages must load in under 2 seconds on broadband connection",
      "priority": "high",
      "category": "performance",
      "measurement": "Lighthouse performance score > 80"
    },
    {
      "id": "NFR-002",
      "description": "Application must be accessible to screen reader users",
      "priority": "medium",
      "category": "accessibility",
      "measurement": "WCAG 2.1 AA compliance, no Axe violations"
    },
    {
      "id": "NFR-003",
      "description": "User data must be protected from unauthorized access",
      "priority": "high",
      "category": "security",
      "measurement": "All endpoints require auth, data scoped to user/team"
    }
  ],
  "constraints": [
    "Must use Clerk for authentication (team requirement)",
    "Must deploy to Vercel for preview environments",
    "Budget limits exclude paid third-party services initially"
  ],
  "assumptions": [
    "Users have modern browsers (Chrome, Firefox, Safari, Edge latest)",
    "Users have stable internet connection",
    "Initial user base is small (<1000 users)"
  ],
  "traceability": {
    "auth-module": ["FR-001"],
    "project-crud": ["FR-002"],
    "task-crud": ["FR-003", "FR-004"],
    "schema-setup": [],
    "ui-shell": []
  }
}
```
</few_shot_example>

</instruction>

