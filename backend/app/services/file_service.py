"""
file_service.py — Abstract file storage service.

Provides a clean interface for storing and retrieving files.
Currently uses local disk; designed for easy migration to S3/MinIO.

Usage:
    from app.services.file_service import FileService
    fs = FileService()
    path = fs.save_upload(file, "uploads")
    url  = fs.get_url(path)
"""

import os
import uuid
import logging
from typing import Optional
from werkzeug.datastructures import FileStorage
from flask import current_app

logger = logging.getLogger(__name__)


class FileService:
    """Abstract file storage with local disk backend."""

    def save_upload(
        self,
        file: FileStorage,
        subfolder: str = "uploads",
        allowed_extensions: Optional[set] = None,
    ) -> str:
        """
        Save an uploaded file with a UUID filename.

        Args:
            file: Werkzeug FileStorage object
            subfolder: Directory name under the base storage path
            allowed_extensions: Set of allowed extensions (e.g. {"jpg", "png"})

        Returns:
            Absolute path to the saved file
        """
        if allowed_extensions is None:
            allowed_extensions = {"jpg", "jpeg", "png", "webp", "bmp", "gif"}

        ext = file.filename.rsplit(".", 1)[-1].lower() if file.filename else "jpg"
        if ext not in allowed_extensions:
            raise ValueError(f"File extension '.{ext}' not allowed.")

        base_dir = current_app.config.get(
            "UPLOAD_FOLDER", os.path.join(os.getcwd(), subfolder)
        )
        os.makedirs(base_dir, exist_ok=True)

        filename = f"{uuid.uuid4()}.{ext}"
        save_path = os.path.join(base_dir, filename)
        file.save(save_path)

        logger.info("File saved: %s (%s)", filename, subfolder)
        return save_path

    def save_bytes(
        self,
        data: bytes,
        filename: str,
        subfolder: str = "reports",
    ) -> str:
        """Save raw bytes to a file."""
        base_dir = current_app.config.get(
            "REPORTS_FOLDER", os.path.join(os.getcwd(), subfolder)
        )
        os.makedirs(base_dir, exist_ok=True)

        save_path = os.path.join(base_dir, filename)
        with open(save_path, "wb") as f:
            f.write(data)

        logger.info("Bytes saved: %s (%s)", filename, subfolder)
        return save_path

    def get_path(self, relative_path: str) -> str:
        """Resolve a relative path to absolute."""
        return os.path.abspath(relative_path)

    def exists(self, path: str) -> bool:
        """Check if a file exists."""
        return os.path.exists(path)

    def delete(self, path: str) -> bool:
        """Delete a file. Returns True if deleted, False if not found."""
        try:
            if os.path.exists(path):
                os.remove(path)
                logger.info("File deleted: %s", path)
                return True
            return False
        except OSError as e:
            logger.warning("Failed to delete %s: %s", path, e)
            return False


# Module-level singleton
file_service = FileService()
