# listings/urls.py

from django.urls import path

from . import views

urlpatterns = [
    # Listings under a business
    path(
        "businesses/<uuid:business_id>/listings/",
        views.business_listings,
        name="business-listings",
    ),

    # Single listing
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