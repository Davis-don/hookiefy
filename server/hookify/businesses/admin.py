
from django.contrib import admin

from .models import (
    Country,
    AdministrativeArea,
    Locality,
    Businesses,
)


@admin.register(Country)
class CountryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "iso2_code",
        "iso3_code",
        "phone_code",
        "is_active",
    )

    list_filter = ("is_active",)

    search_fields = (
        "name",
        "iso2_code",
        "iso3_code",
    )

    ordering = ("name",)


@admin.register(AdministrativeArea)
class AdministrativeAreaAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "country",
        "area_type",
        "code",
        "is_active",
    )

    list_filter = (
        "country",
        "area_type",
        "is_active",
    )

    search_fields = (
        "name",
        "code",
        "country__name",
    )

    autocomplete_fields = ("country",)

    ordering = ("country__name", "name")


@admin.register(Locality)
class LocalityAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "administrative_area",
        "locality_type",
        "is_active",
    )

    list_filter = (
        "locality_type",
        "is_active",
        "administrative_area__country",
    )

    search_fields = (
        "name",
        "administrative_area__name",
        "administrative_area__country__name",
    )

    autocomplete_fields = ("administrative_area",)

    ordering = ("administrative_area__name", "name")


@admin.register(Businesses)
class BusinessesAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "display_categories",
        "owner",
        "business_type",
        "country",
        "administrative_area",
        "locality",
        "status",
        "verification_status",
        "created_at",
    )

    list_filter = (
        "business_type",
        "status",
        "verification_status",
        "categories",
        "country",
        "administrative_area",
    )

    search_fields = (
        "name",
        "description",
        "owner__email",
        "phone_number",
        "email",
        "categories__name",
    )

    autocomplete_fields = (
        "owner",
        "country",
        "administrative_area",
        "locality",
        "categories",
        "service_areas",
    )

    readonly_fields = (
        "id",
        "created_at",
        "updated_at",
    )

    filter_horizontal = (
        "categories",
        "service_areas",
    )

    ordering = ("-created_at",)

    def display_categories(self, obj):
        return ", ".join(
            obj.categories.values_list("name", flat=True)
        )

    display_categories.short_description = "Categories"
    display_categories.admin_order_field = None
