# account/urls.py

from django.urls import path

from .account_views import auth_views, google_views


urlpatterns = [
    # ========================================================
    # AUTHENTICATION
    # ========================================================

    # Public signup — always creates role="individual"
    path(
        "register/",
        auth_views.create_user,
        name="account-register",
    ),

    # Login
    path(
        "login/",
        auth_views.login_view,
        name="account-login",
    ),

    # Logout
    path(
        "logout/",
        auth_views.logout_view,
        name="account-logout",
    ),

    # Check whether the current token is valid
    path(
        "auth-check/",
        auth_views.auth_check,
        name="account-auth-check",
    ),

    # ========================================================
    # GOOGLE OAUTH
    # ========================================================

    path(
        "google/",
        google_views.google_auth,
        name="account-google-auth",
    ),

    # ========================================================
    # USER LOOKUP (superadmin only)
    # ========================================================

    path(
        "users/by-email/",
        auth_views.lookup_user_by_email,
        name="account-lookup-user-by-email",
    ),
]