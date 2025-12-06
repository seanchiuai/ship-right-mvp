# Hour 3: Frontend + API Integration Tests

**Phase:** H3 - Frontend + API Integration (2:00 - 3:00)  
**Status:** ⏳ NOT STARTED (per hackathon.md)

---

## Prerequisites

Before running these tests:
1. Next.js dev server running: `npm run dev`
2. Python virtual environment activated: `source .venv/bin/activate`
3. API key configured in `.env.local`

---

## H3.1 - FastAPI Backend Tests

### Test 3.1.1: FastAPI Server Starts
**Type:** Manual  
**Expected Duration:** 30 seconds

```bash
source .venv/bin/activate
uvicorn lib.langgraph.server:app --port 8000 --reload
```

**✅ Pass Criteria:**
- [ ] Server starts without import errors
- [ ] Terminal shows `Uvicorn running on http://127.0.0.1:8000`
- [ ] No Python exceptions in output

---

### Test 3.1.2: FastAPI Endpoint Exists
**Type:** Manual  
**Expected Duration:** 15 seconds

```bash
curl http://localhost:8000/docs
```

Or open `http://localhost:8000/docs` in browser.

**✅ Pass Criteria:**
- [ ] Swagger UI loads showing API documentation
- [ ] `/api/prd/workflow` POST endpoint visible

---

### Test 3.1.3: Workflow Endpoint Returns Stream
**Type:** Manual  
**Expected Duration:** 60 seconds

```bash
curl -X POST http://localhost:8000/api/prd/workflow \
  -H "Content-Type: application/json" \
  -d '{
    "app_name": "TestApp",
    "description": "A simple test app",
    "target_users": "Developers"
  }' \
  --no-buffer
```

**✅ Pass Criteria:**
- [ ] Response streams back (not single response)
- [ ] Output contains `data:` prefixed lines (SSE format)
- [ ] Each chunk contains valid JSON
- [ ] Multiple chunks received as workflow progresses

---

### Test 3.1.4: Workflow Endpoint Full Completion
**Type:** Manual  
**Expected Duration:** 3-5 minutes

Use the same curl command as 3.1.3 but wait for completion.

**✅ Pass Criteria:**
- [ ] All 5 workflow steps stream back
- [ ] Final chunk contains `final_prd`
- [ ] No error events in stream
- [ ] Stream closes cleanly after completion

---

## H3.2 - Landing Page Tests

### Test 3.2.1: Landing Page Renders
**Type:** Manual (Browser)  
**Expected Duration:** 15 seconds

Navigate to `http://localhost:3000`

**✅ Pass Criteria:**
- [ ] Page loads without errors (check browser console)
- [ ] Hero section visible with title "Ship Right" (or similar branding)
- [ ] No blank/white page
- [ ] No React hydration errors in console

---

### Test 3.2.2: Create PRD Button Exists and Routes
**Type:** Manual (Browser)  
**Expected Duration:** 15 seconds

On landing page, find the "Create PRD" (or "Start") button.

**✅ Pass Criteria:**
- [ ] Button is visible and clickable
- [ ] Clicking routes to `/prd/new` (or wizard page)
- [ ] No 404 error on the target route

---

### Test 3.2.3: Landing Page Responsive
**Type:** Manual (Browser DevTools)  
**Expected Duration:** 30 seconds

Use Chrome DevTools device toolbar to test different sizes.

**✅ Pass Criteria:**
- [ ] Desktop (1920x1080): Content centered, readable
- [ ] Tablet (768x1024): Layout adjusts appropriately
- [ ] Mobile (375x667): No horizontal scroll, button accessible

---

## H3.3 - PRD Wizard Component Tests

### Test 3.3.1: Wizard Page Loads
**Type:** Manual (Browser)  
**Expected Duration:** 15 seconds

Navigate to `http://localhost:3000/prd/new`

**✅ Pass Criteria:**
- [ ] Page loads without errors
- [ ] Shows Step 1 form (App Name, Description inputs)
- [ ] Step indicator shows step 1 of 5 (or similar)

---

### Test 3.3.2: Step 1 Form - Basic Info
**Type:** Manual (Browser)  
**Expected Duration:** 30 seconds

Fill out Step 1 form:
- App Name: "TaskFlow"
- Description: "A Kanban board for freelancers"
- Target Users: "Freelancers and contractors"

**✅ Pass Criteria:**
- [ ] All input fields accept text
- [ ] Input validation works (required fields show error if empty)
- [ ] "Next" or "Analyze" button becomes active
- [ ] Form state is preserved when clicking away and back

---

### Test 3.3.3: Step Indicator Component
**Type:** Manual (Browser)  
**Expected Duration:** 30 seconds

Observe the step indicator while navigating through steps.

**✅ Pass Criteria:**
- [ ] Shows all 5 steps visually
- [ ] Current step highlighted/distinct
- [ ] Completed steps show checkmark (✓)
- [ ] Future steps appear pending (○ or dimmed)
- [ ] Processing step shows loading indicator (⟳ or spinner)

---

### Test 3.3.4: Agent Thinking Display
**Type:** Manual (Browser)  
**Expected Duration:** 60 seconds

After submitting Step 1, observe the "thinking" or streaming output area.

**✅ Pass Criteria:**
- [ ] Loading state visible while API processes
- [ ] Streaming text appears as LLM generates (not all at once)
- [ ] Current node/step name displayed (e.g., "Analyzing identity...")
- [ ] Text is readable and formatted

---

### Test 3.3.5: Navigation Between Steps
**Type:** Manual (Browser)  
**Expected Duration:** 45 seconds

After completing Step 1, proceed through remaining steps.

**✅ Pass Criteria:**
- [ ] Can navigate to Step 2 after Step 1 completes
- [ ] Each step shows relevant form or output
- [ ] Back navigation works (can review previous steps)
- [ ] Cannot skip ahead to uncompleted steps
- [ ] Progress persists across navigation

---

### Test 3.3.6: Form Validation
**Type:** Manual (Browser)  
**Expected Duration:** 30 seconds

Test validation on Step 1 form.

**✅ Pass Criteria:**
- [ ] Submit with empty required fields shows error
- [ ] Error messages are clear and specific
- [ ] Valid input clears error state
- [ ] Form doesn't submit until all required fields valid

---

## Hour 3 Summary Checklist

| Test ID | Description | Status |
|---------|-------------|--------|
| 3.1.1 | FastAPI Server Starts | ⬜ |
| 3.1.2 | FastAPI Endpoint Exists | ⬜ |
| 3.1.3 | Workflow Returns Stream | ⬜ |
| 3.1.4 | Workflow Full Completion | ⬜ |
| 3.2.1 | Landing Page Renders | ⬜ |
| 3.2.2 | Create PRD Button Routes | ⬜ |
| 3.2.3 | Landing Page Responsive | ⬜ |
| 3.3.1 | Wizard Page Loads | ⬜ |
| 3.3.2 | Step 1 Form | ⬜ |
| 3.3.3 | Step Indicator | ⬜ |
| 3.3.4 | Agent Thinking Display | ⬜ |
| 3.3.5 | Navigation Between Steps | ⬜ |
| 3.3.6 | Form Validation | ⬜ |

**Hour 3 Complete When:** All 13 tests pass ✅
