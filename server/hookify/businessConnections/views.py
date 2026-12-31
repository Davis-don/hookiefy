# businessConnections/views.py

from django.db import transaction
from django.db.models import Q
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from businesses.models import Businesses
from notifications.models import Notification

from .models import BusinessConnection, ConnectionMessage
from .serializers import (
    BusinessConnectionSerializer,
    ConnectionMessageSerializer,
)
from .services.suggestions import suggest_businesses


# ============================================================
# HELPERS
# ============================================================

def _owned_business(business_id, user):
    return Businesses.objects.filter(id=business_id, owner=user).first()


def _serialize_connection(conn: BusinessConnection) -> dict:
    return {
        "id": str(conn.id),
        "requester": str(conn.requester_id),
        "requester_name": getattr(conn.requester, "name", ""),
        "receiver": str(conn.receiver_id),
        "receiver_name": getattr(conn.receiver, "name", ""),
        "status": conn.status,
        "created_at": conn.created_at.isoformat() if conn.created_at else None,
        "updated_at": conn.updated_at.isoformat() if conn.updated_at else None,
    }


def _serialize_business(b) -> dict:
    """Flat business payload, matching the suggestions endpoint shape."""
    return {
        "id": str(b.id),
        "name": b.name,
        "description": b.description,
        "logo_url": b.logo_url,
        "category_id": str(b.category_id) if b.category_id else None,
        "category_name": (
            b.category.name if b.category_id and b.category else None
        ),
        "location": b.location,
        "address": b.address,
        "phone_number": b.phone_number,
        "email": b.email,
        "website": b.website,
        "verification_status": b.verification_status,
        "status": b.status,
        "status_display": b.status_display,
        "verification_status_display": b.verification_status_display,
        "likes_count": b.likes_count,
        "follows_count": b.follows_count,
        "created_at": b.created_at.isoformat() if b.created_at else None,
    }


def _notify(*, recipient, actor_business, target_business, verb, message):
    """Create an in-app notification. Best-effort."""
    if recipient is None:
        return None
    return Notification.objects.create(
        recipient=recipient,
        actor_business=actor_business,
        target_business=target_business,
        verb=verb,
        message=message,
        is_read=False,
    )


def _resolve_connection_notifications(conn: BusinessConnection, new_status: str):
    """Mark any pending connection-request notifications for this pair
    as read so the receiver's badge clears once they respond."""
    Notification.objects.filter(
        recipient=conn.receiver.owner,
        actor_business=conn.requester,
        target_business=conn.receiver,
        verb="connection_request",
        is_read=False,
    ).update(is_read=True)


