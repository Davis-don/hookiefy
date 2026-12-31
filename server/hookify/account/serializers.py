import re

from django.contrib.auth.password_validation import validate_password
from django.db import transaction

from rest_framework import serializers

from .models import Accounts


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
    "gmial.com": "gmail.com",
    "gmai.com": "gmail.com",
    "gmail.co": "gmail.com",
    "gmail.cm": "gmail.com",
    "gmail.con": "gmail.com",
    "gmailcom": "gmail.com",
    "gnail.com": "gmail.com",
    "gmaill.com": "gmail.com",
    "gmail.comm": "gmail.com",
    "yaho.com": "yahoo.com",
    "yahooo.com": "yahoo.com",
    "yahoo.co": "yahoo.com",
    "yahoo.con": "yahoo.com",
    "yhaoo.com": "yahoo.com",
    "hotmial.com": "hotmail.com",
    "hotmai.com": "hotmail.com",
    "hotmail.co": "hotmail.com",
    "hotmail.con": "hotmail.com",
    "homail.com": "hotmail.com",
    "outlok.com": "outlook.com",
    "outloo.com": "outlook.com",
    "outlook.co": "outlook.com",
    "outlook.con": "outlook.com",
    "outllok.com": "outlook.com",
    "iclod.com": "icloud.com",
    "icloud.co": "icloud.com",
    "icoud.com": "icloud.com",
    "protonmai.com": "protonmail.com",
    "protonmal.com": "protonmail.com",
    "yandex.co": "yandex.com",
    "yandex.con": "yandex.com",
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
        raise serializers.ValidationError(
            "Enter a valid email address."
        )

    if len(value) > 254:
        raise serializers.ValidationError(
            "Email address is too long."
        )

    local, _, domain = value.rpartition("@")

    if not local or not domain:
        raise serializers.ValidationError(
            "Enter a valid email address."
        )

    if len(local) > 64:
        raise serializers.ValidationError(
            "The part before @ cannot exceed 64 characters."
        )

    if "." not in domain:
        raise serializers.ValidationError(
            "Enter a valid email address."
        )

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
    """
    Returns a list of error messages (empty list = valid).
    Collects ALL failures so the user sees every rule at once.
    """
    errors = []

    if not value:
        errors.append("Password is required.")
        return errors

    if len(value) < 8:
        errors.append(
            "Password must be at least 8 characters long."
        )

    if not PASSWORD_UPPER_RE.search(value):
        errors.append(
            "Password must contain at least one uppercase letter (A-Z)."
        )

    if not PASSWORD_LOWER_RE.search(value):
        errors.append(
            "Password must contain at least one lowercase letter (a-z)."
        )

    if not PASSWORD_DIGIT_RE.search(value):
        errors.append(
            "Password must contain at least one number (0-9)."
        )

    if not PASSWORD_SPECIAL_RE.search(value):
        errors.append(
            "Password must contain at least one special character "
            "(e.g. ! @ # $ % ^ & *)."
        )

    try:
        validate_password(value, user=user)
    except Exception as exc:
        errors.append(str(exc))

    return errors


# ============================================================
# USER SERIALIZER — READ
# ============================================================

class UserSerializer(serializers.ModelSerializer):
    """
    Read-only serializer for returning user information.

    Combines Accounts and essential UserProfile fields
    into one response.
    """

    full_name = serializers.ReadOnlyField()

    # --------------------------------------------------------
    # USER PROFILE FIELDS
    # --------------------------------------------------------

    role = serializers.CharField(
        source="profile.role",
        read_only=True,
    )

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
            # Identity
            "id",
            "email",
            "first_name",
            "last_name",
            "full_name",

            # UserProfile
            "role",
            "auth_provider",
            "is_google_user",

            # Account metadata
            "is_active",
            "date_joined",
            "last_login",
        )

        read_only_fields = fields


# ============================================================
# CREATE USER
# ============================================================

