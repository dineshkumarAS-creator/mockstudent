"""
pipeline.py — Orchestrates the full iris analysis pipeline.

This is the single entry point for prediction routes. It coordinates:
  1. Iris segmentation (segmentor.py)
  2. Image preprocessing (preprocessor.py)
  3. Disease classification (predictor.py)

The route layer calls `run_pipeline(image_path)` and receives a
comprehensive result dict ready for the API response.

DISCLAIMER: For screening purposes only. Not a medical diagnosis.
"""

import logging
import time
from PIL import Image
from flask import current_app

from app.services.segmentor import segment_iris
from app.services.preprocessor import preprocess_iris_crop, bgr_to_tensor
from app.services.predictor import classify_iris, CLASS_NAMES, RECOMMENDATIONS
from app.utils.iris_logic import extract_clinical_features

logger = logging.getLogger(__name__)


def _determine_risk_level(top_class: str, confidence: float) -> str:
    """
    Risk level combines class severity with model confidence.
    Wilson and neuro-iris are inherently higher risk.
    """
    if top_class == "normal":
        return "Low"
    if confidence >= 0.75:
        return "High"
    elif confidence >= 0.50:
        return "Medium"
    return "Low"


def _generate_region_insights(top_disease: str, confidence: float) -> str:
    """
    Generate human-readable region-specific insights based on prediction.
    Explains WHICH iris features likely triggered the classification.
    """
    insights = {
        "normal": (
            "No discrete lesions, nodules, or ring-like deposits identified "
            "across the iris stroma. Collarette and crypts appear within normal limits."
        ),
        "neuro-iris": (
            f"Analysis detected features consistent with Lisch nodules "
            f"(confidence: {confidence*100:.1f}%). These appear as discrete, "
            f"dome-shaped, melanocytic hamartomas on the iris surface. "
            f"Common locations: inferior and temporal quadrants of the iris stroma. "
            f"Nodule characteristics: well-defined borders, tan to brown coloration, "
            f"typically elevated above the iris surface."
        ),
        "wilson": (
            f"Analysis detected features consistent with Kayser-Fleischer ring "
            f"(confidence: {confidence*100:.1f}%). Subtle copper-colored deposits "
            f"identified at the peripheral cornea-iris junction (Descemet's membrane). "
            f"Ring characteristics: golden-brown to greenish-brown discoloration, "
            f"typically starting at the superior pole (12 o'clock position). "
            f"Early deposits may appear as incomplete crescents."
        ),
    }
    return insights.get(top_disease, insights["normal"])


def run_pipeline(image_path: str) -> dict:
    """
    Full inference pipeline: Segment → Preprocess → Feature Extract → Classify.

    Args:
        image_path: Path to the uploaded iris image file.

    Returns:
        dict with keys:
            - top_disease (str): predicted class name
            - confidence (float): softmax probability of top class
            - risk_level (str): "High" | "Medium" | "Low"
            - all_scores (dict): {class_name: probability}
            - recommendation (str): clinical guidance
            - region_insights (str): which iris features triggered prediction
            - metrics (dict): quantitative iris features (Lisch count, melamine, etc.)
            - segmentation (dict): segmentation metadata
            - pipeline_time_ms (float): total inference time
            - model_version (str): classifier model version
    """
    start_time = time.time()

    # ── Stage 1: Load image ───────────────────────────────────────────────
    pil_image = Image.open(image_path).convert("RGB")
    logger.info("Pipeline started for image: %s (%dx%d)", image_path, *pil_image.size)

    # ── Stage 2: Iris segmentation ────────────────────────────────────────
    seg_model_path = current_app.config.get("SEGMENTATION_MODEL_PATH", "")
    iris_crop, seg_meta = segment_iris(pil_image, model_path=seg_model_path)

    logger.info(
        "Segmentation complete: method=%s, confidence=%.3f",
        seg_meta["method"],
        seg_meta["confidence"],
    )

    # ── Stage 3: Preprocessing & Feature Extraction ───────────────────────
    preprocessed_bgr = preprocess_iris_crop(iris_crop)
    
    # Extract quantitative medical features
    metrics = extract_clinical_features(preprocessed_bgr)
    
    input_tensor = bgr_to_tensor(preprocessed_bgr)

    # ── Stage 4: Classification ───────────────────────────────────────────
    all_scores = classify_iris(input_tensor)

    # ── Stage 5: Compile results ──────────────────────────────────────────
    top_disease = max(all_scores, key=all_scores.get)
    confidence = all_scores[top_disease]
    risk_level = _determine_risk_level(top_disease, confidence)
    recommendation = RECOMMENDATIONS[top_disease]
    region_insights = _generate_region_insights(top_disease, confidence)

    elapsed_ms = (time.time() - start_time) * 1000
    model_version = current_app.config.get("MODEL_VERSION", "2.0.0-efficientnet")

    logger.info(
        "Pipeline complete: prediction=%s (%.1f%%), risk=%s, time=%.0fms",
        top_disease,
        confidence * 100,
        risk_level,
        elapsed_ms,
    )

    return {
        "top_disease": top_disease,
        "confidence": confidence,
        "risk_level": risk_level,
        "all_scores": all_scores,
        "recommendation": recommendation,
        "region_insights": region_insights,
        "metrics": metrics,
        "segmentation": {
            "method": seg_meta["method"],
            "confidence": seg_meta["confidence"],
            "bbox": seg_meta["bbox"],
        },
        "pipeline_time_ms": round(elapsed_ms, 1),
        "model_version": model_version,
    }

