# homefeed/serializers.py

from rest_framework import serializers

from listings.models import Listing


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

    thumbnail = serializers.SerializerMethodField()
    image_count = serializers.SerializerMethodField()
    price_display = serializers.CharField(read_only=True)  # property on model
    is_followed = serializers.SerializerMethodField()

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
            "thumbnail",
            "image_count",
            "business_id",
            "business_name",
            "business_logo_url",
            "owner_id",
            "is_followed",
            "created_at",
        )

    def get_thumbnail(self, obj):
        # `images` is prefetched; ordering is by created_at.
        first = next(iter(obj.images.all()), None)
        return first.image_url if first else None

    def get_image_count(self, obj):
        # Uses the prefetched cache — no extra query.
        return len(obj.images.all())

    def get_is_followed(self, obj):
        followed = self.context.get("followed_business_ids")
        if not followed:
            return False
        return str(obj.business_id) in followed