class CreateNewUserSerializer(serializers.ModelSerializer):
    """
    Creates a new individual user account.

    Required client fields:
        - first_name
        - last_name
        - email
        - password
        - password2

    Server-controlled fields:
        - role
        - is_active
        - is_staff
        - is_superuser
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

    class Meta:
        model = Accounts

        fields = (
            "email",
            "password",
            "password2",
            "first_name",
            "last_name",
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

    # --------------------------------------------------------
    # FIELD VALIDATION
    # --------------------------------------------------------

    def validate_email(self, value):
        value = validate_email_address(value)

        if Accounts.objects.filter(
            email__iexact=value
        ).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def validate_password(self, value):
        errors = validate_strong_password(
            value,
            user=None,
        )
        if errors:
            raise serializers.ValidationError(errors)
        return value

    def validate_first_name(self, value):
        return value.strip()

    def validate_last_name(self, value):
        return value.strip()

    # --------------------------------------------------------
    # OBJECT VALIDATION
    # --------------------------------------------------------

    def validate(self, attrs):
        password = attrs.get("password")
        password2 = attrs.get("password2")

        if password != password2:
            raise serializers.ValidationError(
                {
                    "password2": (
                        "Passwords do not match. "
                        "Please re-enter both passwords."
                    )
                }
            )

        return attrs

    # --------------------------------------------------------
    # CREATE ACCOUNT
    # --------------------------------------------------------

    def create(self, validated_data):
        """
        Create the Accounts record.

        The post_save signal in models.py automatically
        creates the corresponding UserProfile.
        """

        password = validated_data.pop("password")
        validated_data.pop("password2")

        with transaction.atomic():
            user = Accounts.objects.create_user(
                password=password,
                **validated_data,
            )

        return user


# ============================================================
# UPDATE — GENERAL ACCOUNT DETAILS
# ============================================================

class UpdateUserSerializer(serializers.ModelSerializer):
    """
    Updates the authenticated user's basic account details.

    Editable:
        - email
        - first_name
        - last_name

    Business and professional information are managed
    through their respective models.
    """

    class Meta:
        model = Accounts

        fields = (
            "email",
            "first_name",
            "last_name",
        )

    # --------------------------------------------------------
    # FIELD VALIDATION
    # --------------------------------------------------------

    def validate_email(self, value):
        value = validate_email_address(value)

        user = self.instance

        if Accounts.objects.filter(
            email__iexact=value
        ).exclude(
            pk=user.pk
        ).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def validate_first_name(self, value):
        value = (value or "").strip()

        if not value:
            raise serializers.ValidationError(
                "First name is required."
            )

        if len(value) > 80:
            raise serializers.ValidationError(
                "First name cannot exceed 80 characters."
            )

        return value

    def validate_last_name(self, value):
        value = (value or "").strip()

        if not value:
            raise serializers.ValidationError(
                "Last name is required."
            )

        if len(value) > 80:
            raise serializers.ValidationError(
                "Last name cannot exceed 80 characters."
            )

        return value


# ============================================================
# UPDATE PASSWORD
# ============================================================

class UpdatePasswordSerializer(serializers.Serializer):
    """
    Changes the authenticated user's password.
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

    # --------------------------------------------------------
    # VALIDATE CURRENT PASSWORD
    # --------------------------------------------------------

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

    # --------------------------------------------------------
    # VALIDATE NEW PASSWORD
    # --------------------------------------------------------

    def validate_new_password(self, value):
        errors = validate_strong_password(
            value,
            user=self.context["request"].user,
        )
        if errors:
            raise serializers.ValidationError(errors)
        return value

    # --------------------------------------------------------
    # VALIDATE PASSWORD CONFIRMATION
    # --------------------------------------------------------

    def validate(self, attrs):
        new_password = attrs.get("new_password")
        new_password2 = attrs.get("new_password2")

        if new_password != new_password2:
            raise serializers.ValidationError(
                {
                    "new_password2": (
                        "Passwords do not match. "
                        "Please re-enter both passwords."
                    )
                }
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

    # --------------------------------------------------------
    # SAVE NEW PASSWORD
    # --------------------------------------------------------

    def save(self, **kwargs):
        user = self.context["request"].user

        user.set_password(
            self.validated_data["new_password"]
        )

        user.save(update_fields=["password"])

        return user


# ============================================================
# LOGIN RESPONSE — INCLUDES FEED_PREPARED FLAG
# ============================================================

class LoginResponseSerializer(serializers.Serializer):
    """
    Shape of the login response.

    feed_prepared is True when the user has at least one
    UserInterest row (i.e. has picked categories for their feed).
    """

    access = serializers.CharField(read_only=True)

    refresh = serializers.CharField(read_only=True)

    user = UserSerializer(read_only=True)

    feed_prepared = serializers.BooleanField(read_only=True)