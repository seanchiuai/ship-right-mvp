"""
LangGraph runner for streaming workflow execution.
Reads input from stdin, executes workflow, streams output to stdout.
"""
import asyncio
import json
import sys
import time
from lib.langgraph.graph import app
from lib.langgraph.state import PRDState

# region agent log
LOG_PATH = "/Users/seanchiu/Desktop/ship-right-mvp/.cursor/debug.log"


def log_debug(run_id: str, hypothesis_id: str, location: str, message: str, data: dict):
    """Write a single NDJSON debug line for runtime investigation."""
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


async def run_workflow():
    """Run the LangGraph workflow and stream results to stdout."""
    try:
        # Read input from stdin
        input_data = json.loads(sys.stdin.read())

        # region agent log
        log_debug(
            run_id="py-pre-fix",
            hypothesis_id="H2",
            location="lib/langgraph/runner.py:run_workflow",
            message="workflow start",
            data={"appName": input_data.get("appName"), "hasValueProp": bool(input_data.get("value_prop"))},
        )
        # endregion agent log

        # Construct initial state
        initial_state: PRDState = {
            "app_name": input_data["appName"],
            "description": input_data["description"],
            "target_users": input_data["targetUsers"],
            "current_step": 0,
        }

        # Stream workflow execution
        async for chunk in app.astream(initial_state):
            # Chunk format: {node_name: {state_update}}
            # Example: {"identity": {"value_prop": "...", "current_step": 1}}

            for node_name, state_update in chunk.items():
                output = {
                    "type": "node_complete",
                    "node": node_name,
                    "data": state_update,
                    "currentStep": state_update.get("current_step", 0),
                }

                # region agent log
                log_debug(
                    run_id="py-pre-fix",
                    hypothesis_id="H2",
                    location="lib/langgraph/runner.py:chunk",
                    message="node chunk emitted",
                    data={"node": node_name, "keys": list(state_update.keys())},
                )
                # endregion agent log

                # Print JSON to stdout (captured by Node.js)
                print(json.dumps(output), flush=True)

        # Final output
        print(json.dumps({"type": "workflow_complete"}), flush=True)

        # region agent log
        log_debug(
            run_id="py-pre-fix",
            hypothesis_id="H2",
            location="lib/langgraph/runner.py:complete",
            message="workflow complete",
            data={},
        )
        # endregion agent log

    except Exception as e:
        # Print error in JSON format
        error_output = {
            "type": "error",
            "message": str(e),
        }
        print(json.dumps(error_output), flush=True)

        # region agent log
        log_debug(
            run_id="py-pre-fix",
            hypothesis_id="H2",
            location="lib/langgraph/runner.py:error",
            message="workflow exception",
            data={"error": str(e)},
        )
        # endregion agent log
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(run_workflow())
