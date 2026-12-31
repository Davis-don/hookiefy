# notifications/views.py

from django.db.models import Count
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Notification


# ============================================================
# HELPERS
# ============================================================

def _serialize_notification(n: Notification) -> dict:
    """
    Receiver-only notifications.

    The recipient always owns the business that RECEIVED the action
    (target_business). actor_business is whoever SENT it — that is
    the other side and is never the recipient's own business.

    We expose:
      - receiving_business: the recipient's business this notification
                            belongs to (lets the UI group/filter by
                            business when the user owns several)
      - actor_business:     the business that triggered the notification
      - role:               always "receiver" for this endpoint
    """
    actor = n.actor_business
    target = n.target_business

    receiving = target
    if receiving is None and actor is not None:
        # Defensive fallback: if target was deleted (SET_NULL), fall
        # back to actor only if the recipient actually owns it.
        receiving = actor if actor.owner_id == n.recipient_id else None

    return {
        "id": str(n.id),
        "verb": n.verb,
        "message": n.message,
        "is_read": n.is_read,
        "read_at": n.read_at.isoformat() if n.read_at else None,
        "created_at": n.created_at.isoformat() if n.created_at else None,

        # The user's business that received this notification.
        "receiving_business": (
            {
                "id": str(receiving.id),
                "name": receiving.name,
                "logo_url": receiving.logo_url,
            }
            if receiving
            else None
        ),

        # The other side (sender). Never the recipient's own business.
        "actor_business": (
            {
                "id": str(actor.id),
                "name": actor.name,
                "logo_url": actor.logo_url,
            }
            if actor
            else None
        ),

        # This endpoint only ever delivers to the receiver.
        "role": "receiver",
    }


def _base_queryset(user):
    """
    Notifications delivered to the logged-in user. Because
    notifications are receiver-only, every row here belongs to a
    business the user owns (target_business) or to the user
    directly (system notifications with no target).
    """
    return (
        Notification.objects
        .filter(recipient=user)
        .select_related("actor_business", "target_business")
        .order_by("-created_at")
    )


def _int(value, default, minimum=1, maximum=100):
    try:
        n = int(value)
    except (TypeError, ValueError):
        return default
    return max(minimum, min(maximum, n))


def _unread_by_business(user) -> list[dict]:
    """
    Per-business unread counts for the user. One aggregate query.
    """
    rows = (
        Notification.objects
        .filter(recipient=user, is_read=False)
        .exclude(target_business__isnull=True)
        .values("target_business_id", "target_business__name")
        .annotate(unread=Count("id"))
        .order_by("-unread")
    )
    return [
        {
            "business_id": str(r["target_business_id"]),
            "business_name": r["target_business__name"],
            "unread": r["unread"],
        }
        for r in rows
    ]


# ============================================================
# LIST NOTIFICATIONS
# GET /notifications/
# Query: ?page=1&page_size=20&unread=true&verb=connection_request
#        &business_id=<filter to one of the user's businesses>
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_notifications(request):
    page = _int(request.query_params.get("page"), 1)
    page_size = _int(request.query_params.get("page_size"), 20, 1, 100)

    qs = _base_queryset(request.user)

    unread = request.query_params.get("unread")
    if unread is not None and unread.lower() in ("1", "true", "yes"):
        qs = qs.filter(is_read=False)

    verb = request.query_params.get("verb")
    if verb:
        qs = qs.filter(verb=verb)

    # Filter to notifications received by a specific business the
    # user owns. Essential when a user has several businesses.
    business_id = request.query_params.get("business_id")
    if business_id:
        qs = qs.filter(target_business_id=business_id)

    total = qs.count()
    start = (page - 1) * page_size
    end = start + page_size
    page_items = qs[start:end]

    unread_count = Notification.objects.filter(
        recipient=request.user, is_read=False
    ).count()

    return Response(
        {
            "count": total,
            "unread_count": unread_count,
            "page": page,
            "page_size": page_size,
            "has_next": total > end,
            "has_previous": page > 1,
            "unread_by_business": _unread_by_business(request.user),
            "results": [_serialize_notification(n) for n in page_items],
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# UNREAD COUNT (overall + per business)
# GET /notifications/unread-count/
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def unread_count(request):
    total = Notification.objects.filter(
        recipient=request.user, is_read=False
    ).count()

    return Response(
        {
            "unread_count": total,
            "by_business": _unread_by_business(request.user),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# MARK ONE AS READ
# POST /notifications/<notification_id>/read/
# ============================================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def mark_notification_read(request, notification_id):
    n = (
        Notification.objects
        .filter(id=notification_id, recipient=request.user)
        .first()
    )
    if n is None:
        return Response(
            {"message": "Notification not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if not n.is_read:
        n.is_read = True
        n.read_at = timezone.now()
        n.save(update_fields=("is_read", "read_at"))

    return Response(
        {
            "message": "Notification marked as read.",
            "notification": _serialize_notification(n),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# MARK ALL AS READ (optionally scoped to one business)
# POST /notifications/read-all/?business_id=<id>
# ============================================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def mark_all_read(request):
    now = timezone.now()
    qs = Notification.objects.filter(
        recipient=request.user, is_read=False
    )
    business_id = request.query_params.get("business_id")
    if business_id:
        qs = qs.filter(target_business_id=business_id)

    updated = qs.update(is_read=True, read_at=now)
    return Response(
        {"message": "All notifications marked as read.", "updated": updated},
        status=status.HTTP_200_OK,
    )


# ============================================================
# DELETE ONE
# DELETE /notifications/<notification_id>/
# ============================================================

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_notification(request, notification_id):
    deleted, _ = (
        Notification.objects
        .filter(id=notification_id, recipient=request.user)
        .delete()
    )
    if not deleted:
        return Response(
            {"message": "Notification not found."},
            status=status.HTTP_404_NOT_FOUND,
        )
    return Response(status=status.HTTP_204_NO_CONTENT)


# ============================================================
# DELETE ALL (optionally only read / one business)
# DELETE /notifications/clear/?read_only=true&business_id=<id>
# ============================================================

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_all_notifications(request):
    qs = Notification.objects.filter(recipient=request.user)

    read_only = request.query_params.get("read_only")
    if read_only is not None and read_only.lower() in ("1", "true", "yes"):
        qs = qs.filter(is_read=True)

    business_id = request.query_params.get("business_id")
    if business_id:
        qs = qs.filter(target_business_id=business_id)

    deleted, _ = qs.delete()
    return Response(
        {"message": "Notifications deleted.", "deleted": deleted},
        status=status.HTTP_200_OK,
    )


# ============================================================
# MARK ONE UNREAD
# POST /notifications/<notification_id>/unread/
# ============================================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def mark_notification_unread(request, notification_id):
    n = (
        Notification.objects
        .filter(id=notification_id, recipient=request.user)
        .first()
    )
    if n is None:
        return Response(
            {"message": "Notification not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if n.is_read:
        n.is_read = False
        n.read_at = None
        n.save(update_fields=("is_read", "read_at"))

    return Response(
        {
            "message": "Notification marked as unread.",
            "notification": _serialize_notification(n),
        },
        status=status.HTTP_200_OK,
    )