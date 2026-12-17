# businessConnections/serializers.py

from django.db import transaction
from rest_framework import serializers

from businesses.models import Businesses
from .models import BusinessConnection, ConnectionMessage


# ============================================================
# BUSINESS CONNECTION — READ
# ============================================================

class BusinessConnectionSerializer(serializers.ModelSerializer):
    requester_name = serializers.CharField(source="requester.name", read_only=True)
    receiver_name  = serializers.CharField(source="receiver.name",  read_only=True)

    class Meta:
        model = BusinessConnection
        fields = (
            "id",
            "requester", "requester_name",
            "receiver",  "receiver_name",
            "status",
            "created_at", "updated_at",
        )
        read_only_fields = fields


# ============================================================
# BUSINESS CONNECTION — CREATE
# ============================================================

class BusinessConnectionCreateSerializer(serializers.ModelSerializer):
    receiver = serializers.PrimaryKeyRelatedField(
        queryset=Businesses.objects.all(),
        error_messages={
            "does_not_exist": "Receiver business not found.",
            "incorrect_type": "Receiver must be a valid UUID.",
        },
    )
    message = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=2000,
        help_text="Optional initial message sent with the connection request.",
    )

    class Meta:
        model = BusinessConnection
        fields = ("receiver", "message")

    def validate_receiver(self, receiver):
        requester = self.context["requester"]
        requester_business_ids = list(
            self.context["request"].user.businesses.values_list("id", flat=True)
        )

        if receiver.id in requester_business_ids:
            raise serializers.ValidationError(
                "You cannot send a connection request to your own business."
            )

        if BusinessConnection.objects.filter(
            requester=requester, receiver=receiver
        ).exists() or BusinessConnection.objects.filter(
            requester=receiver, receiver=requester
        ).exists():
            raise serializers.ValidationError(
                "A connection already exists between these businesses."
            )

        return receiver

    def validate_message(self, value):
        return (value or "").strip()

    @transaction.atomic
    def create(self, validated_data):
        requester = self.context["requester"]
        message_text = validated_data.pop("message", "") or ""

        connection = BusinessConnection.objects.create(
            requester=requester,
            receiver=validated_data["receiver"],
            status=BusinessConnection.Status.PENDING,
        )

        # Always create an initial message row so the thread is never empty.
        # If the caller didn't supply a note, use a sensible default.
        ConnectionMessage.objects.create(
            connection=connection,
            sender=requester,
            message=message_text or "Connection request sent.",
        )

        return connection


# ============================================================
# BUSINESS CONNECTION — UPDATE STATUS
# ============================================================

class BusinessConnectionUpdateSerializer(serializers.ModelSerializer):
    message = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=2000,
        help_text="Optional note attached to this status change.",
    )

    class Meta:
        model = BusinessConnection
        fields = ("status", "message")

    def validate_status(self, value):
        allowed = {
            BusinessConnection.Status.ACCEPTED,
            BusinessConnection.Status.REJECTED,
            BusinessConnection.Status.BLOCKED,
        }
        if value not in allowed:
            raise serializers.ValidationError(
                f"Status must be one of: {', '.join(sorted(allowed))}."
            )
        return value

    def validate_message(self, value):
        return (value or "").strip()

    @transaction.atomic
    def update(self, instance, validated_data):
        new_status = validated_data.get("status", instance.status)
        note = validated_data.get("message", "") or ""
        old_status = instance.status

        instance.status = new_status
        instance.save(update_fields=["status", "updated_at"])

        # Only log a message if the status actually changed.
        if new_status != old_status:
            # The actor is the receiver business (view already enforces this).
            actor = instance.receiver
            label = dict(BusinessConnection.Status.choices).get(
                new_status, new_status
            )
            default_text = f"Connection {label.lower()}."
            ConnectionMessage.objects.create(
                connection=instance,
                sender=actor,
                message=note or default_text,
            )

        return instance


# ============================================================
# CONNECTION MESSAGE — READ
# ============================================================

class ConnectionMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.name", read_only=True)

    class Meta:
        model = ConnectionMessage
        fields = (
            "id",
            "connection",
            "sender", "sender_name",
            "message",
            "created_at",
        )
        read_only_fields = (
            "id",
            "connection",
            "sender", "sender_name",
            "created_at",
        )


# ============================================================
# CONNECTION MESSAGE — CREATE
# ============================================================

class ConnectionMessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConnectionMessage
        fields = ("message",)

    def validate_message(self, value):
        text = (value or "").strip()
        if not text:
            raise serializers.ValidationError("Message cannot be empty.")
        return text

    def create(self, validated_data):
        request = self.context["request"]
        connection = self.context["connection"]

        sender = request.user.businesses.filter(
            id__in=[connection.requester_id, connection.receiver_id]
        ).first()

        if sender is None:
            raise serializers.ValidationError(
                {"sender": ["Your business is not part of this connection."]}
            )

        return ConnectionMessage.objects.create(
            connection=connection,
            sender=sender,
            message=validated_data["message"],
        )