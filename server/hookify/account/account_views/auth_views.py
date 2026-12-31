# account/account_views/auth_views.py
#
# Handles ONLY Accounts (auth_user): signup, login, logout,
# current user, update user. Profile lives in profile_views.py.

from django.contrib.auth import authenticate
from django.db import IntegrityError, transaction

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from account.models import Accounts, UserProfile
from account.serializers import (
    CreateNewUserSerializer,
    UpdateUserSerializer,
    UserSerializer,
)
from UserInterest.models import UserInterest

from .profile_views import no_cache


# ============================================================
# VALIDATORS
# ============================================================

COMMON_TLDS = {
    "com", "org", "net", "edu", "gov", "mil", "int", "info", "biz",
    "io", "co", "app", "dev", "ai", "me", "tv", "xyz", "online",
    "site", "store", "tech", "cloud", "email", "pro", "name",
    "ke", "tz", "ug", "rw", "bi", "et", "so", "ss", "sd", "eg",
    "za", "ng", "gh", "zm", "zw", "mw", "mz", "na", "bw",
    "uk", "us", "ca", "au", "nz", "de", "fr", "es", "it", "nl",
    "be", "ch", "at", "se", "no", "dk", "fi", "ie", "pt", "gr",
    "pl", "cz", "ro", "hu", "ru", "ua", "tr", "il", "ae", "sa",
    "in", "pk", "bd", "lk", "np", "cn", "jp", "kr", "sg", "my",
    "id", "ph", "th", "vn", "hk", "tw",
}

EMAIL_TYPO_DOMAINS = {
    "gmial.com": "gmail.com",
    "gmai.com": "gmail.com",
    "gmail.co": "gmail.com",
    "gmail.cm": "gmail.com",
    "gmail.con": "gmail.com",
    "gmailcom": "gmail.com",
    "gnail.com": "gmail.com",
    "gmaill.com": "gmail.com",
    "gmail.comm": "gmail.com",
    "yaho.com": "yahoo.com",
    "yahooo.com": "yahoo.com",
    "yahoo.co": "yahoo.com",
    "yahoo.con": "yahoo.com",
    "yhaoo.com": "yahoo.com",
    "hotmial.com": "hotmail.com",
    "hotmai.com": "hotmail.com",
    "hotmail.co": "hotmail.com",
    "hotmail.con": "hotmail.com",
    "homail.com": "hotmail.com",
    "outlok.com": "outlook.com",
    "outloo.com": "outlook.com",
    "outlook.co": "outlook.com",
    "outlook.con": "outlook.com",
    "outllok.com": "outlook.com",
    "iclod.com": "icloud.com",
    "icloud.co": "icloud.com",
    "icoud.com": "icloud.com",
    "protonmai.com": "protonmail.com",
    "protonmal.com": "protonmail.com",
    "yandex.co": "yandex.com",
    "yandex.con": "yandex.com",
}

DISPOSABLE_DOMAINS = {
    "mailinator.com",
    "10minutemail.com",
    "tempmail.com",
    "temp-mail.org",
    "guerrillamail.com",
    "sharklasers.com",
    "throwawaymail.com",
    "yopmail.com",
    "trashmail.com",
    "getnada.com",
    "dispostable.com",
    "fakeinbox.com",
}


def validate_email_address(raw: str) -> str:
    value = (raw or "").strip().lower()

    if not value:
        return "Please enter your email address."
    if value.count("@") != 1:
        return "Enter a valid email address."
    if len(value) > 254:
        return "Email address is too long."

    local, _, domain = value.partition("@")

    if not local or not domain:
        return "Enter a valid email address."
    if len(local) > 64:
        return "The part before @ cannot exceed 64 characters."
    if "." not in domain:
        return "Enter a valid email address."

    tld = domain.rsplit(".", 1)[-1]

    if tld not in COMMON_TLDS:
        return f"'.{tld}' is not a recognised email domain ending."
    if domain in EMAIL_TYPO_DOMAINS:
        return f"Did you mean {local}@{EMAIL_TYPO_DOMAINS[domain]}?"
    if domain in DISPOSABLE_DOMAINS:
        return "Disposable email addresses are not allowed."

    return ""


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
# FORBIDDEN KEYS — auth-side only
# ============================================================

FORBIDDEN_CREATE_KEYS = (
    "role",
    "is_active",
    "is_staff",
    "is_superuser",
    "status",
    "profile_image_url",
    "profile_image_public_id",
    "date_joined",
    "last_login",
    "last_login_at",
    "created_at",
    "updated_at",
    "password",
    "password2",
)

FORBIDDEN_USER_UPDATE_KEYS = (
    "id",
    "role",
    "is_active",
    "is_staff",
    "is_superuser",
    "status",
    "date_joined",
    "last_login",
    "last_login_at",
    "created_at",
    "updated_at",
    "password",
    "password2",
    "user",
)


# ============================================================
# TOKENS
# ============================================================

def generate_tokens(user):
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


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


def _serialize_user_only(user):
    profile = getattr(user, "profile", None)
    return {
        "id": str(user.id),
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "full_name": (
            f"{user.first_name} {user.last_name}".strip()
            or user.email
        ),
        "role": profile.role if profile else "individual",
        "is_active": user.is_active,
        "date_joined": user.date_joined,
        "last_login": user.last_login,
    }


def _feed_prepared(user) -> bool:
    """
    True when the user has at least one UserInterest row,
    i.e. they have picked categories for their home feed.
    """
    if not user or not getattr(user, "is_authenticated", False):
        return False
    return UserInterest.objects.filter(user=user).exists()


