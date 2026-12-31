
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
# ACCOUNTS MODEL
# ============================================================

class Accounts(AbstractUser):
    """
    Authentication table.

    Handles user authentication and basic identity.
    Product-specific information is stored separately.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    username = None

    email = models.EmailField(
        max_length=254,
        unique=True,
        null=False,
        blank=False,
    )

    first_name = models.CharField(
        max_length=150,
        null=False,
        blank=False,
    )

    last_name = models.CharField(
        max_length=150,
        null=False,
        blank=False,
    )

    password = models.CharField(
        max_length=128,
        null=False,
        blank=False,
    )

    last_login = models.DateTimeField(
        null=True,
        blank=True,
    )

    is_superuser = models.BooleanField(
        default=False,
        null=False,
    )

    is_staff = models.BooleanField(
        default=False,
        null=False,
    )

    is_active = models.BooleanField(
        default=True,
        null=False,
    )

    date_joined = models.DateTimeField(
        default=timezone.now,
        null=False,
        editable=False,
    )

    USERNAME_FIELD = "email"

    REQUIRED_FIELDS = ["first_name", "last_name"]

    objects = AccountsManager()

    class Meta:
        db_table = "auth_user"

    def __str__(self):
        name = f"{self.first_name} {self.last_name}".strip()
        return f"{name} ({self.email})" if name else self.email

    @property
    def full_name(self):
        return (
            f"{self.first_name} {self.last_name}".strip()
            or self.email
        )


# ============================================================
# USER PROFILE — ONE-TO-ONE EXTENSION OF ACCOUNTS
# ============================================================

class UserProfile(models.Model):
    """
    Stores essential user profile and authentication metadata.

    One-to-one relationship with Accounts.

    Business information is managed separately through
    the Business model.
    """

    # --------------------------------------------------------
    # PRIMARY KEY
    # --------------------------------------------------------

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    # --------------------------------------------------------
    # USER RELATIONSHIP
    # --------------------------------------------------------

    user = models.OneToOneField(
        Accounts,
        on_delete=models.CASCADE,
        related_name="profile",
        null=False,
        blank=False,
    )

    # --------------------------------------------------------
    # SYSTEM ROLE
    # --------------------------------------------------------

    ROLE_CHOICES = (
        ("user", "User"),
        ("admin", "Admin"),
        ("superadmin", "Super Admin"),
    )

    role = models.CharField(
        max_length=30,
        choices=ROLE_CHOICES,
        default="user",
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
    # HELPER PROPERTIES
    # --------------------------------------------------------

    @property
    def is_superadmin(self):
        return self.role == "superadmin"

    @property
    def is_admin(self):
        return self.role == "admin"

    @property
    def is_user(self):
        return self.role == "user"

    @property
    def is_google_user(self):
        return self.auth_provider == "google"


# ============================================================
# AUTO-CREATE USER PROFILE
# ============================================================

@receiver(post_save, sender=Accounts)
def create_user_profile(sender, instance, created, **kwargs):
    """
    Automatically create a UserProfile whenever a new
    Accounts record is inserted.
    """

    if not created:
        return

    role = "superadmin" if instance.is_superuser else "user"

    UserProfile.objects.get_or_create(
        user=instance,
        defaults={"role": role},
    )
