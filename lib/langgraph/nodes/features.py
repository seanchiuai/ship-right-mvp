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
        pass


# endregion agent log

load_dotenv(".env.local")

async def features_node(state: PRDState) -> PRDState:
    """
    Step 2: Generate MVP features and roadmap.

    Input: app_name, description, value_prop, desired_features (optional)
    Output: mvp_features, roadmap
    """
    print(f"[Features] Processing features for {state['app_name']}")

    # region agent log
    log_debug(
        run_id="py-pre-fix",
        hypothesis_id="H1",
        location="lib/langgraph/nodes/features.py:start",
        message="features node start",
        data={"appName": state.get("app_name"), "hasDesired": bool(state.get("desired_features"))},
    )
    # endregion agent log

    try:
        model = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )

        # Build context
        desired_features_text = ""
        if state.get('desired_features'):
            desired_features_text = f"\nDesired Features: {', '.join(state['desired_features'])}"

        prompt = f"""You are a product manager. Given this app concept, create MVP features and a product roadmap.

App Name: {state['app_name']}
Description: {state['description']}
Target Users: {state['target_users']}
Value Proposition: {state.get('value_prop', 'N/A')}{desired_features_text}

Generate:
1. MVP Features (5-8 core features for first release) - Return as JSON array
2. Product Roadmap (3 phases: MVP, Growth, Scale) - Return as JSON object

Return ONLY valid JSON in this exact format:
{{
  "mvp_features": [
    {{"name": "Feature Name", "description": "What it does", "priority": "high|medium|low"}}
  ],
  "roadmap": {{
    "phases": [
      {{"name": "MVP", "timeline": "0-3 months", "features": ["Feature 1", "Feature 2"]}},
      {{"name": "Growth", "timeline": "3-6 months", "features": ["Feature 3"]}},
      {{"name": "Scale", "timeline": "6-12 months", "features": ["Feature 4"]}}
    ]
  }}
}}"""

        response = model.invoke(prompt)
        result_text = response.content.strip()

        # Parse JSON (handle markdown code blocks)
        if "```json" in result_text:
            result_text = result_text.split("```json")[1].split("```")[0].strip()
        elif "```" in result_text:
            result_text = result_text.split("```")[1].split("```")[0].strip()

        result = json.loads(result_text)

        print(f"[Features] Generated {len(result['mvp_features'])} MVP features")

        # region agent log
        log_debug(
            run_id="py-pre-fix",
            hypothesis_id="H1",
            location="lib/langgraph/nodes/features.py:result",
            message="features generated",
            data={"mvpCount": len(result["mvp_features"]), "hasRoadmap": "roadmap" in result},
        )
        # endregion agent log

        return {
            **state,
            "mvp_features": result['mvp_features'],
            "roadmap": result['roadmap'],
            "current_step": 2,
        }

    except Exception as e:
        print(f"[Features] Error: {str(e)}")

        # region agent log
        log_debug(
            run_id="py-pre-fix",
            hypothesis_id="H1",
            location="lib/langgraph/nodes/features.py:error",
            message="features exception",
            data={"error": str(e)},
        )
        # endregion agent log
        return {
            **state,
            "error": f"Features node failed: {str(e)}",
            "current_step": 2,
        }
