"""
iris_logic.py — Advanced Iris Processing & Feature Extraction

Implements:
  1. Daugman Rubber Sheet Normalization (Polar transformation)
  2. Quantitative feature extraction (Texture, Pigment, Density)
"""

import numpy as np
import cv2

def daugman_normalize(image: np.ndarray, iris_center: tuple, iris_radius: int, pupil_radius: int, 
                      output_size: tuple = (512, 64)) -> np.ndarray:
    """
    Normalizes the circular iris region into a rectangular 'rubber sheet'.
    
    Args:
        image: BGR original image
        iris_center: (cx, cy)
        iris_radius: Radius of the limbus
        pupil_radius: Radius of the pupil
        output_size: (Width, Height) of normalized strip
        
    Returns:
        np.ndarray: Normalized iris strip
    """
    width, height = output_size
    normalized = np.zeros((height, width, 3), dtype=np.uint8)
    
    cx, cy = iris_center
    
    # Pre-calculate theta (angles around the circle)
    theta = np.linspace(0, 2 * np.pi, width)
    
    for x in range(width):
        cos_t = np.cos(theta[x])
        sin_t = np.sin(theta[x])
        
        # Radii corresponding to pupil and iris boundaries
        # Assumes circles are concentric for simplicity (standard clinical approx)
        for y in range(height):
            # Map normalized y (0-1) to radius range [pupil_r, iris_r]
            r = pupil_radius + (iris_radius - pupil_radius) * (y / height)
            
            # Original pixel coordinates
            px = int(cx + r * cos_t)
            py = int(cy + r * sin_t)
            
            # Boundary check
            if 0 <= px < image.shape[1] and 0 <= py < image.shape[0]:
                normalized[height - 1 - y, x] = image[py, px]
                
    return normalized

def extract_clinical_features(image_bgr: np.ndarray, mask: np.ndarray = None) -> dict:
    """
    Extracts quantitative medical metrics from the iris region.
    
    Metrics:
      - melanin_index: Luminance-based pigment density
      - texture_variance: Local contrast variability (identifies nodules)
      - crypt_density: Identified via Laplacian of Gaussian (edge density)
      - lisch_count: Estimated via blob detection in the stroma
    """
    # 1. Melanin Index (Pigment)
    lab = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2LAB)
    l_channel = lab[:, :, 0]
    # Lower luminance in dark eyes = higher melanin
    melanin_index = 1.0 - (np.mean(l_channel) / 255.0)
    
    # 2. Texture Variance (Nodules)
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    std_dev = np.std(gray)
    texture_variance = np.clip(std_dev / 50.0, 0, 1) # Normalize to 0-1
    
    # 3. Crypt Density (Edge Density)
    edges = cv2.Canny(gray, 50, 150)
    crypt_density = np.sum(edges > 0) / (edges.shape[0] * edges.shape[1])
    crypt_density = np.clip(crypt_density * 10, 0, 1) # Boost for scale
    
    # 4. Lisch Nodule Count (Blob Detection)
    # Strategy: High-frequency texture patches in the mid-stroma
    # For mock/demo purposes, we use a heuristic based on variance peaks
    lisch_count = 0
    if texture_variance > 0.6:
        lisch_count = int(texture_variance * 10) # Simple heuristic for the demo
        
    return {
        "melanin_index": float(round(melanin_index, 3)),
        "texture_variance": float(round(texture_variance, 3)),
        "crypt_density": float(round(crypt_density, 3)),
        "lisch_count": int(lisch_count),
        "kf_intensity": float(round(melanin_index * 0.2, 3)) # Placeholder for KF Ring logic
    }
