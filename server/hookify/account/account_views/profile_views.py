# account/account_views/profile_views.py
#
# Handles ONLY the UserProfile model.
# Profile image upload/delete uses account/controllers/cloudinary_utils.py.

from functools import wraps

from django.db import transaction

from rest_framework.decorators import (
    api_view,
    permission_classes,
    parser_classes,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status

from account.models import UserProfile
from account.controllers.cloudinary_utils import (
    ImageValidationError,
    upload_or_replace_profile_image,
    delete_user_all_images,
)


# ============================================================
# NO-CACHE DECORATOR (single source of truth)
# ============================================================

def no_cache(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        response = view_func(request, *args, **kwargs)
        response['Cache-Control'] = (
            'no-store, no-cache, must-revalidate, max-age=0'
        )
        response['Pragma'] = 'no-cache'
        response['Expires'] = '0'
        return response
    return wrapper


# ============================================================
# FORBIDDEN KEYS
# ============================================================

FORBIDDEN_PROFILE_UPDATE_KEYS = (
    "id",
    "user",
    "role",
    "google_id",
    "auth_provider",
    "created_at",
    "updated_at",
)


# ============================================================
# LOCAL VALIDATORS
# ============================================================

def normalize_local_phone(raw: str) -> str:
    if raw is None:
        return ""

    digits = "".join(ch for ch in str(raw) if ch.isdigit())

    if digits.startswith("254") and len(digits) > 9:
        digits = digits[3:]
    if digits.startswith("0"):
        digits = digits[1:]
    if len(digits) != 9:
        return ""
    if digits[0] not in ("7", "1"):
        return ""

    return digits


def validate_phone_number(raw: str) -> str:
    if raw is None or str(raw).strip() == "":
        return ""
    if not normalize_local_phone(raw):
        return (
            "Enter a valid Kenyan number. It must start with 07, 01, 7 or 1."
        )
    return ""


# ============================================================
# HELPERS
# ============================================================

def _ensure_profile(user):
    profile, _ = UserProfile.objects.get_or_create(
        user=user,
        defaults={
            "role": "superadmin" if user.is_superuser else "individual"
        },
    )
    return profile


def _serialize_profile_only(user, profile):
    return {
        "id": str(profile.id),
        "user_id": str(user.id),
        "role": profile.role,
        "phone_number": profile.phone_number,
        "bio": profile.bio,
        "location": profile.location,
        "profile_image_url": profile.profile_image_url,
        "profile_image_public_id": profile.profile_image_public_id,
        "auth_provider": profile.auth_provider,
        "is_google_user": profile.is_google_user,
        "has_profile_image": profile.has_profile_image,
        "created_at": profile.created_at,
        "updated_at": profile.updated_at,
    }


# ============================================================
# CURRENT PROFILE — GET /account/profile/
# ============================================================

@no_cache
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_profile(request):
    user = request.user
    profile = _ensure_profile(user)
    return Response(_serialize_profile_only(user, profile))


# ============================================================
# UPDATE PROFILE — PATCH/PUT /account/profile/update/
# ============================================================

@no_cache
@api_view(["PATCH", "PUT"])
@permission_classes([IsAuthenticated])
def update_profile(request):
    user = request.user
    profile = _ensure_profile(user)

    data = request.data.copy()

    for key in FORBIDDEN_PROFILE_UPDATE_KEYS:
        data.pop(key, None)

    allowed = {
        "phone_number",
        "bio",
        "location",
        "profile_image_url",
        "profile_image_public_id",
    }
    provided = {k: v for k, v in data.items() if k in allowed}

    if not provided:
        return Response(
            {"detail": "No updatable fields were provided."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    errors = {}
    cleaned = {}

    if "phone_number" in provided:
        raw_phone = provided["phone_number"]
        if raw_phone in (None, ""):
            cleaned["phone_number"] = None
        else:
            phone_error = validate_phone_number(raw_phone)
            if phone_error:
                errors["phone_number"] = [phone_error]
            else:
                local = normalize_local_phone(raw_phone)
                cleaned["phone_number"] = (
                    f"+254{local}" if local else None
                )

    if "bio" in provided:
        bio = provided["bio"]
        if bio is not None and not isinstance(bio, str):
            errors["bio"] = ["Bio must be a string."]
        elif bio and len(bio) > 2000:
            errors["bio"] = ["Bio cannot exceed 2000 characters."]
        else:
            cleaned["bio"] = (bio or "").strip() or None

    if "location" in provided:
        loc = provided["location"]
        if loc is not None and not isinstance(loc, str):
            errors["location"] = ["Location must be a string."]
        elif loc and len(loc) > 255:
            errors["location"] = [
                "Location cannot exceed 255 characters."
            ]
        else:
            cleaned["location"] = (loc or "").strip() or None

    if "profile_image_url" in provided:
        url = provided["profile_image_url"]
        if url and not isinstance(url, str):
            errors["profile_image_url"] = ["URL must be a string."]
        elif url and len(url) > 500:
            errors["profile_image_url"] = [
                "URL cannot exceed 500 characters."
            ]
        else:
            cleaned["profile_image_url"] = (url or "").strip() or None

    if "profile_image_public_id" in provided:
        pid = provided["profile_image_public_id"]
        if pid and not isinstance(pid, str):
            errors["profile_image_public_id"] = [
                "Public ID must be a string."
            ]
        elif pid and len(pid) > 255:
            errors["profile_image_public_id"] = [
                "Public ID cannot exceed 255 characters."
            ]
        else:
            cleaned["profile_image_public_id"] = (
                (pid or "").strip() or None
            )

    if errors:
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        for field, value in cleaned.items():
            setattr(profile, field, value)
        profile.save(update_fields=list(cleaned.keys()))

    profile.refresh_from_db()

    return Response(
        {
            "message": "Profile updated successfully",
            "profile": _serialize_profile_only(user, profile),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# PROFILE IMAGE — UPLOAD / REPLACE
# POST /account/profile/image/upload/
# ============================================================
#
# Accepts multipart/form-data with a single field `image`.
# Validates + uploads via cloudinary_utils, updates the profile
# row, returns the fresh profile payload.
# ============================================================

@no_cache
@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def upload_profile_image(request):
    user = request.user
    profile = _ensure_profile(user)

    image_file = request.FILES.get("image")

    if image_file is None:
        return Response(
            {"detail": "No image file was provided."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        result = upload_or_replace_profile_image(
            image_file,
            profile,
            folder="profile_images",
        )
    except ImageValidationError as e:
        return Response(
            {"detail": str(e)},
            status=status.HTTP_400_BAD_REQUEST,
        )
    except Exception as e:
        return Response(
            {"detail": str(e) or "Upload failed. Please try again."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    profile.refresh_from_db()

    return Response(
        {
            "message": "Profile image updated successfully.",
            "profile": _serialize_profile_only(user, profile),
            "image": {
                "url": result["url"],
                "public_id": result["public_id"],
            },
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# PROFILE IMAGE — DELETE
# DELETE /account/profile/image/
# ============================================================

@no_cache
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_profile_image(request):
    user = request.user
    profile = _ensure_profile(user)

    if not profile.profile_image_public_id and not profile.profile_image_url:
        return Response(
            {
                "message": "No profile image to delete.",
                "profile": _serialize_profile_only(user, profile),
            },
            status=status.HTTP_200_OK,
        )

    try:
        delete_user_all_images(profile)
    except Exception as e:
        return Response(
            {"detail": str(e) or "Delete failed. Please try again."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    with transaction.atomic():
        profile.profile_image_url = None
        profile.profile_image_public_id = None
        profile.save(
            update_fields=[
                "profile_image_url",
                "profile_image_public_id",
            ]
        )

    profile.refresh_from_db()

    return Response(
        {
            "message": "Profile image removed.",
            "profile": _serialize_profile_only(user, profile),
        },
        status=status.HTTP_200_OK,
    )