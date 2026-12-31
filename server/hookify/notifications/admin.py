# notifications/admin.py

from django.contrib import admin
from django.utils import timezone

from .models import Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "recipient",
        "verb",
        "actor_business",
        "target_business",
        "is_read",
        "created_at",
    )
    list_filter = ("verb", "is_read", "created_at")
    search_fields = (
        "message",
        "recipient__email",
        "recipient__first_name",
        "recipient__last_name",
    )
    readonly_fields = ("id", "created_at", "read_at")
    ordering = ("-created_at",)
    list_select_related = ("recipient", "actor_business", "target_business")
    autocomplete_fields = ("recipient", "actor_business", "target_business")
    list_per_page = 50

    actions = ("mark_selected_read", "mark_selected_unread")

    @admin.action(description="Mark selected notifications as read")
    def mark_selected_read(self, request, queryset):
        queryset.update(is_read=True, read_at=timezone.now())

    @admin.action(description="Mark selected notifications as unread")
    def mark_selected_unread(self, request, queryset):
        queryset.update(is_read=False, read_at=None)