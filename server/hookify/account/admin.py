
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Accounts, UserProfile


# ============================================================
# USER PROFILE INLINE — INSIDE ACCOUNTS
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
        "created_at",
        "updated_at",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )


# ============================================================
# ACCOUNTS ADMIN
# ============================================================

@admin.register(Accounts)
class AccountsAdmin(UserAdmin):
    model = Accounts

    # --------------------------------------------------------
    # LIST VIEW
    # --------------------------------------------------------

    list_display = (
        "email",
        "first_name",
        "last_name",
        "get_role",
        "get_auth_provider",
        "is_active",
        "is_staff",
        "is_superuser",
        "date_joined",
    )

    list_filter = (
        "is_active",
        "is_staff",
        "is_superuser",
        "profile__role",
        "profile__auth_provider",
    )

    search_fields = (
        "email",
        "first_name",
        "last_name",
        "profile__google_id",
    )

    ordering = ("-date_joined",)

    # --------------------------------------------------------
    # READ-ONLY FIELDS
    # --------------------------------------------------------

    readonly_fields = (
        "id",
        "date_joined",
        "last_login",
    )

    # --------------------------------------------------------
    # DETAIL PAGE LAYOUT
    # --------------------------------------------------------

    fieldsets = (
        ("Identity", {
            "fields": (
                "id",
                "email",
                "first_name",
                "last_name",
            ),
        }),

        ("Authentication & Permissions", {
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

    # --------------------------------------------------------
    # ADD USER FORM
    # --------------------------------------------------------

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

    # --------------------------------------------------------
    # PROFILE INLINE
    # --------------------------------------------------------

    inlines = (UserProfileInline,)

    # --------------------------------------------------------
    # QUERY OPTIMIZATION
    # --------------------------------------------------------

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related("profile")

    # --------------------------------------------------------
    # COMPUTED COLUMNS
    # --------------------------------------------------------

    @admin.display(
        description="Role",
        ordering="profile__role",
    )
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

    # --------------------------------------------------------
    # ENSURE PROFILE EXISTS WHEN SAVING
    # --------------------------------------------------------

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)

        UserProfile.objects.get_or_create(
            user=obj,
            defaults={
                "role": (
                    "superadmin"
                    if obj.is_superuser
                    else "user"
                )
            },
        )

    def save_related(self, request, form, formsets, change):
        super().save_related(request, form, formsets, change)

        UserProfile.objects.get_or_create(
            user=form.instance,
            defaults={
                "role": (
                    "superadmin"
                    if form.instance.is_superuser
                    else "user"
                )
            },
        )

    # --------------------------------------------------------
    # PROTECT SUPERUSERS FROM DELETION
    # --------------------------------------------------------

    def has_delete_permission(self, request, obj=None):
        if obj is not None and obj.is_superuser:
            return False

        return super().has_delete_permission(request, obj)


# ============================================================
# USER PROFILE ADMIN
# ============================================================

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):

    # --------------------------------------------------------
    # LIST VIEW
    # --------------------------------------------------------

    list_display = (
        "user",
        "role",
        "auth_provider",
        "google_id",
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
        "google_id",
    )

    ordering = ("-created_at",)

    list_select_related = ("user",)

    # --------------------------------------------------------
    # READ-ONLY FIELDS
    # --------------------------------------------------------

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    # --------------------------------------------------------
    # DETAIL PAGE LAYOUT
    # --------------------------------------------------------

    fieldsets = (
        ("User", {
            "fields": (
                "user",
            ),
        }),

        ("Platform Role", {
            "fields": (
                "role",
            ),
        }),

        ("Authentication", {
            "fields": (
                "auth_provider",
                "google_id",
            ),
            "description": (
                "auth_provider and google_id are normally "
                "managed by the authentication system. "
                "Only edit them manually when necessary."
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
