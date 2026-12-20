# engagements/models.py

import uuid

from django.db import models


# ============================================================
# USER FOLLOW — individual user → business
# ============================================================

class UserFollow(models.Model):
    """
    A single individual user following a business.

    - `user`     : the authenticated individual (Accounts).
    - `business` : the business being followed (Businesses).
    - One follow per (user, business) pair (UniqueConstraint).
    - A user can follow many businesses.
    - A business can be followed by many users.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    user = models.ForeignKey(
        "account.Accounts",
        on_delete=models.CASCADE,
        related_name="follows",
        help_text="The individual user who is following the business.",
    )

    business = models.ForeignKey(
        "businesses.Businesses",
        on_delete=models.CASCADE,
        related_name="followers",
        help_text="The business being followed.",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="When the follow occurred.",
    )

    class Meta:
        verbose_name = "User Follow"
        verbose_name_plural = "User Follows"
        ordering = ("-created_at",)

        constraints = (
            models.UniqueConstraint(
                fields=("user", "business"),
                name="uniq_user_follows_business",
            ),
        )

        indexes = (
            models.Index(fields=("user",)),
            models.Index(fields=("business",)),
            models.Index(fields=("created_at",)),
            models.Index(fields=("user", "business")),
        )

    def __str__(self):
        return f"{self.user_id} → {self.business_id}"

    @property
    def is_recent(self):
        """True if the follow happened in the last 7 days."""
        from datetime import timedelta
        from django.utils import timezone

        return self.created_at >= timezone.now() - timedelta(days=7)