# Hour 2: LangGraph Nodes Tests

**Phase:** H2 - LangGraph Nodes (1:00 - 2:00)  
**Status:** ✅ COMPLETED (per hackathon.md)

---

## Prerequisites

Before running these tests:
1. Ensure `.env.local` has `GOOGLE_API_KEY` set
2. Activate Python virtual environment: `source .venv/bin/activate`

---

## H2.1 - Identity Node Tests

### Test 2.1.1: Identity Node Import
**Type:** Automated  
**Expected Duration:** 5 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.identity import identity_node
print(f'Function: {identity_node.__name__}')
print('✅ Identity node imported successfully')
"
```

**✅ Pass Criteria:**
- [ ] No import errors
- [ ] Function name prints correctly

---

### Test 2.1.2: Identity Node Generates Value Proposition
**Type:** Automated (requires API key)  
**Expected Duration:** 10-30 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.identity import identity_node

state = {
    'app_name': 'TestApp',
    'description': 'A simple task management app for developers',
    'target_users': 'Software developers'
}

result = identity_node(state)
assert 'value_prop' in result, 'Missing value_prop in result'
assert len(result['value_prop']) > 50, 'Value proposition too short'
print(f'Value prop length: {len(result[\"value_prop\"])} chars')
print('✅ Identity node generates value proposition')
"
```

**✅ Pass Criteria:**
- [ ] Returns dictionary with `value_prop` key
- [ ] Value proposition is at least 50 characters
- [ ] No API errors (check for rate limits or auth issues)

---

## H2.2 - Features Node Tests

### Test 2.2.1: Features Node Import
**Type:** Automated  
**Expected Duration:** 5 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.features import features_node
print('✅ Features node imported successfully')
"
```

**✅ Pass Criteria:**
- [ ] No import errors

---

### Test 2.2.2: Features Node Generates MVP Features + Roadmap
**Type:** Automated (requires API key)  
**Expected Duration:** 15-45 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.features import features_node

state = {
    'app_name': 'TaskFlow',
    'description': 'Kanban board for freelancers',
    'value_prop': 'A streamlined task management solution designed specifically for freelancers',
    'desired_features': ['Drag and drop', 'Time tracking', 'Client projects']
}

result = features_node(state)

# Check MVP features
assert 'mvp_features' in result, 'Missing mvp_features'
assert isinstance(result['mvp_features'], list), 'mvp_features should be a list'
assert len(result['mvp_features']) >= 3, 'Should have at least 3 MVP features'

# Check roadmap (if implemented)
if 'roadmap' in result:
    print(f'Roadmap phases: {len(result[\"roadmap\"])}')

print(f'MVP features: {len(result[\"mvp_features\"])}')
print('✅ Features node generates MVP features')
"
```

**✅ Pass Criteria:**
- [ ] Returns `mvp_features` as a list
- [ ] At least 3 MVP features generated
- [ ] Optional: `roadmap` with multiple phases

---

## H2.3 - Architecture Node Tests

### Test 2.3.1: Architecture Node Import
**Type:** Automated  
**Expected Duration:** 5 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.architecture import architecture_node
print('✅ Architecture node imported successfully')
"
```

**✅ Pass Criteria:**
- [ ] No import errors

---

### Test 2.3.2: Architecture Node Generates Diagram + Models
**Type:** Automated (requires API key)  
**Expected Duration:** 20-60 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.architecture import architecture_node

state = {
    'app_name': 'TaskFlow',
    'description': 'Kanban board for freelancers',
    'mvp_features': [
        'Drag and drop task management',
        'Project organization',
        'Time tracking per task'
    ]
}

result = architecture_node(state)

# Check for Mermaid diagram
assert 'architecture_diagram' in result, 'Missing architecture_diagram'
assert 'mermaid' in result['architecture_diagram'].lower() or 'graph' in result['architecture_diagram'].lower(), 'Should contain Mermaid syntax'

# Check for data models
assert 'data_models' in result, 'Missing data_models'
assert len(result['data_models']) >= 2, 'Should have at least 2 data models'

# Check for API routes
assert 'api_routes' in result, 'Missing api_routes'
assert len(result['api_routes']) >= 3, 'Should have at least 3 API routes'

print(f'Diagram length: {len(result[\"architecture_diagram\"])} chars')
print(f'Data models: {len(result[\"data_models\"])}')
print(f'API routes: {len(result[\"api_routes\"])}')
print('✅ Architecture node generates complete architecture')
"
```

**✅ Pass Criteria:**
- [ ] Returns `architecture_diagram` with Mermaid syntax
- [ ] Returns `data_models` list (at least 2)
- [ ] Returns `api_routes` list (at least 3)

---

## H2.4 - Tech Stack + PRD Generation Tests

