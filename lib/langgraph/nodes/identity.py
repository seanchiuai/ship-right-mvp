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

# Load environment variables
load_dotenv(".env.local")

async def identity_node(state: PRDState) -> PRDState:
    """
    Step 1: Generate value proposition based on app identity.

    Input: app_name, description, target_users
    Output: value_prop
    """
    print(f"[Identity] Processing: {state.get('app_name', 'Unknown')}")

    # region agent log
    log_debug(
        run_id="py-pre-fix",
        hypothesis_id="H3",
        location="lib/langgraph/nodes/identity.py:start",
        message="identity node start",
        data={"appName": state.get("app_name")},
    )
    # endregion agent log

    try:
        # Initialize Gemini model
        model = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )

        # Construct prompt
        prompt = f"""You are a product strategist. Given the following app details, generate a clear and compelling value proposition (2-3 sentences).

App Name: {state['app_name']}
Description: {state['description']}
Target Users: {state['target_users']}

Generate a value proposition that clearly articulates:
1. What unique value this app provides
2. Why target users would choose this app
3. The core benefit or transformation it delivers

Value Proposition:"""

        # Call Gemini
        response = model.invoke(prompt)
        value_prop = response.content.strip()

        print(f"[Identity] Generated value prop: {value_prop[:100]}...")

        # region agent log
        log_debug(
            run_id="py-pre-fix",
            hypothesis_id="H3",
            location="lib/langgraph/nodes/identity.py:result",
            message="identity value_prop created",
            data={"length": len(value_prop)},
        )
        # endregion agent log

        # Update state
        return {
            **state,
            "value_prop": value_prop,
            "current_step": 1,
        }

    except Exception as e:
        print(f"[Identity] Error: {str(e)}")
        return {
            **state,
            "error": f"Identity node failed: {str(e)}",
            "current_step": 1,
        }
