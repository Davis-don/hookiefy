# businesses/admin.py

from django.contrib import admin

from .models import BusinessCategory, Businesses


# ============================================================
# BUSINESS CATEGORY ADMIN
# ============================================================

@admin.register(BusinessCategory)
class BusinessCategoryAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "businesses_count",
        "created_at",
    )

    list_display_links = ("name",)

    search_fields = ("name", "description")

    ordering = ("name",)
    readonly_fields = ("created_at",)
    list_per_page = 50

    fieldsets = (
        ("Category", {
            "fields": (
                "name",
                "description",
            ),
        }),
        ("Timestamps", {
            "fields": ("created_at",),
            "classes": ("collapse",),
        }),
    )

    @admin.display(description="Businesses")
    def businesses_count(self, obj):
        return obj.businesses.count()


# ============================================================
# BUSINESSES ADMIN
# ============================================================

@admin.register(Businesses)
class BusinessesAdmin(admin.ModelAdmin):

    # ── List view columns ─────────────────────────────────
    list_display = (
        "name",
        "category",
        "owner",
        "status",
        "verification_status",
        "location",
        "follows_count",           # ← the follower count
        "followers_actual",        # ← the actual computed count (for verification)
        "created_at",
    )

    list_display_links = ("name",)

    # ── Filters ───────────────────────────────────────────
    list_filter = (
        "status",
        "verification_status",
        "category",
        "created_at",
    )

    # ── Search ────────────────────────────────────────────
    search_fields = (
        "name",
        "description",
        "location",
        "address",
        "email",
        "phone_number",
        "website",
        "owner__email",
        "owner__first_name",
        "owner__last_name",
    )

    # ── Ordering & performance ────────────────────────────
    ordering = ("-created_at",)
    list_select_related = ("owner", "category")
    raw_id_fields = ("owner",)
    readonly_fields = ("created_at", "updated_at")
    list_per_page = 25

    # ── Detail page layout ────────────────────────────────
    fieldsets = (
        ("Owner", {
            "fields": ("owner",),
        }),
        ("Business", {
            "fields": (
                "name",
                "description",
                "category",
            ),
        }),
        ("Contact", {
            "fields": (
                "phone_number",
                "email",
                "website",
            ),
        }),
        ("Location", {
            "fields": (
                "location",
                "address",
            ),
        }),
        ("Logo", {
            "fields": (
                "logo_url",
                "logo_public_id",
            ),
            "classes": ("collapse",),
        }),
        ("Status", {
            "fields": (
                "status",
                "verification_status",
            ),
        }),
        ("Counters", {
            "fields": (
                "likes_count",
                "follows_count",
            ),
            "classes": ("collapse",),
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            ),
            "classes": ("collapse",),
        }),
    )

    # ── Bulk actions ──────────────────────────────────────
    actions = (
        "mark_as_active",
        "mark_as_paused",
        "mark_as_closed",
        "mark_as_suspended",
        "mark_as_pending_verification",
        "mark_as_verified",
        "mark_as_rejected",
    )

    # ── Status actions ────────────────────────────────────
    @admin.action(description="Set status → Active")
    def mark_as_active(self, request, queryset):
        updated = queryset.update(status="active")
        self.message_user(request, f"{updated} business(es) set to Active.")

    @admin.action(description="Set status → Paused")
    def mark_as_paused(self, request, queryset):
        updated = queryset.update(status="paused")
        self.message_user(request, f"{updated} business(es) set to Paused.")

    @admin.action(description="Set status → Closed")
    def mark_as_closed(self, request, queryset):
        updated = queryset.update(status="closed")
        self.message_user(request, f"{updated} business(es) set to Closed.")

    @admin.action(description="Set status → Suspended")
    def mark_as_suspended(self, request, queryset):
        updated = queryset.update(status="suspended")
        self.message_user(request, f"{updated} business(es) suspended.")

    # ── Verification actions ──────────────────────────────
    @admin.action(description="Verification → Pending")
    def mark_as_pending_verification(self, request, queryset):
        updated = queryset.update(verification_status="pending")
        self.message_user(
            request,
            f"{updated} business(es) set to Pending verification.",
        )

    @admin.action(description="Verification → Verified")
    def mark_as_verified(self, request, queryset):
        updated = queryset.update(verification_status="verified")
        self.message_user(
            request,
            f"{updated} business(es) marked as Verified.",
        )

    @admin.action(description="Verification → Rejected")
    def mark_as_rejected(self, request, queryset):
        updated = queryset.update(verification_status="rejected")
        self.message_user(
            request,
            f"{updated} business(es) marked as Rejected.",
        )

    # ── Followers count helpers ───────────────────────────
    @admin.display(description="Followers (stored)")
    def follows_count(self, obj):
        """
        The denormalized column on the Business row.
        Updated by engagements.services on every follow/unfollow.
        """
        return obj.follows_count

    @admin.display(description="Followers (actual)")
    def followers_actual(self, obj):
        """
        The real count — computed from UserFollow rows.
        Useful for spotting drift between the stored column and
        the actual number of follows.
        """
        actual = obj.followers.count()
        stored = obj.follows_count

        if actual == stored:
            return actual

        # Show the discrepancy so admins can spot drift
        return f"{actual} ⚠ (stored: {stored})"