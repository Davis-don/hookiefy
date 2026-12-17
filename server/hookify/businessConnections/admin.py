from django.contrib import admin

from .models import BusinessConnection, ConnectionMessage


# ============================================================
# BUSINESS CONNECTION ADMIN
# ============================================================

@admin.register(BusinessConnection)
class BusinessConnectionAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "requester",
        "receiver",
        "status",
        "created_at",
        "updated_at",
    )
    list_filter = ("status", "created_at", "updated_at")
    search_fields = (
        "requester__name",
        "receiver__name",
        "id",
    )
    readonly_fields = ("id", "created_at", "updated_at")
    ordering = ("-created_at",)
    list_per_page = 25

    fieldsets = (
        ("Connection", {
            "fields": ("id", "requester", "receiver", "status"),
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at"),
        }),
    )


# ============================================================
# CONNECTION MESSAGE ADMIN
# ============================================================

@admin.register(ConnectionMessage)
class ConnectionMessageAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "connection",
        "sender",
        "short_message",
        "created_at",
    )
    list_filter = ("created_at",)
    search_fields = (
        "message",
        "sender__name",
        "connection__id",
        "id",
    )
    readonly_fields = ("id", "created_at")
    ordering = ("-created_at",)
    list_per_page = 25
    raw_id_fields = ("connection", "sender")

    fieldsets = (
        ("Message", {
            "fields": ("id", "connection", "sender", "message"),
        }),
        ("Timestamps", {
            "fields": ("created_at",),
        }),
    )

    @admin.display(description="Message")
    def short_message(self, obj):
        return obj.message[:50] + ("…" if len(obj.message) > 50 else "")