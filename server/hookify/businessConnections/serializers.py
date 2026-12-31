# businessConnections/serializers.py

from rest_framework import serializers

from .models import BusinessConnection, ConnectionMessage


# ============================================================
# BUSINESS CONNECTION SUGGESTION — READ
# ============================================================

class BusinessSuggestionSerializer(serializers.Serializer):
    """
    Read-only projection of a suggested peer business.

    `match_score` and `match_reasons` are attached to the
    Businesses instance by `services.suggestions.suggest_businesses`
    — they are NOT model fields, so we read them via
    SerializerMethodField / getattr with safe defaults.
    """

    id = serializers.UUIDField(read_only=True)
    name = serializers.CharField(read_only=True)
    description = serializers.CharField(read_only=True, allow_blank=True)
    logo_url = serializers.URLField(read_only=True, allow_null=True)

    # taxonomy
    category_id = serializers.UUIDField(read_only=True, allow_null=True)
    category_name = serializers.SerializerMethodField()

    # contact / location
    location = serializers.CharField(read_only=True, allow_null=True)
    address = serializers.CharField(read_only=True, allow_null=True)
    phone_number = serializers.CharField(read_only=True, allow_null=True)
    email = serializers.EmailField(read_only=True, allow_null=True)
    website = serializers.CharField(read_only=True, allow_null=True)

    # state
    verification_status = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)
    status_display = serializers.SerializerMethodField()
    verification_status_display = serializers.SerializerMethodField()

    # social proof
    likes_count = serializers.IntegerField(read_only=True)
    follows_count = serializers.IntegerField(read_only=True)

    # timestamps
    created_at = serializers.DateTimeField(read_only=True, allow_null=True)

    # ranking
    match_score = serializers.SerializerMethodField()
    match_reasons = serializers.SerializerMethodField()

    def get_category_name(self, obj):
        category = getattr(obj, "category", None)
        return getattr(category, "name", None) if category else None

    def get_status_display(self, obj):
        return getattr(obj, "status_display", None) or getattr(obj, "status", None)

    def get_verification_status_display(self, obj):
        return (
            getattr(obj, "verification_status_display", None)
            or getattr(obj, "verification_status", None)
        )

    def get_match_score(self, obj):
        return getattr(obj, "match_score", 0)

    def get_match_reasons(self, obj):
        return getattr(obj, "match_reasons", [])


# ============================================================
# CONNECTION MESSAGE — READ
# ============================================================

class ConnectionMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()

    class Meta:
        model = ConnectionMessage
        fields = (
            "id",
            "connection",
            "sender",
            "sender_name",
            "message",
            "created_at",
        )
        read_only_fields = fields

    def get_sender_name(self, obj):
        return getattr(obj.sender, "name", None)


# ============================================================
# BUSINESS CONNECTION — READ
# ============================================================

class BusinessConnectionSerializer(serializers.ModelSerializer):
    requester_name = serializers.SerializerMethodField()
    receiver_name = serializers.SerializerMethodField()

    class Meta:
        model = BusinessConnection
        fields = (
            "id",
            "requester",
            "requester_name",
            "receiver",
            "receiver_name",
            "status",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields

    def get_requester_name(self, obj):
        return getattr(obj.requester, "name", None)

    def get_receiver_name(self, obj):
        return getattr(obj.receiver, "name", None)


# ============================================================
# PENDING CONNECTION REQUEST — READ
# ============================================================

class PendingConnectionSerializer(serializers.ModelSerializer):
    """Incoming pending connection request shown to the receiver's owner."""

    requester_name = serializers.SerializerMethodField()
    requester_logo_url = serializers.SerializerMethodField()
    requester_description = serializers.SerializerMethodField()
    requester_category_name = serializers.SerializerMethodField()
    requester_location = serializers.SerializerMethodField()
    requester_status_display = serializers.SerializerMethodField()

    class Meta:
        model = BusinessConnection
        fields = (
            "id",
            "requester",
            "requester_name",
            "requester_logo_url",
            "requester_description",
            "requester_category_name",
            "requester_location",
            "requester_status_display",
            "receiver",
            "status",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields

    def get_requester_name(self, obj):
        return getattr(obj.requester, "name", None)

    def get_requester_logo_url(self, obj):
        return getattr(obj.requester, "logo_url", None)

    def get_requester_description(self, obj):
        return getattr(obj.requester, "description", "") or ""

    def get_requester_category_name(self, obj):
        cat = getattr(obj.requester, "category", None)
        return getattr(cat, "name", None) if cat else None

    def get_requester_location(self, obj):
        return getattr(obj.requester, "location", None)

    def get_requester_status_display(self, obj):
        return getattr(obj.requester, "status_display", None)