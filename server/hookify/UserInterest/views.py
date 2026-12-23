# userInterests/views.py

from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import UserInterest
from .serializers import UserInterestSerializer, UserInterestWriteSerializer


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def my_interests(request):
    """
    GET  /userinterests/create/   → list current interests
    POST /userinterests/create/   → ADD categories (add-only, idempotent)

    Response on POST:
    {
        "added":      2,                      # newly inserted
        "already_existing": ["<cat-id>"],     # were already saved
        "message":    "Added 2 new categories. 1 already existed.",
        "interests":  [...]                   # full current state
    }
    """

    # ── GET ────────────────────────────────────────────────
    if request.method == "GET":
        qs = (
            UserInterest.objects
            .filter(user=request.user, subcategory__isnull=True)
            .select_related("category")
            .order_by("-weight", "created_at")
        )
        return Response(
            UserInterestSerializer(qs, many=True).data,
            status=status.HTTP_200_OK,
        )

    # ── POST — add-only, categories only ───────────────────
    serializer = UserInterestWriteSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    cat_ids = list(serializer.validated_data["categories"])

    # Which of these does the user already have?
    existing_ids = set(
        UserInterest.objects
        .filter(
            user=request.user,
            subcategory__isnull=True,
            category_id__in=cat_ids,
        )
        .values_list("category_id", flat=True)
    )
    existing_ids = {str(x) for x in existing_ids}

    already_existing = [cid for cid in cat_ids if str(cid) in existing_ids]
    to_add_ids = [cid for cid in cat_ids if str(cid) not in existing_ids]

    to_create = [
        UserInterest(
            user=request.user,
            category_id=cid,
            subcategory_id=None,
        )
        for cid in to_add_ids
    ]

    if to_create:
        with transaction.atomic():
            UserInterest.objects.bulk_create(to_create, ignore_conflicts=True)

    added = len(to_create)

    # ── Human-readable message ─────────────────────────────
    parts = []
    if added:
        parts.append(
            f"Added {added} new "
            f"{'category' if added == 1 else 'categories'}."
        )
    if already_existing:
        parts.append(
            f"{len(already_existing)} "
            f"{'was' if len(already_existing) == 1 else 'were'} "
            f"already in your interests."
        )
    message = " ".join(parts) or "No changes."

    # ── Return full current state ──────────────────────────
    qs = (
        UserInterest.objects
        .filter(user=request.user, subcategory__isnull=True)
        .select_related("category")
        .order_by("-weight", "created_at")
    )
    return Response(
        {
            "added": added,
            "already_existing": already_existing,
            "message": message,
            "interests": UserInterestSerializer(qs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )