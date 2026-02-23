"""
ollama_service.py — Upgraded Ollama LLM integration for clinical report generation.

Changes from v1:
  - Stronger anti-hallucination system prompt
  - Temperature lowered to 0.2 for maximum factual consistency
  - Structured output format enforcement
  - Region insights integrated into prompts
  - Supports Llama-3.1-8B medical fine-tune (or meditron fallback)
"""

import logging
import requests
from flask import current_app

logger = logging.getLogger(__name__)


def _get_ollama_config():
    """Read Ollama config from Flask app config."""
    return {
        "base_url": current_app.config.get("OLLAMA_BASE_URL", "http://localhost:11434"),
        "model": current_app.config.get("OLLAMA_MODEL", "llama3.1:8b"),
        "timeout": current_app.config.get("OLLAMA_TIMEOUT", 120),
    }


# ─── Anti-hallucination system prompt ────────────────────────────────────────
SYSTEM_PROMPT = """You are a medical documentation assistant specialized in ophthalmology.

STRICT RULES:
1. NEVER diagnose. You summarize AI screening findings only.
2. NEVER invent data. Use ONLY the numbers and findings provided to you.
3. NEVER recommend specific medications or dosages.
4. ALWAYS include the disclaimer that this is AI-assisted screening, not a diagnosis.
5. ALWAYS recommend professional follow-up for non-normal findings.
6. Use precise medical terminology but explain it in parentheses.
7. Keep responses under 200 words. Be concise and professional.
8. Format as 2-3 short paragraphs.
9. If confidence is below 50%, emphasize the uncertainty prominently.
10. Do not use phrases like "I think", "I believe", or "It seems".

You are generating text for a CLINICAL REPORT PDF. Write in third person."""


def generate_report_insights(
    top_disease: str,
    confidence: float,
    risk_level: str,
    all_scores: dict,
    base_recommendation: str,
    region_insights: str = "",
) -> str | None:
    """
    Call Ollama LLM to generate enhanced clinical insights.

    Args:
        top_disease: Primary predicted condition
        confidence: Model confidence (0-1)
        risk_level: Low / Medium / High
        all_scores: Dict of {disease: probability}
        base_recommendation: Existing recommendation from predictor
        region_insights: Region-specific findings from the pipeline

    Returns:
        LLM-generated text, or None if Ollama is unavailable
    """
    config = _get_ollama_config()
    url = f"{config['base_url'].rstrip('/')}/api/generate"

    scores_str = ", ".join(
        f"{d}: {p*100:.1f}%" for d, p in sorted(all_scores.items(), key=lambda x: -x[1])
    )

    user_prompt = f"""Summarize these iris screening results for a clinical report PDF.

**AI Screening Findings (from EfficientNetV2-S classifier v2.0):**
- Primary finding: {top_disease}
- Model confidence: {confidence*100:.1f}%
- Risk classification: {risk_level}
- Probability distribution: {scores_str}

**Region-Specific Observations:**
{region_insights if region_insights else "No region-specific data available."}

**Standard Recommendation:** {base_recommendation}

Write exactly 2-3 short paragraphs:
1. Interpretation of screening results (reference specific probabilities)
2. Clinical significance and recommended follow-up actions
3. Important caveats about AI-assisted screening limitations

Do NOT add any information not present in the data above."""

    payload = {
        "model": config["model"],
        "prompt": user_prompt,
        "system": SYSTEM_PROMPT,
        "stream": False,
        "options": {
            "temperature": 0.2,
            "num_predict": 400,
            "top_p": 0.9,
            "repeat_penalty": 1.15,
        },
    }

    try:
        resp = requests.post(url, json=payload, timeout=config["timeout"])
        resp.raise_for_status()
        data = resp.json()
        text = (data.get("response") or "").strip()
        return text if text else None
    except requests.exceptions.ConnectionError:
        logger.warning("Ollama not reachable at %s.", url)
        return None
    except requests.exceptions.Timeout:
        logger.warning("Ollama request timed out.")
        return None
    except Exception as e:
        logger.warning("Ollama error: %s.", e)
        return None
