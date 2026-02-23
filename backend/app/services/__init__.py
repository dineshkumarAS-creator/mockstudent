"""
services/__init__.py — Service layer exports.
"""

from app.services.predictor import (
    classify_iris,
    generate_mock_prediction,
    CLASS_NAMES,
    DISEASES,
    RECOMMENDATIONS,
)
from app.services.segmentor import segment_iris
from app.services.preprocessor import preprocess_iris_crop, bgr_to_tensor
from app.services.pipeline import run_pipeline
from app.services.file_service import file_service
from app.services.ollama_service import generate_report_insights

__all__ = [
    "classify_iris",
    "generate_mock_prediction",
    "CLASS_NAMES",
    "DISEASES",
    "RECOMMENDATIONS",
    "segment_iris",
    "preprocess_iris_crop",
    "bgr_to_tensor",
    "run_pipeline",
    "file_service",
    "generate_report_insights",
]
