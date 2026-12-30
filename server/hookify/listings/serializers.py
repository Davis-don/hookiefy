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
    `category` and `subcategory` are both required on create and must
    be consistent with the business:

      - category must match the business's category
      - subcategory must belong to that category

    `properties` accepts an arbitrary-length list of {name, value}
    objects. On write it REPLACES all existing properties for the
    listing (full-replace semantics).
    """

    category = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.filter(is_active=True),
        required=True,
        error_messages={
            "does_not_exist": "Category not found.",
            "incorrect_type": "Category must be a valid UUID.",
            "required": "Category is required.",
            "null": "Category is required.",
        },
    )

    subcategory = serializers.PrimaryKeyRelatedField(
        queryset=Subcategory.objects.filter(is_active=True),
        required=True,
        error_messages={
            "does_not_exist": "Subcategory not found.",
            "incorrect_type": "Subcategory must be a valid UUID.",
            "required": "Subcategory is required.",
            "null": "Subcategory is required.",
        },
    )

    properties = ListingPropertySerializer(many=True, required=False)

    class Meta:
        model = Listing
        fields = (
            "title",
            "description",
            "category",
            "subcategory",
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
        """
        Cross-field validation.

        - Category must be present (already enforced by field-level
          `required=True`, but we double-check for partial updates).
        - Subcategory must belong to the category.
        - Category must match the business's category.
        """
        business = self.context.get("business")
        if business is None and self.instance is not None:
            business = self.instance.business

        # On PATCH, fall back to the instance's current values when
        # the client didn't send a field.
        category = attrs.get("category") or getattr(
            self.instance, "category", None
        )
        subcategory = attrs.get("subcategory") or getattr(
            self.instance, "subcategory", None
        )

        # Both must be present
        if category is None:
            raise serializers.ValidationError({
                "category": "Category is required."
            })
        if subcategory is None:
            raise serializers.ValidationError({
                "subcategory": "Subcategory is required."
            })

        # Subcategory must belong to category
        if subcategory.category_id != category.id:
            raise serializers.ValidationError({
                "subcategory": (
                    "This subcategory does not belong to the "
                    "selected category."
                )
            })

        # Category must match the business's category
        if business is not None and business.category_id != category.id:
            raise serializers.ValidationError({
                "category": (
                    "Listing category must match the business category."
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

        # The view provides `business` via context. `category` and
        # `subcategory` come straight from validated_data — both are
        # required fields on this serializer.
        business = self.context["business"]
        validated_data["business"] = business

        listing = Listing.objects.create(**validated_data)

        if properties_data:
            self._sync_properties(listing, properties_data)

        return listing

    def update(self, instance, validated_data):
        has_properties = "properties" in validated_data
        properties_data = validated_data.pop("properties", None)

        # Category + subcategory come from validated_data (both required
        # on the serializer, so they're always present unless the client
        # only sent partial fields — in which case the field-level
        # `required=True` still triggers on PATCH).
        # To allow partial PATCH without re-sending category/subcategory,
        # see the note below the file.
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