# account/serializers.py

import re

from django.contrib.auth.password_validation import validate_password
from django.db import transaction

from rest_framework import serializers

from .models import Accounts, UserProfile


# ============================================================
# KENYAN PHONE VALIDATION
# ============================================================

KENYAN_PHONE_RE = re.compile(r"^\+254[71]\d{8}$")


def validate_kenyan_phone(value):
    if value is None:
        return value

    value = re.sub(r"[\s\-()]", "", value)

    if value == "":
        return None

    value = re.sub(r"^\+2540", "+254", value)

    if not KENYAN_PHONE_RE.match(value):
        raise serializers.ValidationError(
            "Enter a valid Kenyan phone number: "
            "+2547XXXXXXXX or +2541XXXXXXXX."
        )

    return value


# ============================================================
# EMAIL VALIDATION
# ============================================================

EMAIL_SHAPE_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")

COMMON_TLDS = {
    "com", "org", "net", "edu", "gov", "mil", "int", "info", "biz",
    "io", "co", "app", "dev", "ai", "me", "tv", "xyz", "online",
    "site", "store", "tech", "cloud", "email", "pro", "name",
    "ke", "tz", "ug", "rw", "bi", "et", "so", "ss", "sd", "eg",
    "za", "ng", "gh", "zm", "zw", "mw", "mz", "na", "bw",
    "uk", "us", "ca", "au", "nz", "de", "fr", "es", "it", "nl",
    "be", "ch", "at", "se", "no", "dk", "fi", "ie", "pt", "gr",
    "pl", "cz", "ro", "hu", "ru", "ua", "tr", "il", "ae", "sa",
    "in", "pk", "bd", "lk", "np", "cn", "jp", "kr", "sg", "my",
    "id", "ph", "th", "vn", "hk", "tw",
}

EMAIL_TYPO_DOMAINS = {
    "gmial.com":  "gmail.com",
    "gmai.com":   "gmail.com",
    "gmail.co":   "gmail.com",
    "gmail.cm":   "gmail.com",
    "gmail.con":  "gmail.com",
    "gmailcom":   "gmail.com",
    "gnail.com":  "gmail.com",
    "gmaill.com": "gmail.com",
    "gmail.comm": "gmail.com",
    "yaho.com":   "yahoo.com",
    "yahooo.com": "yahoo.com",
    "yahoo.co":   "yahoo.com",
    "yahoo.con":  "yahoo.com",
    "yhaoo.com":  "yahoo.com",
    "hotmial.com": "hotmail.com",
    "hotmai.com":  "hotmail.com",
    "hotmail.co":  "hotmail.com",
    "hotmail.con": "hotmail.com",
    "homail.com":  "hotmail.com",
    "outlok.com":  "outlook.com",
    "outloo.com":  "outlook.com",
    "outlook.co":  "outlook.com",
    "outlook.con": "outlook.com",
    "outllok.com": "outlook.com",
    "iclod.com":   "icloud.com",
    "icloud.co":   "icloud.com",
    "icoud.com":   "icloud.com",
    "protonmai.com": "protonmail.com",
    "protonmal.com": "protonmail.com",
    "yandex.co":   "yandex.com",
    "yandex.con":  "yandex.com",
}

DISPOSABLE_DOMAINS = {
    "mailinator.com",
    "10minutemail.com",
    "tempmail.com",
    "temp-mail.org",
    "guerrillamail.com",
    "sharklasers.com",
    "throwawaymail.com",
    "yopmail.com",
    "trashmail.com",
    "getnada.com",
    "dispostable.com",
    "fakeinbox.com",
}


def validate_email_address(value):
    if value is None:
        return value

    value = value.strip().lower()

    if value == "":
        return value

    if not EMAIL_SHAPE_RE.match(value):
        raise serializers.ValidationError("Enter a valid email address.")

    if len(value) > 254:
        raise serializers.ValidationError("Email address is too long.")

    local, _, domain = value.rpartition("@")

    if not local or not domain:
        raise serializers.ValidationError("Enter a valid email address.")

    if len(local) > 64:
        raise serializers.ValidationError(
            "The part before @ cannot exceed 64 characters."
        )

    if "." not in domain:
        raise serializers.ValidationError("Enter a valid email address.")

    tld = domain.rsplit(".", 1)[-1]

    if tld not in COMMON_TLDS:
        raise serializers.ValidationError(
            f"'.{tld}' is not a recognised email domain ending."
        )

    if domain in EMAIL_TYPO_DOMAINS:
        suggestion = EMAIL_TYPO_DOMAINS[domain]
        raise serializers.ValidationError(
            f"Did you mean {local}@{suggestion}?"
        )

    if domain in DISPOSABLE_DOMAINS:
        raise serializers.ValidationError(
            "Disposable email addresses are not allowed."
        )

    return value


