# businesses/views.py

from django.db.models import Count, Q, Prefetch

from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes,
)
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from account.controllers.cloudinary_utils import (
    delete_image_from_cloudinary,
)

from engagements.models import UserFollow

from .models import Businesses
from .serializers import (
    BusinessSerializer,
    BusinessCreateSerializer,
    BusinessUpdateSerializer,
    BusinessDetailSerializer,
    BusinessEnrichedSerializer,
    PublicBusinessSerializer,
)


# ============================================================
# HELPERS
# ============================================================

def _is_superadmin(user):
    if getattr(user, "is_superuser", False):
        return True
    profile = getattr(user, "profile", None)
    return bool(profile and profile.role == "superadmin")


def _enriched_business_qs(queryset):
    """
    Annotate a Businesses queryset with listing + follower counts
    and prefetch follower details. No N+1.
    """
    return (
        queryset
        .select_related("owner", "category")
        .annotate(
            listings_count=Count("listings", distinct=True),
            active_listings_count=Count(
                "listings",
                filter=Q(listings__status="active"),
                distinct=True,
            ),
            followers_count=Count("followers", distinct=True),
        )
        .prefetch_related(
            Prefetch(
                "followers",
                queryset=UserFollow.objects
                .select_related("user")
                .order_by("-created_at"),
                to_attr="followers_list",
            ),
        )
    )


def _delete_business_images(business):
    deleted = 0
    failed = 0

    logo_id = getattr(business, "logo_public_id", None)
    if logo_id:
        try:
            delete_image_from_cloudinary(logo_id)
            deleted += 1
        except Exception as e:
            print(f"⚠️ Could not delete business logo {logo_id}: {e}")
            failed += 1

    # Listing images (products are listings in this schema)
    try:
        listings = list(business.listings.all())
    except Exception:
        listings = []
    for listing in listings:
        try:
            images = list(listing.images.all())
        except Exception:
            images = []
        for image in images:
            pid = getattr(image, "public_id", None)
            if not pid:
                continue
            try:
                delete_image_from_cloudinary(pid)
                deleted += 1
            except Exception as e:
                print(f"⚠️ Could not delete listing image {pid}: {e}")
                failed += 1

    return {"deleted": deleted, "failed": failed}


# ============================================================
# BUSINESS — CREATE
# ============================================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_business(request):
    serializer = BusinessCreateSerializer(
        data=request.data, context={"request": request},
    )
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    business = serializer.save()
    return Response(
        {"message": "Business created successfully.",
         "business": BusinessSerializer(business).data},
        status=status.HTTP_201_CREATED,
    )


# ============================================================
# BUSINESS — LIST MINE / ALL (enriched)
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_my_businesses(request):
    qs = _enriched_business_qs(
        Businesses.objects.filter(owner=request.user)
    ).order_by("-created_at")

    status_filter = request.query_params.get("status")
    if status_filter:
        qs = qs.filter(status=status_filter)

    return Response(
        {
            "count": qs.count(),
            "results": BusinessEnrichedSerializer(qs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_all_businesses(request):
    qs = _enriched_business_qs(Businesses.objects.all()).order_by("-created_at")

    status_filter = request.query_params.get("status", "active")
    if status_filter and status_filter != "all":
        qs = qs.filter(status=status_filter)

    county = request.query_params.get("county")
    region = request.query_params.get("region")

    if county:
        qs = qs.filter(location__icontains=county)
    if region:
        qs = qs.filter(location__icontains=region)

    return Response(
        {
            "count": qs.count(),
            "results": BusinessEnrichedSerializer(qs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# BUSINESS — RETRIEVE (owner-only, enriched)
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def retrieve_business(request, business_id):
    business = (
        _enriched_business_qs(
            Businesses.objects.filter(id=business_id, owner=request.user)
        )
        .first()
    )
    if business is None:
        return Response(
            {"message": "Business not found."},
            status=status.HTTP_404_NOT_FOUND,
        )
    return Response(
        BusinessEnrichedSerializer(business).data,
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def retrieve_business_details(request, business_id):
    business = (Businesses.objects
                .filter(id=business_id)
                .select_related("owner")
                .prefetch_related(
                    "listings",
                    "listings__images",
                    "listings__properties",
                )
                .first())
    if business is None:
        return Response({"message": "Business not found."},
                        status=status.HTTP_404_NOT_FOUND)
    return Response(
        {"business": BusinessDetailSerializer(business).data},
        status=status.HTTP_200_OK,
    )


# ============================================================
# BUSINESS — UPDATE
# ============================================================

@api_view(["PATCH", "PUT"])
@permission_classes([IsAuthenticated])
def update_business(request, business_id):
    business = (Businesses.objects
                .filter(id=business_id, owner=request.user)
                .first())
    if business is None:
        return Response({"message": "Business not found."},
                        status=status.HTTP_404_NOT_FOUND)

    serializer = BusinessUpdateSerializer(
        business, data=request.data,
        partial=(request.method == "PATCH"),
        context={"request": request},
    )
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    business = serializer.save()
    return Response(
        {"message": "Business updated successfully.",
         "business": BusinessSerializer(business).data},
        status=status.HTTP_200_OK,
    )


# ============================================================
# BUSINESS — STATUS (superadmin only)
# ============================================================

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_business_status(request, business_id):
    if not _is_superadmin(request.user):
        return Response(
            {"message": "You don't have permission to change status."},
            status=status.HTTP_403_FORBIDDEN,
        )

    business = Businesses.objects.filter(id=business_id).first()
    if business is None:
        return Response({"message": "Business not found."},
                        status=status.HTTP_404_NOT_FOUND)

    new_status = request.data.get("status")
    valid = {c[0] for c in Businesses.STATUS_CHOICES}
    if new_status not in valid:
        return Response(
            {"message": f"Status must be one of: {', '.join(sorted(valid))}."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    business.status = new_status
    business.save(update_fields=["status", "updated_at"])
    return Response(
        {"message": "Business status updated.",
         "business": BusinessSerializer(business).data},
        status=status.HTTP_200_OK,
    )


# ============================================================
# BUSINESS — DELETE
# ============================================================

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_business(request, business_id):
    business = (Businesses.objects
                .filter(id=business_id, owner=request.user)
                .first())
    if business is None:
        return Response({"message": "Business not found."},
                        status=status.HTTP_404_NOT_FOUND)

    cleanup = _delete_business_images(business)
    business.delete()
    return Response(
        {"message": "Business deleted successfully.",
         "images_deleted": cleanup["deleted"],
         "images_failed": cleanup["failed"]},
        status=status.HTTP_200_OK,
    )


# ============================================================
# BUSINESS — PUBLIC DETAIL (no auth required)
# ============================================================

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def public_business_detail(request, business_id):
    """
    GET /public/businesses/<business_id>/

    Public payload for one business. No auth required.
    Only returns businesses with status="active".
    """
    business = (
        Businesses.objects
        .filter(id=business_id, status="active")
        .first()
    )
    if business is None:
        return Response(
            {"message": "Business not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(
        {"business": PublicBusinessSerializer(business).data},
        status=status.HTTP_200_OK,
    )