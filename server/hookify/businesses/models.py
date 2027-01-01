import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models


# ============================================================
# COUNTRY
# ============================================================

class Country(models.Model):
    """
    Standardized country reference data.

    Countries are created through fixtures or administrative
    management, not typed manually by business owners.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    name = models.CharField(
        max_length=100,
        unique=True,
    )

    iso2_code = models.CharField(
        max_length=2,
        unique=True,
        help_text="ISO 3166-1 alpha-2 country code, e.g. KE.",
    )

    iso3_code = models.CharField(
        max_length=3,
        unique=True,
        help_text="ISO 3166-1 alpha-3 country code, e.g. KEN.",
    )

    phone_code = models.CharField(
        max_length=10,
        blank=True,
        default="",
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Country"
        verbose_name_plural = "Countries"

    def __str__(self):
        return self.name


# ============================================================
# ADMINISTRATIVE AREA
# ============================================================

class AdministrativeArea(models.Model):
    """
    First-level administrative division of a country.

    Examples:
    - Kenya: Nairobi County, Nakuru County.
    - USA: California, Texas.
    - UK: England, Scotland.
    """

    AREA_TYPE_CHOICES = [
        ("county", "County"),
        ("state", "State"),
        ("province", "Province"),
        ("region", "Region"),
        ("territory", "Territory"),
        ("district", "District"),
        ("other", "Other"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    country = models.ForeignKey(
        Country,
        on_delete=models.PROTECT,
        related_name="administrative_areas",
    )

    name = models.CharField(max_length=150)

    code = models.CharField(
        max_length=20,
        blank=True,
        default="",
    )

    area_type = models.CharField(
        max_length=20,
        choices=AREA_TYPE_CHOICES,
        default="region",
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Administrative Area"
        verbose_name_plural = "Administrative Areas"

        constraints = [
            models.UniqueConstraint(
                fields=["country", "name"],
                name="unique_admin_area_per_country",
            ),
        ]

        indexes = [
            models.Index(fields=["country", "is_active"]),
        ]

    def __str__(self):
        return f"{self.name}, {self.country.name}"


# ============================================================
# LOCALITY — CITY / TOWN / VILLAGE
# ============================================================

class Locality(models.Model):
    """
    Standardized settlement or locality.

    Examples:
    - Nakuru
    - Nairobi
    - Naivasha
    - Ol Kalou
    """

    LOCALITY_TYPE_CHOICES = [
        ("city", "City"),
        ("town", "Town"),
        ("municipality", "Municipality"),
        ("village", "Village"),
        ("other", "Other"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    administrative_area = models.ForeignKey(
        AdministrativeArea,
        on_delete=models.PROTECT,
        related_name="localities",
    )

    name = models.CharField(max_length=150)

    locality_type = models.CharField(
        max_length=20,
        choices=LOCALITY_TYPE_CHOICES,
        default="town",
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Locality"
        verbose_name_plural = "Localities"

        constraints = [
            models.UniqueConstraint(
                fields=["administrative_area", "name"],
                name="unique_locality_per_admin_area",
            ),
        ]

        indexes = [
            models.Index(
                fields=["administrative_area", "is_active"],
            ),
        ]

    def __str__(self):
        return (
            f"{self.name}, "
            f"{self.administrative_area.name}"
        )

    @property
    def country(self):
        return self.administrative_area.country


# ============================================================
# BUSINESS
# ============================================================

class Businesses(models.Model):

    # --------------------------------------------------------
    # BUSINESS IDENTIFICATION
    # --------------------------------------------------------

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="businesses",
        help_text="Individual account that owns this business.",
    )

    name = models.CharField(
        max_length=80,
        help_text="Official or commonly used business name.",
    )

    description = models.TextField(
        max_length=750,
        help_text="Description of the business and its activities.",
    )

    # --------------------------------------------------------
    # BUSINESS CATEGORIES
    # --------------------------------------------------------

    categories = models.ManyToManyField(
        "categories.Category",
        related_name="businesses",
        blank=True,
        help_text=(
            "Select all categories that describe "
            "the business's activities."
        ),
    )

    # --------------------------------------------------------
    # BUSINESS OPERATION TYPE
    # --------------------------------------------------------

    BUSINESS_TYPE_CHOICES = [
        ("online", "Online"),
        ("physical", "Physical"),
        ("hybrid", "Hybrid"),
    ]

    business_type = models.CharField(
        max_length=20,
        choices=BUSINESS_TYPE_CHOICES,
        default="physical",
        help_text="How the business operates.",
    )

    # --------------------------------------------------------
    # BUSINESS LOCATION
    # --------------------------------------------------------

    country = models.ForeignKey(
        Country,
        on_delete=models.PROTECT,
        related_name="businesses",
    )

    administrative_area = models.ForeignKey(
        AdministrativeArea,
        on_delete=models.PROTECT,
        related_name="businesses",
        null=True,
        blank=True,
        help_text="County, state, province or region.",
    )

    locality = models.ForeignKey(
        Locality,
        on_delete=models.PROTECT,
        related_name="businesses",
        null=True,
        blank=True,
        help_text="Town, city or village.",
    )

    physical_address = models.CharField(
        max_length=255,
        blank=True,
        default="",
        help_text="Physical premises address, if applicable.",
    )

    # --------------------------------------------------------
    # SERVICE COVERAGE
    # --------------------------------------------------------

    serves_nationwide = models.BooleanField(
        default=False,
        help_text="Whether the business serves customers nationwide.",
    )

    service_areas = models.ManyToManyField(
        Locality,
        blank=True,
        related_name="businesses_serving_here",
        help_text=(
            "Towns and cities where the business "
            "provides services."
        ),
    )

    # --------------------------------------------------------
    # BUSINESS CONTACT
    # --------------------------------------------------------

    phone_number = models.CharField(
        max_length=16,
        blank=True,
        default="",
    )

    email = models.EmailField(
        max_length=254,
        blank=True,
        default="",
    )

    website = models.URLField(
        max_length=500,
        blank=True,
        default="",
    )

    # --------------------------------------------------------
    # BUSINESS BRANDING
    # --------------------------------------------------------

    logo_url = models.URLField(
        max_length=500,
        blank=True,
        default="",
    )

    logo_public_id = models.CharField(
        max_length=255,
        blank=True,
        default="",
    )

    cover_image_url = models.URLField(
        max_length=500,
        blank=True,
        default="",
    )

    cover_image_public_id = models.CharField(
        max_length=255,
        blank=True,
        default="",
    )

    # --------------------------------------------------------
    # VERIFICATION
    # --------------------------------------------------------

    VERIFICATION_CHOICES = [
        ("pending", "Pending"),
        ("verified", "Verified"),
        ("rejected", "Rejected"),
    ]

    verification_status = models.CharField(
        max_length=20,
        choices=VERIFICATION_CHOICES,
        default="pending",
    )

    # --------------------------------------------------------
    # BUSINESS LIFECYCLE
    # --------------------------------------------------------

    STATUS_CHOICES = [
        ("active", "Active"),
        ("paused", "Paused"),
        ("draft", "Draft"),
        ("closed", "Closed"),
        ("suspended", "Suspended"),
    ]

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="active",
    )

    # --------------------------------------------------------
    # TIMESTAMPS
    # --------------------------------------------------------

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    # --------------------------------------------------------
    # MODEL CONFIGURATION
    # --------------------------------------------------------

    class Meta:
        verbose_name = "Business"
        verbose_name_plural = "Businesses"

        ordering = ["-created_at"]

        indexes = [
            models.Index(fields=["owner"]),
            models.Index(fields=["business_type"]),
            models.Index(fields=["status"]),
            models.Index(fields=["verification_status"]),
            models.Index(fields=["country", "administrative_area"]),
            models.Index(fields=["administrative_area", "locality"]),
            models.Index(fields=["-created_at"]),
        ]

    # --------------------------------------------------------
    # VALIDATION
    # --------------------------------------------------------

    def clean(self):
        super().clean()

        errors = {}

        if (
            self.administrative_area_id
            and self.country_id
            and self.administrative_area.country_id != self.country_id
        ):
            errors["administrative_area"] = (
                "The selected administrative area "
                "does not belong to the selected country."
            )

        if self.locality_id:
            if not self.administrative_area_id:
                errors["locality"] = (
                    "Select an administrative area "
                    "before selecting a locality."
                )

            elif (
                self.locality.administrative_area_id
                != self.administrative_area_id
            ):
                errors["locality"] = (
                    "The selected locality does not belong "
                    "to the selected administrative area."
                )

        if self.business_type == "online" and self.physical_address:
            errors["physical_address"] = (
                "Online businesses should not have "
                "a physical premises address."
            )

        if errors:
            raise ValidationError(errors)

    def clean_categories(self):
        """
        Validate business category assignments.

        Call after the business has been saved and categories
        have been assigned.
        """

        if not self.pk:
            raise ValidationError(
                "Save the business before assigning categories."
            )

        if not self.categories.exists():
            raise ValidationError(
                "Select at least one business category."
            )

        inactive_categories = self.categories.filter(
            is_active=False
        )

        if inactive_categories.exists():
            raise ValidationError(
                "Inactive categories cannot be assigned to a business."
            )

    # --------------------------------------------------------
    # STRING REPRESENTATION
    # --------------------------------------------------------

    def __str__(self):
        return self.name

    # --------------------------------------------------------
    # STATUS HELPERS
    # --------------------------------------------------------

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
    def is_draft(self):
        return self.status == "draft"

    # --------------------------------------------------------
    # VERIFICATION HELPERS
    # --------------------------------------------------------

    @property
    def is_verified(self):
        return self.verification_status == "verified"

    @property
    def is_pending_verification(self):
        return self.verification_status == "pending"

    # --------------------------------------------------------
    # IMAGE HELPERS
    # --------------------------------------------------------

    @property
    def has_logo(self):
        return bool(self.logo_url)

    @property
    def has_cover_image(self):
        return bool(self.cover_image_url)

    # --------------------------------------------------------
    # LOCATION HELPERS
    # --------------------------------------------------------

    @property
    def full_location(self):
        parts = [
            self.locality.name if self.locality_id else "",
            (
                self.administrative_area.name
                if self.administrative_area_id
                else ""
            ),
            self.country.name if self.country_id else "",
        ]

        return ", ".join(
            part for part in parts if part
        )

    # --------------------------------------------------------
    # CATEGORY HELPERS
    # --------------------------------------------------------

    @property
    def category_names(self):
        return list(
            self.categories.values_list("name", flat=True)
        )

    # --------------------------------------------------------
    # DISPLAY HELPERS
    # --------------------------------------------------------

    @property
    def business_type_display(self):
        return self.get_business_type_display()

    @property
    def status_display(self):
        return self.get_status_display()

    @property
    def verification_status_display(self):
        return self.get_verification_status_display()