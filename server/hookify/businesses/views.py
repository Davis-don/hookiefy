# businesses/views.py
#
# PHASE 1 — CREATE BUSINESS + LOCATION LOOKUP.
# Kenya is pinned to the top of the country list.

from django.db.models import Case, When, Value, IntegerField

from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import AdministrativeArea, Businesses, Country, Locality
from .serializers import (
    AdministrativeAreaSerializer,
    BusinessCreateSerializer,
    BusinessSerializer,
    CountrySerializer,
    LocalitySerializer,
)


# ============================================================
# BUSINESS — CREATE
# ============================================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_business(request):
    serializer = BusinessCreateSerializer(
        data=request.data,
        context={"request": request},
    )
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    business = serializer.save()

    return Response(
        {
            "message": "Business created successfully.",
            "business": BusinessSerializer(business).data,
        },
        status=status.HTTP_201_CREATED,
    )


# ============================================================
# LOCATION — COUNTRIES
# GET /businesses/countries/
# Kenya first, then the rest alphabetically.
# ============================================================

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def list_countries(request):
    qs = (
        Country.objects
        .filter(is_active=True)
        .annotate(
            is_kenya=Case(
                When(iso2_code="KE", then=Value(0)),
                default=Value(1),
                output_field=IntegerField(),
            )
        )
        .order_by("is_kenya", "name")
    )

    return Response(
        CountrySerializer(qs, many=True).data,
        status=status.HTTP_200_OK,
    )


# ============================================================
# LOCATION — ADMINISTRATIVE AREAS
# GET /businesses/administrative-areas/?country=<uuid>
# ============================================================

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def list_administrative_areas(request):
    country_id = request.query_params.get("country")

    if not country_id:
        return Response(
            {"detail": "The 'country' query parameter is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    qs = (
        AdministrativeArea.objects
        .filter(country_id=country_id, is_active=True)
        .order_by("name")
    )

    return Response(
        AdministrativeAreaSerializer(qs, many=True).data,
        status=status.HTTP_200_OK,
    )


# ============================================================
# LOCATION — LOCALITIES
# GET /businesses/localities/?administrative_area=<uuid>
# GET /businesses/localities/?country=<uuid>
# ============================================================

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def list_localities(request):
    area_id = request.query_params.get("administrative_area")
    country_id = request.query_params.get("country")

    if not area_id and not country_id:
        return Response(
            {
                "detail": (
                    "Provide either 'administrative_area' or "
                    "'country' as a query parameter."
                )
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    qs = (
        Locality.objects
        .filter(is_active=True)
        .select_related("administrative_area")
    )

    if area_id:
        qs = qs.filter(administrative_area_id=area_id)
    elif country_id:
        qs = qs.filter(administrative_area__country_id=country_id)

    qs = qs.order_by("name")

    return Response(
        LocalitySerializer(qs, many=True).data,
        status=status.HTTP_200_OK,
    )
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_my_businesses(request):
    qs = Businesses.objects.filter(owner=request.user).order_by("-created_at")
    return Response(
        {
            "count": qs.count(),
            "results": BusinessSerializer(qs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )