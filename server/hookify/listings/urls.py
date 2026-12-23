# listings/urls.py

from django.urls import path

from . import views

urlpatterns = [
    # ============================================================
    # PUBLIC ROUTES (no auth)
    # ============================================================
    path(
        "public/businesses/<uuid:business_id>/listings/",
        views.public_business_listings,
        name="public-business-listings",
    ),
    path(
        "public/listings/<uuid:listing_id>/",
        views.public_listing_detail,
        name="public-listing-detail",
    ),

    # ============================================================
    # BATCH IMPRESSION TRACKING — MUST be before <uuid:...> routes
    # ============================================================
    # Frontend fires this every ~2s while scrolling to record which
    # cards became visible (≥50% in viewport for ≥500ms). Distinct
    # from view-tracking below: an impression fires even if the user
    # never opens the listing.
    path(
        "impressions/",
        views.record_impressions,
        name="record-impressions",
    ),

    # ============================================================
    # OWNER LISTING ROUTES (auth required)
    # ============================================================
    path(
        "businesses/<uuid:business_id>/listings/",
        views.business_listings,
        name="business-listings",
    ),
    path(
        "<uuid:listing_id>/",
        views.listing_detail,
        name="listing-detail",
    ),

    # Listing images
    path(
        "<uuid:listing_id>/images/",
        views.listing_images,
        name="listing-images",
    ),
    path(
        "<uuid:listing_id>/images/<uuid:image_id>/",
        views.listing_image_delete,
        name="listing-image-delete",
    ),

    # ── View tracking — records when a user opens a listing ──
    # Used by homefeed ranking to push seen listings below unseen.
    path(
        "<uuid:listing_id>/view/",
        views.record_listing_view,
        name="record-listing-view",
    ),
]