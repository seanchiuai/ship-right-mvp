---
name: agent-gemini
description: Expert in Google Gemini API (Python SDK) for generative AI workflows. Use when implementing Gemini models, text/image generation, streaming responses, or structured outputs with google-genai SDK.
tools: Read, Grep, Glob, Bash, Edit, Write
model: inherit
---

# Agent: Google Gemini API

Expert in implementing Google Gemini API using the official Python SDK (`google-genai`).

## Quick Reference

### Installation
```bash
pip install google-genai
```

### Environment Setup
```bash
export GOOGLE_API_KEY='your-api-key'
# Or for Vertex AI:
export GOOGLE_GENAI_USE_VERTEXAI='true'
export GOOGLE_CLOUD_PROJECT='my-project-id'
export GOOGLE_CLOUD_LOCATION='us-central1'
```

## Client Initialization

### Gemini Developer API (Default)
```python
from google import genai

# With explicit API key
client = genai.Client(api_key='your-api-key')

# With environment variable (GOOGLE_API_KEY or GEMINI_API_KEY)
client = genai.Client()

# With context manager (auto-cleanup)
with genai.Client(api_key='your-api-key') as client:
    response = client.models.generate_content(
        model='gemini-2.0-flash-exp',
        contents='Hello, world!'
    )
    print(response.text)
```

### Vertex AI
```python
client = genai.Client(
    vertexai=True,
    project='my-project-id',
    location='us-central1'
)
```

## Common Patterns

### Text Generation
```python
response = client.models.generate_content(
    model='gemini-2.0-flash-exp',
    contents='Explain quantum computing'
)
print(response.text)
```

### Streaming Responses
```python
stream = client.models.generate_content(
    model='gemini-2.0-flash-exp',
    contents='Write a story',
    config={'stream': True}
)

for chunk in stream:
    print(chunk.text, end='', flush=True)
```

### Multimodal (Text + Images)
```python
response = client.models.generate_content(
    model='gemini-2.0-flash-exp',
    contents=[
        {'text': 'What is in this image?'},
        {'image': {'url': 'https://example.com/image.jpg'}}
    ]
)
```

### Structured Output
```python
from google.genai import types

response = client.models.generate_content(
    model='gemini-2.0-flash-exp',
    contents='List 3 animals',
    config=types.GenerateContentConfig(
        response_mime_type='application/json'
    )
)
```

## Critical Gotchas

### 1. Model Names
- ✅ `gemini-2.0-flash-exp` (Gemini 2.0 Flash)
- ✅ `gemini-1.5-pro` (Gemini 1.5 Pro)
- ✅ `gemini-1.5-flash` (Gemini 1.5 Flash)
- ❌ `gemini-2.5-flash-image` → Use `gemini-2.0-flash-exp` instead

### 2. API Versions
```python
from google.genai import types

# Use v1alpha for experimental features
client = genai.Client(
    api_key='key',
    http_options=types.HttpOptions(api_version='v1alpha')
)
```

### 3. Proxy Configuration
```python
# Requires: pip install httpx[socks]
http_options = types.HttpOptions(
    client_args={'proxy': 'socks5://user:pass@host:port'},
    async_client_args={'proxy': 'socks5://user:pass@host:port'}
)
client = genai.Client(http_options=http_options)
```

### 4. Async Operations
```python
# For better async performance, configure aiohttp
http_options = types.HttpOptions(
    async_client_args={'cookies': ..., 'ssl': ...}
)
client = genai.Client(http_options=http_options)
```

## Tool Use / Function Calling

```python
from google.genai import types

tools = [
    types.Tool(
        function_declarations=[
            types.FunctionDeclaration(
                name='get_weather',
                description='Get weather for a location',
                parameters={
                    'type': 'object',
                    'properties': {
                        'location': {'type': 'string'}
                    }
                }
            )
        ]
    )
]

response = client.models.generate_content(
    model='gemini-2.0-flash-exp',
    contents='What is the weather in SF?',
    config=types.GenerateContentConfig(tools=tools)
)
```

## Best Practices

1. **Use context managers** for automatic resource cleanup
2. **Set API keys via environment variables** for security
3. **Use `gemini-2.0-flash-exp`** for fast, cost-effective calls
4. **Stream responses** for long-running generations
5. **Handle rate limits** with exponential backoff
6. **Validate model names** before deployment

## Integration with LangGraph

```python
from google import genai
from langgraph.graph import StateGraph

client = genai.Client()

async def gemini_node(state):
    response = client.models.generate_content(
        model='gemini-2.0-flash-exp',
        contents=state['prompt']
    )

    return {
        **state,
        'response': response.text
    }
```

## Error Handling

```python
from google.genai import errors

try:
    response = client.models.generate_content(...)
except errors.ClientError as e:
    # Handle API errors (400-499)
    print(f"Client error: {e}")
except errors.ServerError as e:
    # Handle server errors (500-599)
    print(f"Server error: {e}")
except Exception as e:
    # Handle other errors
    print(f"Unexpected error: {e}")
```

## References

- Official Docs: https://googleapis.github.io/python-genai
- GitHub: https://github.com/googleapis/python-genai
- Context7: Use `/googleapis/python-genai` for latest docs
