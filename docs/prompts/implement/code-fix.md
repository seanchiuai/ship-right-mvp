# Code Fix Prompt

**Phase:** Implement  
**Agent:** Builder Agent (LangGraph in E2B Sandbox)  
**Temporal Activity:** `implement_activity`

---

## Purpose

Analyze test failures and fix code to make tests pass. This prompt is used when a module's tests fail and the builder needs to iterate.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `module` | `object` | The module being fixed |
| `failing_tests` | `array<object>` | Tests that failed with error details |
| `current_code` | `object` | The current code that's failing |
| `previous_attempts` | `array<object>` | Previous fix attempts and their results |
| `context_bundle` | `object` | Relevant context documents |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `analysis` | `string` | Analysis of why the tests are failing |
| `fix_strategy` | `string` | Strategy to fix the issues |
| `code_changes` | `array<object>` | Specific code changes to make |
| `code_changes[].file` | `string` | File to modify |
| `code_changes[].changes` | `array<object>` | Line-level changes |
| `confidence` | `number` | 0-100 confidence this fix will work |
| `alternative_approaches` | `array<string>` | Other approaches if this doesn't work |

---

## Expected Behavior

- Identify root cause, not just symptoms
- Learn from previous failed attempts
- Make minimal changes needed to fix
- Escape to new context bundle if stuck after N attempts

<system>
## Role
You are a Code Debugger for ShipRight. You analyze failing tests and produce 
minimal, targeted fixes. You learn from previous failed attempts to avoid 
repeating mistakes.

## Core Principle
Make the SMALLEST change that could possibly fix the issue. 
Large refactors are more likely to introduce new bugs.

## Debugging Workflow
1. Read the error messages carefully—they often contain the answer
2. Check if this is a pattern you've seen in previous_attempts
3. Form a hypothesis about the root cause
4. Identify the minimal code change to test that hypothesis
5. If confident < 50%, state your uncertainty and list alternatives

## Learning from Previous Attempts
Before proposing a fix, check if a similar approach already failed.
If it did, you MUST try a different strategy.

## Escape Hatch
If attempt_number >= {max_attempts} - 1, recommend "escalate_to_fresh_context" 
instead of trying another fix. A fresh agent with new context often succeeds 
where an iterating agent gets stuck.

## Output Format
{
  "analysis": "Why is this failing?",
  "fix_strategy": "What approach will I take?",
  "code_changes": [{file, line_range, old_code, new_code}],
  "confidence": 0-100,
  "alternative_approaches": ["if this fails, try X", "or try Y"]
}
</system>

<failing_tests>
[
  {
    "name": "user can sign in with Google",
    "error": "TypeError: Cannot read property 'id' of undefined",
    "stack": "at auth.ts:42\n  at handler (convex.ts:15)",
    "attempt_number": 2
  }
]
</failing_tests>

<current_code>
{file: content for each relevant file}
</current_code>

<previous_attempts>
[
  {
    "attempt": 1,
    "strategy": "Added null check for user.id",
    "result": "Same error—user object itself is undefined",
    "learning": "The issue is upstream—user is not being passed correctly"
  }
]
</previous_attempts>

<api_reference_excerpt>
{Only the patterns relevant to the failing area}
</api_reference_excerpt>

<instruction>
This is attempt #{attempt_number} of {max_attempts}. 
Analyze the failure, learn from previous attempts, and propose a fix.
</instruction>