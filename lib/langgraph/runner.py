"""
LangGraph runner for streaming workflow execution.
Reads input from stdin, executes workflow, streams output to stdout.
"""
import asyncio
import json
import sys
from lib.langgraph.graph import app
from lib.langgraph.state import PRDState


async def run_workflow():
    """Run the LangGraph workflow and stream results to stdout."""
    try:
        # Read input from stdin
        input_data = json.loads(sys.stdin.read())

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

                # Print JSON to stdout (captured by Node.js)
                print(json.dumps(output), flush=True)

        # Final output
        print(json.dumps({"type": "workflow_complete"}), flush=True)

    except Exception as e:
        # Print error in JSON format
        error_output = {
            "type": "error",
            "message": str(e),
        }
        print(json.dumps(error_output), flush=True)
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(run_workflow())
