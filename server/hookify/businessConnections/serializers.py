# businessConnections/serializers.py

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

    class Meta:
        model = BusinessConnection
        fields = ("receiver",)

    def validate_receiver(self, receiver):
        request = self.context["request"]
        user_businesses = request.user.businesses.all()
        user_business_ids = list(user_businesses.values_list("id", flat=True))

        if receiver.id in user_business_ids:
            raise serializers.ValidationError(
                "You cannot send a connection request to your own business."
            )

        # Prevent duplicates in either direction
        if BusinessConnection.objects.filter(
            requester_id__in=user_business_ids,
            receiver=receiver,
        ).exists() or BusinessConnection.objects.filter(
            requester=receiver,
            receiver_id__in=user_business_ids,
        ).exists():
            raise serializers.ValidationError(
                "A connection already exists between these businesses."
            )

        return receiver

    def create(self, validated_data):
        request = self.context["request"]
        requester_business = request.user.businesses.first()

        if requester_business is None:
            raise serializers.ValidationError(
                {"requester": ["You need a business to send a connection request."]}
            )

        return BusinessConnection.objects.create(
            requester=requester_business,
            receiver=validated_data["receiver"],
            status=BusinessConnection.Status.PENDING,
        )


# ============================================================
# BUSINESS CONNECTION — UPDATE STATUS
# ============================================================

class BusinessConnectionUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessConnection
        fields = ("status",)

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