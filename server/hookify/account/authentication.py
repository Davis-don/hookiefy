# account/authentication.py

from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import (
    InvalidToken,
    AuthenticationFailed,
)


class CookieJWTAuthentication(JWTAuthentication):
    """
    JWT authentication that reads the access token from an
    httpOnly cookie (`access_token`) instead of the
    Authorization header.

    Falls back to the standard header flow if no cookie is set.
    """

    def authenticate(self, request):
        # 1. Prefer the cookie
        token = request.COOKIES.get("access_token")

        # 2. Fall back to Authorization: Bearer <token>
        if not token:
            header = self.get_header(request)
            if header is None:
                return None
            raw_token = self.get_raw_token(header)
            if raw_token is None:
                return None
            try:
                validated_token = self.get_validated_token(raw_token)
                user = self.get_user(validated_token)
                return (user, validated_token)
            except (InvalidToken, AuthenticationFailed) as exc:
                print(f"[CookieJWT] header auth failed: {exc}")
                return None

        try:
            validated_token = self.get_validated_token(token)
            user = self.get_user(validated_token)
            return (user, validated_token)
        except (InvalidToken, AuthenticationFailed) as exc:
            print(f"[CookieJWT] cookie auth failed: {exc}")
            return None
        except Exception as exc:
            print(f"[CookieJWT] unexpected error: {exc}")
            return None