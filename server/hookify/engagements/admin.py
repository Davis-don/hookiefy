# engagements/admin.py

from django.contrib import admin

from .models import UserFollow


@admin.register(UserFollow)
class UserFollowAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "business", "created_at")
    list_filter = ("created_at",)
    search_fields = (
        "user__email",
        "user__first_name",
        "user__last_name",
        "business__name",
        "id",
    )
    readonly_fields = ("id", "created_at")
    ordering = ("-created_at",)
    list_per_page = 25
    raw_id_fields = ("user", "business")
    date_hierarchy = "created_at"

    fieldsets = (
        ("Follow", {
            "fields": ("id", "user", "business"),
        }),
        ("Timestamps", {
            "fields": ("created_at",),
        }),
    )