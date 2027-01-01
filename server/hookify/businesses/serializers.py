# businesses/serializers.py
#
# PHASE 1 — CREATE BUSINESS ONLY.

from django.db import transaction
from rest_framework import serializers

from account.controllers.cloudinary_utils import (
    ImageValidationError,
    upload_image_to_cloudinary,
)

from categories.models import Category

from .models import (
    AdministrativeArea,
    Businesses,
    Country,
    Locality,
)


# ============================================================
# CATEGORY — NESTED READ (for responses)
# ============================================================

class BusinessCategoryInlineSerializer(serializers.ModelSerializer):
    """Read-only category summary embedded in business responses."""

    class Meta:
        model = Category
        fields = ("id", "name", "slug", "description", "is_active")
        read_only_fields = fields


# ============================================================
# BUSINESS — READ (minimal, used by the create response)
# ============================================================

class BusinessSerializer(serializers.ModelSerializer):
    """Read-only business representation for the create response."""

    categories = BusinessCategoryInlineSerializer(many=True, read_only=True)
    country_name = serializers.CharField(source="country.name", read_only=True)
    administrative_area_name = serializers.CharField(
        source="administrative_area.name",
        read_only=True,
        allow_null=True,
    )
    locality_name = serializers.CharField(
        source="locality.name",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = Businesses
        fields = (
            "id",
            "owner",
            "name",
            "description",

            "categories",
            "business_type",

            "country",
            "country_name",
            "administrative_area",
            "administrative_area_name",
            "locality",
            "locality_name",
            "physical_address",

            "serves_nationwide",

            "phone_number",
            "email",
            "website",

            "logo_url",
            "cover_image_url",

            "verification_status",
            "status",

            "created_at",
            "updated_at",
        )
        read_only_fields = fields


# ============================================================
# BUSINESS — CREATE
# ============================================================

class BusinessCreateSerializer(serializers.ModelSerializer):
    """
    Creates a business owned by the authenticated user.

    Required:
      - name
      - description
      - country
      - business_type
      - at least one category
      - administrative_area (when business_type != online)
      - locality (when business_type == physical or hybrid)

    Optional:
      - categories (list of category UUIDs)
      - service_areas (list of locality UUIDs)
      - logo / cover_image (multipart files)
      - phone_number / email / website
      - physical_address
      - serves_nationwide
    """

    # ── Categories (M2M) ──────────────────────────────────
    category_ids = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.filter(is_active=True),
        many=True,
        write_only=True,
        required=True,
        error_messages={
            "required": "Select at least one business category.",
            "empty": "Select at least one business category.",
        },
    )

    # ── Location ──────────────────────────────────────────
    country = serializers.PrimaryKeyRelatedField(
        queryset=Country.objects.filter(is_active=True),
        required=True,
    )
    administrative_area = serializers.PrimaryKeyRelatedField(
        queryset=AdministrativeArea.objects.filter(is_active=True),
        required=False,
        allow_null=True,
    )
    locality = serializers.PrimaryKeyRelatedField(
        queryset=Locality.objects.filter(is_active=True),
        required=False,
        allow_null=True,
    )

    # ── Service coverage ──────────────────────────────────
    service_areas = serializers.PrimaryKeyRelatedField(
        queryset=Locality.objects.filter(is_active=True),
        many=True,
        required=False,
    )

    # ── Images ────────────────────────────────────────────
    logo = serializers.ImageField(
        write_only=True,
        required=False,
        allow_null=True,
    )
    cover_image = serializers.ImageField(
        write_only=True,
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Businesses
        fields = (
            "name",
            "description",
            "category_ids",
            "business_type",

            "country",
            "administrative_area",
            "locality",
            "physical_address",

            "serves_nationwide",
            "service_areas",

            "phone_number",
            "email",
            "website",

            "logo",
            "cover_image",
        )

    # --------------------------------------------------------
    # FIELD VALIDATION
    # --------------------------------------------------------

    def validate_name(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Business name is required.")
        if len(value) > 200:
            raise serializers.ValidationError(
                "Business name cannot exceed 200 characters."
            )
        return value

    def validate_description(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Description is required.")
        return value

    def validate_category_ids(self, value):
        if not value:
            raise serializers.ValidationError(
                "Select at least one business category."
            )
        return value

    # --------------------------------------------------------
    # OBJECT VALIDATION
    # --------------------------------------------------------

    def validate(self, attrs):
        errors = {}

        country = attrs.get("country")
        admin_area = attrs.get("administrative_area")
        locality = attrs.get("locality")
        business_type = attrs.get("business_type", "physical")
        physical_address = (attrs.get("physical_address") or "").strip()
        service_areas = attrs.get("service_areas") or []

        # admin_area must belong to country
        if admin_area and country and admin_area.country_id != country.id:
            errors["administrative_area"] = (
                "The selected administrative area does not "
                "belong to the selected country."
            )

        # locality requires admin_area and must belong to it
        if locality:
            if not admin_area:
                errors["locality"] = (
                    "Select an administrative area before "
                    "selecting a locality."
                )
            elif locality.administrative_area_id != admin_area.id:
                errors["locality"] = (
                    "The selected locality does not belong to "
                    "the selected administrative area."
                )

        # Physical / hybrid need a locality
        if business_type in ("physical", "hybrid") and not locality:
            errors["locality"] = (
                "Select a locality for a physical or hybrid business."
            )

        # Online businesses must not have a physical address
        if business_type == "online" and physical_address:
            errors["physical_address"] = (
                "Online businesses should not have a "
                "physical premises address."
            )

        # service_areas must belong to the same country
        if service_areas and country:
            bad = [
                sa for sa in service_areas
                if sa.administrative_area.country_id != country.id
            ]
            if bad:
                errors["service_areas"] = (
                    "All service areas must belong to the "
                    "selected country."
                )

        if errors:
            raise serializers.ValidationError(errors)

        return attrs

    # --------------------------------------------------------
    # CREATE
    # --------------------------------------------------------

    @transaction.atomic
    def create(self, validated_data):
        request = self.context["request"]

        category_ids = validated_data.pop("category_ids")
        service_areas = validated_data.pop("service_areas", [])

        logo_file = validated_data.pop("logo", None)
        cover_file = validated_data.pop("cover_image", None)

        # Owner is always the authenticated account.
        business = Businesses.objects.create(
            owner=request.user,
            **validated_data,
        )

        # Categories
        business.categories.set(category_ids)

        # Service areas
        if service_areas:
            business.service_areas.set(service_areas)

        # Images
        if logo_file:
            self._upload_business_image(business, logo_file, "logo")

        if cover_file:
            self._upload_business_image(
                business, cover_file, "cover_image"
            )

        return business

    # --------------------------------------------------------
    # IMAGE UPLOAD
    # --------------------------------------------------------

    IMAGE_CONFIG = {
        "logo": {
            "folder": "business_logos",
            "url_field": "logo_url",
            "public_id_field": "logo_public_id",
            "filename": "logo",
        },
        "cover_image": {
            "folder": "business_covers",
            "url_field": "cover_image_url",
            "public_id_field": "cover_image_public_id",
            "filename": "cover",
        },
    }

    def _upload_business_image(self, instance, image, image_type):
        config = self.IMAGE_CONFIG[image_type]

        try:
            result = upload_image_to_cloudinary(
                image,
                folder=config["folder"],
                public_id=f"business_{instance.id}_{config['filename']}",
                validate=True,
            )
        except ImageValidationError as exc:
            raise serializers.ValidationError({image_type: str(exc)})
        except Exception as exc:
            raise serializers.ValidationError({
                image_type: f"Image upload failed: {exc}"
            })

        setattr(instance, config["url_field"], result["url"])
        setattr(instance, config["public_id_field"], result["public_id"])

        instance.save(
            update_fields=[
                config["url_field"],
                config["public_id_field"],
                "updated_at",
            ]
        )


# ── Location read serializers ──────────────────────────

class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = ("id", "name", "iso2_code", "iso3_code", "phone_code", "is_active")
        read_only_fields = fields


class AdministrativeAreaSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdministrativeArea
        fields = ("id", "name", "country", "area_type", "is_active")
        read_only_fields = fields


class LocalitySerializer(serializers.ModelSerializer):
    administrative_area_name = serializers.CharField(
        source="administrative_area.name",
        read_only=True,
    )

    class Meta:
        model = Locality
        fields = (
            "id",
            "name",
            "administrative_area",
            "administrative_area_name",
            "locality_type",
            "is_active",
        )
        read_only_fields = fields