# ============================================================
# CREATE USER — POST /account/register/
# ============================================================

@api_view(["POST"])
@permission_classes([AllowAny])
def create_user(request):
    data = request.data.copy()

    for key in FORBIDDEN_CREATE_KEYS:
        if key in ("password", "password2"):
            continue
        data.pop(key, None)

    errors = {}

    email_error = validate_email_address(data.get("email", ""))
    if email_error:
        errors["email"] = [email_error]

    phone_error = validate_phone_number(data.get("phone_number", ""))
    if phone_error:
        errors["phone_number"] = [phone_error]

    normalized_phone = None
    if not phone_error and data.get("phone_number"):
        local = normalize_local_phone(data.get("phone_number"))
        if local:
            normalized_phone = f"+254{local}"

    if errors:
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)

    serializer = CreateNewUserSerializer(data=data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        with transaction.atomic():
            user = serializer.save()

            user.is_active = True
            user.is_staff = False
            user.is_superuser = False
            user.save(
                update_fields=[
                    "is_active",
                    "is_staff",
                    "is_superuser",
                ]
            )

            if normalized_phone:
                UserProfile.objects.update_or_create(
                    user=user,
                    defaults={
                        "role": "individual",
                        "phone_number": normalized_phone,
                    },
                )

    except IntegrityError:
        return Response(
            {"message": "An account with this email already exists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    tokens = generate_tokens(user)

    return Response(
        {
            "message": "Account created successfully.",
            "user": UserSerializer(user).data,
            "tokens": tokens,
            "feed_prepared": _feed_prepared(user),
        },
        status=status.HTTP_201_CREATED,
    )


# ============================================================
# LOGIN — POST /account/login/
# ============================================================

@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response(
            {"message": "Email and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(
        request=request,
        username=email,
        password=password,
    )

    if user is None:
        return Response(
            {"message": "Invalid email or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if not user.is_active:
        return Response(
            {"message": "This account is inactive."},
            status=status.HTTP_403_FORBIDDEN,
        )

    _ensure_profile(user)

    return Response(
        {
            "message": "Login successful.",
            "user": UserSerializer(user).data,
            "tokens": generate_tokens(user),
            "feed_prepared": _feed_prepared(user),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# LOGOUT — POST /account/logout/
# ============================================================

@api_view(["POST"])
@permission_classes([AllowAny])
def logout_view(request):
    refresh_token = request.data.get("refresh")

    if not refresh_token:
        return Response(
            {"message": "Refresh token is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        RefreshToken(refresh_token).blacklist()
        return Response(
            {"message": "Logout successful."},
            status=status.HTTP_200_OK,
        )
    except Exception:
        return Response(
            {"message": "Invalid or expired refresh token."},
            status=status.HTTP_400_BAD_REQUEST,
        )


# ============================================================
# AUTH CHECK — GET /account/auth-check/
# ============================================================

@no_cache
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def auth_check(request):
    return Response(
        {
            "authenticated": True,
            "user": UserSerializer(request.user).data,
            "feed_prepared": _feed_prepared(request.user),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# CURRENT USER — GET /account/me/
# ============================================================

@no_cache
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):
    user = request.user

    return Response(
        {
            "authenticated": True,
            "user": _serialize_user_only(user),
            "feed_prepared": _feed_prepared(user),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# UPDATE USER — PATCH/PUT /account/me/update/
# ============================================================

@no_cache
@api_view(["PATCH", "PUT"])
@permission_classes([IsAuthenticated])
def update_user(request):
    user = request.user
    data = request.data.copy()

    for key in FORBIDDEN_USER_UPDATE_KEYS:
        data.pop(key, None)

    allowed = {"first_name", "last_name", "email"}
    provided = {k: v for k, v in data.items() if k in allowed}

    if not provided:
        return Response(
            {"detail": "No updatable fields were provided."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer = UpdateUserSerializer(
        instance=user,
        data=provided,
        partial=True,
    )

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        with transaction.atomic():
            serializer.save()
    except IntegrityError:
        return Response(
            {"email": ["An account with this email already exists."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user.refresh_from_db()

    return Response(
        {
            "message": "Account updated successfully.",
            "user": _serialize_user_only(user),
            "feed_prepared": _feed_prepared(user),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# USER LOOKUP BY EMAIL (superadmin only)
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def lookup_user_by_email(request):
    profile = getattr(request.user, "profile", None)
    is_superadmin = bool(profile and profile.is_superadmin)

    if not is_superadmin:
        return Response(
            {"detail": "Only superadmins can look up users by email."},
            status=status.HTTP_403_FORBIDDEN,
        )

    email = (request.query_params.get("email") or "").strip()

    if not email:
        return Response(
            {"detail": "Email is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = (
        Accounts.objects
        .select_related("profile")
        .filter(email__iexact=email)
        .first()
    )

    if not user:
        return Response(
            {"detail": "No account with that email."},
            status=status.HTTP_404_NOT_FOUND,
        )

    user_profile = getattr(user, "profile", None)

    return Response(
        {
            "id": str(user.id),
            "email": user.email,
            "first_name": user.first_name or "",
            "last_name": user.last_name or "",
            "full_name": (
                f"{user.first_name} {user.last_name}".strip()
                or user.email
            ),
            "role": user_profile.role if user_profile else "individual",
            "phone_number": (
                user_profile.phone_number if user_profile else None
            ),
            "profile_image_url": (
                user_profile.profile_image_url if user_profile else None
            ),
            "is_active": user.is_active,
            "is_staff": user.is_staff,
            "date_joined": user.date_joined,
            "last_login": user.last_login,
        },
        status=status.HTTP_200_OK,
    )