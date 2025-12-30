import os
import warnings

# Optional instrumentation: degrade gracefully if not installed
try:
    from arize.otel import register
except Exception:
    register = None

try:
    from openinference.instrumentation.google_adk import GoogleADKInstrumentor
except Exception:
    GoogleADKInstrumentor = None

from opentelemetry import trace

from dotenv import load_dotenv
load_dotenv()

def instrument_adk_with_arize() -> trace.Tracer:
    """Instrument the ADK with Arize if available; otherwise no-op."""

    # If instrumentation libraries are not installed, skip gracefully
    if register is None or GoogleADKInstrumentor is None:
        warnings.warn("Arize/OpenInference instrumentation not available; skipping tracing")
        return None

    # Require credentials if instrumentation is present
    if os.getenv("ARIZE_SPACE_ID") is None:
        warnings.warn("ARIZE_SPACE_ID is not set")
        return None
    if os.getenv("ARIZE_API_KEY") is None:
        warnings.warn("ARIZE_API_KEY is not set")
        return None

    tracer_provider = register(
        space_id=os.getenv("ARIZE_SPACE_ID"),
        api_key=os.getenv("ARIZE_API_KEY"),
        project_name=os.getenv("ARIZE_PROJECT_NAME", "adk-travel-concierge"),
    )

    GoogleADKInstrumentor().instrument(tracer_provider=tracer_provider)

    return tracer_provider.get_tracer(__name__)