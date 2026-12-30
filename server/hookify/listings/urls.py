# listings/urls.py

from django.urls import path

from . import views

urlpatterns = [
    # ── PUBLIC ROUTES (no auth) ──────────────────────────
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

    # ── CHOICES — public, model-defined enums ────────────
    path(
        "choices/",
        views.listing_choices,
        name="listing-choices",
    ),

    # ── BATCH IMPRESSIONS ────────────────────────────────
    path(
        "impressions/",
        views.record_impressions,
        name="record-impressions",
    ),

    # ── OWNER LISTING ROUTES ─────────────────────────────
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
    path(
        "<uuid:listing_id>/view/",
        views.record_listing_view,
        name="record-listing-view",
    ),
]