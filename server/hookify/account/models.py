# account/models.py

import uuid

from django.contrib.auth.models import AbstractUser, UserManager
from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone


# ============================================================
# ACCOUNTS MANAGER
# ============================================================

class AccountsManager(UserManager):

    def create_user(self, email, password=None, **extra_fields):
        """
        Create and save a user using email instead of username.
        """

        if not email:
            raise ValueError("The Email field must be set")

        email = self.normalize_email(email)

        extra_fields.setdefault("id", uuid.uuid4())
        extra_fields.setdefault("date_joined", timezone.now())

        user = self.model(email=email, **extra_fields)

        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()

        user.save(using=self._db)

        return user

    def create_superuser(self, email, password=None, **extra_fields):
        """
        Create and save a superuser.
        """

        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")

        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(
            email=email,
            password=password,
            **extra_fields
        )


# ============================================================
# ACCOUNTS MODEL  —  matches `auth_user` exactly
# ============================================================

class Accounts(AbstractUser):
    """
    Authentication table — mirrors `auth_user`.

    No role, no profile fields, no personal info.
    Everything product-facing lives in UserProfile.
    """

    # --------------------------------------------------------
    # PRIMARY KEY  —  uuid [pk, default: gen_random_uuid()]
    # --------------------------------------------------------

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    # --------------------------------------------------------
    # REMOVE USERNAME  (login is via email)
    # --------------------------------------------------------

    username = None

    # --------------------------------------------------------
    # EMAIL  —  varchar(254) [not null, unique]
    # --------------------------------------------------------

    email = models.EmailField(
        max_length=254,
        unique=True,
        null=False,
        blank=False,
    )

    # --------------------------------------------------------
    # FIRST NAME  —  varchar(150) [not null]
    # --------------------------------------------------------

    first_name = models.CharField(
        max_length=150,
        null=False,
        blank=False,
    )

    # --------------------------------------------------------
    # LAST NAME  —  varchar(150) [not null]
    # --------------------------------------------------------

    last_name = models.CharField(
        max_length=150,
        null=False,
        blank=False,
    )

    # --------------------------------------------------------
    # PASSWORD  —  varchar(128) [not null]
    # --------------------------------------------------------

    password = models.CharField(
        max_length=128,
        null=False,
        blank=False,
    )

    # --------------------------------------------------------
    # LAST LOGIN  —  timestamp (nullable)
    # --------------------------------------------------------

    last_login = models.DateTimeField(
        null=True,
        blank=True,
    )

    # --------------------------------------------------------
    # IS SUPERUSER  —  boolean [not null, default: false]
    # --------------------------------------------------------

    is_superuser = models.BooleanField(
        default=False,
        null=False,
    )

    # --------------------------------------------------------
    # IS STAFF  —  boolean [not null, default: false]
    # --------------------------------------------------------

    is_staff = models.BooleanField(
        default=False,
        null=False,
    )

    # --------------------------------------------------------
    # IS ACTIVE  —  boolean [not null, default: true]
    # --------------------------------------------------------

    is_active = models.BooleanField(
        default=True,
        null=False,
    )

    # --------------------------------------------------------
    # DATE JOINED  —  timestamp [not null]
    # --------------------------------------------------------

    date_joined = models.DateTimeField(
        default=timezone.now,
        null=False,
        editable=False,
    )

    # --------------------------------------------------------
    # DJANGO AUTHENTICATION
    # --------------------------------------------------------

    USERNAME_FIELD = "email"

    REQUIRED_FIELDS = ["first_name", "last_name"]

    # --------------------------------------------------------
    # MANAGER
    # --------------------------------------------------------

    objects = AccountsManager()

    # --------------------------------------------------------
    # META
    # --------------------------------------------------------

    class Meta:
        db_table = "auth_user"

    # --------------------------------------------------------
    # STRING REPRESENTATION
    # --------------------------------------------------------

    def __str__(self):
        name = f"{self.first_name} {self.last_name}".strip()
        return f"{name} ({self.email})" if name else self.email

    # --------------------------------------------------------
    # HELPERS
    # --------------------------------------------------------

    @property
    def full_name(self):
        return (
            f"{self.first_name} {self.last_name}".strip()
            or self.email
        )


# ============================================================
# USER PROFILE  —  one-to-one extension of Accounts
# ============================================================

