"""
URL configuration for hookify project.
"""

from django.contrib import admin
from django.urls import include, path
from rest_framework_simplejwt.views import TokenRefreshView


urlpatterns = [
    # ============================================================
    # DJANGO ADMIN
    # ============================================================

    path(
        "admin/",
        admin.site.urls,
    ),

    # ============================================================
    # AUTHENTICATION & ACCOUNT APIs
    # ============================================================

    path(
        "account/",
        include("account.urls"),
    ),

    # ============================================================
    # CATEGORIES
    # ============================================================

    path(
        "categories/",
        include("categories.urls"),
    ),

    # ============================================================
    # BUSINESSES
    # ============================================================

    path(
        "businesses/",
        include("businesses.urls"),
    ),

    # ============================================================
    # BUSINESS CONNECTIONS
    # ============================================================

    path(
        "businessConnections/",
        include("businessConnections.urls"),
    ),

    # ============================================================
    # LISTINGS
    # ============================================================

    path(
        "listings/",
        include("listings.urls"),
    ),

    # ============================================================
    # HOME FEED
    # ============================================================

    path(
        "homefeed/",
        include("homefeed.urls"),
    ),

    # ============================================================
    # ENGAGEMENTS
    # ============================================================

    path(
        "engagements/",
        include("engagements.urls"),
    ),

    # ============================================================
    # NOTIFICATIONS
    # ============================================================

    path(
        "notifications/",
        include("notifications.urls"),
    ),

    # ============================================================
    # SEARCH
    # ============================================================

    path(
        "search/",
        include("search.urls"),
    ),

    # ============================================================
    # USER INTERESTS
    # ============================================================

    path(
        "userinterests/",
        include("UserInterest.urls"),
    ),

    # ============================================================
    # JWT TOKEN REFRESH
    # ============================================================

    path(
        "api/token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),
]