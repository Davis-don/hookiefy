# businessConnections/models.py

import uuid

from django.db import models


# ============================================================
# BUSINESS CONNECTION
# ============================================================

class BusinessConnection(models.Model):
    """
    A connection request between two businesses.

    - `requester` initiates the connection.
    - `receiver`  accepts / rejects / blocks it.
    - Status flow: pending → accepted | rejected | blocked.
    - Unique constraint prevents duplicate (requester, receiver) pairs.
    - Check constraint prevents a business connecting to itself.
    """

    class Status(models.TextChoices):
        PENDING  = "pending",  "Pending"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"
        BLOCKED  = "blocked",  "Blocked"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    requester = models.ForeignKey(
        "businesses.Businesses",
        on_delete=models.CASCADE,
        related_name="sent_connections",
        help_text="The business that sent the connection request.",
    )

    receiver = models.ForeignKey(
        "businesses.Businesses",
        on_delete=models.CASCADE,
        related_name="received_connections",
        help_text="The business that received the connection request.",
    )

    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.PENDING,
        help_text="Current state of the connection request.",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Business Connection"
        verbose_name_plural = "Business Connections"
        ordering = ("-created_at",)
        constraints = (
            models.UniqueConstraint(
                fields=("requester", "receiver"),
                name="uniq_business_connection_pair",
            ),
            models.CheckConstraint(
                condition=~models.Q(requester=models.F("receiver")),
                name="biz_conn_no_self_connection",
            ),
        )
        indexes = (
            models.Index(fields=("requester",)),
            models.Index(fields=("receiver",)),
            models.Index(fields=("status",)),
            models.Index(fields=("requester", "receiver", "status")),
        )

    def __str__(self):
        return f"{self.requester_id} → {self.receiver_id} [{self.status}]"

    # ── Properties ─────────────────────────────────────────
    @property
    def is_pending(self):
        return self.status == self.Status.PENDING

    @property
    def is_accepted(self):
        return self.status == self.Status.ACCEPTED

    @property
    def is_rejected(self):
        return self.status == self.Status.REJECTED

    @property
    def is_blocked(self):
        return self.status == self.Status.BLOCKED

    @property
    def status_display(self):
        return self.get_status_display()


# ============================================================
# CONNECTION MESSAGES
# ============================================================

class ConnectionMessage(models.Model):
    """
    A single message sent inside a business connection thread.
    """

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    connection = models.ForeignKey(
        BusinessConnection,
        on_delete=models.CASCADE,
        related_name="messages",
        help_text="The connection this message belongs to.",
    )

    sender = models.ForeignKey(
        "businesses.Businesses",
        on_delete=models.CASCADE,
        related_name="sent_connection_messages",
        help_text="The business that sent this message.",
    )

    message = models.TextField(
        help_text="The content of the message.",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Connection Message"
        verbose_name_plural = "Connection Messages"
        ordering = ("created_at",)
        indexes = (
            models.Index(fields=("connection",)),
            models.Index(fields=("sender",)),
            models.Index(fields=("connection", "created_at")),
        )

    def __str__(self):
        return f"Message {self.id} in {self.connection_id}"