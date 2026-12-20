# listings/views.py

import logging
import uuid

from rest_framework import status
from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes,
)
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from account.controllers.cloudinary_utils import (
    ImageValidationError,
    delete_image_from_cloudinary,
    upload_image_to_cloudinary,
)
from businesses.models import Businesses

from .models import Listing, ListingImage
from .serializers import (
    ListingImageSerializer,
    ListingSerializer,
    ListingWriteSerializer,
    PublicListingSerializer,
)

logger = logging.getLogger(__name__)


# ============================================================
# HELPERS
# ============================================================

def _get_owned_business(request, business_id):
    return Businesses.objects.filter(
        id=business_id, owner=request.user,
    ).first()


def _get_owned_listing(request, listing_id):
    return (
        Listing.objects
        .select_related("business")
        .prefetch_related("images", "properties")
        .filter(id=listing_id, business__owner=request.user)
        .first()
    )


# ============================================================
# LISTINGS — LIST / CREATE
# ============================================================

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def business_listings(request, business_id):
    """
    GET  — list listings for a business
    POST — create a listing under a business
    """
    business = _get_owned_business(request, business_id)
    if business is None:
        return Response(
            {"message": "Business not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    # ── LIST ─────────────────────────────────────────────
    if request.method == "GET":
        qs = (
            Listing.objects
            .filter(business=business)
            .prefetch_related("images", "properties")
            .order_by("-created_at")
        )

        status_filter = request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)

        type_filter = request.query_params.get("listing_type")
        if type_filter:
            qs = qs.filter(listing_type=type_filter)

        return Response(
            {
                "count": qs.count(),
                "results": ListingSerializer(qs, many=True).data,
            },
            status=status.HTTP_200_OK,
        )

    # ── CREATE ───────────────────────────────────────────
    ser = ListingWriteSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    listing = ser.save(business=business)
    return Response(
        {
            "message": "Listing created successfully.",
            "listing": ListingSerializer(listing).data,
        },
        status=status.HTTP_201_CREATED,
    )


# ============================================================
# LISTING — RETRIEVE / UPDATE / DELETE
# ============================================================

@api_view(["GET", "PATCH", "PUT", "DELETE"])
@permission_classes([IsAuthenticated])
def listing_detail(request, listing_id):
    listing = _get_owned_listing(request, listing_id)
    if listing is None:
        return Response(
            {"message": "Listing not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == "GET":
        return Response(
            {"listing": ListingSerializer(listing).data},
            status=status.HTTP_200_OK,
        )

    if request.method in ("PATCH", "PUT"):
        ser = ListingWriteSerializer(
            listing,
            data=request.data,
            partial=(request.method == "PATCH"),
        )
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        listing = ser.save()
        return Response(
            {
                "message": "Listing updated successfully.",
                "listing": ListingSerializer(listing).data,
            },
            status=status.HTTP_200_OK,
        )

    # ── DELETE ───────────────────────────────────────────
    image_rows = list(listing.images.values_list("id", "public_id"))

    failed_public_ids = []

    for _image_id, public_id in image_rows:
        if not public_id:
            continue
        try:
            delete_image_from_cloudinary(public_id)
        except Exception as e:
            logger.exception(
                "Failed to delete Cloudinary asset %s for listing %s: %s",
                public_id,
                listing.id,
                e,
            )
            failed_public_ids.append(public_id)

    if failed_public_ids:
        return Response(
            {
                "message": (
                    "Could not delete all listing images from storage. "
                    "The listing was NOT deleted. Please retry."
                ),
                "failed_public_ids": failed_public_ids,
            },
            status=status.HTTP_502_BAD_GATEWAY,
        )

    listing.delete()
    return Response(
        {"message": "Listing deleted successfully."},
        status=status.HTTP_200_OK,
    )


# ============================================================
# LISTING IMAGES
# ============================================================

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def listing_images(request, listing_id):
    listing = _get_owned_listing(request, listing_id)
    if listing is None:
        return Response(
            {"message": "Listing not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == "GET":
        images = listing.images.all()
        return Response(
            {
                "count": images.count(),
                "results": ListingImageSerializer(images, many=True).data,
            },
            status=status.HTTP_200_OK,
        )

    # ── UPLOAD (multi-file) ──────────────────────────────
    files = request.FILES.getlist("images") or request.FILES.getlist("image")
    if not files:
        return Response(
            {"images": ["No image files provided."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    uploaded = []
    failed = []

    for file in files:
        slug = file.name.rsplit(".", 1)[0]
        public_id = f"listing_{listing.id}_{slug}_{uuid.uuid4().hex[:8]}"

        try:
            result = upload_image_to_cloudinary(
                file,
                folder="listing_images",
                public_id=public_id,
                validate=True,
            )
        except ImageValidationError as e:
            failed.append({"name": file.name, "error": str(e)})
            continue
        except Exception as e:
            failed.append({"name": file.name, "error": f"Upload failed: {e}"})
            continue

        img = ListingImage.objects.create(
            listing=listing,
            image_url=result["url"],
            public_id=result["public_id"],
        )
        uploaded.append(ListingImageSerializer(img).data)

    http_status = (
        status.HTTP_201_CREATED if uploaded else status.HTTP_400_BAD_REQUEST
    )
    return Response(
        {
            "message": f"{len(uploaded)} uploaded, {len(failed)} failed.",
            "uploaded": uploaded,
            "failed": failed,
        },
        status=http_status,
    )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def listing_image_delete(request, listing_id, image_id):
    listing = _get_owned_listing(request, listing_id)
    if listing is None:
        return Response(
            {"message": "Listing not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    image = ListingImage.objects.filter(
        id=image_id, listing=listing,
    ).first()
    if image is None:
        return Response(
            {"message": "Image not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    try:
        delete_image_from_cloudinary(image.public_id)
    except Exception as e:
        logger.exception(
            "Failed to delete Cloudinary asset %s for image %s: %s",
            image.public_id,
            image.id,
            e,
        )
        return Response(
            {
                "message": (
                    "Could not delete the image from storage. "
                    "The image was NOT deleted. Please retry."
                ),
            },
            status=status.HTTP_502_BAD_GATEWAY,
        )

    image.delete()
    return Response(
        {"message": "Image deleted successfully."},
        status=status.HTTP_200_OK,
    )


# ============================================================
# LISTING — PUBLIC DETAIL (no auth required)
# ============================================================

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def public_listing_detail(request, listing_id):
    """
    GET /listings/public/listings/<listing_id>/

    Public payload for one listing. No auth required.
    Only returns listings with status="active".
    """
    listing = (
        Listing.objects
        .select_related("business")
        .prefetch_related("images", "properties")
        .filter(id=listing_id, status="active")
        .first()
    )
    if listing is None:
        return Response(
            {"message": "Listing not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {"listing": PublicListingSerializer(listing).data},
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def public_business_listings(request, business_id):
    """
    GET /listings/public/businesses/<business_id>/listings/?page=1&page_size=6

    Public paginated list of all active listings for a business. No auth.

    Query params:
        page       — 1-based page number (default 1)
        page_size  — items per page (default 6, max 50)

    Response:
        {
            "count": <total active listings for this business>,
            "page": <current page>,
            "page_size": <page size used>,
            "results": [<PublicListingSerializer>, ...]
        }
    """
    qs = (
        Listing.objects
        .select_related("business")
        .prefetch_related("images", "properties")
        .filter(business_id=business_id, status="active")
        .order_by("-created_at")
    )

    # ── Parse & clamp pagination params ──────────────────
    try:
        page = int(request.query_params.get("page", 1))
    except (TypeError, ValueError):
        page = 1
    page = max(1, page)

    try:
        page_size = int(request.query_params.get("page_size", 6))
    except (TypeError, ValueError):
        page_size = 6
    page_size = min(50, max(1, page_size))

    count = qs.count()
    start = (page - 1) * page_size
    items = qs[start:start + page_size]

    return Response(
        {
            "count": count,
            "page": page,
            "page_size": page_size,
            "results": PublicListingSerializer(items, many=True).data,
        },
        status=status.HTTP_200_OK,
    )