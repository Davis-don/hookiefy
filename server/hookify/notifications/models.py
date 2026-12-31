# notifications/models.py

import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone


class Notification(models.Model):
    """In-app notification for a user."""

    VERB_CHOICES = (
        ("connection_request", "Connection request"),
        ("connection_accepted", "Connection accepted"),
        ("connection_rejected", "Connection rejected"),
        ("connection_ignored", "Connection ignored"),
        ("connection_removed", "Connection removed"),
        ("message", "Message"),
        ("system", "System"),
    )

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
        help_text="User who receives this notification.",
    )

    actor_business = models.ForeignKey(
        "businesses.Businesses",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications_sent",
        help_text="Business that performed the action.",
    )

    target_business = models.ForeignKey(
        "businesses.Businesses",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications_received",
        help_text="Business the action was about.",
    )

    verb = models.CharField(
        max_length=50,
        choices=VERB_CHOICES,
        default="system",
    )

    message = models.TextField(blank=True, default="")

    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Notification"
        verbose_name_plural = "Notifications"
        ordering = ("-created_at",)
        indexes = (
            models.Index(fields=("recipient", "is_read")),
            models.Index(fields=("recipient", "-created_at")),
        )

    def __str__(self):
        return f"{self.recipient} · {self.verb}"

    def mark_read(self):
        if not self.is_read:
            self.is_read = True
            self.read_at = timezone.now()
            self.save(update_fields=("is_read", "read_at"))