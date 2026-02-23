"""
segmentor.py — Lightweight U-Net iris segmentation service.

Uses segmentation-models-pytorch (smp) with a MobileNetV2 encoder
to produce a binary mask isolating the iris from sclera, eyelids,
lashes, and other non-iris regions.

This is the MOST critical improvement for model accuracy:
  - Current system feeds raw photos (eyelids, sclera, lashes, reflections)
  - This module ensures ONLY the iris region reaches the classifier

Architecture:
  smp.Unet(encoder="mobilenet_v2", encoder_weights="imagenet", classes=1)

Fallback strategy:
  If the segmentation model is unavailable or produces a low-confidence mask,
  the system falls back to a heuristic center-crop (assumes iris is centered).

DISCLAIMER: For screening purposes only. Not a medical diagnosis.
"""

import os
import logging
from typing import Optional

import numpy as np
import cv2
from PIL import Image

logger = logging.getLogger(__name__)

# ─── Constants ──────────────────────────────────────────────────────────────────
SEG_INPUT_SIZE = (256, 256)  # U-Net input resolution
MIN_MASK_CONFIDENCE = 0.4  # Below this → fall back to center-crop
MIN_IRIS_AREA_RATIO = 0.02  # Iris must be at least 2% of image
PADDING_RATIO = 0.15  # 15% padding around detected iris
# ────────────────────────────────────────────────────────────────────────────────

_seg_model = None


def _load_segmentation_model(model_path: str):
    """
    Load the U-Net segmentation model. Cached as singleton.

    Expected checkpoint format: state_dict from
        smp.Unet(encoder_name="mobilenet_v2", encoder_weights="imagenet",
                 in_channels=3, classes=1)
    """
    global _seg_model
    if _seg_model is not None:
        return _seg_model

    try:
        import torch
        import segmentation_models_pytorch as smp

        model = smp.Unet(
            encoder_name="mobilenet_v2",
            encoder_weights=None,  # We load our own
            in_channels=3,
            classes=1,
            activation=None,  # Raw logits; we apply sigmoid ourselves
        )

        if os.path.exists(model_path):
            state_dict = torch.load(model_path, map_location="cpu")
            model.load_state_dict(state_dict)
            logger.info("Segmentation model loaded from: %s", model_path)
        else:
            # Use ImageNet-pretrained encoder with random decoder
            # This provides a reasonable starting point even without fine-tuning
            model = smp.Unet(
                encoder_name="mobilenet_v2",
                encoder_weights="imagenet",
                in_channels=3,
                classes=1,
                activation=None,
            )
            logger.warning(
                "Segmentation checkpoint not found at %s. "
                "Using ImageNet-pretrained encoder (reduced accuracy).",
                model_path,
            )

        model.eval()
        _seg_model = model
        return _seg_model

    except ImportError:
        logger.warning(
            "segmentation-models-pytorch not installed. "
            "Falling back to heuristic segmentation."
        )
        return None


def _heuristic_center_crop(pil_image: Image.Image) -> Image.Image:
    """
    Fallback: assume iris is roughly centered. Crop the central 60% region
    as an ellipse-aware rectangle.

    This is a reasonable assumption for most clinical iris photographs
    but will perform poorly on oblique or poorly framed shots.
    """
    w, h = pil_image.size
    crop_w = int(w * 0.6)
    crop_h = int(h * 0.6)
    left = (w - crop_w) // 2
    top = (h - crop_h) // 2

    cropped = pil_image.crop((left, top, left + crop_w, top + crop_h))
    logger.debug("Heuristic center crop applied: %dx%d → %dx%d", w, h, crop_w, crop_h)
    return cropped


def _find_iris_contour_heuristic(image_bgr: np.ndarray) -> Optional[tuple]:
    """
    Use Hough Circle detection + edge detection to find the iris boundary
    without a trained segmentation model.

    Returns:
        (center_x, center_y, radius) if found, else None
    """
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (9, 9), 2)

    h, w = gray.shape
    min_radius = min(h, w) // 8
    max_radius = min(h, w) // 2

    circles = cv2.HoughCircles(
        gray,
        cv2.HOUGH_GRADIENT,
        dp=1.2,
        minDist=min(h, w) // 3,
        param1=100,
        param2=40,
        minRadius=min_radius,
        maxRadius=max_radius,
    )

    if circles is not None:
        circles = np.uint16(np.around(circles))
        # Take the largest circle (most likely the iris)
        best = max(circles[0], key=lambda c: c[2])
        return int(best[0]), int(best[1]), int(best[2])

    return None


