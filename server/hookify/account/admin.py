# account/admin.py

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Accounts, UserProfile


# ============================================================
# USER PROFILE  —  inline inside Accounts
# ============================================================

class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    verbose_name = "Profile"
    verbose_name_plural = "Profile"
    fk_name = "user"
    extra = 0
    max_num = 1

    fields = (
        "role",
        "auth_provider",
        "google_id",
        "phone_number",
        "bio",
        "location",
        "profile_image_url",
        "profile_image_public_id",
        "created_at",
        "updated_at",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )


# ============================================================
# ACCOUNTS ADMIN  —  ONLY ONE registration
# ============================================================

@admin.register(Accounts)
class AccountsAdmin(UserAdmin):
    model = Accounts

    # ── List view ─────────────────────────────────────────
    list_display = (
        "email",
        "first_name",
        "last_name",
        "get_role",            # ← role from profile
        "get_auth_provider",   # ← auth provider from profile
        "is_active",
        "is_staff",
        "is_superuser",
        "date_joined",
    )

    list_filter = (
        "is_active",
        "is_staff",
        "is_superuser",
        "profile__role",          # ← filter by profile role
        "profile__auth_provider", # ← filter by auth provider
    )

    search_fields = (
        "email",
        "first_name",
        "last_name",
        "profile__phone_number",
    )

    ordering = ("-date_joined",)

    # ── Read-only fields ──────────────────────────────────
    readonly_fields = (
        "id",
        "date_joined",
        "last_login",
    )

    # ── Detail page layout ────────────────────────────────
    fieldsets = (
        ("Identity", {
            "fields": (
                "id",
                "email",
                "first_name",
                "last_name",
            ),
        }),
        ("Authentication", {
            "fields": (
                "password",
                "is_active",
                "is_staff",
                "is_superuser",
            ),
        }),
        ("Important dates", {
            "fields": (
                "last_login",
                "date_joined",
            ),
            "classes": ("collapse",),
        }),
    )

    add_fieldsets = (
        ("New user", {
            "classes": ("wide",),
            "fields": (
                "email",
                "first_name",
                "last_name",
                "password1",
                "password2",
                "is_active",
                "is_staff",
            ),
        }),
    )

    # ── Inline profile ────────────────────────────────────
    inlines = (UserProfileInline,)

    # ── Query optimisation ────────────────────────────────
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related("profile")

    # ── Computed columns ──────────────────────────────────
    @admin.display(description="Role", ordering="profile__role")
    def get_role(self, obj):
        profile = getattr(obj, "profile", None)
        return profile.role if profile else "—"

    @admin.display(
        description="Auth",
        ordering="profile__auth_provider",
    )
    def get_auth_provider(self, obj):
        profile = getattr(obj, "profile", None)
        if not profile:
            return "—"
        return profile.get_auth_provider_display()

    # ── Auto-create profile on save ───────────────────────
    def save_model(self, request, obj, form, change):
        """
        Save the user, then ensure a UserProfile exists.
        """
        super().save_model(request, obj, form, change)
        UserProfile.objects.get_or_create(user=obj)

    # ── Auto-create profile on add (when form saves the inline) ──
    def save_related(self, request, form, formsets, change):
        """
        Save the user + inlines, then ensure a profile exists
        even if the inline didn't create one.
        """
        super().save_related(request, form, formsets, change)
        UserProfile.objects.get_or_create(user=form.instance)

    # ── Protect superusers from deletion ──────────────────
    def has_delete_permission(self, request, obj=None):
        if obj is not None and obj.is_superuser:
            return False
        return super().has_delete_permission(request, obj)


# ============================================================
# USER PROFILE  —  standalone admin (optional but useful)
# ============================================================

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "role",
        "auth_provider",
        "phone_number",
        "location",
        "created_at",
    )

    list_filter = (
        "role",
        "auth_provider",
    )

    search_fields = (
        "user__email",
        "user__first_name",
        "user__last_name",
        "phone_number",
        "location",
        "google_id",
    )

    ordering = ("-created_at",)

    list_select_related = ("user",)

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("User", {
            "fields": ("user",),
        }),
        ("Role & contact", {
            "fields": (
                "role",
                "phone_number",
                "location",
            ),
        }),
        ("Authentication", {
            "fields": (
                "auth_provider",
                "google_id",
            ),
            "description": (
                "auth_provider and google_id are normally set "
                "automatically by the Google sign-in flow. "
                "Only edit them manually if you're fixing a "
                "misconfigured account."
            ),
        }),
        ("Profile details", {
            "fields": (
                "bio",
                "profile_image_url",
                "profile_image_public_id",
            ),
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            ),
            "classes": ("collapse",),
        }),
    )