# ============================================================
# SUGGESTIONS (paginated, 10 per page)
# GET /businessConnections/businesses/<business_id>/connections/suggestions/
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def suggest_connections(request, business_id):
    business = _owned_business(business_id, request.user)
    if business is None:
        return Response(
            {"message": "Business not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    try:
        page = int(request.query_params.get("page", 1))
    except (TypeError, ValueError):
        page = 1
    page = max(1, page)

    try:
        page_size = int(request.query_params.get("page_size", 10))
    except (TypeError, ValueError):
        page_size = 10
    page_size = max(1, min(page_size, 50))

    connected = (
        BusinessConnection.objects
        .filter(Q(requester=business) | Q(receiver=business))
        .values_list("requester_id", "receiver_id")
    )
    exclude_ids = {x for pair in connected for x in pair}

    fetch_limit = page * page_size + 1
    all_suggestions = list(
        suggest_businesses(
            business,
            limit=fetch_limit,
            exclude_ids=exclude_ids,
        )
    )

    total = len(all_suggestions)
    start = (page - 1) * page_size
    end = start + page_size
    page_items = all_suggestions[start:end]

    has_next = total > end
    has_previous = page > 1

    return Response(
        {
            "count": total,
            "page": page,
            "page_size": page_size,
            "has_next": has_next,
            "has_previous": has_previous,
            "next_page": page + 1 if has_next else None,
            "previous_page": page - 1 if has_previous else None,
            "results": [
                {
                    **_serialize_business(b),
                    "match_score": getattr(b, "match_score", 0),
                    "match_reasons": getattr(b, "match_reasons", []),
                }
                for b in page_items
            ],
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# LIST PENDING CONNECTION REQUESTS
# GET /businessConnections/businesses/<business_id>/connections/pending/
#
# - Authenticated
# - `business_id` must be owned by the authenticated user (the receiver)
# - Returns all BusinessConnection rows where receiver=<business_id>
#   and status="pending", with full requester business details
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_pending_connections(request, business_id):
    business = _owned_business(business_id, request.user)
    if business is None:
        return Response(
            {"message": "Business not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    qs = (
        BusinessConnection.objects
        .select_related(
            "requester",
            "requester__category",
            "requester__owner",
            "receiver",
        )
        .filter(receiver=business, status="pending")
        .order_by("-created_at")
    )

    return Response(
        {
            "count": qs.count(),
            "results": [
                {
                    "id": str(conn.id),
                    "status": conn.status,
                    "created_at": (
                        conn.created_at.isoformat() if conn.created_at else None
                    ),
                    "updated_at": (
                        conn.updated_at.isoformat() if conn.updated_at else None
                    ),
                    "requester": _serialize_business(conn.requester),
                    "receiver": {
                        "id": str(conn.receiver.id),
                        "name": conn.receiver.name,
                    },
                }
                for conn in qs
            ],
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# CREATE CONNECTION
# POST /businessConnections/businesses/<business_id>/connections/create/
# Body: { "receiver": "<business id>", "message": "optional" }
# ============================================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_connection(request, business_id):
    requester = _owned_business(business_id, request.user)
    if requester is None:
        return Response(
            {"message": "Business not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    receiver_id = request.data.get("receiver")
    if not receiver_id:
        return Response(
            {"message": "Receiver business id is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    receiver = Businesses.objects.select_related("owner").filter(id=receiver_id).first()
    if receiver is None:
        return Response(
            {"message": "Receiver business not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if str(receiver.id) == str(requester.id):
        return Response(
            {"message": "You cannot connect a business to itself."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    existing = (
        BusinessConnection.objects
        .filter(
            Q(requester=requester, receiver=receiver)
            | Q(requester=receiver, receiver=requester)
        )
        .first()
    )
    if existing:
        return Response(
            {
                "message": "A connection already exists between these businesses.",
                "connection": _serialize_connection(existing),
            },
            status=status.HTTP_200_OK,
        )

    with transaction.atomic():
        conn = BusinessConnection.objects.create(
            requester=requester,
            receiver=receiver,
            status="pending",
        )

        initial_message = None
        if request.data.get("message"):
            initial_message = ConnectionMessage.objects.create(
                connection=conn,
                sender=requester,
                message=request.data["message"],
            )

        _notify(
            recipient=receiver.owner,
            actor_business=requester,
            target_business=receiver,
            verb="connection_request",
            message=f"{requester.name} wants to connect with {receiver.name}.",
        )

    return Response(
        {
            "message": "Connection request sent.",
            "connection": _serialize_connection(conn),
            "initial_message": (
                ConnectionMessageSerializer(initial_message).data
                if initial_message
                else None
            ),
        },
        status=status.HTTP_201_CREATED,
    )


# ============================================================
# UPDATE CONNECTION STATUS
# PATCH /businessConnections/connections/<connection_id>/status/
# Body: { "status": "accepted" | "rejected" | "blocked", "message": "optional" }
# ============================================================

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_connection_status(request, connection_id):
    new_status = request.data.get("status")
    if new_status not in ("accepted", "rejected", "blocked"):
        return Response(
            {"message": "Invalid status."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    conn = (
        BusinessConnection.objects
        .select_related("requester", "receiver")
        .filter(id=connection_id)
        .first()
    )
    if conn is None:
        return Response(
            {"message": "Connection not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if conn.receiver.owner_id != request.user.id:
        return Response(
            {"message": "Only the receiver can respond to this request."},
            status=status.HTTP_403_FORBIDDEN,
        )

    if conn.status != "pending":
        return Response(
            {"message": f"Connection is already {conn.status}."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    with transaction.atomic():
        conn.status = new_status
        conn.save(update_fields=("status", "updated_at"))

        status_message = None
        if request.data.get("message"):
            status_message = ConnectionMessage.objects.create(
                connection=conn,
                sender=conn.receiver,
                message=request.data["message"],
            )

        _resolve_connection_notifications(conn, new_status)

        verb_map = {
            "accepted": (
                "connection_accepted",
                f"{conn.receiver.name} accepted your connection request.",
            ),
            "rejected": (
                "connection_rejected",
                f"{conn.receiver.name} rejected your connection request.",
            ),
            "blocked": (
                "connection_removed",
                f"{conn.receiver.name} blocked the connection.",
            ),
        }
        verb, message = verb_map[new_status]

        _notify(
            recipient=conn.requester.owner,
            actor_business=conn.receiver,
            target_business=conn.requester,
            verb=verb,
            message=message,
        )

    return Response(
        {
            "message": f"Connection {new_status}.",
            "connection": _serialize_connection(conn),
            "status_message": (
                ConnectionMessageSerializer(status_message).data
                if status_message
                else None
            ),
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# DELETE CONNECTION
# DELETE /businessConnections/connections/<connection_id>/delete/
# ============================================================

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_connection(request, connection_id):
    conn = (
        BusinessConnection.objects
        .select_related("requester", "receiver")
        .filter(id=connection_id)
        .first()
    )
    if conn is None:
        return Response(
            {"message": "Connection not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    user_id = request.user.id
    if (
        conn.requester.owner_id != user_id
        and conn.receiver.owner_id != user_id
    ):
        return Response(
            {"message": "You cannot remove this connection."},
            status=status.HTTP_403_FORBIDDEN,
        )

    if conn.requester.owner_id == user_id:
        other_owner = conn.receiver.owner
        actor_business = conn.requester
        target_business = conn.receiver
    else:
        other_owner = conn.requester.owner
        actor_business = conn.receiver
        target_business = conn.requester

    with transaction.atomic():
        Notification.objects.filter(
            Q(
                recipient=conn.requester.owner,
                actor_business=conn.receiver,
                target_business=conn.requester,
            )
            | Q(
                recipient=conn.receiver.owner,
                actor_business=conn.requester,
                target_business=conn.receiver,
            ),
            is_read=False,
        ).update(is_read=True)

        _notify(
            recipient=other_owner,
            actor_business=actor_business,
            target_business=target_business,
            verb="connection_removed",
            message=f"{actor_business.name} removed the connection.",
        )

        conn.delete()

    return Response(status=status.HTTP_204_NO_CONTENT)