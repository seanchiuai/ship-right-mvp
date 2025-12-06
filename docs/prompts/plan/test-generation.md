# Test Generation Prompt

**Phase:** Plan  
**Agent:** Plan Agent (LangGraph)  
**Temporal Activity:** `plan_activity`

---

## Purpose

Generate unit tests and integration tests for each module following TDD principles. Tests should be written before implementation and define the expected behavior.

---

## Inputs

| Input | Type | Description |
|-------|------|-------------|
| `module` | `object` | The module definition to generate tests for |
| `selected_stack` | `object` | The technology stack (to use correct testing frameworks) |
| `api_reference` | `object` | API patterns (to know expected interfaces) |
| `related_modules` | `array<object>` | Modules this module depends on (for integration tests) |

---

## Outputs

| Output | Type | Description |
|--------|------|-------------|
| `unit_tests` | `array<object>` | Unit test definitions |
| `unit_tests[].name` | `string` | Test name/description |
| `unit_tests[].file` | `string` | Test file path |
| `unit_tests[].code` | `string` | Complete test code |
| `unit_tests[].purpose` | `string` | What this test validates |
| `integration_tests` | `array<object>` | Integration test definitions |
| `integration_tests[].name` | `string` | Test name/description |
| `integration_tests[].file` | `string` | Test file path |
| `integration_tests[].code` | `string` | Complete test code |
| `integration_tests[].modules_tested` | `array<string>` | Which modules this test covers |
| `test_commands` | `object` | Commands to run tests |
| `test_commands.unit` | `string` | Command to run unit tests |
| `test_commands.integration` | `string` | Command to run integration tests |

---

## Expected Behavior

- Follow testing conventions of the selected stack
- Write tests that are specific and fail for the right reasons
- Include edge cases and error handling tests
- Ensure tests can run in isolation (proper mocking)