class UserProfile(models.Model):
    """
    Stores additional personal information for a user.

    One-to-one with Accounts. Holds the role, Google identity,
    and all product-facing personal data (bio, avatar, location,
    phone, etc.).

    Profile images are hosted on Cloudinary.
    """

    # --------------------------------------------------------
    # PRIMARY KEY  —  uuid [pk, default: gen_random_uuid()]
    # --------------------------------------------------------

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    # --------------------------------------------------------
    # USER  —  uuid [not null, unique]
    # One-to-one link back to auth_user.
    # --------------------------------------------------------

    user = models.OneToOneField(
        Accounts,
        on_delete=models.CASCADE,
        related_name="profile",
        null=False,
        blank=False,
    )

    # --------------------------------------------------------
    # ROLE  —  varchar(30) [not null, default: 'individual']
    # --------------------------------------------------------

    ROLE_CHOICES = (
        ("individual", "Individual"),
        ("business", "Business"),
        ("admin", "Admin"),
        ("superadmin", "Super Admin"),
    )

    role = models.CharField(
        max_length=30,
        choices=ROLE_CHOICES,
        default="individual",
        null=False,
        blank=False,
    )

    # --------------------------------------------------------
    # GOOGLE ACCOUNT
    # --------------------------------------------------------

    google_id = models.CharField(
        max_length=255,
        unique=True,
        blank=True,
        null=True,
        help_text="Unique Google account ID.",
    )

    # --------------------------------------------------------
    # AUTHENTICATION PROVIDER
    # --------------------------------------------------------

    AUTH_PROVIDER_CHOICES = (
        ("local", "Local"),
        ("google", "Google"),
    )

    auth_provider = models.CharField(
        max_length=20,
        choices=AUTH_PROVIDER_CHOICES,
        default="local",
        null=False,
        blank=False,
    )

    # --------------------------------------------------------
    # PHONE NUMBER  —  varchar(20)
    # --------------------------------------------------------

    phone_number = models.CharField(
        max_length=20,
        blank=True,
        null=True,
    )

    # --------------------------------------------------------
    # PROFILE IMAGE  —  varchar(500) (Cloudinary URL)
    # --------------------------------------------------------

    profile_image_url = models.URLField(
        max_length=500,
        blank=True,
        null=True,
        help_text="Cloudinary profile image URL.",
    )

    # --------------------------------------------------------
    # CLOUDINARY PUBLIC ID  —  varchar(255)
    # --------------------------------------------------------

    profile_image_public_id = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text="Cloudinary public ID for the profile image.",
    )

    # --------------------------------------------------------
    # BIO  —  text
    # --------------------------------------------------------

    bio = models.TextField(
        blank=True,
        null=True,
    )

    # --------------------------------------------------------
    # LOCATION  —  varchar(255)
    # --------------------------------------------------------

    location = models.CharField(
        max_length=255,
        blank=True,
        null=True,
    )

    # --------------------------------------------------------
    # TIMESTAMPS
    # --------------------------------------------------------

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    # --------------------------------------------------------
    # META
    # --------------------------------------------------------

    class Meta:
        db_table = "user_profiles"

    # --------------------------------------------------------
    # STRING REPRESENTATION
    # --------------------------------------------------------

    def __str__(self):
        return f"{self.user.full_name} — {self.role}"

    # --------------------------------------------------------
    # HELPERS
    # --------------------------------------------------------

    @property
    def has_profile_image(self):
        return bool(self.profile_image_url)

    @property
    def is_superadmin(self):
        """True if this profile has the superadmin role."""
        return self.role == "superadmin"

    @property
    def is_business(self):
        """True if this profile has the business role."""
        return self.role == "business"

    @property
    def is_individual(self):
        """True if this profile has the individual role."""
        return self.role == "individual"

    @property
    def is_google_user(self):
        """True if this account was created or linked through Google."""
        return self.auth_provider == "google"


# ============================================================
# AUTO-CREATE USER PROFILE  (post_save signal)
# ============================================================
#
# Every time a new Accounts row is inserted — from anywhere:
# API signup, Django admin, `createsuperuser`, shell scripts,
# fixtures, data migrations — a matching UserProfile row is
# created automatically with the right default role.
#
# Default role:
#   - "superadmin"  if the account is a Django superuser
#   - "individual"  otherwise
#
# Idempotent — get_or_create ensures no duplicate profiles
# even if a view also creates one explicitly.
# ============================================================

@receiver(post_save, sender=Accounts)
def create_user_profile(sender, instance, created, **kwargs):
    """
    Auto-create a UserProfile whenever a new Accounts row is inserted.
    """
    if not created:
        return

    # Superusers get the superadmin role by default;
    # everyone else starts as an individual.
    role = "superadmin" if instance.is_superuser else "individual"

    UserProfile.objects.get_or_create(
        user=instance,
        defaults={"role": role},
    )