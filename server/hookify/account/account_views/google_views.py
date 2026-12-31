# account/account_views/google_auth_views.py

import os
import logging

import requests as http_requests

from django.db import IntegrityError, transaction

from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status

from account.models import Accounts, UserProfile
from account.serializers import UserSerializer

from .auth_views import generate_tokens


logger = logging.getLogger(__name__)


# ============================================================
# GOOGLE — VERIFY ID TOKEN
# ============================================================

def verify_google_token(token):
    google_client_id = os.getenv("GOOGLE_CLIENT_ID")
    if not google_client_id:
        raise ValueError("GOOGLE_CLIENT_ID is not configured.")

    return id_token.verify_oauth2_token(
        token,
        google_requests.Request(),
        google_client_id,
    )


# ============================================================
# GOOGLE — EXCHANGE AUTH CODE FOR ID TOKEN
# ============================================================

def exchange_code_for_id_token(code):
    """
    Exchange a Google authorization `code` for an ID token (JWT).

    Requires GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET on the server.
    The client uses useGoogleLogin({ flow: 'auth-code' }), which
    resolves with redirect_uri "postmessage".
    """
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET")

    if not client_id or not client_secret:
        raise ValueError(
            "Google OAuth credentials are not configured "
            f"(client_id set: {bool(client_id)}, "
            f"client_secret set: {bool(client_secret)})."
        )

    resp = http_requests.post(
        "https://oauth2.googleapis.com/token",
        data={
            "code": code,
            "client_id": client_id,
            "client_secret": client_secret,
            "redirect_uri": "postmessage",
            "grant_type": "authorization_code",
        },
        timeout=10,
    )

    if not resp.ok:
        raise ValueError(
            f"Google token endpoint rejected the code: "
            f"HTTP {resp.status_code} — {resp.text}"
        )

    id_token_jwt = resp.json().get("id_token")
    if not id_token_jwt:
        raise ValueError(
            "Google did not return an id_token. "
            "Confirm the OAuth client is a Web application and the "
            "frontend requested scope 'openid email profile'."
        )

    return id_token_jwt


def get_google_account_data(payload):
    return {
        "google_id": payload.get("sub"),
        "email": payload.get("email"),
        "first_name": payload.get("given_name", ""),
        "last_name": payload.get("family_name", ""),
    }


# ============================================================
# GOOGLE AUTH — login or register
# ============================================================

@api_view(["POST"])
@permission_classes([AllowAny])
def google_auth(request):
    """
    Login or create an account using Google authentication.

    Request body: {"code": "<google-auth-code>"}
    The client never handles or sees an ID token.

    Rules:
      - If the Google ID is already linked → login.
      - If the email exists as a LOCAL account → reject with a
        clear message (no silent linking).
      - If the email does not exist → create a new account.
    """

    code = request.data.get("code")

    if not code:
        return Response(
            {"message": "Google authorization code is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # ── 1. Exchange code → ID token, then verify ─────────────
    try:
        token = exchange_code_for_id_token(code)
        payload = verify_google_token(token)
    except ValueError as e:
        logger.warning("Google auth ValueError: %s", e)
        return Response(
            {"message": f"Google auth failed: {e}"},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    except Exception as e:
        logger.exception("Google auth unexpected error")
        return Response(
            {"message": f"Google auth unexpected error: {e}"},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    google_data = get_google_account_data(payload)

    google_id = google_data["google_id"]
    email = google_data["email"]

    if not google_id or not email:
        return Response(
            {"message": "Google account information is incomplete."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # ── 2. Lookup / link / create ────────────────────────────
    try:
        with transaction.atomic():
            # 2a. Existing Google-linked profile → login
            profile = (
                UserProfile.objects
                .select_related("user")
                .filter(google_id=google_id)
                .first()
            )

            if profile:
                user = profile.user
                if not user.is_active:
                    return Response(
                        {"message": "This account is inactive."},
                        status=status.HTTP_403_FORBIDDEN,
                    )
            else:
                # 2b. No Google link — check the email
                user = (
                    Accounts.objects
                    .select_related("profile")
                    .filter(email__iexact=email)
                    .first()
                )

                if user:
                    existing_profile, _ = UserProfile.objects.get_or_create(
                        user=user,
                        defaults={"role": "individual"},
                    )

                    # ⚠️ Email exists but was NOT created via Google
                    if existing_profile.auth_provider == "local":
                        return Response(
                            {
                                "message": (
                                    "This email is already registered with "
                                    "a password. Please sign in with your "
                                    "email and password instead. "
                                    "If you want to use Google, first "
                                    "sign in and link it from your account."
                                )
                            },
                            status=status.HTTP_409_CONFLICT,
                        )

                    # Email exists via Google but different google_id
                    if (
                        existing_profile.google_id
                        and existing_profile.google_id != google_id
                    ):
                        return Response(
                            {"message": (
                                "This email is already linked "
                                "to another Google account."
                            )},
                            status=status.HTTP_409_CONFLICT,
                        )

                    # Existing Google profile with a different id — link
                    existing_profile.google_id = google_id
                    existing_profile.auth_provider = "google"
                    profile_fields = ["google_id", "auth_provider"]

                    user_fields = []
                    if not user.first_name:
                        user.first_name = google_data["first_name"]
                        user_fields.append("first_name")

                    if not user.last_name:
                        user.last_name = google_data["last_name"]
                        user_fields.append("last_name")

                    if user_fields:
                        user.save(update_fields=user_fields)

                    existing_profile.save(update_fields=profile_fields)
                else:
                    # 2c. Brand new account — create
                    user = Accounts.objects.create_user(
                        email=email,
                        first_name=google_data["first_name"] or "User",
                        last_name=google_data["last_name"] or "",
                        password=None,
                    )

                    UserProfile.objects.update_or_create(
                        user=user,
                        defaults={
                            "role": "individual",
                            "google_id": google_id,
                            "auth_provider": "google",
                        },
                    )

    except IntegrityError:
        return Response(
            {"message": "Unable to create or link this account."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # ── 3. Issue YOUR tokens ─────────────────────────────────
    tokens = generate_tokens(user)

    return Response(
        {
            "message": "Google authentication successful.",
            "user": UserSerializer(user).data,
            "tokens": tokens,
        },
        status=status.HTTP_200_OK,
    )