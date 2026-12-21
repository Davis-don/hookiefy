# categories/views.py

from django.db.models import Count, Prefetch, Q

from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status

from .models import Category, Subcategory
from .serializers import CategorySerializer, SubcategorySerializer


# ============================================================
# LIST ALL CATEGORIES (with their subcategories)
# GET /categories/all/
# ============================================================

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def list_categories(request):
    active_subs = Subcategory.objects.filter(is_active=True).order_by("name")

    qs = (
        Category.objects
        .filter(is_active=True)
        .annotate(subcategories_count=Count(
            "subcategories",
            filter=Q(subcategories__is_active=True),
        ))
        .prefetch_related(
            Prefetch("subcategories", queryset=active_subs),
        )
        .order_by("name")
    )

    return Response(
        {
            "count": qs.count(),
            "results": CategorySerializer(qs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# LIST SUBCATEGORIES FOR ONE CATEGORY
# GET /categories/<category_id>/subcategories/
# ============================================================

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def list_subcategories(request, category_id):
    category = (
        Category.objects
        .filter(id=category_id, is_active=True)
        .first()
    )
    if category is None:
        return Response(
            {"message": "Category not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    qs = (
        Subcategory.objects
        .filter(category=category, is_active=True)
        .order_by("name")
    )

    return Response(
        {
            "count": qs.count(),
            "category": {
                "id": str(category.id),
                "name": category.name,
                "slug": category.slug,
            },
            "results": SubcategorySerializer(qs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )