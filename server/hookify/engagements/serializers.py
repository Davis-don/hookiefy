# engagements/serializers.py

from rest_framework import serializers

from businesses.models import Businesses
from .models import UserFollow


# ============================================================
# USER FOLLOW — READ
# ============================================================

class UserFollowSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )

    user_name = serializers.CharField(
        source="user.full_name",
        read_only=True,
    )

    business_name = serializers.CharField(
        source="business.name",
        read_only=True,
    )

    class Meta:
        model = UserFollow
        fields = (
            "id",
            "user",
            "user_email",
            "user_name",
            "business",
            "business_name",
            "created_at",
        )

        read_only_fields = fields


# ============================================================
# USER FOLLOW — CREATE
# ============================================================

class UserFollowCreateSerializer(serializers.Serializer):
    """
    Validates follow requests.

    Payload:
        { "business": "<business_uuid>" }
    """

    business = serializers.PrimaryKeyRelatedField(
        queryset=Businesses.objects.all(),
        error_messages={
            "does_not_exist": "Business not found.",
            "incorrect_type": "Business must be a valid UUID.",
            "required": "Business ID is required.",
        },
    )

    def validate_business(self, business):
        user = self.context["request"].user

        if getattr(business, "owner_id", None) == user.id:
            raise serializers.ValidationError(
                "You cannot follow your own business."
            )

        return business