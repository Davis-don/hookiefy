# businesses/views.py

from django.utils import timezone
from django.db.models import Count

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

from .models import BusinessCategory, Businesses
from .serializers import (
    BusinessCategorySerializer,
    BusinessCategoryWriteSerializer,
    BusinessSerializer,
    BusinessCreateSerializer,
    BusinessUpdateSerializer,
    BusinessDetailSerializer,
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

    try:
        posts = list(business.posts.all())
    except Exception:
        posts = []
    for post in posts:
        pid = getattr(post, "image_public_id", None)
        if not pid:
            continue
        try:
            delete_image_from_cloudinary(pid)
            deleted += 1
        except Exception as e:
            print(f"⚠️ Could not delete post image {pid}: {e}")
            failed += 1

    try:
        products = list(business.products.all())
    except Exception:
        products = []
    for product in products:
        try:
            images = list(product.images.all())
        except Exception:
            images = []
        for image in images:
            pid = getattr(image, "image_public_id", None)
            if not pid:
                continue
            try:
                delete_image_from_cloudinary(pid)
                deleted += 1
            except Exception as e:
                print(f"⚠️ Could not delete product image {pid}: {e}")
                failed += 1

    return {"deleted": deleted, "failed": failed}


# ============================================================
# CATEGORIES
# ============================================================

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def list_categories(request):
    qs = (
        BusinessCategory.objects
        .filter(is_active=True)
        .annotate(businesses_count=Count("businesses"))
        .order_by("name")
    )
    return Response(
        {"count": qs.count(),
         "results": BusinessCategorySerializer(qs, many=True).data},
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_category(request):
    if not _is_superadmin(request.user):
        return Response(
            {"message": "Only superadmins can create categories."},
            status=status.HTTP_403_FORBIDDEN,
        )
    ser = BusinessCategoryWriteSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
    cat = ser.save()
    return Response(
        BusinessCategorySerializer(cat).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(["PATCH", "PUT"])
@permission_classes([IsAuthenticated])
def update_category(request, category_id):
    if not _is_superadmin(request.user):
        return Response(
            {"message": "Only superadmins can update categories."},
            status=status.HTTP_403_FORBIDDEN,
        )
    cat = BusinessCategory.objects.filter(id=category_id).first()
    if cat is None:
        return Response({"message": "Category not found."},
                        status=status.HTTP_404_NOT_FOUND)
    ser = BusinessCategoryWriteSerializer(
        cat, data=request.data,
        partial=(request.method == "PATCH"),
    )
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
    ser.save()
    return Response(
        BusinessCategorySerializer(cat).data,
        status=status.HTTP_200_OK,
    )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_category(request, category_id):
    if not _is_superadmin(request.user):
        return Response(
            {"message": "Only superadmins can delete categories."},
            status=status.HTTP_403_FORBIDDEN,
        )
    cat = BusinessCategory.objects.filter(id=category_id).first()
    if cat is None:
        return Response({"message": "Category not found."},
                        status=status.HTTP_404_NOT_FOUND)
    if cat.businesses.exists():
        return Response(
            {"message": "Cannot delete a category that still has businesses. "
                        "Reassign or delete those businesses first.",
             "code": "category_in_use"},
            status=status.HTTP_409_CONFLICT,
        )
    cat.delete()
    return Response({"message": "Category deleted."},
                    status=status.HTTP_200_OK)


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
# BUSINESS — LIST MINE / ALL
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_my_businesses(request):
    qs = (Businesses.objects
          .filter(owner=request.user)
          .select_related("owner", "category")
          .order_by("-created_at"))

    status_filter = request.query_params.get("status")
    if status_filter:
        qs = qs.filter(status=status_filter)

    return Response(
        {"count": qs.count(), "results": BusinessSerializer(qs, many=True).data},
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_all_businesses(request):
    qs = (Businesses.objects
          .all()
          .select_related("owner", "category")
          .order_by("-created_at"))

    status_filter = request.query_params.get("status", "active")
    if status_filter and status_filter != "all":
        qs = qs.filter(status=status_filter)

    category = request.query_params.get("category")
    county = request.query_params.get("county")
    region = request.query_params.get("region")

    if category:
        qs = qs.filter(category__slug=category)
    if county:
        qs = qs.filter(location__icontains=county)
    if region:
        qs = qs.filter(location__icontains=region)

    return Response(
        {"count": qs.count(), "results": BusinessSerializer(qs, many=True).data},
        status=status.HTTP_200_OK,
    )


# ============================================================
# BUSINESS — RETRIEVE (owner-only)
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def retrieve_business(request, business_id):
    business = (Businesses.objects
                .select_related("owner", "category")
                .filter(id=business_id, owner=request.user)
                .first())
    if business is None:
        return Response({"message": "Business not found."},
                        status=status.HTTP_404_NOT_FOUND)
    return Response(BusinessSerializer(business).data,
                    status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def retrieve_business_details(request, business_id):
    business = (Businesses.objects
                .filter(id=business_id)
                .select_related("owner", "category")
                .prefetch_related(
                    "posts", "products",
                    "products__images", "products__property_items",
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
        .select_related("category")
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