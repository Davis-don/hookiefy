# listings/serializers.py

from rest_framework import serializers

from categories.models import Category, Subcategory

from .models import Listing, ListingImage, ListingProperty


# ============================================================
# NESTED — CATEGORY + SUBCATEGORY (read-only)
# ============================================================

class ListingCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "name", "slug")
        read_only_fields = fields


class ListingSubcategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Subcategory
        fields = ("id", "category", "name", "slug")
        read_only_fields = fields


# ============================================================
# IMAGE / PROPERTY
# ============================================================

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


# ============================================================
# LISTING — READ (owner/auth)
# ============================================================

class ListingSerializer(serializers.ModelSerializer):
    images = ListingImageSerializer(many=True, read_only=True)
    properties = ListingPropertySerializer(many=True, read_only=True)
    price_display = serializers.CharField(read_only=True)
    business_name = serializers.CharField(source="business.name", read_only=True)
    category = ListingCategorySerializer(read_only=True)
    subcategory = ListingSubcategorySerializer(read_only=True)

    class Meta:
        model = Listing
        fields = (
            "id",
            "business",
            "business_name",
            "category",
            "subcategory",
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


# ============================================================
# LISTING — WRITE (create / update)
# ============================================================

class ListingWriteSerializer(serializers.ModelSerializer):
    """
    Create / update serializer.

    `business` is not writable — the view sets it.
    `category` is not writable — inherited from `business.category`.
    `subcategory_id` is optional; if provided it must belong to the
    listing's category (i.e. the business's category).

    `properties` accepts an arbitrary-length list of {name, value}
    objects. On write it REPLACES all existing properties for the
    listing (full-replace semantics).
    """

    subcategory_id = serializers.PrimaryKeyRelatedField(
        queryset=Subcategory.objects.filter(is_active=True),
        source="subcategory",
        write_only=True,
        required=False,
        allow_null=True,
    )

    properties = ListingPropertySerializer(many=True, required=False)

    class Meta:
        model = Listing
        fields = (
            "title",
            "description",
            "subcategory_id",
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

    def validate(self, attrs):
        # Subcategory must belong to the business's category.
        # `business` is injected into the serializer by the view
        # (either via `context["business"]` or directly on the
        # instance during update).
        business = self.context.get("business")
        if business is None and self.instance is not None:
            business = self.instance.business

        sub = attrs.get("subcategory")
        if sub is not None and business is not None:
            if sub.category_id != business.category_id:
                raise serializers.ValidationError({
                    "subcategory_id": (
                        "Subcategory must belong to the business's category."
                    )
                })

        return attrs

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

        # `category` is inherited from the business, never sent by client.
        business = self.context["business"]
        validated_data["business"] = business
        validated_data["category"] = business.category

        listing = Listing.objects.create(**validated_data)

        if properties_data:
            self._sync_properties(listing, properties_data)

        return listing

    def update(self, instance, validated_data):
        has_properties = "properties" in validated_data
        properties_data = validated_data.pop("properties", None)

        # Keep `category` locked to business.category — client can't move it.
        validated_data["category"] = instance.business.category

        listing = super().update(instance, validated_data)

        if has_properties:
            self._sync_properties(listing, properties_data or [])

        return listing


# ============================================================
# IMAGE UPLOAD
# ============================================================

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
    category = ListingCategorySerializer(read_only=True)
    subcategory = ListingSubcategorySerializer(read_only=True)

    class Meta:
        model = Listing
        fields = (
            "id",
            "business",
            "business_name",
            "category",
            "subcategory",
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