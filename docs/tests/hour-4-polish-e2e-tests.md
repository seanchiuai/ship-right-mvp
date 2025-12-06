# Hour 4: Polish + End-to-End Tests

**Phase:** H4 - Polish + End-to-End (3:00 - 4:00)  
**Status:** ⏳ NOT STARTED (per hackathon.md)

---

## Prerequisites

Before running these tests:
1. FastAPI server running: `uvicorn lib.langgraph.server:app --port 8000`
2. Next.js dev server running: `npm run dev`
3. Valid API key in `.env.local`

---

## H4.1 - Streaming Integration Tests

### Test 4.1.1: usePRDWorkflow Hook Exists
**Type:** Manual (Code Review)  
**Expected Duration:** 15 seconds

```bash
ls -la hooks/usePRDWorkflow.ts
# or
cat hooks/usePRDWorkflow.ts | head -20
```

**✅ Pass Criteria:**
- [ ] File `hooks/usePRDWorkflow.ts` exists
- [ ] Exports a React hook function
- [ ] Uses EventSource or fetch with streaming

---

### Test 4.1.2: Streaming State Updates
**Type:** Manual (Browser + DevTools)  
**Expected Duration:** 2 minutes

1. Open browser DevTools → Network tab
2. Start PRD generation flow
3. Watch for EventSource connection

**✅ Pass Criteria:**
- [ ] EventSource connection established (or streaming fetch)
- [ ] Multiple data chunks received in Network tab
- [ ] UI updates incrementally as data arrives
- [ ] No large gaps between updates (streams smoothly)

---

### Test 4.1.3: Loading States
**Type:** Manual (Browser)  
**Expected Duration:** 45 seconds

Trigger the PRD workflow and observe UI.

**✅ Pass Criteria:**
- [ ] Loading spinner appears when API call starts
- [ ] Current step clearly indicates "processing"
- [ ] UI does not freeze during loading
- [ ] Skeleton or placeholder content shown if applicable

---

### Test 4.1.4: Error State Handling
**Type:** Manual (Browser)  
**Expected Duration:** 60 seconds

Test error cases:
1. Stop the FastAPI server
2. Attempt to generate PRD
3. Observe error handling

**✅ Pass Criteria:**
- [ ] Error message displayed to user (not silent failure)
- [ ] Error is user-friendly (not raw stack trace)
- [ ] Retry option available (or clear instruction)
- [ ] UI remains usable (not stuck in loading state)

---

## H4.2 - PRD Output Page Tests

### Test 4.2.1: PRD Renders as Markdown
**Type:** Manual (Browser)  
**Expected Duration:** 30 seconds

Complete full workflow and view final PRD output.

**✅ Pass Criteria:**
- [ ] PRD displays as formatted markdown (not raw text)
- [ ] Headers, lists, and code blocks render properly
- [ ] Content is scrollable if long
- [ ] Mermaid diagrams render as images (if implemented)

---

### Test 4.2.2: Download as Markdown Button
**Type:** Manual (Browser)  
**Expected Duration:** 30 seconds

Click the "Download as Markdown" button after PRD generation.

**✅ Pass Criteria:**
- [ ] Button is visible and clickable
- [ ] File downloads with `.md` extension
- [ ] Downloaded file contains complete PRD content
- [ ] Filename includes app name (e.g., `TaskFlow-PRD.md`)

---

### Test 4.2.3: Copy to Clipboard Button
**Type:** Manual (Browser)  
**Expected Duration:** 30 seconds

Click the "Copy to Clipboard" button after PRD generation.

**✅ Pass Criteria:**
- [ ] Button is visible and clickable
- [ ] Clicking shows confirmation (tooltip or notification)
- [ ] Pasting in editor shows complete PRD markdown
- [ ] Works across different browsers (Chrome, Firefox, Safari)

---

### Test 4.2.4: PRD Content Quality
**Type:** Manual Review  
**Expected Duration:** 2 minutes

Read through generated PRD document.

**✅ Pass Criteria:**
- [ ] Contains all major sections: Overview, Features, Architecture, Tech Stack
- [ ] App name appears correctly throughout
- [ ] Features match what was requested/generated
- [ ] Technical recommendations are reasonable
- [ ] No obvious AI hallucinations or contradictions

---

## H4.3 - End-to-End Integration Tests

### Test 4.3.1: Full Demo Flow - TaskFlow
**Type:** Manual (Browser)  
**Expected Duration:** 5 minutes

Complete flow with sample app idea:
- App Name: "TaskFlow"
- Description: "A Kanban board for freelancers"
- Target Users: "Freelancers and independent contractors"

**✅ Pass Criteria:**
- [ ] Landing page loads
- [ ] Click through to wizard
- [ ] Fill out Step 1 and submit
- [ ] See streaming output for each step (1-5)
- [ ] Final PRD displays correctly
- [ ] Can download/copy PRD
- [ ] Total time under 5 minutes

---

### Test 4.3.2: Full Demo Flow - MealPrep
**Type:** Manual (Browser)  
**Expected Duration:** 5 minutes

