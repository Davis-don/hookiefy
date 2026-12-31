# account/account_views/profile_views.py
#
# Handles ONLY the UserProfile model (role + auth metadata).
# Profile-data fields (phone, bio, location, image) have been removed.

from functools import wraps

from django.db import transaction

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from account.models import UserProfile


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
        "auth_provider": profile.auth_provider,
        "is_google_user": profile.is_google_user,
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

    # No profile-data fields remain editable.
    # This endpoint is kept for future extensions and will
    # return a clear message if nothing updatable is sent.
    allowed = set()
    provided = {k: v for k, v in data.items() if k in allowed}

    if not provided:
        return Response(
            {"detail": "No updatable fields were provided."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    with transaction.atomic():
        for field, value in provided.items():
            setattr(profile, field, value)
        profile.save(update_fields=list(provided.keys()))

    profile.refresh_from_db()

    return Response(
        {
            "message": "Profile updated successfully",
            "profile": _serialize_profile_only(user, profile),
        },
        status=status.HTTP_200_OK,
    )