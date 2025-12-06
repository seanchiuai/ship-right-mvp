import os
import json
import time
from typing import Any, Dict
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv
from lib.langgraph.state import PRDState

# region agent log
LOG_PATH = "/Users/seanchiu/Desktop/ship-right-mvp/.cursor/debug.log"


def log_debug(run_id: str, hypothesis_id: str, location: str, message: str, data: dict):
    try:
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            f.write(
                json.dumps(
                    {
                        "sessionId": "debug-session",
                        "runId": run_id,
                        "hypothesisId": hypothesis_id,
                        "location": location,
                        "message": message,
                        "data": data,
                        "timestamp": int(time.time() * 1000),
                    }
                )
                + "\n"
            )
    except Exception:
        # Avoid impacting runtime if logging fails
        pass


# endregion agent log

load_dotenv(".env.local")

async def generate_prd_node(state: PRDState) -> PRDState:
    """
    Step 5: Compile all information into a comprehensive PRD document.

    Input: All previous state (identity, features, architecture, tech_stack)
    Output: final_prd (markdown document)
    """
    print(f"[Generate PRD] Compiling final PRD for {state['app_name']}")

    # region agent log
    log_debug(
        run_id="py-pre-fix",
        hypothesis_id="H3",
        location="lib/langgraph/nodes/generate_prd.py:start",
        message="generate_prd node start",
        data={
            "appName": state.get("app_name"),
            "featureCount": len(state.get("mvp_features", []) or []),
            "dataModels": len(state.get("data_models", []) or []),
            "apiRoutes": len(state.get("api_routes", []) or []),
        },
    )
    # endregion agent log

    try:
        model = ChatGoogleGenerativeAI(
            model="gemini-2.5-pro",
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )

        # Serialize all data for the prompt
        mvp_features_text = "\n".join([
            f"- **{f['name']}** ({f['priority']}): {f['description']}"
            for f in state.get('mvp_features', [])
        ])

        data_models_text = "\n".join([
            f"- **{m['name']}**: {len(m.get('fields', []))} fields"
            for m in state.get('data_models', [])
        ])

        api_routes_text = "\n".join([
            f"- `{r['method']} {r['path']}`: {r['description']}"
            for r in state.get('api_routes', [])
        ])

        tech_stack_summary = json.dumps(state.get('tech_stack', {}), indent=2)

        prompt = f"""You are a senior product manager. Create a comprehensive Product Requirements Document (PRD) in markdown format.

## Input Data

**App Name:** {state['app_name']}
**Description:** {state['description']}
**Target Users:** {state['target_users']}
**Value Proposition:** {state.get('value_prop', 'N/A')}

**MVP Features:**
{mvp_features_text}

**Roadmap:** {json.dumps(state.get('roadmap', {}), indent=2)}

**Architecture Diagram:**
```mermaid
{state.get('architecture_diagram', 'N/A')}
```

**Data Models:**
{data_models_text}

**API Routes:**
{api_routes_text}

**Tech Stack:**
```json
{tech_stack_summary}
```

**Stack Justification:** {state.get('stack_justification', 'N/A')}

## PRD Structure

Create a professional PRD with these sections:

1. **Executive Summary** - High-level overview
2. **Product Vision** - Value proposition and target users
3. **Goals & Success Metrics** - What success looks like
4. **User Stories** - Key user journeys
5. **Feature Requirements** - Detailed MVP features
6. **Technical Architecture** - System design and data models
7. **Technology Stack** - Chosen technologies with rationale
8. **Product Roadmap** - Phased delivery plan
9. **Risks & Mitigations** - Potential challenges
10. **Appendix** - Additional technical details

Make it comprehensive, professional, and ready for engineering handoff.

Return ONLY the markdown PRD document:"""

        response = model.invoke(prompt)
        final_prd = response.content.strip()

        # Remove any markdown code block wrapping
        if final_prd.startswith("```markdown"):
            final_prd = final_prd.split("```markdown")[1].split("```")[0].strip()
        elif final_prd.startswith("```"):
            final_prd = final_prd.split("```")[1].split("```")[0].strip()

        print(f"[Generate PRD] Created PRD document ({len(final_prd)} characters)")

        # region agent log
        log_debug(
            run_id="py-pre-fix",
            hypothesis_id="H3",
            location="lib/langgraph/nodes/generate_prd.py:result",
            message="generate_prd complete",
            data={"charCount": len(final_prd)},
        )
        # endregion agent log

        return {
            **state,
            "final_prd": final_prd,
            "current_step": 5,
        }

    except Exception as e:
        print(f"[Generate PRD] Error: {str(e)}")
        return {
            **state,
            "error": f"Generate PRD node failed: {str(e)}",
            "current_step": 5,
        }
