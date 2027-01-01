# businesses/serializers.py
#
# PHASE 1 — CREATE BUSINESS + HARDENED URL + LENGTH VALIDATIONS.

from urllib.parse import urlparse

from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import URLValidator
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
# CONSTANTS
# ============================================================

NAME_MIN = 2
NAME_MAX = 80
DESCRIPTION_MAX = 750
PHYSICAL_ADDRESS_MAX = 255
PHONE_MAX = 16
EMAIL_MAX = 254
WEBSITE_MAX = 500


# ============================================================
# PHONE NORMALISATION
#
# Accepts:
#   0712345678          → +254712345678
#   0110123456          → +254110123456
#   712345678           → +254712345678
#   254712345678        → +254712345678
#   +254712345678       → +254712345678
#   +254 712 345 678    → +254712345678
#   0712-345-678        → +254712345678
#   (+254) 712 345 678  → +254712345678
#
# Rejects:
#   - Non-Kenyan numbers (US, UK, etc.)
#   - Too short (less than 9 digits after stripping)
#   - Too long  (more than 16 characters before stripping)
#   - Non-numeric garbage (unless it's just formatting chars)
# ============================================================

def normalize_kenyan_phone(raw: str) -> str:
    """
    Normalise a Kenyan phone number to +254XXXXXXXXX.

    Returns "" if the input is empty / whitespace only.
    Raises ValueError with a friendly message otherwise.
    """
    if not raw or not str(raw).strip():
        return ""

    raw = str(raw).strip()

    # Length guard — before stripping formatting
    if len(raw) > PHONE_MAX:
        raise ValueError(
            f"That phone number looks too long — try a "
            f"normal Kenyan number like 0712345678."
        )

    # Only digits and formatting characters allowed
    # — anything else (letters, symbols) → reject
    allowed_extra = " +-()"
    if not all(ch.isdigit() or ch in allowed_extra for ch in raw):
        raise ValueError(
            "That doesn't look like a phone number — "
            "use digits like 0712345678 or +254712345678."
        )

    # Strip all formatting → just digits
    digits = "".join(ch for ch in raw if ch.isdigit())

    # Remove the country code if present
    if digits.startswith("254") and len(digits) > 9:
        digits = digits[3:]

    # Remove a single leading 0 (the local trunk prefix)
    if digits.startswith("0"):
        digits = digits[1:]

    # After stripping — the local part must be exactly 9 digits,
    # starting with 7 (mobile) or 1 (mobile, newer prefix)
    if len(digits) != 9 or digits[0] not in ("7", "1"):
        raise ValueError(
            "That doesn't look like a Kenyan number — "
            "try something like 0712345678 or +254712345678."
        )

    return f"+254{digits}"


# ============================================================
# LOOSE URL FIELD — hardened
# ============================================================

class LooseURLField(serializers.CharField):
    """
    Accepts a URL with or without a scheme. Only http/https.
    Normalises bare hostnames → https://<host>.
    """

    ALLOWED_SCHEMES = ("http", "https")

    def __init__(self, **kwargs):
        kwargs.setdefault("required", False)
        kwargs.setdefault("allow_blank", True)
        kwargs.setdefault("allow_null", True)
        kwargs.setdefault("max_length", WEBSITE_MAX)
        super().__init__(**kwargs)

    def to_internal_value(self, data):
        value = (data or "").strip()
        if not value:
            return ""

        if len(value) > WEBSITE_MAX:
            raise serializers.ValidationError(
                f"That website address is too long — keep it "
                f"under {WEBSITE_MAX} characters."
            )

        if not value.lower().startswith(("http://", "https://")):
            value = f"https://{value}"

        parsed = urlparse(value)

        if parsed.scheme.lower() not in self.ALLOWED_SCHEMES:
            raise serializers.ValidationError(
                "Only web links starting with http:// or https:// "
                "are allowed here."
            )

        if not parsed.hostname or "." not in parsed.hostname:
            raise serializers.ValidationError(
                "That doesn't look like a web address. Try something "
                "like example.com or https://example.com."
            )

        try:
            URLValidator(schemes=list(self.ALLOWED_SCHEMES))(value)
        except DjangoValidationError:
            raise serializers.ValidationError(
                "That doesn't look like a web address. Try something "
                "like example.com or https://example.com."
            )

        return value


# ============================================================
# CATEGORY — NESTED READ
# ============================================================

class BusinessCategoryInlineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "name", "slug", "description", "is_active")
        read_only_fields = fields


# ============================================================
# BUSINESS — READ
# ============================================================

class BusinessSerializer(serializers.ModelSerializer):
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
            "id", "owner", "name", "description",

            "categories", "business_type",

            "country", "country_name",
            "administrative_area", "administrative_area_name",
            "locality", "locality_name", "physical_address",

            "serves_nationwide",

            "phone_number", "email", "website",

            "logo_url", "cover_image_url",

            "verification_status", "status",

            "created_at", "updated_at",
        )
        read_only_fields = fields


# ============================================================
# BUSINESS — CREATE
# ============================================================

