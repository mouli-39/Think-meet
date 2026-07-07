import os
from pathlib import Path
from fastapi import UploadFile
from config import ALLOWED_EXTENSIONS, MAX_UPLOAD_SIZE


def validate_extension(filename: str) -> tuple[bool, str]:
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return False, f"File type '{ext}' not allowed. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}"
    return True, ""


async def validate_file_stream(file: UploadFile, content_length: int = None) -> tuple[bool, str]:
    if not file.filename:
        return False, "No file provided"

    valid, msg = validate_extension(file.filename)
    if not valid:
        return False, msg

    if content_length and content_length > MAX_UPLOAD_SIZE:
        max_gb = MAX_UPLOAD_SIZE / (1024 ** 3)
        return False, f"File exceeds {max_gb:.0f} GB limit"

    return True, ""


def validate_file(filename: str, file_size: int) -> tuple[bool, str]:
    valid, msg = validate_extension(filename)
    if not valid:
        return False, msg

    if file_size > MAX_UPLOAD_SIZE:
        max_gb = MAX_UPLOAD_SIZE / (1024 ** 3)
        return False, f"File exceeds {max_gb:.0f} GB limit"

    return True, ""


def sanitize_path_component(component: str) -> bool:
    if not component or component == "." or component == "..":
        return False
    if "/" in component or "\\" in component:
        return False
    if component.startswith("."):
        return False
    resolved = Path(component).name
    if resolved != component:
        return False
    return True
