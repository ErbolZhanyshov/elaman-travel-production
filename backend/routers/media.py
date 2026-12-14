from collections import OrderedDict
import io
import logging
import os
import re
import threading
import uuid

from botocore.exceptions import ClientError
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, RedirectResponse, Response, StreamingResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models.tour import Tour
from models.tour_details import TourDay
from r2_storage import create_r2_client, get_bucket_name, get_r2_public_url
from security import require_admin


router = APIRouter(prefix="/media", tags=["Media"])
logger = logging.getLogger(__name__)

# Bounded thread-safe in-memory LRU cache for optimized images (avoids repeat R2 round-trips)
_IMAGE_CACHE: "OrderedDict[str, tuple[bytes, str]]" = OrderedDict()
_IMAGE_CACHE_BYTES = 0
_IMAGE_CACHE_MAX_BYTES = 15 * 1024 * 1024  # 15 MB cap (safe for 512 MB Render tier)
_IMAGE_CACHE_MAX_ITEMS = 60
_IMAGE_CACHE_LOCK = threading.Lock()
_OPTIMIZE_SEMAPHORE = threading.Semaphore(1)

_R2_CLIENT_SINGLETON = None
_R2_CLIENT_LOCK = threading.Lock()


def _cache_get_image(cache_key: str) -> tuple[bytes, str] | None:
    with _IMAGE_CACHE_LOCK:
        item = _IMAGE_CACHE.get(cache_key)
        if item is not None:
            _IMAGE_CACHE.move_to_end(cache_key)
        return item


def _cache_put_image(cache_key: str, data: bytes, media_type: str) -> None:
    global _IMAGE_CACHE_BYTES
    size = len(data)
    if size > 2 * 1024 * 1024:
        return
    with _IMAGE_CACHE_LOCK:
        if cache_key in _IMAGE_CACHE:
            old_data, _ = _IMAGE_CACHE.pop(cache_key)
            _IMAGE_CACHE_BYTES -= len(old_data)
        while _IMAGE_CACHE and (
            _IMAGE_CACHE_BYTES + size > _IMAGE_CACHE_MAX_BYTES
            or len(_IMAGE_CACHE) >= _IMAGE_CACHE_MAX_ITEMS
        ):
            _, (evicted_data, _) = _IMAGE_CACHE.popitem(last=False)
            _IMAGE_CACHE_BYTES -= len(evicted_data)
        _IMAGE_CACHE[cache_key] = (data, media_type)
        _IMAGE_CACHE_BYTES += size


def _optimize_image_bytes(raw: bytes, media_type: str, prefer_webp: bool) -> tuple[bytes, str]:
    """Compress & resize large raster images (>180 KB) sequentially to avoid RAM spikes on 512 MB hosts."""
    if not raw or len(raw) < 180_000 or len(raw) > 8 * 1024 * 1024:
        return raw, media_type
    if media_type in ("image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon", "image/ico"):
        return raw, media_type
    try:
        from PIL import Image, ImageOps
    except ImportError:
        return raw, media_type

    with _OPTIMIZE_SEMAPHORE:
        try:
            with Image.open(io.BytesIO(raw)) as img:
                max_dim = 1600
                if img.format == "JPEG":
                    img.draft("RGB", (max_dim, max_dim))
                img = ImageOps.exif_transpose(img)
                if img.width > max_dim or img.height > max_dim:
                    img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

                out = io.BytesIO()
                if prefer_webp:
                    if img.mode not in ("RGB", "RGBA"):
                        img = img.convert("RGBA" if "A" in img.getbands() else "RGB")
                    img.save(out, format="WEBP", quality=80, method=2)
                    opt = out.getvalue()
                    if len(opt) < len(raw):
                        return opt, "image/webp"
                else:
                    has_alpha = img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info)
                    if has_alpha:
                        img.save(out, format="PNG", optimize=True)
                        opt = out.getvalue()
                        if len(opt) < len(raw):
                            return opt, "image/png"
                    else:
                        if img.mode != "RGB":
                            img = img.convert("RGB")
                        img.save(out, format="JPEG", quality=80, optimize=True, progressive=True)
                        opt = out.getvalue()
                        if len(opt) < len(raw):
                            return opt, "image/jpeg"
        except Exception:
            logger.debug("Image optimization skipped for %s", media_type, exc_info=True)
    return raw, media_type

