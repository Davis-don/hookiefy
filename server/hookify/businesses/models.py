# businesses/models.py

import uuid

from django.conf import settings
from django.contrib.postgres.indexes import GinIndex, OpClass
from django.db import models
from django.db.models.functions import Upper


# ============================================================
# BUSINESS CATEGORY
# ============================================================

class BusinessCategory(models.Model):
    """
    Top-level category for a business (e.g. "Food & Beverage",
    "Retail", "Services", ...).

    One category can have many businesses.
    Managed by superadmins only (see businesses/views.py).
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    name = models.CharField(
        max_length=100,
        unique=True,
        help_text="Short, human-readable category name.",
    )

    slug = models.SlugField(
        max_length=120,
        unique=True,
        help_text="URL-safe identifier used by the API.",
    )

    description = models.TextField(
        blank=True,
        null=True,
        help_text="Optional longer description of the category.",
    )

    is_active = models.BooleanField(
        default=True,
        help_text="Inactive categories cannot be assigned to new businesses.",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Business Category"
        verbose_name_plural = "Business Categories"
        ordering = ("name",)
        indexes = (
            GinIndex(
                OpClass(Upper("name"), name="gin_trgm_ops"),
                name="biz_cat_name_trgm_idx",
            ),
        )

    def __str__(self):
        return self.name


# ============================================================
# BUSINESSES MODEL
# ============================================================

class Businesses(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="businesses",
        help_text="The account that owns this business.",
    )

    name = models.CharField(
        max_length=200,
        help_text="Public business name.",
    )

    description = models.TextField(
        default="",
        blank=True,
    )

    category = models.ForeignKey(
        BusinessCategory,
        on_delete=models.PROTECT,
        related_name="businesses",
        help_text="Which category this business belongs to.",
    )

    location = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text="Free-form location (e.g. Nairobi, Kenya).",
    )

    address = models.TextField(
        blank=True,
        null=True,
        help_text="Detailed postal / street address.",
    )

    phone_number = models.CharField(
        max_length=20,
        blank=True,
        null=True,
    )

    email = models.EmailField(
        max_length=254,
        blank=True,
        null=True,
    )

    website = models.CharField(
        max_length=255,
        blank=True,
        null=True,
    )

    logo_url = models.URLField(
        max_length=500,
        blank=True,
        null=True,
        help_text="Cloudinary business logo URL.",
    )

    logo_public_id = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text="Cloudinary public ID for the business logo.",
    )

    VERIFICATION_CHOICES = (
        ("pending",   "Pending"),
        ("verified",  "Verified"),
        ("rejected",  "Rejected"),
    )

    verification_status = models.CharField(
        max_length=30,
        choices=VERIFICATION_CHOICES,
        default="pending",
        help_text="Verification state of the business.",
    )

    STATUS_CHOICES = (
        ("active",    "Active"),
        ("paused",    "Paused"),
        ("draft",     "Draft"),
        ("closed",    "Closed"),
        ("suspended", "Suspended"),
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default="active",
        help_text="Current lifecycle state of the business.",
    )

    likes_count = models.PositiveIntegerField(
        default=0,
        help_text="Cached number of likes across this business's content.",
    )

    follows_count = models.PositiveIntegerField(
        default=0,
        help_text="Cached number of users following this business.",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Business"
        verbose_name_plural = "Businesses"
        ordering = ("-created_at",)
        indexes = (
            models.Index(fields=("owner",)),
            models.Index(fields=("category",)),
            models.Index(fields=("status",)),
            models.Index(fields=("verification_status",)),
            GinIndex(
                OpClass(Upper("name"), name="gin_trgm_ops"),
                name="biz_name_trgm_idx",
            ),
            GinIndex(
                OpClass(Upper("description"), name="gin_trgm_ops"),
                name="biz_desc_trgm_idx",
            ),
            GinIndex(
                OpClass(Upper("location"), name="gin_trgm_ops"),
                name="biz_location_trgm_idx",
            ),
        )

    def __str__(self):
        return self.name

    @property
    def is_active(self):
        return self.status == "active"

    @property
    def is_paused(self):
        return self.status == "paused"

    @property
    def is_closed(self):
        return self.status == "closed"

    @property
    def is_suspended(self):
        return self.status == "suspended"

    @property
    def is_verified(self):
        return self.verification_status == "verified"

    @property
    def is_pending_verification(self):
        return self.verification_status == "pending"

    @property
    def has_logo(self):
        return bool(self.logo_url)

    @property
    def status_display(self):
        return self.get_status_display()

    @property
    def verification_status_display(self):
        return self.get_verification_status_display()