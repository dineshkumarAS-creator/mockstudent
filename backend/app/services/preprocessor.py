"""
preprocessor.py — Clinical-grade iris image preprocessing pipeline.

Applies a multi-step enhancement pipeline to iris images AFTER segmentation
and BEFORE classification. This dramatically improves model accuracy by:
  1. Enhancing subtle features (Lisch nodules, KF ring copper deposits)
  2. Removing specular reflections that confuse the classifier
  3. Normalizing illumination across different capture devices

Pipeline order:
  Raw Crop → Reflection Removal → CLAHE → Hist Equalization → Resize → Tensor

DISCLAIMER: For screening purposes only. Not a medical diagnosis.
"""

import logging
import numpy as np
import cv2
from PIL import Image

logger = logging.getLogger(__name__)

# ─── Constants ──────────────────────────────────────────────────────────────────
TARGET_SIZE = (384, 384)  # EfficientNetV2-S optimal input
CLAHE_CLIP_LIMIT = 3.0
CLAHE_GRID_SIZE = (8, 8)
REFLECTION_THRESHOLD = 245  # Pixel intensity above which = specular highlight
IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


def remove_specular_reflections(image_bgr: np.ndarray) -> np.ndarray:
    """
    Detect and inpaint specular reflections (bright white spots from flash/light).

    Strategy:
      1. Convert to grayscale
      2. Threshold to find bright spots (typically flash reflections on cornea)
      3. Dilate the mask slightly to cover edges
      4. Inpaint those regions using surrounding texture (Telea algorithm)

    This prevents the model from learning reflection artifacts as features.
    """
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)

    # Find specular highlights
    _, reflection_mask = cv2.threshold(
        gray, REFLECTION_THRESHOLD, 255, cv2.THRESH_BINARY
    )

    # Dilate to catch edges of reflections
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    reflection_mask = cv2.dilate(reflection_mask, kernel, iterations=2)

    # Check if there are meaningful reflections to remove
    reflection_area = np.sum(reflection_mask > 0)
    total_area = reflection_mask.shape[0] * reflection_mask.shape[1]

    if reflection_area / total_area > 0.3:
        # Too much "reflection" — likely a white/bright iris. Skip.
        logger.debug("Skipping reflection removal: >30%% of image flagged.")
        return image_bgr

    if reflection_area > 0:
        # Inpaint using Telea method (fast, good for small regions)
        inpainted = cv2.inpaint(image_bgr, reflection_mask, 7, cv2.INPAINT_TELEA)
        logger.debug(
            "Removed specular reflections: %d pixels (%.1f%% of image)",
            reflection_area,
            100.0 * reflection_area / total_area,
        )
        return inpainted

    return image_bgr


def apply_clahe(image_bgr: np.ndarray) -> np.ndarray:
    """
    Apply CLAHE (Contrast Limited Adaptive Histogram Equalization) on the
    L channel of LAB color space.

    Why LAB?
      - Separating luminance from color prevents color distortion
      - CLAHE on L channel enhances local contrast without shifting hue
      - Critical for revealing subtle copper deposits (Wilson's KF rings)
        and melanocytic nodules (NF-1 Lisch nodules) that may be barely
        visible under standard illumination

    Why CLAHE over regular histogram equalization?
      - Prevents over-amplification of noise in homogeneous regions
      - clip_limit=3.0 gives good enhancement without artifacts
    """
    lab = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2LAB)
    l_channel, a_channel, b_channel = cv2.split(lab)

    clahe = cv2.createCLAHE(
        clipLimit=CLAHE_CLIP_LIMIT,
        tileGridSize=CLAHE_GRID_SIZE,
    )
    l_enhanced = clahe.apply(l_channel)

    lab_enhanced = cv2.merge([l_enhanced, a_channel, b_channel])
    result = cv2.cvtColor(lab_enhanced, cv2.COLOR_LAB2BGR)

    return result


def equalize_histogram(image_bgr: np.ndarray) -> np.ndarray:
    """
    Per-channel histogram equalization to normalize illumination
    across different cameras and lighting conditions.

    Applied AFTER CLAHE for additional global normalization.
    Uses a gentle blend (70% equalized + 30% original) to preserve
    natural color relationships important for disease detection.
    """
    channels = cv2.split(image_bgr)
    equalized_channels = [cv2.equalizeHist(ch) for ch in channels]
    equalized = cv2.merge(equalized_channels)

    # Gentle blend to preserve natural appearance
    blended = cv2.addWeighted(equalized, 0.7, image_bgr, 0.3, 0)
    return blended


def apply_sharpening(image_bgr: np.ndarray) -> np.ndarray:
    """
    Light unsharp masking to enhance fine iris texture details.
    Important for detecting small Lisch nodules (<1mm).
    """
    gaussian = cv2.GaussianBlur(image_bgr, (0, 0), sigmaX=2.0)
    sharpened = cv2.addWeighted(image_bgr, 1.5, gaussian, -0.5, 0)
    return sharpened


def preprocess_iris_crop(
    pil_image: Image.Image,
    target_size: tuple[int, int] = TARGET_SIZE,
    apply_reflection_removal: bool = True,
    apply_clahe_enhancement: bool = True,
    apply_equalization: bool = True,
    apply_sharpen: bool = True,
) -> np.ndarray:
    """
    Full preprocessing pipeline for a cropped iris image.

    Args:
        pil_image: PIL Image of the cropped iris region (from segmentor)
        target_size: Output dimensions (W, H) for the classifier
        apply_reflection_removal: Whether to remove specular highlights
        apply_clahe_enhancement: Whether to apply CLAHE
        apply_equalization: Whether to apply histogram equalization
        apply_sharpen: Whether to apply unsharp masking

    Returns:
        np.ndarray: Preprocessed BGR image of shape (H, W, 3), dtype uint8
    """
    # Convert PIL → OpenCV BGR
    rgb = np.array(pil_image.convert("RGB"))
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

    # Step 1: Remove specular reflections
    if apply_reflection_removal:
        bgr = remove_specular_reflections(bgr)

    # Step 2: CLAHE contrast enhancement
    if apply_clahe_enhancement:
        bgr = apply_clahe(bgr)

    # Step 3: Histogram equalization (gentle)
    if apply_equalization:
        bgr = equalize_histogram(bgr)

    # Step 4: Light sharpening
    if apply_sharpen:
        bgr = apply_sharpening(bgr)

    # Step 5: Resize to model input
    bgr = cv2.resize(bgr, target_size, interpolation=cv2.INTER_LANCZOS4)

    return bgr


def bgr_to_tensor(
    image_bgr: np.ndarray,
    mean: list[float] = None,
    std: list[float] = None,
):
    """
    Convert preprocessed BGR image to a normalized PyTorch-ready tensor.

    Returns:
        torch.Tensor of shape (1, 3, H, W), float32, normalized
    """
    import torch

    if mean is None:
        mean = IMAGENET_MEAN
    if std is None:
        std = IMAGENET_STD

    # BGR → RGB → float [0, 1]
    rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    tensor = torch.from_numpy(rgb).float().permute(2, 0, 1) / 255.0

    # Normalize
    for c in range(3):
        tensor[c] = (tensor[c] - mean[c]) / std[c]

    return tensor.unsqueeze(0)  # Add batch dimension