class BusinessCreateSerializer(serializers.ModelSerializer):
    category_ids = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.filter(is_active=True),
        many=True,
        write_only=True,
        required=True,
        error_messages={
            "required": "Pick at least one category so customers can find your business.",
            "empty": "Pick at least one category so customers can find your business.",
            "does_not_exist": "One of the selected categories no longer exists.",
            "incorrect_type": "That category selection looks off — try again.",
        },
    )

    country = serializers.PrimaryKeyRelatedField(
        queryset=Country.objects.filter(is_active=True),
        required=True,
        error_messages={
            "required": "Please choose the country your business operates in.",
            "does_not_exist": "We couldn't find that country — try another.",
            "incorrect_type": "That country selection looks off — try again.",
        },
    )
    administrative_area = serializers.PrimaryKeyRelatedField(
        queryset=AdministrativeArea.objects.filter(is_active=True),
        required=False,
        allow_null=True,
        error_messages={
            "does_not_exist": "We couldn't find that region — try another.",
        },
    )
    locality = serializers.PrimaryKeyRelatedField(
        queryset=Locality.objects.filter(is_active=True),
        required=False,
        allow_null=True,
        error_messages={
            "does_not_exist": "We couldn't find that town or city — try another.",
        },
    )

    service_areas = serializers.PrimaryKeyRelatedField(
        queryset=Locality.objects.filter(is_active=True),
        many=True,
        required=False,
    )

    website = LooseURLField()

    logo = serializers.ImageField(
        write_only=True,
        required=False,
        allow_null=True,
        error_messages={
            "invalid": "That doesn't seem to be an image we can use — try a PNG, JPEG, or WEBP.",
        },
    )
    cover_image = serializers.ImageField(
        write_only=True,
        required=False,
        allow_null=True,
        error_messages={
            "invalid": "That doesn't seem to be an image we can use — try a PNG, JPEG, or WEBP.",
        },
    )

    class Meta:
        model = Businesses
        fields = (
            "name", "description", "category_ids", "business_type",

            "country", "administrative_area", "locality",
            "physical_address",

            "serves_nationwide", "service_areas",

            "phone_number", "email", "website",

            "logo", "cover_image",
        )

    # ── Field validators ────────────────────────────────────

    def validate_name(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError(
                "Every business needs a name — what should we call yours?"
            )
        if len(value) < NAME_MIN:
            raise serializers.ValidationError(
                "That name is a little short. Add a few more "
                "characters so customers recognise you."
            )
        if len(value) > NAME_MAX:
            raise serializers.ValidationError(
                f"That name is a bit long — try to keep it "
                f"under {NAME_MAX} characters."
            )
        return value

    def validate_description(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError(
                "Tell customers a little about what your business does."
            )
        if len(value) > DESCRIPTION_MAX:
            raise serializers.ValidationError(
                f"That description is a bit long — try to keep it "
                f"under {DESCRIPTION_MAX} characters."
            )
        return value

    def validate_physical_address(self, value):
        value = (value or "").strip()
        if value and len(value) > PHYSICAL_ADDRESS_MAX:
            raise serializers.ValidationError(
                f"That address is a bit long — try to keep it "
                f"under {PHYSICAL_ADDRESS_MAX} characters."
            )
        return value

    def validate_phone_number(self, value):
        try:
            return normalize_kenyan_phone(value)
        except ValueError as exc:
            raise serializers.ValidationError(str(exc))

    def validate_email(self, value):
        value = (value or "").strip().lower()
        if value and len(value) > EMAIL_MAX:
            raise serializers.ValidationError(
                f"That email address is a bit long — keep it "
                f"under {EMAIL_MAX} characters."
            )
        return value

    def validate_category_ids(self, value):
        if not value:
            raise serializers.ValidationError(
                "Pick at least one category so customers can find your business."
            )
        return value

    # ── Cross-field validation ──────────────────────────────

    def validate(self, attrs):
        errors = {}

        country = attrs.get("country")
        admin_area = attrs.get("administrative_area")
        locality = attrs.get("locality")
        business_type = attrs.get("business_type", "physical")
        physical_address = (attrs.get("physical_address") or "").strip()
        service_areas = attrs.get("service_areas") or []

        if admin_area and country and admin_area.country_id != country.id:
            errors["administrative_area"] = (
                "That region doesn't seem to be part of the country "
                "you chose — pick a region inside it."
            )

        if locality:
            if not admin_area:
                errors["locality"] = (
                    "Pick a region first so we can narrow down "
                    "the towns and cities."
                )
            elif locality.administrative_area_id != admin_area.id:
                errors["locality"] = (
                    "That town or city isn't in the region you selected — "
                    "choose one from the same region."
                )

        if business_type in ("physical", "hybrid") and not locality:
            errors["locality"] = (
                "Since customers visit you in person, pick the town or "
                "city your business is in."
            )

        if business_type == "online" and physical_address:
            errors["physical_address"] = (
                "Online businesses don't have a physical premises — "
                "leave this blank."
            )

        if service_areas and country:
            bad = [
                sa for sa in service_areas
                if sa.administrative_area.country_id != country.id
            ]
            if bad:
                errors["service_areas"] = (
                    "One or more service areas aren't in the country "
                    "you selected — pick areas inside it."
                )

        if errors:
            raise serializers.ValidationError(errors)

        return attrs

    # ── Create ──────────────────────────────────────────────

    @transaction.atomic
    def create(self, validated_data):
        request = self.context["request"]

        category_ids = validated_data.pop("category_ids")
        service_areas = validated_data.pop("service_areas", [])

        logo_file = validated_data.pop("logo", None)
        cover_file = validated_data.pop("cover_image", None)

        business = Businesses.objects.create(
            owner=request.user,
            **validated_data,
        )

        business.categories.set(category_ids)

        if service_areas:
            business.service_areas.set(service_areas)

        if logo_file:
            self._upload_business_image(business, logo_file, "logo")

        if cover_file:
            self._upload_business_image(
                business, cover_file, "cover_image"
            )

        return business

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