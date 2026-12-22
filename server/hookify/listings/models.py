# listings/models.py

import uuid

from django.core.exceptions import ValidationError
from django.db import models


# ============================================================
# LISTING
# ============================================================

class Listing(models.Model):
    """
    A product or service offered by a business.

    One business can have many listings.

    A listing carries a top-level `category` (same as its business's
    category) and an optional `subcategory` that must belong to that
    category — enforced in `clean()`.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    business = models.ForeignKey(
        "businesses.Businesses",
        on_delete=models.CASCADE,
        related_name="listings",
        null=False,
        blank=False,
        help_text="The business that owns this listing.",
    )

    # ── Classification ────────────────────────────────────────

    category = models.ForeignKey(
        "categories.Category",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="listings",
        help_text="Category this listing belongs to. "
                  "Must match the owning business's category.",
    )

    subcategory = models.ForeignKey(
        "categories.Subcategory",
        on_delete=models.PROTECT,
        related_name="listings",
        null=True,
        blank=True,
        help_text="Optional subcategory under `category`.",
    )

    # ── Listing payload ───────────────────────────────────────

    title = models.CharField(max_length=200)

    description = models.TextField(blank=True, null=True)

    LISTING_TYPE_CHOICES = (
        ("product",  "Product"),
        ("service",  "Service"),
        ("rental",   "Rental"),
        ("property", "Property"),
        ("job",      "Job"),
        ("other",    "Other"),
    )

    listing_type = models.CharField(
        max_length=30,
        choices=LISTING_TYPE_CHOICES,
    )

    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Leave blank for 'contact for price'.",
    )

    currency = models.CharField(
        max_length=3,
        default="KES",
    )

    STATUS_CHOICES = (
        ("active",   "Active"),
        ("draft",    "Draft"),
        ("paused",   "Paused"),
        ("sold",     "Sold"),
        ("archived", "Archived"),
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default="active",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Listing"
        verbose_name_plural = "Listings"
        ordering = ("-created_at",)
        indexes = (
            models.Index(fields=("business",)),
            models.Index(fields=("category",)),
            models.Index(fields=("subcategory",)),
            models.Index(fields=("listing_type",)),
            models.Index(fields=("status",)),
            models.Index(fields=("status", "-created_at")),
        )

    def __str__(self):
        return self.title

    # ── Validation ────────────────────────────────────────────

    def clean(self):
        # 1. Subcategory must belong to the listing's category.
        if self.subcategory_id and self.category_id:
            if self.subcategory.category_id != self.category_id:
                raise ValidationError({
                    "subcategory": (
                        "This subcategory does not belong to the "
                        "selected category."
                    )
                })

        # 2. Listing's category must match its business's category.
        if self.business_id and self.category_id:
            if self.business.category_id != self.category_id:
                raise ValidationError({
                    "category": (
                        "Listing category must match the business category."
                    )
                })

    def save(self, *args, **kwargs):
        # Auto-inherit category from the business if not set.
        if self.business_id and not self.category_id:
            self.category_id = self.business.category_id

        self.full_clean()
        super().save(*args, **kwargs)

    # ── Properties ────────────────────────────────────────────

    @property
    def is_active(self):
        return self.status == "active"

    @property
    def is_draft(self):
        return self.status == "draft"

    @property
    def has_price(self):
        return self.price is not None

    @property
    def price_display(self):
        if self.price is None:
            return "Contact for price"
        return f"{self.currency} {self.price:,.2f}"


# ============================================================
# LISTING IMAGE
# ============================================================

class ListingImage(models.Model):
    """
    A single Cloudinary image attached to a listing.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    listing = models.ForeignKey(
        Listing,
        on_delete=models.CASCADE,
        related_name="images",
    )

    image_url = models.URLField(max_length=500)

    public_id = models.CharField(
        max_length=255,
        unique=True,
        help_text="Cloudinary public ID. Used for deletion.",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Listing Image"
        verbose_name_plural = "Listing Images"
        ordering = ("created_at",)
        indexes = (models.Index(fields=("listing",)),)

    def __str__(self):
        return f"Image for {self.listing.title}"


# ============================================================
# LISTING PROPERTY  (dynamic key/value pairs)
# ============================================================

class ListingProperty(models.Model):
    """
    A single name/value property attached to a listing.

    A listing can have any number of properties (e.g. "Color": "Red",
    "Size": "XL", "Material": "Cotton"). Order is controlled via
    `position` so the UI can present them consistently.

    Both `name` and `value` are nullable so existing listings (which
    have no properties at all) and quick-entry flows don't require
    the user to fill them in.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    listing = models.ForeignKey(
        Listing,
        on_delete=models.CASCADE,
        related_name="properties",
    )

    name = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text="Property label, e.g. 'Color', 'Size', 'Material'.",
    )

    value = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text="Property value, e.g. 'Red', 'XL', 'Cotton'.",
    )

    position = models.PositiveIntegerField(
        default=0,
        help_text="Order of the property within the listing.",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Listing Property"
        verbose_name_plural = "Listing Properties"
        ordering = ("position", "created_at")
        indexes = (
            models.Index(fields=("listing",)),
        )

    def __str__(self):
        if not self.name and not self.value:
            return f"Property #{self.pk}"
        return f"{self.name or '—'}: {self.value or '—'}"

    def save(self, *args, **kwargs):
        # Auto-assign the next position if none provided.
        if self.position is None and self.listing_id:
            last = (
                ListingProperty.objects
                .filter(listing_id=self.listing_id)
                .aggregate(models.Max("position"))
                .get("position__max")
            )
            self.position = (last or 0) + 1
        super().save(*args, **kwargs)