# account/urls.py

from django.urls import path

from .account_views import (
    auth_views,
    google_views,
    password_views,
    profile_views,
)


urlpatterns = [
    # ========================================================
    # AUTHENTICATION
    # ========================================================

    path(
        "register/",
        auth_views.create_user,
        name="account-register",
    ),
    path(
        "login/",
        auth_views.login_view,
        name="account-login",
    ),
    path(
        "logout/",
        auth_views.logout_view,
        name="account-logout",
    ),
    path(
        "auth-check/",
        auth_views.auth_check,
        name="account-auth-check",
    ),

    # ========================================================
    # CURRENT USER (Accounts only)
    # ========================================================

    path(
        "me/",
        auth_views.current_user,
        name="account-current-user",
    ),
    path(
        "me/update/",
        auth_views.update_user,
        name="account-update-user",
    ),

    # ========================================================
    # CURRENT PROFILE (UserProfile only)
    # ========================================================

    path(
        "profile/",
        profile_views.current_profile,
        name="account-current-profile",
    ),
    path(
        "profile/update/",
        profile_views.update_profile,
        name="account-update-profile",
    ),

    # ========================================================
    # PROFILE IMAGE
    # ========================================================

    path(
        "profile/image/upload/",
        profile_views.upload_profile_image,
        name="account-profile-image-upload",
    ),
    path(
        "profile/image/",
        profile_views.delete_profile_image,
        name="account-profile-image-delete",
    ),

    # ========================================================
    # PASSWORD
    # ========================================================

    path(
        "password/change/",
        password_views.change_password,
        name="account-change-password",
    ),

    # ========================================================
    # GOOGLE OAUTH
    # ========================================================

    path(
        "google/",
        google_views.google_auth,
        name="account-google-auth",
    ),
    # ===========================================================
    # Userinterests
    # ===========================================================

    # ========================================================
    # USER LOOKUP (superadmin only)
    # ========================================================

    path(
        "users/by-email/",
        auth_views.lookup_user_by_email,
        name="account-lookup-user-by-email",
    ),
]