Complete flow with different app idea:
- App Name: "MealPrep"
- Description: "AI meal planning app"
- Target Users: "Busy professionals"
- Optional Features: "Weekly meal plans, grocery lists, nutrition tracking"

**✅ Pass Criteria:**
- [ ] Same flow as 4.3.1 but with different input
- [ ] Generated features are relevant to MealPrep domain
- [ ] Architecture reflects different use case
- [ ] PRD is unique (not copy of TaskFlow)

---

### Test 4.3.3: Full Demo Flow - PetWalk
**Type:** Manual (Browser)  
**Expected Duration:** 5 minutes

Complete flow with third app idea:
- App Name: "PetWalk"
- Description: "Dog walking marketplace connecting owners with walkers"
- Target Users: "Pet owners and dog walkers"

**✅ Pass Criteria:**
- [ ] Workflow completes without errors
- [ ] Marketplace concepts reflected in PRD
- [ ] Data models include relevant entities (Users, Pets, Walks, Bookings)
- [ ] Demonstrates flexibility of the system

---

## H4.4 - Demo Polish Tests

### Test 4.4.1: Loading Spinners Present
**Type:** Manual (Browser)  
**Expected Duration:** 30 seconds

During workflow execution, observe loading states.

**✅ Pass Criteria:**
- [ ] Button shows loading state when clicked
- [ ] Step indicator shows spinner on current step
- [ ] No jarring UI flashes or layout shifts
- [ ] Spinners are consistent style

---

### Test 4.4.2: Error Boundaries
**Type:** Manual (Browser DevTools)  
**Expected Duration:** 30 seconds

Check React error boundary implementation:
1. Look for error boundary components in code
2. Verify graceful degradation on component errors

```bash
grep -r "ErrorBoundary" app/ components/ --include="*.tsx"
```

**✅ Pass Criteria:**
- [ ] Error boundaries exist around critical components
- [ ] Errors don't crash entire app
- [ ] Fallback UI shown on error

---

### Test 4.4.3: API Failure Graceful Handling
**Type:** Manual (Browser)  
**Expected Duration:** 60 seconds

Test various failure modes:
1. Invalid API key (modify .env temporarily)
2. Network disconnection
3. Server timeout (if testable)

**✅ Pass Criteria:**
- [ ] Clear error message for auth failures
- [ ] Retry suggestion for network issues
- [ ] Timeout handled with user feedback
- [ ] App remains stable after errors

---

### Test 4.4.4: Browser Compatibility
**Type:** Manual (Multiple Browsers)  
**Expected Duration:** 3 minutes

Test in at least 2 browsers:
1. Chrome (primary)
2. Firefox or Safari (secondary)

**✅ Pass Criteria:**
- [ ] Landing page renders identically
- [ ] Wizard works in both browsers
- [ ] Streaming works in both browsers
- [ ] Download/copy works in both browsers

---

### Test 4.4.5: 2-Minute Demo Script Runthrough
**Type:** Manual (Timed)  
**Expected Duration:** 2-3 minutes

Follow the demo script from hackathon.md:
1. Show landing page (5s)
2. Enter app idea (10s)
3. Watch Step 1 stream (20s)
4. Fast-forward Steps 2-4 (30s)
5. Show PRD generation (30s)
6. Click Download (10s)
7. Show code structure briefly (15s)

**✅ Pass Criteria:**
- [ ] Demo completes within 2 minutes
- [ ] All transitions are smooth
- [ ] No awkward loading waits
- [ ] Clear narrative flow
- [ ] Impressive for audience

---

## Hour 4 Summary Checklist

| Test ID | Description | Status |
|---------|-------------|--------|
| 4.1.1 | usePRDWorkflow Hook | ⬜ |
| 4.1.2 | Streaming State Updates | ⬜ |
| 4.1.3 | Loading States | ⬜ |
| 4.1.4 | Error State Handling | ⬜ |
| 4.2.1 | PRD Renders Markdown | ⬜ |
| 4.2.2 | Download Button | ⬜ |
| 4.2.3 | Copy to Clipboard | ⬜ |
| 4.2.4 | PRD Content Quality | ⬜ |
| 4.3.1 | Full Demo - TaskFlow | ⬜ |
| 4.3.2 | Full Demo - MealPrep | ⬜ |
| 4.3.3 | Full Demo - PetWalk | ⬜ |
| 4.4.1 | Loading Spinners | ⬜ |
| 4.4.2 | Error Boundaries | ⬜ |
| 4.4.3 | API Failure Handling | ⬜ |
| 4.4.4 | Browser Compatibility | ⬜ |
| 4.4.5 | 2-Min Demo Script | ⬜ |

**Hour 4 Complete When:** All 16 tests pass ✅

---

## 🎉 HACKATHON COMPLETE

When all Hour 1-4 tests pass, the MVP is ready for demo!

**Total Tests:** 50  
**Expected Time:** 4 hours

**Final Deliverable:** Working AI-powered PRD generator with 5-step workflow + downloadable markdown output.
