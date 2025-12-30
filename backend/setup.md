# Travel Concierge — Setup (pip)

This guide sets up the Travel Concierge project using Python virtual environments and pip (no uv/poetry). It mirrors the README flow and adds a few checks so you can run successfully end-to-end.

## At a Glance

```bash
# 1) Clone and enter the project
git clone https://github.com/google/adk-samples.git
cd adk-samples/python/agents/travel-concierge

# 2) Create and activate a Python 3.11/3.12 virtual environment
python3.11 -m venv .venv && source .venv/bin/activate
python -m pip install --upgrade pip

# 3) Install runtime dependencies (CLI + agent)
pip install -r requirements.txt

# 4) Create .env (see template below) and authenticate
#    Create .env → fill required keys → then run:
gcloud auth application-default login

# 5) Run the agent (web or CLI)
adk web
# or
adk run travel_concierge
```

---

## Prerequisites

- macOS with Python 3.11 or 3.12 installed
  - If needed, install Python 3.11 via Homebrew: `brew install python@3.11`
- Google Cloud project with Vertex AI API enabled
- Google Cloud SDK (`gcloud`) installed and authenticated
- API key for Google Maps Platform Places API

## 1) Clone the Repository

```bash
git clone https://github.com/google/adk-samples.git
cd adk-samples/python/agents/travel-concierge
```

## 2) Create and Activate a Virtual Environment

Use Python 3.11 (recommended) or 3.12. This guide uses a `.venv` in the project root.

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
```

Tip: If you prefer Python 3.12, swap `python3.11` for `python3.12` in the command.

## 3) Install Base Runtime Dependencies

This installs the ADK CLI (`adk`), agent runtime, and all necessary libraries.

```bash
pip install -r requirements.txt
```

Notes:
- `adk` is provided by `google-adk`.
- Tracing is optional; if `arize-otel` or OpenInference are not installed, the app will still run (instrumentation is skipped).

## 4) Configure Environment Variables (.env)

Create a `.env` file in the project root with the following content and replace placeholders.

```dotenv
# Choose Model Backend: 0 -> ML Dev, 1 -> Vertex
GOOGLE_GENAI_USE_VERTEXAI=1

# Vertex backend config
GOOGLE_CLOUD_PROJECT=__YOUR_CLOUD_PROJECT_ID__
GOOGLE_CLOUD_LOCATION=us-central1

# Places API
GOOGLE_PLACES_API_KEY=__YOUR_API_KEY_HERE__

# GCS Storage Bucket name - for Agent Engine deployment test
GOOGLE_CLOUD_STORAGE_BUCKET=YOUR_BUCKET_NAME_HERE

# Sample Scenario Path
# Load a premade itinerary or start empty
# TRAVEL_CONCIERGE_SCENARIO=travel_concierge/profiles/itinerary_seattle_example.json
TRAVEL_CONCIERGE_SCENARIO=travel_concierge/profiles/itinerary_empty_default.json

# Optional: Arize tracing (only if you want telemetry)
# ARIZE_SPACE_ID=your_arize_space_id
# ARIZE_API_KEY=your_arize_api_key
# ARIZE_PROJECT_NAME=adk-travel-concierge

# ML Dev backend key (only if GOOGLE_GENAI_USE_VERTEXAI=0)
# GOOGLE_API_KEY=YOUR_VALUE_HERE
```

## 5) Authenticate with Google Cloud

Authenticate to set up Application Default Credentials (ADC):

```bash
gcloud auth application-default login
```

## 6) Verify Installation

Confirm you are using the project virtual environment and that ADK is installed.

```bash
# With venv active
which python
python -c "import google_adk; print('google_adk', google_adk.__version__)"
which adk
```

## 7) Run the Agent

- Web UI:

```bash
adk web
```

Open the local URL printed in the terminal, select "travel_concierge" in the dropdown, and start chatting.

- CLI mode:

```bash
adk run travel_concierge
```

- Programmatic server + client:

```bash
adk api_server .
# in another terminal with the same venv activated
python tests/programmatic_example.py
```

## 8) Run Tests

Install dev/test dependencies and run tests:

```bash
pip install -r requirements-dev.txt

# Run all tests
pytest

# Unit tests only
pytest tests

# Evaluation trajectories only
pytest eval
```

## 9) Optional: Linting & Type Checking

```bash
pip install -r requirements-lint.txt

# Lint
ruff check .

# Type-check
mypy travel_concierge
```

## 10) Optional: Deploy to Vertex AI Agent Engine

```bash
pip install -r requirements-deployment.txt

# Create a new Agent Engine resource
python deployment/deploy.py --create

# Quick test (replace <RESOURCE_ID> with the printed id)
python deployment/deploy.py --quicktest --resource_id=<RESOURCE_ID>

# Delete when done
python deployment/deploy.py --delete --resource_id=<RESOURCE_ID>
```

## 11) Optional: MCP Example (Airbnb)

Requires Node.js and `npx` installed.

```bash
python -m tests.mcp_abnb
```

## Troubleshooting

- Virtual environment
  - Always activate the venv before running `adk`, `python`, or `pytest`: `source .venv/bin/activate`.
- Python version
  - Use Python 3.11 or 3.12. The project excludes 3.13.
- Credentials & APIs
  - Ensure `gcloud auth application-default login` is completed.
  - Verify Vertex AI API is enabled on your project.
- .env loading
  - Confirm the `.env` file sits in the project root and has required keys.
- Places API
  - Verify the Places API key is valid and the API is enabled.
- Tracing (optional)
  - If `arize-otel` (or OpenInference) is not installed, the app still runs; tracing is skipped.

You’re set! If you want, we can generate requirements files (`requirements.txt`, `requirements-dev.txt`, etc.) to simplify future installs.
