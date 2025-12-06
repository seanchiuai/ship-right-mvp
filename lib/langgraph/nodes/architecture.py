import os
import json
import time
from typing import Any, Dict, List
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

async def architecture_node(state: PRDState) -> PRDState:
    """
    Step 3: Generate architecture diagram, data models, and API routes.

    Input: app_name, description, mvp_features
    Output: architecture_diagram (Mermaid), data_models, api_routes
    """
    print(f"[Architecture] Designing architecture for {state['app_name']}")

    # region agent log
    log_debug(
        run_id="py-pre-fix",
        hypothesis_id="H3",
        location="lib/langgraph/nodes/architecture.py:start",
        message="architecture node start",
        data={
            "appName": state.get("app_name"),
            "mvpCount": len(state.get("mvp_features", []) or []),
        },
    )
    # endregion agent log

    try:
        model = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )

        # Summarize MVP features
        features_summary = []
        if state.get('mvp_features'):
            features_summary = [f"{f['name']}: {f['description']}" for f in state['mvp_features'][:5]]

        prompt = f"""You are a software architect. Design the technical architecture for this application.

App: {state['app_name']}
Description: {state['description']}
Key Features:
{chr(10).join(f"- {f}" for f in features_summary)}

Generate:
1. Architecture Diagram (Mermaid syntax)
2. Data Models (database entities)
3. API Routes (REST endpoints)

Return ONLY valid JSON:
{{
  "architecture_diagram": "graph TD\\n    A[Client] --> B[API]\\n    B --> C[Database]",
  "data_models": [
    {{"name": "User", "fields": [{{"name": "id", "type": "string"}}, {{"name": "email", "type": "string"}}], "relationships": ["has many Projects"]}}
  ],
  "api_routes": [
    {{"method": "POST", "path": "/api/users", "description": "Create new user"}}
  ]
}}

Focus on core entities and essential routes for MVP.
"""

        response = model.invoke(prompt)
        result_text = response.content.strip()

        # Parse JSON
        if "```json" in result_text:
            result_text = result_text.split("```json")[1].split("```")[0].strip()
        elif "```" in result_text:
            result_text = result_text.split("```")[1].split("```")[0].strip()

        result = json.loads(result_text)

        print(f"[Architecture] Generated {len(result.get('data_models', []))} data models")
        print(f"[Architecture] Generated {len(result.get('api_routes', []))} API routes")

        # region agent log
        log_debug(
            run_id="py-pre-fix",
            hypothesis_id="H3",
            location="lib/langgraph/nodes/architecture.py:result",
            message="architecture generated",
            data={
                "dataModels": len(result.get("data_models", [])),
                "apiRoutes": len(result.get("api_routes", [])),
            },
        )
        # endregion agent log

        return {
            **state,
            "architecture_diagram": result['architecture_diagram'],
            "data_models": result['data_models'],
            "api_routes": result['api_routes'],
            "current_step": 3,
        }

    except Exception as e:
        print(f"[Architecture] Error: {str(e)}")
        return {
            **state,
            "error": f"Architecture node failed: {str(e)}",
            "current_step": 3,
        }
