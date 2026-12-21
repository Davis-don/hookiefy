# categories/serializers.py

from rest_framework import serializers

from .models import Category, Subcategory


# ============================================================
# SUBCATEGORY — nested inside Category
# ============================================================

class SubcategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Subcategory
        fields = (
            "id",
            "category",
            "name",
            "slug",
            "description",
            "is_active",
        )
        read_only_fields = fields


# ============================================================
# CATEGORY — with nested subcategories
# ============================================================

class CategorySerializer(serializers.ModelSerializer):
    subcategories = SubcategorySerializer(many=True, read_only=True)
    subcategories_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "is_active",
            "subcategories",
            "subcategories_count",
        )
        read_only_fields = fields