# Failure Summary Prompt

**Phase:** Recovery  
**Agent:** Recovery Agent (LangGraph)  
**Temporal Activity:** `implement_activity` (failure path)

---

## Purpose

When a builder fails after maximum retries, generate a concise summary of what went wrong for the clean restart process.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `module` | `object` | The module that failed |
| `all_attempts` | `array<object>` | All fix attempts with code and results |
| `error_patterns` | `array<string>` | Common error patterns observed |
| `context_used` | `object` | The context bundle that was used |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `failure_summary` | `object` | Concise failure summary |
| `failure_summary.root_cause` | `string` | Identified root cause |
| `failure_summary.symptoms` | `array<string>` | Observed symptoms |
| `failure_summary.attempted_fixes` | `array<string>` | What was tried |
| `failure_summary.blockers` | `array<string>` | Specific blockers preventing success |
| `failure_summary.recommendations` | `array<string>` | Recommendations for next attempt |
| `context_gaps` | `array<string>` | Missing information that would have helped |

---

## Expected Behavior

- Keep summary concise (context window friendly)
- Focus on information useful for the next attempt
- Identify context gaps that need to be filled
- Don't repeat unnecessary details
