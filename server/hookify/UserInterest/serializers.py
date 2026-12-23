# userInterests/serializers.py

from rest_framework import serializers

from categories.models import Category
from .models import UserInterest


class UserInterestSerializer(serializers.ModelSerializer):
    """Read serializer — flat fields for the client."""

    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)

    class Meta:
        model = UserInterest
        fields = (
            "id",
            "category",
            "category_name",
            "category_slug",
            "weight",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class UserInterestWriteSerializer(serializers.Serializer):
    """
    Write serializer — accepts a list of category IDs and ADDS them
    to the user's interests. Categories only, no subcategories.
    """

    categories = serializers.ListField(
        child=serializers.CharField(),
        required=True,
        allow_empty=False,
    )

    def validate_categories(self, value):
        ids = {str(v) for v in value}
        found = set(
            Category.objects
            .filter(id__in=ids, is_active=True)
            .values_list("id", flat=True)
        )
        found = {str(f) for f in found}
        missing = ids - found
        if missing:
            raise serializers.ValidationError(
                f"Unknown or inactive categories: {sorted(missing)}"
            )
        return list(found)