### Test 2.4.1: Tech Stack Node Import
**Type:** Automated  
**Expected Duration:** 5 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.tech_stack import tech_stack_node
print('✅ Tech stack node imported successfully')
"
```

**✅ Pass Criteria:**
- [ ] No import errors

---

### Test 2.4.2: Tech Stack Node Generates Recommendations
**Type:** Automated (requires API key)  
**Expected Duration:** 15-45 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.tech_stack import tech_stack_node

state = {
    'app_name': 'TaskFlow',
    'description': 'Kanban board for freelancers',
    'mvp_features': ['Drag and drop', 'Time tracking'],
    'data_models': ['User', 'Project', 'Task'],
    'api_routes': ['/api/tasks', '/api/projects']
}

result = tech_stack_node(state)

assert 'tech_stack' in result, 'Missing tech_stack'
tech = result['tech_stack']

# Check for key sections
sections = ['frontend', 'backend', 'database']
for section in sections:
    assert section in str(tech).lower(), f'Missing {section} in tech stack'

print(f'Tech stack generated: {type(tech)}')
print('✅ Tech stack node generates recommendations')
"
```

**✅ Pass Criteria:**
- [ ] Returns `tech_stack` with frontend, backend, database recommendations
- [ ] Recommendations are justified/explained

---

### Test 2.4.3: PRD Generation Node Import
**Type:** Automated  
**Expected Duration:** 5 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.generate_prd import generate_prd_node
print('✅ PRD generation node imported successfully')
"
```

**✅ Pass Criteria:**
- [ ] No import errors

---

### Test 2.4.4: PRD Generation Creates Complete Document
**Type:** Automated (requires API key)  
**Expected Duration:** 30-90 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.nodes.generate_prd import generate_prd_node

state = {
    'app_name': 'TaskFlow',
    'description': 'A Kanban board for freelancers to manage projects and track time',
    'target_users': 'Freelancers and independent contractors',
    'value_prop': 'Streamlined project management designed for solo workers',
    'mvp_features': ['Kanban boards', 'Time tracking', 'Client management'],
    'roadmap': [
        {'phase': 'MVP', 'features': ['Core Kanban']},
        {'phase': 'V2', 'features': ['Invoicing']}
    ],
    'architecture_diagram': 'graph TD; A-->B',
    'data_models': ['User', 'Project', 'Task', 'TimeEntry'],
    'api_routes': ['/api/tasks', '/api/projects', '/api/time'],
    'tech_stack': {
        'frontend': 'Next.js 14',
        'backend': 'Node.js',
        'database': 'PostgreSQL'
    }
}

result = generate_prd_node(state)

assert 'final_prd' in result, 'Missing final_prd'
prd = result['final_prd']

# Validate PRD completeness
assert len(prd) > 3000, 'PRD should be at least 3000 characters'
assert 'TaskFlow' in prd, 'PRD should mention app name'

# Check for key sections
sections = ['feature', 'architecture', 'tech']
for section in sections:
    assert section.lower() in prd.lower(), f'PRD missing section about {section}'

print(f'PRD length: {len(prd)} characters')
print('✅ PRD generation creates complete document')
"
```

**✅ Pass Criteria:**
- [ ] Returns `final_prd` markdown string
- [ ] PRD is at least 3000 characters
- [ ] PRD includes app name and key sections (features, architecture, tech)

---

## H2.5 - Full Workflow Integration Test

### Test 2.5.1: End-to-End Workflow Execution
**Type:** Automated (requires API key)  
**Expected Duration:** 2-5 minutes

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.graph import app

input_state = {
    'app_name': 'MealPrep',
    'description': 'AI-powered meal planning app that generates weekly meal plans based on dietary preferences',
    'target_users': 'Busy professionals who want to eat healthy',
    'desired_features': ['Weekly meal plans', 'Grocery lists', 'Nutrition tracking']
}

print('Starting full workflow...')
result = app.invoke(input_state)

# Validate all outputs present
required_outputs = ['value_prop', 'mvp_features', 'architecture_diagram', 'tech_stack', 'final_prd']
for output in required_outputs:
    assert output in result, f'Missing {output} in final result'
    print(f'✅ {output}: present')

print(f'\\nFinal PRD length: {len(result[\"final_prd\"])} characters')
print('\\n✅ FULL WORKFLOW COMPLETED SUCCESSFULLY')
"
```

**✅ Pass Criteria:**
- [ ] All 5 nodes execute without error
- [ ] Result contains: value_prop, mvp_features, architecture_diagram, tech_stack, final_prd
- [ ] Final PRD is a complete document

---

## Hour 2 Summary Checklist

| Test ID | Description | Status |
|---------|-------------|--------|
| 2.1.1 | Identity Node Import | ⬜ |
| 2.1.2 | Identity Value Proposition | ⬜ |
| 2.2.1 | Features Node Import | ⬜ |
| 2.2.2 | Features MVP + Roadmap | ⬜ |
| 2.3.1 | Architecture Node Import | ⬜ |
| 2.3.2 | Architecture Diagram + Models | ⬜ |
| 2.4.1 | Tech Stack Node Import | ⬜ |
| 2.4.2 | Tech Stack Recommendations | ⬜ |
| 2.4.3 | PRD Generation Node Import | ⬜ |
| 2.4.4 | PRD Complete Document | ⬜ |
| 2.5.1 | Full Workflow E2E | ⬜ |

**Hour 2 Complete When:** All 11 tests pass ✅
