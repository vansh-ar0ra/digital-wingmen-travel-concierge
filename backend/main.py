# Copyright 2025 Google LLC
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

"""FastAPI server for Travel Concierge ADK agent following Google's code-first pattern."""

import os
import uvicorn
from google.adk.cli.fast_api import get_fast_api_app

# 1. Configuration
# Determine the absolute path to the directory containing the agent code
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
AGENT_DIR = os.path.join(BASE_DIR, "travel_concierge")

# 2. Session Storage
# Use synchronous SQLite for local development (works with ADK's synchronous initialization)
# For production, use a more robust backend (e.g., Cloud SQL with connection pooling)
SESSION_URI = os.environ.get("SESSION_URI", "sqlite:///sessions.db")

# 3. CORS Configuration
# For development: allow all origins
# For production: restrict to specific domains
ALLOWED_ORIGINS = os.environ.get("ALLOWED_ORIGINS", "*").split(",")

# 4. Initialize the FastAPI App
# This function scans AGENT_DIR for a 'root_agent' object
app = get_fast_api_app(
    agents_dir=AGENT_DIR,
    session_service_uri=SESSION_URI,
    allow_origins=ALLOWED_ORIGINS,
    web=True,  # Enables the /dev-ui/ endpoint for testing
)

if __name__ == "__main__":
    # Run standard uvicorn server
    # Port 8080 is standard for Google Cloud Run
    port = int(os.environ.get("PORT", 8080))
    uvicorn.run(app, host="0.0.0.0", port=port)
