# listings/serializers.py

from rest_framework import serializers

from .models import Listing, ListingImage, ListingProperty


class ListingImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingImage
        fields = ("id", "image_url", "public_id", "created_at")
        read_only_fields = fields


class ListingPropertySerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingProperty
        fields = ("id", "name", "value", "position")
        read_only_fields = ("id",)


class ListingSerializer(serializers.ModelSerializer):
    images = ListingImageSerializer(many=True, read_only=True)
    properties = ListingPropertySerializer(many=True, read_only=True)
    price_display = serializers.CharField(read_only=True)
    business_name = serializers.CharField(source="business.name", read_only=True)

    class Meta:
        model = Listing
        fields = (
            "id",
            "business",
            "business_name",
            "title",
            "description",
            "listing_type",
            "price",
            "price_display",
            "currency",
            "status",
            "images",
            "properties",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields


class ListingWriteSerializer(serializers.ModelSerializer):
    """
    Create / update serializer.
    `business` is not writable — the view sets it from the URL.

    `properties` accepts an arbitrary-length list of {name, value}
    objects. On write it REPLACES all existing properties for the
    listing (full-replace semantics).
    """

    properties = ListingPropertySerializer(many=True, required=False)

    class Meta:
        model = Listing
        fields = (
            "title",
            "description",
            "listing_type",
            "price",
            "currency",
            "status",
            "properties",
        )

    def validate_title(self, value):
        v = (value or "").strip()
        if len(v) < 2:
            raise serializers.ValidationError(
                "Title must be at least 2 characters."
            )
        return v

    def validate_currency(self, value):
        v = (value or "").strip().upper()
        if len(v) != 3 or not v.isalpha():
            raise serializers.ValidationError(
                "Currency must be a 3-letter ISO 4217 code (e.g. KES, USD)."
            )
        return v

    def validate_price(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError("Price cannot be negative.")
        return value

    def validate_properties(self, value):
        cleaned = []
        for item in value:
            name = (item.get("name") or "").strip()
            val = (item.get("value") or "").strip()
            if not name and not val:
                continue
            cleaned.append({"name": name or None, "value": val or None})
        return cleaned

    def _sync_properties(self, listing, properties_data):
        listing.properties.all().delete()
        ListingProperty.objects.bulk_create(
            [
                ListingProperty(
                    listing=listing,
                    name=item.get("name"),
                    value=item.get("value"),
                    position=idx,
                )
                for idx, item in enumerate(properties_data)
            ]
        )

    def create(self, validated_data):
        properties_data = validated_data.pop("properties", [])
        listing = super().create(validated_data)
        if properties_data:
            self._sync_properties(listing, properties_data)
        return listing

    def update(self, instance, validated_data):
        has_properties = "properties" in validated_data
        properties_data = validated_data.pop("properties", None)

        listing = super().update(instance, validated_data)
        if has_properties:
            self._sync_properties(listing, properties_data or [])
        return listing


class ListingImageUploadSerializer(serializers.Serializer):
    """
    Accepts one OR many files in a single request.

    Preferred field: `images` (plural, multiple files).
    Backwards-compat: `image`  (singular, single file).
    """

    images = serializers.ListField(
        child=serializers.ImageField(),
        write_only=True,
        required=False,
        allow_empty=False,
    )
    image = serializers.ImageField(write_only=True, required=False)

    def validate(self, attrs):
        images = attrs.get("images") or []
        single = attrs.get("image")
        if not images and not single:
            raise serializers.ValidationError(
                {"images": ["No image files provided."]}
            )
        return attrs


# ============================================================
# PUBLIC — LISTING DETAIL (no auth)
# ============================================================

class PublicListingImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingImage
        fields = ("id", "image_url", "public_id", "created_at")
        read_only_fields = fields


class PublicListingPropertySerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingProperty
        fields = ("id", "name", "value", "position")
        read_only_fields = fields


class PublicListingSerializer(serializers.ModelSerializer):
    business_name = serializers.CharField(
        source="business.name",
        read_only=True,
    )
    images = PublicListingImageSerializer(many=True, read_only=True)
    properties = PublicListingPropertySerializer(many=True, read_only=True)

    class Meta:
        model = Listing
        fields = (
            "id",
            "business",
            "business_name",
            "title",
            "description",
            "listing_type",
            "price",
            "price_display",
            "currency",
            "status",
            "images",
            "properties",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields