import asyncio
import os
from dotenv import load_dotenv
from lib.langgraph.graph import app
from lib.langgraph.state import PRDState

# Load environment variables
load_dotenv(".env.local")

async def test_workflow():
    """Test the complete PRD workflow"""

    # Check for API key
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        print("❌ ERROR: GOOGLE_API_KEY not found in .env.local")
        print("Please add your Gemini API key to .env.local")
        return

    # Initial state
    initial_state: PRDState = {
        "app_name": "TaskFlow",
        "description": "A simple task management app for remote teams with real-time collaboration",
        "target_users": "Remote workers and distributed teams",
        "current_step": 0,
    }

    print("=" * 60)
    print("🚀 Starting PRD Workflow Test")
    print("=" * 60)
    print(f"App Name: {initial_state['app_name']}")
    print(f"Description: {initial_state['description']}")
    print(f"Target Users: {initial_state['target_users']}")
    print("=" * 60)
    print()

    try:
        # Run the workflow
        print("⏳ Running workflow (this may take 30-60 seconds)...\n")
        result = await app.ainvoke(initial_state)

        print("\n" + "=" * 60)
        print("✅ Workflow Complete!")
        print("=" * 60)
        print(f"✓ Current Step: {result.get('current_step')}")
        print(f"✓ Value Prop: {result.get('value_prop', 'N/A')[:150]}...")
        print(f"✓ MVP Features: {len(result.get('mvp_features', []))} features generated")
        print(f"✓ Data Models: {len(result.get('data_models', []))} models designed")
        print(f"✓ API Routes: {len(result.get('api_routes', []))} routes defined")

        tech_stack = result.get('tech_stack', {})
        frontend = tech_stack.get('frontend', {})
        print(f"✓ Tech Stack Frontend: {frontend.get('framework', 'N/A')}")

        final_prd = result.get('final_prd', '')
        print(f"✓ Final PRD: {len(final_prd)} characters generated")

        if result.get('error'):
            print(f"\n⚠️  ERROR: {result['error']}")
        else:
            print("\n🎉 All nodes completed successfully!")

            # Save PRD to file
            prd_filename = f"prd_{initial_state['app_name'].lower().replace(' ', '_')}.md"
            with open(prd_filename, 'w') as f:
                f.write(final_prd)
            print(f"\n💾 PRD saved to: {prd_filename}")

        return result

    except Exception as e:
        print(f"\n❌ Workflow failed with error:")
        print(f"   {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()
        return None

if __name__ == "__main__":
    print("\n🧪 LangGraph PRD Workflow Test\n")
    result = asyncio.run(test_workflow())

    if result:
        print("\n" + "=" * 60)
        print("📊 Workflow Summary")
        print("=" * 60)
        print("The workflow successfully generated a complete PRD!")
        print("You can now integrate this with your Next.js frontend.")
        print("=" * 60)