MAX_IMAGE_SIZE = 10 * 1024 * 1024
MAX_IMAGES_PER_DAY = 10

ALLOWED_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/svg+xml": ".svg",
    "image/x-icon": ".ico",
    "image/vnd.microsoft.icon": ".ico",
    "image/ico": ".ico",
}

IMAGE_SIGNATURES = {
    "image/jpeg": lambda content: content.startswith(b"\xff\xd8\xff"),
    "image/png": lambda content: content.startswith(b"\x89PNG\r\n\x1a\n"),
    "image/webp": lambda content: (
        len(content) >= 12
        and content[:4] == b"RIFF"
        and content[8:12] == b"WEBP"
    ),
    "image/svg+xml": lambda content: (
        b"<svg" in content[:1024].lower()
        or b"<?xml" in content[:100].lower()
    ),
    "image/x-icon": lambda content: content.startswith(b"\x00\x00\x01\x00"),
    "image/vnd.microsoft.icon": lambda content: content.startswith(b"\x00\x00\x01\x00"),
    "image/ico": lambda content: content.startswith(b"\x00\x00\x01\x00"),
}


def get_r2_client():
    global _R2_CLIENT_SINGLETON
    if _R2_CLIENT_SINGLETON is None:
        with _R2_CLIENT_LOCK:
            if _R2_CLIENT_SINGLETON is None:
                _R2_CLIENT_SINGLETON = create_r2_client()
    return _R2_CLIENT_SINGLETON


def make_day_image_key(tour_id: int, day_number: int, extension: str) -> str:
    return f"tours/{tour_id}/day-{day_number}/{uuid.uuid4().hex}{extension}"


def make_details_image_key(
    tour_id: int,
    image_type: str,
    extension: str,
) -> str:
    return f"tours/{tour_id}/details/{image_type}/{uuid.uuid4().hex}{extension}"


def sanitize_svg_bytes(content: bytes) -> bytes:
    """Strip active content (scripts, event handlers, foreignObject, javascript: URIs) from SVG."""
    try:
        text = content.decode("utf-8", errors="ignore")
    except Exception:
        raise HTTPException(status_code=415, detail="Жараксыз SVG файлы")

    # Remove dangerous elements and their bodies
    text = re.sub(
        r"<\s*(script|foreignObject|iframe|object|embed|applet)\b[^>]*>.*?<\s*/\s*\1\s*>",
        "",
        text,
        flags=re.IGNORECASE | re.DOTALL,
    )
    text = re.sub(
        r"<\s*(script|foreignObject|iframe|object|embed|applet)\b[^>]*/?\s*>",
        "",
        text,
        flags=re.IGNORECASE,
    )
    # Remove inline event handlers (onload=, onclick=, onerror=, etc.)
    text = re.sub(r"\s+on[a-zA-Z0-9_-]+\s*=\s*(?:\"[^\"]*\"|'[^']*'|[^\s>]+)", "", text, flags=re.IGNORECASE)
    # Neutralize javascript: and vbscript: URIs
    text = re.sub(r"(?:javascript|vbscript)\s*:", "blocked:", text, flags=re.IGNORECASE)
    return text.encode("utf-8")


async def read_validated_image(file: UploadFile) -> tuple[bytes, str, str]:
    """Validate image MIME type, size, and file signature."""
    content_type = file.content_type or ""
    extension = ALLOWED_TYPES.get(content_type)

    if extension is None:
        raise HTTPException(
            status_code=415,
            detail="JPEG, PNG же WebP форматындагы сүрөттөр гана кабыл алынат",
        )

    content = await file.read(MAX_IMAGE_SIZE + 1)

    if not content:
        raise HTTPException(status_code=400, detail="Сүрөт бош (өлчөмү жок)")

    if len(content) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Сүрөттүн көлөмү 10 MB'тан ашпашы керек",
        )

    signature_check = IMAGE_SIGNATURES.get(content_type)
    if signature_check is None or not signature_check(content):
        raise HTTPException(
            status_code=415,
            detail="Файлдын мазмуну сүрөт форматына дал келбейт",
        )

    if content_type == "image/svg+xml":
        content = sanitize_svg_bytes(content)

    return content, content_type, extension