def segment_iris(
    pil_image: Image.Image,
    model_path: str = "",
) -> tuple[Image.Image, dict]:
    """
    Segment the iris from the input image.

    Strategy (ordered by preference):
      1. U-Net model segmentation (best accuracy)
      2. Hough Circle detection (decent fallback)
      3. Center crop heuristic (last resort)

    Args:
        pil_image: Input PIL Image (full eye photograph)
        model_path: Path to U-Net checkpoint (.pth)

    Returns:
        tuple of:
          - PIL Image: cropped iris region
          - dict: metadata about segmentation
            {
              "method": "unet" | "hough" | "center_crop",
              "confidence": float (0-1),
              "bbox": [x1, y1, x2, y2],  # in original image coords
              "mask_available": bool,
            }
    """
    original_w, original_h = pil_image.size
    meta = {
        "method": "center_crop",
        "confidence": 0.0,
        "bbox": [0, 0, original_w, original_h],
        "mask_available": False,
    }

    # ── Attempt 1: U-Net segmentation ─────────────────────────────────────
    seg_model = _load_segmentation_model(model_path) if model_path else None

    if seg_model is not None:
        try:
            import torch

            # Prepare input
            rgb = np.array(pil_image.convert("RGB"))
            resized = cv2.resize(rgb, SEG_INPUT_SIZE, interpolation=cv2.INTER_LINEAR)
            tensor = torch.from_numpy(resized).float().permute(2, 0, 1) / 255.0
            tensor = tensor.unsqueeze(0)

            # Inference
            with torch.no_grad():
                logits = seg_model(tensor)
                prob_map = torch.sigmoid(logits).squeeze().numpy()

            # Threshold to binary mask
            mask = (prob_map > 0.5).astype(np.uint8)
            confidence = float(prob_map[mask > 0].mean()) if mask.sum() > 0 else 0.0

            if confidence >= MIN_MASK_CONFIDENCE and mask.sum() > 0:
                # Scale mask back to original resolution
                mask_full = cv2.resize(
                    mask, (original_w, original_h), interpolation=cv2.INTER_NEAREST
                )

                # Find bounding box of iris region
                coords = np.argwhere(mask_full > 0)
                y1, x1 = coords.min(axis=0)
                y2, x2 = coords.max(axis=0)

                # Add padding
                pad_x = int((x2 - x1) * PADDING_RATIO)
                pad_y = int((y2 - y1) * PADDING_RATIO)
                x1 = max(0, x1 - pad_x)
                y1 = max(0, y1 - pad_y)
                x2 = min(original_w, x2 + pad_x)
                y2 = min(original_h, y2 + pad_y)

                cropped = pil_image.crop((x1, y1, x2, y2))

                meta.update({
                    "method": "unet",
                    "confidence": round(confidence, 4),
                    "bbox": [x1, y1, x2, y2],
                    "mask_available": True,
                })

                logger.info(
                    "U-Net segmentation: confidence=%.3f, bbox=[%d,%d,%d,%d]",
                    confidence, x1, y1, x2, y2,
                )
                return cropped, meta

        except Exception as e:
            logger.warning("U-Net segmentation failed: %s. Trying Hough fallback.", e)

    # ── Attempt 2: Hough Circle detection ──────────────────────────────────
    try:
        bgr = cv2.cvtColor(np.array(pil_image.convert("RGB")), cv2.COLOR_RGB2BGR)
        circle = _find_iris_contour_heuristic(bgr)

        if circle is not None:
            cx, cy, r = circle
            # Crop square around the circle with padding
            pad = int(r * PADDING_RATIO)
            x1 = max(0, cx - r - pad)
            y1 = max(0, cy - r - pad)
            x2 = min(original_w, cx + r + pad)
            y2 = min(original_h, cy + r + pad)

            cropped = pil_image.crop((x1, y1, x2, y2))
            meta.update({
                "method": "hough",
                "confidence": 0.65,
                "bbox": [x1, y1, x2, y2],
                "mask_available": False,
            })

            logger.info(
                "Hough circle detection: center=(%d,%d), radius=%d", cx, cy, r
            )
            return cropped, meta

    except Exception as e:
        logger.warning("Hough detection failed: %s. Using center crop.", e)

    # ── Attempt 3: Center crop fallback ────────────────────────────────────
    cropped = _heuristic_center_crop(pil_image)
    meta["confidence"] = 0.3
    logger.info("Using heuristic center crop (fallback).")
    return cropped, meta
