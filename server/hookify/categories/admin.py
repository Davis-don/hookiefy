# categories/admin.py

from django.contrib import admin

from .models import Category, Subcategory


# ============================================================
# SUBCATEGORY INLINE (shown inside Category detail page)
# ============================================================

class SubcategoryInline(admin.TabularInline):
    model = Subcategory
    extra = 1
    fields = ("name", "slug", "description", "is_active")
    prepopulated_fields = {"slug": ("name",)}
    show_change_link = True
    ordering = ("name",)


# ============================================================
# CATEGORY ADMIN
# ============================================================

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "subcategories_count",
        "businesses_count",
        "is_active",
        "created_at",
    )
    list_display_links = ("name",)
    list_filter = ("is_active", "created_at")
    search_fields = ("name", "slug", "description")
    prepopulated_fields = {"slug": ("name",)}
    ordering = ("name",)
    readonly_fields = ("created_at", "updated_at")
    list_per_page = 50
    inlines = (SubcategoryInline,)

    fieldsets = (
        ("Category", {
            "fields": ("name", "slug", "description", "is_active"),
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )

    @admin.display(description="Subcategories")
    def subcategories_count(self, obj):
        return obj.subcategories.count()

    @admin.display(description="Businesses")
    def businesses_count(self, obj):
        return obj.businesses.count()


# ============================================================
# SUBCATEGORY ADMIN
# ============================================================

@admin.register(Subcategory)
class SubcategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "slug",
        "is_active",
        "created_at",
    )
    list_display_links = ("name",)
    list_filter = ("category", "is_active", "created_at")
    search_fields = ("name", "slug", "description", "category__name")
    prepopulated_fields = {"slug": ("name",)}
    autocomplete_fields = ("category",)
    ordering = ("category__name", "name")
    readonly_fields = ("created_at", "updated_at")
    list_per_page = 50
    list_select_related = ("category",)

    fieldsets = (
        ("Subcategory", {
            "fields": ("category", "name", "slug", "description", "is_active"),
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )