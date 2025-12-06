import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv(".env.local")
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

print("Available Gemini models:\n")
for model in genai.list_models():
    if 'generateContent' in model.supported_generation_methods:
        print(f"✓ {model.name}")
        print(f"  Display Name: {model.display_name}")
        print(f"  Supported: {model.supported_generation_methods}")
        print()