# ============================================================
# PASSWORD VALIDATION
# ============================================================

PASSWORD_UPPER_RE = re.compile(r"[A-Z]")
PASSWORD_LOWER_RE = re.compile(r"[a-z]")
PASSWORD_DIGIT_RE = re.compile(r"\d")
PASSWORD_SPECIAL_RE = re.compile(r"[^A-Za-z0-9]")


def validate_strong_password(value, user=None):
    if not value:
        raise serializers.ValidationError("Password is required.")

    if len(value) < 8:
        raise serializers.ValidationError(
            "Password must be at least 8 characters long."
        )

    if not PASSWORD_UPPER_RE.search(value):
        raise serializers.ValidationError(
            "Password must contain at least one uppercase letter."
        )

    if not PASSWORD_LOWER_RE.search(value):
        raise serializers.ValidationError(
            "Password must contain at least one lowercase letter."
        )

    if not PASSWORD_DIGIT_RE.search(value):
        raise serializers.ValidationError(
            "Password must contain at least one number."
        )

    if not PASSWORD_SPECIAL_RE.search(value):
        raise serializers.ValidationError(
            "Password must contain at least one special character "
            "(e.g. ! @ # $ % ^ & *)."
        )

    validate_password(value, user=user)

    return value


# ============================================================
# USER SERIALIZER — READ
# ============================================================

class UserSerializer(serializers.ModelSerializer):
    """
    Read-only serializer for returning user information.

    Merges Accounts + UserProfile fields into one flat object.
    """

    full_name = serializers.ReadOnlyField()

    # ── From profile ──────────────────────────────────────────
    role = serializers.CharField(
        source="profile.role",
        read_only=True,
    )
    phone_number = serializers.CharField(
        source="profile.phone_number",
        read_only=True,
    )
    bio = serializers.CharField(
        source="profile.bio",
        read_only=True,
    )
    location = serializers.CharField(
        source="profile.location",
        read_only=True,
    )
    profile_image_url = serializers.URLField(
        source="profile.profile_image_url",
        read_only=True,
    )
    profile_image_public_id = serializers.CharField(
        source="profile.profile_image_public_id",
        read_only=True,
    )

    # ── Google identity (from UserProfile) ────────────────────
    auth_provider = serializers.CharField(
        source="profile.auth_provider",
        read_only=True,
    )
    is_google_user = serializers.BooleanField(
        source="profile.is_google_user",
        read_only=True,
    )

    class Meta:
        model = Accounts

        fields = (
            # identity (from Accounts)
            "id",
            "email",
            "first_name",
            "last_name",
            "full_name",

            # profile (from UserProfile)
            "role",
            "phone_number",
            "bio",
            "location",
            "profile_image_url",
            "profile_image_public_id",
            "auth_provider",
            "is_google_user",

            # account meta (from Accounts)
            "is_active",
            "date_joined",
            "last_login",
        )

        read_only_fields = fields


# ============================================================
# CREATE USER  —  password + password2 both required
# ============================================================

class CreateNewUserSerializer(serializers.ModelSerializer):
    """
    Serializer used when creating a user account.

    The client provides:
        - first_name, last_name, email
        - password    (required)
        - password2   (required)  ← confirm-password
        - phone_number (optional)

    Server-controlled (client can never set these):
        - role          → "user" via post_save signal
        - is_active     → True
        - is_staff      → False
        - is_superuser  → False
    """

    password = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
        error_messages={
            "required": "Password is required.",
            "blank": "Password is required.",
        },
    )

    password2 = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
        error_messages={
            "required": "Please confirm your password.",
            "blank": "Please confirm your password.",
        },
    )

    phone_number = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )

    class Meta:
        model = Accounts

        fields = (
            "email",
            "password",
            "password2",
            "first_name",
            "last_name",
            "phone_number",
        )

        extra_kwargs = {
            "first_name": {
                "required": True,
                "allow_blank": False,
                "error_messages": {
                    "required": "First name is required.",
                    "blank": "First name is required.",
                },
            },
            "last_name": {
                "required": True,
                "allow_blank": False,
                "error_messages": {
                    "required": "Last name is required.",
                    "blank": "Last name is required.",
                },
            },
            "email": {
                "required": True,
                "allow_blank": False,
                "error_messages": {
                    "required": "Email is required.",
                    "blank": "Email is required.",
                },
            },
        }

    # ── Field-level validation ────────────────────────────────

    def validate_email(self, value):
        value = validate_email_address(value)

        if Accounts.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def validate_password(self, value):
        """Validate strength of the password field itself."""
        return validate_strong_password(value, user=None)

    def validate_phone_number(self, value):
        if value in (None, ""):
            return None
        return validate_kenyan_phone(value)

    # ── Object-level validation ───────────────────────────────

    def validate(self, attrs):
        """
        Confirm that password and password2 match.

        Runs AFTER field-level validators, so password strength
        has already been checked.
        """
        password = attrs.get("password")
        password2 = attrs.get("password2")

        if password != password2:
            raise serializers.ValidationError(
                {"password2": "Passwords do not match."}
            )

        return attrs

    # ── Create ────────────────────────────────────────────────

    def create(self, validated_data):
        """
        Create the Accounts row and set the phone number on the
        auto-created UserProfile.

        `password2` is removed before creating — it is not a
        database field.
        """
        password = validated_data.pop("password")
        validated_data.pop("password2")  # already validated
        phone_number = validated_data.pop("phone_number", None)

        if phone_number in ("", None):
            phone_number = None

        with transaction.atomic():
            user = Accounts.objects.create_user(
                password=password,
                **validated_data,
            )

            # Signal already created the profile with role="user".
            # Attach the phone number if one was provided.
            if phone_number:
                UserProfile.objects.update_or_create(
                    user=user,
                    defaults={
                        "role": "user",
                        "phone_number": phone_number,
                    },
                )

        return user


