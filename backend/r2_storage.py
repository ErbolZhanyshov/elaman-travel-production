import io
import logging
import mimetypes
import os
from pathlib import Path

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

BASE_UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"


def is_production_environment() -> bool:
    return (os.getenv("ENVIRONMENT") or "development").strip().lower() == "production"


class LocalStorageClient:
    """Local disk storage client that mimics S3 / R2 client interface."""

    def __init__(self, base_dir: Path):
        self.base_dir = base_dir
        self.base_dir.mkdir(parents=True, exist_ok=True)

    def put_object(
        self,
        Bucket: str = "",
        Key: str = "",
        Body: bytes = b"",
        ContentType: str = "",
    ):
        clean_key = Key.lstrip("/")
        target_path = (self.base_dir / clean_key).resolve()

        # Security check: ensure path does not escape base_dir
        if not str(target_path).startswith(str(self.base_dir.resolve())):
            raise ValueError(f"Invalid key: {Key}")

        target_path.parent.mkdir(parents=True, exist_ok=True)
        if isinstance(Body, str):
            Body = Body.encode("utf-8")
        target_path.write_bytes(Body)

    def delete_object(self, Bucket: str = "", Key: str = ""):
        clean_key = Key.lstrip("/")
        target_path = (self.base_dir / clean_key).resolve()
        if str(target_path).startswith(str(self.base_dir.resolve())) and target_path.exists():
            try:
                target_path.unlink()
            except OSError:
                pass

    def get_object(self, Bucket: str = "", Key: str = ""):
        clean_key = Key.lstrip("/")
        target_path = (self.base_dir / clean_key).resolve()
        if (
            not str(target_path).startswith(str(self.base_dir.resolve()))
            or not target_path.exists()
            or not target_path.is_file()
        ):
            raise ClientError(
                {
                    "Error": {
                        "Code": "NoSuchKey",
                        "Message": "The specified key does not exist.",
                    }
                },
                "GetObject",
            )

        content_type = (
            mimetypes.guess_type(str(target_path))[0]
            or "application/octet-stream"
        )
        return {
            "Body": io.BytesIO(target_path.read_bytes()),
            "ContentType": content_type,
        }


def is_r2_configured() -> bool:
    account_id = os.getenv("R2_ACCOUNT_ID", "").strip()
    access_key_id = os.getenv("R2_ACCESS_KEY_ID", "").strip()
    secret_access_key = os.getenv("R2_SECRET_ACCESS_KEY", "").strip()

    if not (account_id and access_key_id and secret_access_key):
        return False

    # Check for placeholder mock values
    if "mock" in account_id.lower() or "mock" in access_key_id.lower():
        return False

    return True


def create_r2_client():
    if not is_r2_configured():
        if is_production_environment():
            raise RuntimeError(
                "Cloudflare R2 is required in production. Configure R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME before starting the application."
            )
        return LocalStorageClient(BASE_UPLOAD_DIR)

    try:
        account_id = os.getenv("R2_ACCOUNT_ID")
        access_key_id = os.getenv("R2_ACCESS_KEY_ID")
        secret_access_key = os.getenv("R2_SECRET_ACCESS_KEY")

        return boto3.client(
            "s3",
            endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret_access_key,
            region_name="auto",
            config=Config(signature_version="s3v4"),
        )
    except Exception as exc:
        if is_production_environment():
            raise RuntimeError(
                "Failed to initialize Cloudflare R2 client in production. Check the R2 environment variables and bucket configuration."
            ) from exc
        logger.warning(
            "Failed to initialize R2 client, falling back to local storage: %s",
            exc,
        )
        return LocalStorageClient(BASE_UPLOAD_DIR)


def get_bucket_name():
    return os.getenv("R2_BUCKET_NAME") or "elaman-media"


def get_r2_public_url() -> str:
    """Optional Cloudflare R2 public/custom CDN domain (e.g. https://media.elamantravel.com or https://pub-xxx.r2.dev).
    Never returns private *.r2.cloudflarestorage.com S3 API endpoints, which browsers cannot fetch directly."""
    raw = (os.getenv("R2_PUBLIC_URL") or "").strip().rstrip("/")
    if not raw or ".r2.cloudflarestorage.com" in raw.lower():
        return ""
    return raw