def delete_uploaded_objects(client, bucket: str, keys: list[str]) -> None:
    """Best-effort cleanup if an upload request fails."""
    for key in keys:
        try:
            client.delete_object(Bucket=bucket, Key=key)
        except Exception:
            logger.exception("Could not clean up uploaded R2 object: %s", key)


@router.post("/tours/{tour_id}/days/{day_number}/images")
async def upload_day_images(
    tour_id: int,
    day_number: int,
    files: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    if day_number < 1:
        raise HTTPException(status_code=422, detail="Invalid day number")

    if not files:
        raise HTTPException(status_code=400, detail="Select at least one image")

    if len(files) > MAX_IMAGES_PER_DAY:
        raise HTTPException(
            status_code=400,
            detail="Upload at most 10 images per request",
        )

    tour = db.get(Tour, tour_id)
    if tour is None:
        raise HTTPException(status_code=404, detail="Tour not found")

    day = db.scalar(
        select(TourDay).where(
            TourDay.tour_id == tour_id,
            TourDay.day_number == day_number,
        )
    )
    if day is None:
        raise HTTPException(
            status_code=404,
            detail="Save this program day before uploading its images",
        )

    current_keys = list(day.image_urls or [])
    remaining = MAX_IMAGES_PER_DAY - len(current_keys)

    if len(files) > remaining:
        raise HTTPException(
            status_code=400,
            detail=(
                "This day can have at most 10 images. "
                f"Remaining slots: {remaining}"
            ),
        )

    client = get_r2_client()
    bucket = get_bucket_name()
    uploaded_keys: list[str] = []

    try:
        for file in files:
            content, content_type, extension = await read_validated_image(file)
            key = make_day_image_key(tour_id, day_number, extension)

            client.put_object(
                Bucket=bucket,
                Key=key,
                Body=content,
                ContentType=content_type,
            )
            uploaded_keys.append(key)

        day.image_urls = current_keys + uploaded_keys
        day.image_url = day.image_urls[0] if day.image_urls else None
        db.commit()

        return {
            "tour_id": tour_id,
            "day_number": day_number,
            "image_urls": day.image_urls,
        }

    except HTTPException:
        db.rollback()
        delete_uploaded_objects(client, bucket, uploaded_keys)
        raise
    except Exception:
        db.rollback()
        delete_uploaded_objects(client, bucket, uploaded_keys)
        logger.exception("R2 day image upload failed")
        raise HTTPException(status_code=502, detail="Күндөрдүн сүрөтүн жүктөө ишке ашкан жок")
    finally:
        for file in files:
            await file.close()


@router.delete("/tours/{tour_id}/days/{day_number}/images/{image_index}")
def delete_day_image(
    tour_id: int,
    day_number: int,
    image_index: int,
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    day = db.scalar(
        select(TourDay).where(
            TourDay.tour_id == tour_id,
            TourDay.day_number == day_number,
        )
    )
    if day is None:
        raise HTTPException(status_code=404, detail="Program day not found")

    keys = list(day.image_urls or [])
    if image_index < 0 or image_index >= len(keys):
        raise HTTPException(status_code=404, detail="Image not found")

    key = keys[image_index]
    if not key.startswith(f"tours/{tour_id}/day-{day_number}/"):
        raise HTTPException(status_code=400, detail="Invalid image key")

    client = get_r2_client()
    try:
        client.delete_object(Bucket=get_bucket_name(), Key=key)
        keys.pop(image_index)
        day.image_urls = keys
        day.image_url = keys[0] if keys else None
        db.commit()
    except Exception:
        db.rollback()
        logger.exception("R2 image deletion failed")
        raise HTTPException(status_code=502, detail="Image deletion failed")

    return {"image_urls": day.image_urls}


@router.post("/tours/{tour_id}/details-images/{image_type}")
async def upload_details_image(
    tour_id: int,
    image_type: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: str = Depends(require_admin),
):
    """
    Upload a single Hero, Overview, or Location image to R2.
    The returned key must be saved into the relevant tour-details field.
    """
    if image_type not in {"hero", "overview", "location"}:
        raise HTTPException(status_code=400, detail="Invalid image type")

    tour = db.get(Tour, tour_id)
    if tour is None:
        raise HTTPException(status_code=404, detail="Tour not found")

    uploaded_key = None
    client = None
    bucket = None

    try:
        content, content_type, extension = await read_validated_image(file)
        client = get_r2_client()
        bucket = get_bucket_name()
        uploaded_key = make_details_image_key(tour_id, image_type, extension)

        client.put_object(
            Bucket=bucket,
            Key=uploaded_key,
            Body=content,
            ContentType=content_type,
        )

        return {"key": uploaded_key}

    except HTTPException:
        if client is not None and bucket is not None and uploaded_key:
            delete_uploaded_objects(client, bucket, [uploaded_key])
        raise
    except Exception:
        if client is not None and bucket is not None and uploaded_key:
            delete_uploaded_objects(client, bucket, [uploaded_key])
        logger.exception("Details image upload failed")
        raise HTTPException(status_code=502, detail="Деталдуу сүрөттү жүктөө ишке ашкан жок")
    finally:
        await file.close()


@router.post("/team-members/images")
async def upload_team_member_image(
    file: UploadFile = File(...),
    admin: str = Depends(require_admin),
):
    """Upload a team member image to the configured R2 bucket."""
    content, content_type, extension = await read_validated_image(file)
    key = f"team/{uuid.uuid4().hex}{extension}"
    client = None
    bucket = None
    uploaded = False

    try:
        client = get_r2_client()
        bucket = get_bucket_name()
        client.put_object(
            Bucket=bucket,
            Key=key,
            Body=content,
            ContentType=content_type,
        )
        uploaded = True
        return {"key": key}
    except HTTPException:
        raise
    except Exception:
        if client is not None and bucket is not None and uploaded:
            delete_uploaded_objects(client, bucket, [key])
        logger.exception("Team member image upload failed")
        raise HTTPException(status_code=502, detail="Команда мүчөсүнүн сүрөтүн жүктөө ишке ашкан жок")
    finally:
        await file.close()


@router.post("/settings/images")
async def upload_setting_image(
    file: UploadFile = File(...),
    admin: str = Depends(require_admin),
):
    """Upload a site setting or section image to storage."""
    content, content_type, extension = await read_validated_image(file)
    key = f"settings/{uuid.uuid4().hex}{extension}"
    client = None
    bucket = None
    uploaded = False

    try:
        # Also save local disk copy as reliable fallback
        from r2_storage import BASE_UPLOAD_DIR
        local_target = (BASE_UPLOAD_DIR / key).resolve()
        local_target.parent.mkdir(parents=True, exist_ok=True)
        local_target.write_bytes(content)

        client = get_r2_client()
        bucket = get_bucket_name()
        client.put_object(
            Bucket=bucket,
            Key=key,
            Body=content,
            ContentType=content_type,
        )
        uploaded = True
        return {"key": key, "url": f"/media/images/{key}"}
    except HTTPException:
        raise
    except Exception:
        if client is not None and bucket is not None and uploaded:
            delete_uploaded_objects(client, bucket, [key])
        # If client put_object failed but local copy succeeded, still return local url
        from r2_storage import BASE_UPLOAD_DIR
        local_target = (BASE_UPLOAD_DIR / key).resolve()
        if local_target.exists():
            return {"key": key, "url": f"/media/images/{key}"}
        logger.exception("Setting image upload failed")
        raise HTTPException(status_code=502, detail="Сүрөт жүктөө ишке ашкан жок")
    finally:
        await file.close()


@router.post("/attractions/images")
async def upload_attraction_image(
    file: UploadFile = File(...),
    admin: str = Depends(require_admin),
):
    """Upload an attraction image to the configured R2 bucket."""
    content, content_type, extension = await read_validated_image(file)
    key = f"attractions/{uuid.uuid4().hex}{extension}"
    client = None
    bucket = None
    uploaded = False

    try:
        client = get_r2_client()
        bucket = get_bucket_name()
        client.put_object(
            Bucket=bucket,
            Key=key,
            Body=content,
            ContentType=content_type,
        )
        uploaded = True
        return {"key": key, "url": f"/media/images/{key}"}
    except HTTPException:
        raise
    except Exception:
        if client is not None and bucket is not None and uploaded:
            delete_uploaded_objects(client, bucket, [key])
        logger.exception("Attraction image upload failed")
        raise HTTPException(status_code=502, detail="Көрүнүктүү жердин сүрөтүн жүктөө ишке ашкан жок")
    finally:
        await file.close()


@router.post("/destinations/images")
async def upload_destination_image(
    file: UploadFile = File(...),
    admin: str = Depends(require_admin),
):
    """Upload a destination image to the configured R2 bucket or local fallback."""
    content, content_type, extension = await read_validated_image(file)
    key = f"destinations/{uuid.uuid4().hex}{extension}"
    client = None
    bucket = None
    uploaded = False

    # Also save a local copy as reliable fallback for development
    try:
        from r2_storage import BASE_UPLOAD_DIR
        local_target = (BASE_UPLOAD_DIR / key).resolve()
        local_target.parent.mkdir(parents=True, exist_ok=True)
        local_target.write_bytes(content)
    except Exception:
        pass

    try:
        client = get_r2_client()
        bucket = get_bucket_name()
        client.put_object(
            Bucket=bucket,
            Key=key,
            Body=content,
            ContentType=content_type,
        )
        uploaded = True
        return {"key": key, "url": f"/media/images/{key}"}
    except HTTPException:
        raise
    except Exception:
        if client is not None and bucket is not None and uploaded:
            delete_uploaded_objects(client, bucket, [key])
        from r2_storage import BASE_UPLOAD_DIR
        local_target = (BASE_UPLOAD_DIR / key).resolve()
        if local_target.exists():
            return {"key": key, "url": f"/media/images/{key}"}
        logger.exception("Destination image upload failed")
        raise HTTPException(status_code=502, detail="Багыттын сүрөтүн жүктөө ишке ашкан жок")
    finally:
        await file.close()


MAX_VIDEO_SIZE = 150 * 1024 * 1024  # 150 MB
ALLOWED_VIDEO_EXTENSIONS = {
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
    ".m4v": "video/mp4",
}


@router.post("/settings/videos")
async def upload_setting_video(
    file: UploadFile = File(...),
    admin: str = Depends(require_admin),
):
    """Upload a site setting video file (MP4, WebM, MOV) up to 150 MB."""
    filename = file.filename or "video.mp4"
    ext = os.path.splitext(filename)[1].lower()

    if ext not in ALLOWED_VIDEO_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail="MP4, WebM же MOV форматындагы видео файлдар гана кабыл алынат",
        )

    from r2_storage import BASE_UPLOAD_DIR
    videos_dir = BASE_UPLOAD_DIR / "videos"
    videos_dir.mkdir(parents=True, exist_ok=True)

    unique_name = f"{uuid.uuid4().hex}{ext}"
    target_path = videos_dir / unique_name

    size = 0
    try:
        with open(target_path, "wb") as out_file:
            while chunk := await file.read(1024 * 1024):  # 1 MB chunks
                size += len(chunk)
                if size > MAX_VIDEO_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="Видео файлдын көлөмү 150 MBтан ашпашы керек",
                    )
                out_file.write(chunk)

        return {
            "key": unique_name,
            "filename": filename,
            "size": size,
        }
    except HTTPException:
        if target_path.exists():
            try:
                target_path.unlink()
            except OSError:
                pass
        raise
    except Exception:
        if target_path.exists():
            try:
                target_path.unlink()
            except OSError:
                pass
        logger.exception("Video upload failed")
        raise HTTPException(status_code=502, detail="Видео жүктөө ишке ашкан жок")
    finally:
        await file.close()


