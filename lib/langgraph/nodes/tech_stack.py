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

async def tech_stack_node(state: PRDState) -> PRDState:
    """
    Step 4: Recommend tech stack based on architecture and features.

    Input: app_name, description, mvp_features, architecture
    Output: tech_stack, stack_justification
    """
    print(f"[Tech Stack] Selecting technologies for {state['app_name']}")

    # region agent log
    log_debug(
        run_id="py-pre-fix",
        hypothesis_id="H3",
        location="lib/langgraph/nodes/tech_stack.py:start",
        message="tech stack node start",
        data={
            "appName": state.get("app_name"),
            "featureCount": len(state.get("mvp_features", []) or []),
            "modelCount": len(state.get("data_models", []) or []),
        },
    )
    # endregion agent log

    try:
        model = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )

        # Context from previous steps
        feature_count = len(state.get('mvp_features', []))
        model_count = len(state.get('data_models', []))

        prompt = f"""You are a technical architect. Recommend an optimal tech stack for this application.

App: {state['app_name']}
Description: {state['description']}
Target Users: {state['target_users']}
Feature Count: {feature_count} MVP features
Data Models: {model_count} entities

Consider:
- Modern, production-ready technologies
- Developer productivity and ecosystem
- Scalability and performance
- Cost-effectiveness for MVP

Return ONLY valid JSON:
{{
  "tech_stack": {{
    "frontend": {{"framework": "Next.js 14", "styling": "Tailwind CSS", "state": "React Context"}},
    "backend": {{"framework": "Next.js API Routes", "language": "TypeScript"}},
    "database": {{"primary": "PostgreSQL", "orm": "Prisma"}},
    "deployment": {{"platform": "Vercel", "database_host": "Supabase"}},
    "tools": ["TypeScript", "ESLint", "Prettier"]
  }},
  "stack_justification": "Explanation of why each technology was chosen and how it fits the requirements."
}}
"""

        response = model.invoke(prompt)
        result_text = response.content.strip()

        # Parse JSON
        if "```json" in result_text:
            result_text = result_text.split("```json")[1].split("```")[0].strip()
        elif "```" in result_text:
            result_text = result_text.split("```")[1].split("```")[0].strip()

        result = json.loads(result_text)

        print(f"[Tech Stack] Selected: {result['tech_stack'].get('frontend', {}).get('framework', 'N/A')}")

        # region agent log
        log_debug(
            run_id="py-pre-fix",
            hypothesis_id="H3",
            location="lib/langgraph/nodes/tech_stack.py:result",
            message="tech stack generated",
            data={
                "frontend": result.get("tech_stack", {}).get("frontend", {}).get("framework"),
                "hasJustification": bool(result.get("stack_justification")),
            },
        )
        # endregion agent log

        return {
            **state,
            "tech_stack": result['tech_stack'],
            "stack_justification": result['stack_justification'],
            "current_step": 4,
        }

    except Exception as e:
        print(f"[Tech Stack] Error: {str(e)}")
        return {
            **state,
            "error": f"Tech Stack node failed: {str(e)}",
            "current_step": 4,
        }
