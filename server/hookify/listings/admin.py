# listings/admin.py

from django.contrib import admin
from django.utils.html import format_html

from .models import Listing, ListingImage, ListingProperty


class ListingImageInline(admin.TabularInline):
    model = ListingImage
    extra = 1
    fields = ("thumbnail", "image_url", "public_id", "created_at")
    readonly_fields = ("thumbnail", "created_at")

    @admin.display(description="Preview")
    def thumbnail(self, obj):
        if not obj.image_url:
            return "—"
        return format_html(
            '<img src="{}" style="height:48px;width:48px;'
            'object-fit:cover;border-radius:6px;border:1px solid #e2e8f0;" />',
            obj.image_url,
        )


class ListingPropertyInline(admin.TabularInline):
    model = ListingProperty
    extra = 1
    fields = ("position", "name", "value")
    ordering = ("position", "created_at")


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = (
        "title", "business", "listing_type", "price_display_short",
        "status", "image_count", "property_count", "created_at",
    )
    list_filter = ("status", "listing_type", "currency", "created_at")
    search_fields = ("title", "description", "business__name",
                     "business__owner__email")
    readonly_fields = ("id", "created_at", "updated_at")
    autocomplete_fields = ("business",)
    ordering = ("-created_at",)
    date_hierarchy = "created_at"
    inlines = (ListingImageInline, ListingPropertyInline)
    list_per_page = 100                     # ← 100 per page

    @admin.display(description="Price", ordering="price")
    def price_display_short(self, obj):
        if obj.price is None:
            return "—"
        return f"{obj.currency} {obj.price:,.0f}"

    @admin.display(description="Images")
    def image_count(self, obj):
        return obj.images.count()

    @admin.display(description="Properties")
    def property_count(self, obj):
        return obj.properties.count()

    def get_queryset(self, request):
        return (
            super().get_queryset(request)
            .select_related("business")
            .prefetch_related("images", "properties")
        )


@admin.register(ListingImage)
class ListingImageAdmin(admin.ModelAdmin):
    list_display = ("thumbnail", "listing_title", "public_id", "created_at")
    list_filter = ("created_at",)
    search_fields = ("listing__title", "public_id", "image_url")
    readonly_fields = ("id", "thumbnail", "created_at")
    autocomplete_fields = ("listing",)
    ordering = ("-created_at",)
    list_per_page = 100

    @admin.display(description="Preview")
    def thumbnail(self, obj):
        if not obj.image_url:
            return "—"
        return format_html(
            '<img src="{}" style="height:56px;width:56px;'
            'object-fit:cover;border-radius:8px;border:1px solid #e2e8f0;" />',
            obj.image_url,
        )

    @admin.display(description="Listing", ordering="listing__title")
    def listing_title(self, obj):
        return obj.listing.title


@admin.register(ListingProperty)
class ListingPropertyAdmin(admin.ModelAdmin):
    list_display = ("name", "value", "listing_title", "position", "created_at")
    list_filter = ("created_at",)
    search_fields = ("name", "value", "listing__title")
    readonly_fields = ("id", "created_at", "updated_at")
    autocomplete_fields = ("listing",)
    ordering = ("listing", "position", "created_at")
    list_per_page = 100

    @admin.display(description="Listing", ordering="listing__title")
    def listing_title(self, obj):
        return obj.listing.title