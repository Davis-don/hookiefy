# businesses/serializers.py

from rest_framework import serializers

from account.controllers.cloudinary_utils import (
    ImageValidationError,
    delete_image_from_cloudinary,
    upload_image_to_cloudinary,
)

from categories.models import Category
from engagements.models import UserFollow

from .models import Businesses


# ============================================================
# CATEGORY — nested inside BusinessSerializer
# ============================================================

class BusinessCategoryInlineSerializer(serializers.ModelSerializer):
    """Read-only category summary embedded in business responses."""

    class Meta:
        model = Category
        fields = ("id", "name", "slug", "description", "is_active")
        read_only_fields = fields


# ============================================================
# BUSINESS — READ
# ============================================================

class BusinessSerializer(serializers.ModelSerializer):
    category = BusinessCategoryInlineSerializer(read_only=True)

    class Meta:
        model = Businesses
        fields = (
            "id", "owner", "name", "description",
            "category",
            "location", "address", "phone_number", "email", "website",
            "logo_url",
            "verification_status", "status",
            "likes_count", "follows_count",
            "created_at", "updated_at",
        )
        read_only_fields = fields


# ============================================================
# BUSINESS — ENRICHED READ (counts + followers)
# ============================================================

class BusinessFollowerInlineSerializer(serializers.ModelSerializer):
    """Minimal follower info embedded in business responses."""
    user_id = serializers.UUIDField(source="user.id", read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = UserFollow
        fields = ("id", "user_id", "username", "email", "created_at")
        read_only_fields = fields


class BusinessEnrichedSerializer(BusinessSerializer):
    """
    BusinessSerializer plus live listing/follower counts and follower details.
    Counts are annotated by the queryset in the view (no N+1).
    Followers are prefetched via `to_attr="followers_list"`.
    """
    listings_count = serializers.IntegerField(read_only=True, default=0)
    active_listings_count = serializers.IntegerField(read_only=True, default=0)
    followers_count = serializers.IntegerField(read_only=True, default=0)
    followers = BusinessFollowerInlineSerializer(
        source="followers_list", many=True, read_only=True
    )

    class Meta(BusinessSerializer.Meta):
        fields = BusinessSerializer.Meta.fields + (
            "listings_count",
            "active_listings_count",
            "followers_count",
            "followers",
        )
        read_only_fields = fields


# ============================================================
# BUSINESS — CREATE
# ============================================================

class BusinessCreateSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.filter(is_active=True),
        error_messages={
            "does_not_exist": "Category not found.",
            "incorrect_type": "Category must be a valid UUID.",
            "required": "Category is required.",
        },
    )
    logo = serializers.ImageField(write_only=True, required=False)

    class Meta:
        model = Businesses
        fields = (
            "name", "description",
            "category",
            "location", "address", "phone_number", "email", "website",
            "logo",
        )

    def create(self, validated_data):
        logo_file = validated_data.pop("logo", None)
        request = self.context["request"]

        business = Businesses.objects.create(
            owner=request.user,
            status="active",
            **validated_data,
        )

        if logo_file:
            try:
                result = upload_image_to_cloudinary(
                    logo_file,
                    folder="business_logos",
                    public_id=f"business_{business.id}_logo",
                    validate=True,
                )
            except ImageValidationError as e:
                business.delete()
                raise serializers.ValidationError({"logo": str(e)})
            except Exception as e:
                business.delete()
                raise serializers.ValidationError(
                    {"logo": f"Logo upload failed: {e}"}
                )

            business.logo_url = result["url"]
            business.logo_public_id = result["public_id"]
            business.save(update_fields=["logo_url", "logo_public_id"])

        return business


# ============================================================
# BUSINESS — UPDATE
# ============================================================

class BusinessUpdateSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.filter(is_active=True),
        required=False,
    )
    logo = serializers.ImageField(write_only=True, required=False)

    class Meta:
        model = Businesses
        fields = (
            "name", "description",
            "category",
            "location", "address", "phone_number", "email", "website",
            "logo",
        )

    def update(self, instance, validated_data):
        logo_file = validated_data.pop("logo", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if logo_file:
            try:
                result = upload_image_to_cloudinary(
                    logo_file,
                    folder="business_logos",
                    public_id=f"business_{instance.id}_logo",
                    validate=True,
                )
            except ImageValidationError as e:
                raise serializers.ValidationError({"logo": str(e)})
            except Exception as e:
                raise serializers.ValidationError(
                    {"logo": f"Logo upload failed: {e}"}
                )

            old_public_id = instance.logo_public_id
            instance.logo_url = result["url"]
            instance.logo_public_id = result["public_id"]
            instance.save(update_fields=["logo_url", "logo_public_id"])

            if old_public_id and old_public_id != instance.logo_public_id:
                try:
                    delete_image_from_cloudinary(old_public_id)
                except Exception:
                    pass

        return instance


# ============================================================
# BUSINESS — DETAIL
# ============================================================

class BusinessDetailSerializer(BusinessSerializer):
    listings = serializers.SerializerMethodField()

    class Meta(BusinessSerializer.Meta):
        fields = BusinessSerializer.Meta.fields + ("listings",)

    def get_listings(self, obj):
        from listings.serializers import ListingSerializer
        return ListingSerializer(obj.listings.all(), many=True).data


# ============================================================
# PUBLIC — BUSINESS DETAIL (no auth)
# ============================================================

class PublicBusinessSerializer(serializers.ModelSerializer):
    category = BusinessCategoryInlineSerializer(read_only=True)

    class Meta:
        model = Businesses
        fields = (
            "id",
            "name",
            "description",
            "category",
            "location",
            "address",
            "phone_number",
            "email",
            "website",
            "logo_url",
            "status",
            "verification_status",
            "follows_count",
            "created_at",
        )
        read_only_fields = fields