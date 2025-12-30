# Project Structure

A concise overview of the repository layout and key components.

- **Root Files**: `endpoints_schema.json`, `pyproject.toml`, `README.md`, `setup.md`, `requirements*.txt`
- **deployment/**: Deployment tooling (e.g., `deploy.py`).
- **eval/**: Evaluation utilities and test data.
- **tests/**: Example scripts and unit tests.
- **travel_concierge/**: Core Python package (agents, prompts, tools, profiles).

## Tree (selected)

```text
endpoints_schema.json
pyproject.toml
README.md
requirements-deployment.txt
requirements-dev.txt
requirements-lint.txt
requirements.txt
setup.md
deployment/
  deploy.py

eval/
  arize_eval_templates.py
  test_eval_arize.py
  test_eval.py
  data/
    inspire.test.json
    intrip.test.json
    pretrip.test.json
    test_config.json

tests/
  __init__.py
  mcp_abnb.py
  post_booking_sample.md
  pre_booking_sample.md
  programmatic_example.py
  unit/
    test_tools.py

travel_concierge/
  __init__.py
  agent.py
  prompt.py
  tracing.py
  profiles/
    itinerary_empty_default.json
    itinerary_seattle_example.json
  shared_libraries/
    __init__.py
    constants.py
    types.py
  sub_agents/
    __init__.py
    booking/
      __init__.py
      agent.py
      prompt.py
    in_trip/
      __init__.py
      agent.py
      prompt.py
      tools.py
    inspiration/
      __init__.py
      agent.py
      prompt.py
    planning/
      __init__.py
      agent.py
      prompt.py
    post_trip/
      __init__.py
      agent.py
      prompt.py
    pre_trip/
      __init__.py
      agent.py
      prompt.py
  tools/
    __init__.py
    memory.py
    places.py
    search.py
```

Notes: This omits transient folders (e.g., `__pycache__/`) for brevity.
Sabera. Thale. Sukh Tera de tale. Yeah. 