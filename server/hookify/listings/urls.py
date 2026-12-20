# listings/urls.py

from django.urls import path

from . import views

urlpatterns = [
    # Public — business's listings list (no auth)
    path(
        "public/businesses/<uuid:business_id>/listings/",
        views.public_business_listings,
        name="public-business-listings",
    ),

    # Public listing detail — no auth required
    path(
        "public/listings/<uuid:listing_id>/",
        views.public_listing_detail,
        name="public-listing-detail",
    ),

    # Listings under a business
    path(
        "businesses/<uuid:business_id>/listings/",
        views.business_listings,
        name="business-listings",
    ),

    # Single listing (owner-only)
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
]