# userInterests/models.py

import uuid

from django.core.exceptions import ValidationError
from django.db import models

from categories.models import Category, Subcategory


class UserInterest(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    user = models.ForeignKey(
        "account.Accounts",
        on_delete=models.CASCADE,
        related_name="interests",
        null=False,
        blank=False,
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="interested_users",
        null=False,
        blank=False,
    )

    subcategory = models.ForeignKey(
        Subcategory,
        on_delete=models.CASCADE,
        related_name="interested_users",
        null=True,
        blank=True,
    )

    weight = models.PositiveSmallIntegerField(
        default=1,
        help_text="Relative importance of this interest (1 = default).",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "user_interests"
        constraints = [
            models.UniqueConstraint(
                fields=["user", "category", "subcategory"],
                name="uniq_user_interest_cat_sub",
            ),
            models.UniqueConstraint(
                fields=["user", "category"],
                condition=models.Q(subcategory__isnull=True),
                name="uniq_user_interest_cat_only",
            ),
        ]
        indexes = [
            models.Index(fields=["user"]),
            models.Index(fields=["category"]),
            models.Index(fields=["subcategory"]),
        ]
        ordering = ["-weight", "created_at"]

    def clean(self):
        if self.subcategory_id and self.category_id:
            if self.subcategory.category_id != self.category_id:
                raise ValidationError(
                    "Subcategory does not belong to the selected category."
                )

    def save(self, *args, **kwargs):
        # Auto-align category with subcategory's parent
        if self.subcategory_id:
            self.category_id = self.subcategory.category_id
        super().save(*args, **kwargs)

    def __str__(self):
        if self.subcategory_id:
            return f"{self.user} → {self.category.name} / {self.subcategory.name}"
        return f"{self.user} → {self.category.name}"

    @property
    def path(self):
        if self.subcategory_id:
            return f"{self.category.name} / {self.subcategory.name}"
        return self.category.name