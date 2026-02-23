import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-key")
    JWT_SECRET_KEY = os.environ.get(
        "JWT_SECRET_KEY",
        "dev-jwt-secret-key-change-in-production-32chars",
    )
    JWT_ACCESS_TOKEN_EXPIRES = int(os.environ.get("JWT_ACCESS_TOKEN_EXPIRES", 3600))
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    MAX_CONTENT_LENGTH = int(os.environ.get("MAX_CONTENT_LENGTH", 10485760))  # 10MB for high-res iris
    UPLOAD_FOLDER = os.environ.get("UPLOAD_FOLDER", "uploads")
    REPORTS_FOLDER = os.environ.get("REPORTS_FOLDER", "reports")
    CORS_ORIGINS = [
        o.strip()
        for o in os.environ.get(
            "CORS_ORIGINS",
            "http://localhost:5173,http://localhost:3000",
        ).split(",")
        if o.strip()
    ]

    # ── Ollama LLM Configuration ────────────────────────
    OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")
    OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3.1:8b")
    OLLAMA_TIMEOUT = int(os.environ.get("OLLAMA_TIMEOUT", 120))

    # ── AI Model Paths ──────────────────────────────────
    # Classification model (EfficientNetV2-S or MobileNetV2 fallback)
    MODEL_PATH = os.environ.get(
        "MODEL_PATH",
        os.path.join(
            os.path.dirname(__file__),
            "../../dl_cnn/models/iris_model_v2.pth",
        ),
    )

    # Segmentation model (U-Net with MobileNetV2 encoder)
    SEGMENTATION_MODEL_PATH = os.environ.get(
        "SEGMENTATION_MODEL_PATH",
        os.path.join(
            os.path.dirname(__file__),
            "../../dl_cnn/models/iris_segmentor.pth",
        ),
    )

    # Model versioning
    MODEL_VERSION = os.environ.get("MODEL_VERSION", "2.0.0-efficientnetv2s")


class DevelopmentConfig(Config):
    DEBUG = True
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL", "sqlite:///iris_dev.db"
    )


class TestingConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    JWT_SECRET_KEY = "test-jwt-secret"
    SECRET_KEY = "test-secret"
    WTF_CSRF_ENABLED = False


class ProductionConfig(Config):
    DEBUG = False
    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URL")


config_by_name = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}

config = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig,
}