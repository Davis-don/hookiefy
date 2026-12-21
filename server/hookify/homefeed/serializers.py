# homefeed/serializers.py

from rest_framework import serializers

from categories.models import Category, Subcategory
from listings.models import Listing


# ============================================================
# NESTED — CATEGORY / SUBCATEGORY (read-only summaries)
# ============================================================

class FeedCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "name", "slug")
        read_only_fields = fields


class FeedSubcategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Subcategory
        fields = ("id", "name", "slug")
        read_only_fields = fields


# ============================================================
# FEED CARD
# ============================================================

class FeedCardSerializer(serializers.ModelSerializer):
    """
    What the client receives per card. Deliberately narrow — the feed
    only ships what's needed to render, not the full Listing.
    """
    business_id = serializers.UUIDField(source="business.id", read_only=True)
    business_name = serializers.CharField(source="business.name", read_only=True)
    business_logo_url = serializers.URLField(
        source="business.logo_url",
        read_only=True,
        allow_null=True,
    )
    owner_id = serializers.UUIDField(
        source="business.owner_id",
        read_only=True,
    )

    category = FeedCategorySerializer(read_only=True)
    subcategory = FeedSubcategorySerializer(read_only=True)

    thumbnail = serializers.SerializerMethodField()
    image_count = serializers.SerializerMethodField()
    price_display = serializers.CharField(read_only=True)  # property on model

    class Meta:
        model = Listing
        fields = (
            "id",
            "title",
            "description",
            "listing_type",
            "price",
            "currency",
            "price_display",
            "status",
            "category",
            "subcategory",
            "thumbnail",
            "image_count",
            "business_id",
            "business_name",
            "business_logo_url",
            "owner_id",
            "created_at",
        )

    def get_thumbnail(self, obj):
        first = next(iter(obj.images.all()), None)
        return first.image_url if first else None

    def get_image_count(self, obj):
        return len(obj.images.all())