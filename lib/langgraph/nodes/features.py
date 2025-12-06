import os
import json
from typing import Any, Dict, List
import google.generativeai as genai
from dotenv import load_dotenv
from lib.langgraph.state import PRDState

load_dotenv(".env.local")
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

async def features_node(state: PRDState) -> PRDState:
    """
    Step 2: Generate MVP features and roadmap.

    Input: app_name, description, value_prop, desired_features (optional)
    Output: mvp_features, roadmap
    """
    print(f"[Features] Processing features for {state['app_name']}")

    try:
        model = genai.GenerativeModel('gemini-1.5-flash-latest')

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

        response = model.generate_content(prompt)
        result_text = response.text.strip()

        # Parse JSON (handle markdown code blocks)
        if "```json" in result_text:
            result_text = result_text.split("```json")[1].split("```")[0].strip()
        elif "```" in result_text:
            result_text = result_text.split("```")[1].split("```")[0].strip()

        result = json.loads(result_text)

        print(f"[Features] Generated {len(result['mvp_features'])} MVP features")

        return {
            **state,
            "mvp_features": result['mvp_features'],
            "roadmap": result['roadmap'],
            "current_step": 2,
        }

    except Exception as e:
        print(f"[Features] Error: {str(e)}")
        return {
            **state,
            "error": f"Features node failed: {str(e)}",
            "current_step": 2,
        }