@router.get("/videos/{key:path}")
def get_video(key: str):
    """Stream video file with native HTTP Range support (for smooth seeking)."""
    clean_key = key.lstrip("/")
    if clean_key.startswith("videos/"):
        filename = clean_key[len("videos/"):]
    else:
        filename = clean_key

    if not re.fullmatch(r"[a-f0-9]{32}\.(mp4|webm|mov|m4v)", filename):
        raise HTTPException(status_code=404, detail="Видео табылган жок")

    from r2_storage import BASE_UPLOAD_DIR
    videos_dir = (BASE_UPLOAD_DIR / "videos").resolve()
    file_path = (videos_dir / filename).resolve()

    if (
        not str(file_path).startswith(str(videos_dir))
        or not file_path.exists()
        or not file_path.is_file()
    ):
        raise HTTPException(status_code=404, detail="Видео табылган жок")

    ext = file_path.suffix.lower()
    content_type = ALLOWED_VIDEO_EXTENSIONS.get(ext, "video/mp4")
    return FileResponse(file_path, media_type=content_type)


@router.get("/images/{key:path}")
def get_image(key: str, request: Request):
    # Only allow image keys generated by this application.
    valid_day_key = re.fullmatch(
        r"tours/[0-9]+/day-[0-9]+/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)",
        key,
        re.IGNORECASE,
    )
    valid_details_key = re.fullmatch(
        r"tours/[0-9]+/details/(hero|overview|location)/"
        r"[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)",
        key,
        re.IGNORECASE,
    )

    valid_team_key = re.fullmatch(
        r"team/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)",
        key,
        re.IGNORECASE,
    )

    valid_setting_key = re.fullmatch(
        r"settings/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|svg)",
        key,
        re.IGNORECASE,
    )

    valid_attraction_key = re.fullmatch(
        r"attractions/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)",
        key,
        re.IGNORECASE,
    )

    valid_destination_key = re.fullmatch(
        r"destinations/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)",
        key,
        re.IGNORECASE,
    )

    if not (valid_day_key or valid_details_key or valid_team_key or valid_setting_key or valid_attraction_key or valid_destination_key):
        raise HTTPException(status_code=404, detail="Image not found")

    # Offload image delivery directly to Cloudflare R2 CDN when R2_PUBLIC_URL is configured
    r2_public_url = get_r2_public_url()
    if r2_public_url and not key.lower().endswith(".svg"):
        return RedirectResponse(
            url=f"{r2_public_url}/{key}",
            status_code=302,
            headers={"Cache-Control": "public, max-age=86400"},
        )

    def _build_image_headers(media_type: str) -> dict[str, str]:
        headers = {
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
            "Vary": "Accept",
        }
        if media_type == "image/svg+xml" or key.lower().endswith(".svg"):
            headers["Content-Security-Policy"] = "sandbox; default-src 'none'; style-src 'unsafe-inline'"
        return headers

    accept_header = (request.headers.get("accept") or "").lower()
    prefer_webp = "image/webp" in accept_header and not key.lower().endswith(".svg")
    cache_key = f"{key}|{'webp' if prefer_webp else 'orig'}"

    cached = _cache_get_image(cache_key)
    if cached is not None:
        cached_bytes, cached_type = cached
        return Response(
            content=cached_bytes,
            media_type=cached_type,
            headers=_build_image_headers(cached_type),
        )

    try:
        obj = get_r2_client().get_object(
            Bucket=get_bucket_name(),
            Key=key,
        )
        media_type = obj.get("ContentType", "application/octet-stream")
        raw_bytes = obj["Body"].read()
        opt_bytes, opt_type = _optimize_image_bytes(raw_bytes, media_type, prefer_webp)
        _cache_put_image(cache_key, opt_bytes, opt_type)
        return Response(
            content=opt_bytes,
            media_type=opt_type,
            headers=_build_image_headers(opt_type),
        )
    except Exception as exc:
        # Check if local storage copy exists
        from r2_storage import BASE_UPLOAD_DIR
        local_path = (BASE_UPLOAD_DIR / key).resolve()
        if str(local_path).startswith(str(BASE_UPLOAD_DIR.resolve())) and local_path.exists() and local_path.is_file():
            import mimetypes
            content_type = mimetypes.guess_type(str(local_path))[0] or "application/octet-stream"
            raw_bytes = local_path.read_bytes()
            opt_bytes, opt_type = _optimize_image_bytes(raw_bytes, content_type, prefer_webp)
            _cache_put_image(cache_key, opt_bytes, opt_type)
            return Response(content=opt_bytes, media_type=opt_type, headers=_build_image_headers(opt_type))

        if isinstance(exc, ClientError):
            code = exc.response.get("Error", {}).get("Code", "")
            if code in {"NoSuchKey", "404", "NotFound"}:
                raise HTTPException(status_code=404, detail="Image not found")
        logger.exception("Image retrieval failed")
        raise HTTPException(status_code=404, detail="Image not found")
