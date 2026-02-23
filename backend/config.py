import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Base configuration"""
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "jwt-secret-key")
    UPLOAD_FOLDER = os.path.join(os.getcwd(), "uploads")
    REPORTS_FOLDER = os.path.join(os.getcwd(), "reports")
    MAX_CONTENT_LENGTH = 10 * 1024 * 1024  # 10MB (increased for high-res iris photos)
    CORS_ORIGINS = ["http://localhost:5173", "http://localhost:3000"]
    JSON_SORT_KEYS = False

    # ── AI Model Configuration ──────────────────────────
    MODEL_PATH = os.getenv(
        "MODEL_PATH",
        os.path.join(os.path.dirname(__file__), "..", "dl_cnn", "models", "iris_model_v2.pth"),
    )
    SEGMENTATION_MODEL_PATH = os.getenv(
        "SEGMENTATION_MODEL_PATH",
        os.path.join(os.path.dirname(__file__), "..", "dl_cnn", "models", "iris_segmentor.pth"),
    )
    MODEL_VERSION = os.getenv("MODEL_VERSION", "2.0.0-efficientnetv2s")

    # ── Ollama LLM Configuration ────────────────────────
    OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.1:8b")
    OLLAMA_TIMEOUT = int(os.getenv("OLLAMA_TIMEOUT", "120"))


class DevelopmentConfig(Config):
    """Development configuration"""
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL")
    DEBUG = True


class ProductionConfig(Config):
    """Production configuration"""
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL")
    DEBUG = False


config = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig
}