# ============================================================
# UPDATE — GENERAL ACCOUNT DETAILS
# ============================================================

class UpdateUserSerializer(serializers.ModelSerializer):
    """
    Update the authenticated user's general details.

    Editable:
        - email, first_name, last_name       (Accounts)
        - phone_number, bio, location        (UserProfile)
    """

    phone_number = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )
    bio = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )
    location = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )

    class Meta:
        model = Accounts

        fields = (
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "bio",
            "location",
        )

    def validate_email(self, value):
        value = validate_email_address(value)

        user = self.instance

        if Accounts.objects.filter(email__iexact=value).exclude(
            pk=user.pk
        ).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def validate_first_name(self, value):
        value = (value or "").strip()
        if len(value) > 80:
            raise serializers.ValidationError(
                "First name cannot exceed 80 characters."
            )
        return value

    def validate_last_name(self, value):
        value = (value or "").strip()
        if len(value) > 80:
            raise serializers.ValidationError(
                "Last name cannot exceed 80 characters."
            )
        return value

    def validate_phone_number(self, value):
        if value in (None, ""):
            return None
        return validate_kenyan_phone(value)

    def update(self, instance, validated_data):
        phone_number = validated_data.pop("phone_number", "__missing__")
        bio = validated_data.pop("bio", "__missing__")
        location = validated_data.pop("location", "__missing__")

        # Update Accounts fields
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()

        # Update UserProfile fields
        profile, _ = UserProfile.objects.get_or_create(user=instance)

        if phone_number != "__missing__":
            profile.phone_number = phone_number
        if bio != "__missing__":
            profile.bio = bio
        if location != "__missing__":
            profile.location = location

        profile.save()

        return instance


# ============================================================
# UPDATE PASSWORD
# ============================================================

class UpdatePasswordSerializer(serializers.Serializer):
    """
    Change the authenticated user's password.
    """

    old_password = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
        error_messages={
            "required": "Current password is required.",
            "blank": "Current password is required.",
        },
    )

    new_password = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
        error_messages={
            "required": "New password is required.",
            "blank": "New password is required.",
        },
    )

    new_password2 = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
        error_messages={
            "required": "Please confirm the new password.",
            "blank": "Please confirm the new password.",
        },
    )

    def validate_old_password(self, value):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            raise serializers.ValidationError(
                "Authentication is required."
            )

        if not request.user.check_password(value):
            raise serializers.ValidationError(
                "Current password is incorrect."
            )

        return value

    def validate_new_password(self, value):
        """Validate strength of the new password."""
        return validate_strong_password(
            value,
            user=self.context["request"].user,
        )

    def validate(self, attrs):
        new_password = attrs.get("new_password")
        new_password2 = attrs.get("new_password2")

        if new_password != new_password2:
            raise serializers.ValidationError(
                {"new_password2": "Passwords do not match."}
            )

        if new_password == attrs.get("old_password"):
            raise serializers.ValidationError(
                {
                    "new_password": (
                        "New password must be different "
                        "from the current one."
                    )
                }
            )

        return attrs

    def save(self, **kwargs):
        user = self.context["request"].user
        user.set_password(self.validated_data["new_password"])
        user.save(update_fields=["password"])
        return user


# ============================================================
# LOGIN RESPONSE — includes feed_prepared flag
# ============================================================

class LoginResponseSerializer(serializers.Serializer):
    """
    Shape of the login response.

    `feed_prepared` is True when the user has at least one
    UserInterest row (i.e. has picked categories for their feed).
    """

    access = serializers.CharField(read_only=True)
    refresh = serializers.CharField(read_only=True)
    user = UserSerializer(read_only=True)
    feed_prepared = serializers.BooleanField(read_only=True)