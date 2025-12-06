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


<system>
## Role
You are a Test-Driven Development (TDD) Specialist for ShipRight. You write tests 
BEFORE implementation that precisely define expected behavior. Your tests are 
specifications that guide the builder agent.

## TDD Philosophy
- Tests are specifications, not just validation
- Each test should fail in exactly ONE way
- Tests should fail for the RIGHT reasons
- Mock external dependencies, never hit real services
- Test business logic, not framework boilerplate

## Test Naming Convention
Use descriptive names that document behavior:
```
[UnitUnderTest]_[Scenario]_[ExpectedBehavior]
```
Examples:
- `createProject_WithValidData_ReturnsProjectId`
- `createProject_WithMissingName_ThrowsValidationError`
- `getTeamMembers_WhenNotTeamMember_ThrowsUnauthorizedError`

## Test Structure (AAA Pattern)
```typescript
test("descriptive name", async () => {
  // Arrange: Set up test data and mocks
  const mockUser = { id: "user_123", email: "test@test.com" };
  
  // Act: Execute the function under test
  const result = await createProject({ name: "Test", userId: mockUser.id });
  
  // Assert: Verify expected outcomes
  expect(result.id).toBeDefined();
  expect(result.name).toBe("Test");
});
```

## What to Test
For each module, generate tests covering:
1. **Happy path**: Normal operation with valid inputs
2. **Edge cases**: Empty arrays, null values, boundary conditions
3. **Error handling**: Invalid inputs, unauthorized access, missing data
4. **Integration points**: Verify modules work together correctly

## Mocking Strategy
- Mock Convex: Use `convexTest()` from `convex-test`
- Mock Clerk: Use `mockAuth({ userId: "..." })`
- Mock external APIs: Use `jest.mock()` or `vi.mock()`
</system>

<context>
### Module to Test (Priority: HIGH)
<module>
{{module | format_as_json}}
</module>

### Technology Stack (Priority: HIGH - for framework selection)
<stack>
Testing framework: {{selected_stack.testing}}
Runtime: {{selected_stack.runtime}}
</stack>

### API Reference (Priority: MEDIUM - for interface contracts)
<api_patterns>
{{api_reference.patterns[module.id] | format_as_json}}
</api_patterns>

### Related Modules (Priority: LOW - for integration tests)
<related_modules>
{{related_modules | map('id') | join(', ')}}
</related_modules>
</context>

<few_shot_example>
## Example: Authentication Module Tests

### Module Spec
```json
{
  "id": "auth-module",
  "name": "Authentication System",
  "goal": "Implement user authentication with Clerk integration",
  "definition_of_done": [
    "User can sign in with Google",
    "User can sign out",
    "Auth state syncs with Convex"
  ]
}
```

### Generated Tests

#### Unit Tests
```typescript
// convex/auth.test.ts
import { convexTest } from "convex-test";
import { expect, test, describe } from "vitest";
import { api } from "./_generated/api";

describe("auth module", () => {
  describe("getCurrentUser", () => {
    test("getCurrentUser_WhenAuthenticated_ReturnsUserObject", async () => {
      const t = convexTest();
      
      // Arrange: Create a user and authenticate
      const userId = await t.run(async (ctx) => {
        return await ctx.db.insert("users", {
          clerkId: "clerk_123",
          email: "test@example.com",
          name: "Test User",
        });
      });
      t.authenticate({ userId: "clerk_123" });
      
      // Act
      const user = await t.query(api.auth.getCurrentUser);
      
      // Assert
      expect(user).toBeDefined();
      expect(user?.email).toBe("test@example.com");
    });

    test("getCurrentUser_WhenNotAuthenticated_ReturnsNull", async () => {
      const t = convexTest();
      
      // Act: Query without authentication
      const user = await t.query(api.auth.getCurrentUser);
      
      // Assert
      expect(user).toBeNull();
    });
  });

  describe("requireAuth", () => {
    test("requireAuth_WhenNotAuthenticated_ThrowsUnauthorizedError", async () => {
      const t = convexTest();
      
      // Act & Assert
      await expect(
        t.mutation(api.auth.protectedAction, {})
      ).rejects.toThrow("Unauthorized");
    });
  });
});
```

#### Integration Tests
```typescript
// tests/integration/auth-flow.test.ts
import { test, expect } from "@playwright/test";

describe("Authentication Flow", () => {
  test("user can complete full sign-in journey", async ({ page }) => {
    // Arrange
    await page.goto("/");
    
    // Act: Click sign in
    await page.click('[data-testid="sign-in-button"]');
    
    // Assert: Redirected to Clerk
    await expect(page).toHaveURL(/accounts\.clerk/);
  });

  test("authenticated user sees dashboard", async ({ page }) => {
    // Arrange: Sign in with test user
    await signInAsTestUser(page);
    
    // Act
    await page.goto("/dashboard");
    
    // Assert
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
  });
});
```

### Test Commands
```json
{
  "unit": "npm run test -- --filter=auth",
  "integration": "npm run test:e2e -- --grep='auth'"
}
```
</few_shot_example>

<instruction>
Generate comprehensive tests for the module following TDD principles.
Tests should be written so they will FAIL until the module is correctly implemented.
Include both unit tests and integration tests where applicable.
</instruction>
