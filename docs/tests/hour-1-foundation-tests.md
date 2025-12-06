# Hour 1: Foundation Tests

**Phase:** H1 - Foundation (0:00 - 1:00)  
**Status:** ✅ COMPLETED (per hackathon.md)

---

## H1.1 - Project Setup Tests

### Test 1.1.1: Next.js Dev Server
**Type:** Manual  
**Expected Duration:** 30 seconds

```bash
npm run dev
```

**✅ Pass Criteria:**
- [ ] No errors in terminal output
- [ ] `http://localhost:3000` loads in browser
- [ ] Page renders with basic content (not a blank page or error)

---

### Test 1.1.2: TypeScript Configuration
**Type:** Manual  
**Expected Duration:** 15 seconds

```bash
npx tsc --noEmit
```

**✅ Pass Criteria:**
- [ ] Command exits with code 0 (no type errors)
- [ ] No error output in terminal

---

### Test 1.1.3: Tailwind CSS Working
**Type:** Manual  
**Expected Duration:** 30 seconds

Check `app/globals.css` contains Tailwind directives:
```bash
grep -E "@tailwind (base|components|utilities)" app/globals.css
```

**✅ Pass Criteria:**
- [ ] All three Tailwind directives present (`@tailwind base`, `@tailwind components`, `@tailwind utilities`)
- [ ] Dev server applies styles (inspect any styled element in browser DevTools)

---

### Test 1.1.4: shadcn/ui Components Installed
**Type:** Automated  
**Expected Duration:** 10 seconds

```bash
# Verify required shadcn components exist
ls -la components/ui/
```

**✅ Pass Criteria:**
- [ ] `button.tsx` exists
- [ ] `card.tsx` exists
- [ ] `input.tsx` exists
- [ ] `textarea.tsx` exists
- [ ] `progress.tsx` exists
- [ ] `badge.tsx` exists
- [ ] `separator.tsx` exists
- [ ] `skeleton.tsx` exists (total: 8 components)

---

## H1.2 - Python LangGraph Setup Tests

### Test 1.2.1: Python Virtual Environment
**Type:** Manual  
**Expected Duration:** 15 seconds

```bash
source .venv/bin/activate
python --version
```

**✅ Pass Criteria:**
- [ ] Virtual environment activates without error
- [ ] Python version is 3.11+ (output shows `Python 3.x.x`)

---

### Test 1.2.2: Python Dependencies Installed
**Type:** Automated  
**Expected Duration:** 30 seconds

```bash
source .venv/bin/activate
pip list | grep -E "langgraph|google-generativeai|anthropic|httpx|python-dotenv"
```

**✅ Pass Criteria:**
- [ ] `langgraph` version shows (e.g., 1.0.4)
- [ ] `google-generativeai` version shows (e.g., 0.8.5)
- [ ] `anthropic` version shows (e.g., 0.75.0)
- [ ] `httpx` installed
- [ ] `python-dotenv` installed

---

### Test 1.2.3: LangGraph Directory Structure
**Type:** Automated  
**Expected Duration:** 10 seconds

```bash
ls -la lib/langgraph/
ls -la lib/langgraph/nodes/
ls -la lib/langgraph/tools/
ls -la lib/langgraph/prompts/
```

**✅ Pass Criteria:**
- [ ] `lib/langgraph/` directory exists
- [ ] `lib/langgraph/nodes/` exists with `__init__.py`
- [ ] `lib/langgraph/tools/` exists with `__init__.py`
- [ ] `lib/langgraph/prompts/` exists with `__init__.py`

---

## H1.3 - LangGraph State + Graph Shell Tests

### Test 1.3.1: PRDState Definition
**Type:** Automated (Python)  
**Expected Duration:** 10 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.state import PRDState
import typing
hints = typing.get_type_hints(PRDState)
print(f'PRDState fields: {len(hints)}')
assert len(hints) >= 10, 'PRDState should have at least 10 fields'
print('✅ PRDState validated')
"
```

**✅ Pass Criteria:**
- [ ] No import errors
- [ ] PRDState has at least 10 typed fields
- [ ] Script prints "✅ PRDState validated"

---

### Test 1.3.2: Graph Compilation
**Type:** Automated (Python)  
**Expected Duration:** 15 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.graph import app
print(f'Graph type: {type(app).__name__}')
print('✅ Graph imported and compiled successfully')
"
```

**✅ Pass Criteria:**
- [ ] No import errors
- [ ] Graph type output shows `CompiledStateGraph` or similar
- [ ] Script prints "✅ Graph imported and compiled successfully"

---

### Test 1.3.3: Graph Has Required Nodes
**Type:** Automated (Python)  
**Expected Duration:** 10 seconds

```bash
source .venv/bin/activate
python -c "
from lib.langgraph.graph import app
nodes = list(app.get_graph().nodes.keys())
required = ['identity', 'features', 'architecture', 'tech_stack', 'generate_prd']
for req in required:
    assert req in nodes or req.replace('_', '') in str(nodes), f'Missing node: {req}'
print(f'Nodes found: {nodes}')
print('✅ All required nodes present')
"
```

**✅ Pass Criteria:**
- [ ] All 5 workflow nodes exist: identity, features, architecture, tech_stack, generate_prd
- [ ] Script prints "✅ All required nodes present"

---

## Hour 1 Summary Checklist

| Test ID | Description | Status |
|---------|-------------|--------|
| 1.1.1 | Next.js Dev Server | ⬜ |
| 1.1.2 | TypeScript Configuration | ⬜ |
| 1.1.3 | Tailwind CSS Working | ⬜ |
| 1.1.4 | shadcn/ui Components | ⬜ |
| 1.2.1 | Python Virtual Environment | ⬜ |
| 1.2.2 | Python Dependencies | ⬜ |
| 1.2.3 | LangGraph Directory Structure | ⬜ |
| 1.3.1 | PRDState Definition | ⬜ |
| 1.3.2 | Graph Compilation | ⬜ |
| 1.3.3 | Graph Has Required Nodes | ⬜ |

**Hour 1 Complete When:** All 10 tests pass ✅
