# userInterests/admin.py

from django.contrib import admin

from .models import UserInterest


@admin.register(UserInterest)
class UserInterestAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "category",
        "subcategory",
        "weight",
        "created_at",
    )

    list_filter = (
        "category",
        "subcategory",
        "weight",
        "created_at",
    )

    search_fields = (
        "user__email",
        "user__first_name",
        "user__last_name",
        "category__name",
        "subcategory__name",
    )

    autocomplete_fields = (
        "user",
        "category",
        "subcategory",
    )

    readonly_fields = (
        "id",
        "created_at",
    )

    ordering = ("-weight", "-created_at")

    list_per_page = 50

    fieldsets = (
        (
            "Interest",
            {
                "fields": (
                    "user",
                    "category",
                    "subcategory",
                    "weight",
                )
            },
        ),
        (
            "Meta",
            {
                "fields": ("id", "created_at"),
                "classes": ("collapse",),
            },
        ),
    )

    def save_model(self, request, obj, form, change):
        # Keep category aligned with subcategory's parent
        if obj.subcategory_id:
            obj.category_id = obj.subcategory.category_id
        super().save_model(request, obj, form, change)