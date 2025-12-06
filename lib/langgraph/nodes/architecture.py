import os
import json
from typing import Any, Dict, List
import google.generativeai as genai
from dotenv import load_dotenv
from lib.langgraph.state import PRDState

load_dotenv(".env.local")
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

async def architecture_node(state: PRDState) -> PRDState:
    """
    Step 3: Generate architecture diagram, data models, and API routes.

    Input: app_name, description, mvp_features
    Output: architecture_diagram (Mermaid), data_models, api_routes
    """
    print(f"[Architecture] Designing architecture for {state['app_name']}")

    try:
        model = genai.GenerativeModel('gemini-1.5-flash-latest')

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

        response = model.generate_content(prompt)
        result_text = response.text.strip()

        # Parse JSON
        if "```json" in result_text:
            result_text = result_text.split("```json")[1].split("```")[0].strip()
        elif "```" in result_text:
            result_text = result_text.split("```")[1].split("```")[0].strip()

        result = json.loads(result_text)

        print(f"[Architecture] Generated {len(result.get('data_models', []))} data models")
        print(f"[Architecture] Generated {len(result.get('api_routes', []))} API routes")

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
