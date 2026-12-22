# categories/models.py

import uuid

from django.db import models


# ============================================================
# CATEGORY — top-level, businesses link to this
# ============================================================

class Category(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)
    description = models.TextField(blank=True, default="")
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Category"
        verbose_name_plural = "Categories"
        ordering = ("name",)
        indexes = (
            models.Index(fields=("slug",)),
            models.Index(fields=("is_active",)),
            models.Index(fields=("is_active", "name")),
        )

    def __str__(self):
        return self.name


# ============================================================
# SUBCATEGORY — belongs to exactly ONE category
# ============================================================

class Subcategory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="subcategories",
        help_text="The category this subcategory belongs to.",
    )

    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=120)
    description = models.TextField(blank=True, default="")
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Subcategory"
        verbose_name_plural = "Subcategories"
        ordering = ("category__name", "name")
        constraints = (
            models.UniqueConstraint(
                fields=("category", "name"),
                name="uniq_subcategory_name_per_category",
            ),
            models.UniqueConstraint(
                fields=("category", "slug"),
                name="uniq_subcategory_slug_per_category",
            ),
        )
        indexes = (
            models.Index(fields=("category",)),
            models.Index(fields=("slug",)),
            models.Index(fields=("is_active",)),
        )

    def __str__(self):
        return f"{self.category.name} / {self.name}"