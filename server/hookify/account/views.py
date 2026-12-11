# account/views.py
#
# Central import surface for account views.
# Each endpoint lives in the module that owns its model.

# ── Auth (Accounts) ─────────────────────────────────────
from .account_views.auth_views import (
    create_user,
    login_view,
    logout_view,
    auth_check,
    current_user,
    update_user,
    lookup_user_by_email,
)

# ── Profile (UserProfile + image) ───────────────────────
from .account_views.profile_views import (
    current_profile,
    update_profile,
    upload_profile_image,
    delete_profile_image,
)

# ── Password ────────────────────────────────────────────
from .account_views.password_views import (
    change_password,
)

# ── Google OAuth ────────────────────────────────────────
from .account_views.google_views import (
    google_auth,
)

# ── Other ───────────────────────────────────────────────
from .account_views.profile_status_views import (
    profile_status,
)

from .account_views.utility_views import (
    health_check,
)