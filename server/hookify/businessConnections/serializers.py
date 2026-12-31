# businessConnections/serializers.py

from rest_framework import serializers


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
    logo_url = serializers.URLField(read_only=True, allow_null=True)
    category_id = serializers.UUIDField(read_only=True, allow_null=True)
    verification_status = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)

    match_score = serializers.SerializerMethodField()
    match_reasons = serializers.SerializerMethodField()

    def get_match_score(self, obj):
        return getattr(obj, "match_score", 0)

    def get_match_reasons(self, obj):
        return getattr(obj, "match_reasons", [])