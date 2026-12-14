# businessConnections/views.py

from django.db.models import Q

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import BusinessConnection, ConnectionMessage
from .serializers import (
    BusinessConnectionSerializer,
    BusinessConnectionCreateSerializer,
    BusinessConnectionUpdateSerializer,
    ConnectionMessageSerializer,
    ConnectionMessageCreateSerializer,
)


# ============================================================
# HELPERS
# ============================================================

def _user_business_ids(user):
    """Return the list of business UUIDs owned by `user`."""
    return list(user.businesses.values_list("id", flat=True))


def _find_connection_for_business(connection_id, user):
    """
    Return the connection if `user` owns either its requester or receiver.
    Returns None otherwise.
    """
    business_ids = _user_business_ids(user)
    if not business_ids:
        return None

    return (
        BusinessConnection.objects
        .filter(id=connection_id)
        .filter(Q(requester_id__in=business_ids) | Q(receiver_id__in=business_ids))
        .select_related("requester", "receiver")
        .first()
    )


# ============================================================
# SEND A CONNECTION REQUEST
# POST /businessConnections/connections/create/
# ============================================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_connection(request):
    serializer = BusinessConnectionCreateSerializer(
        data=request.data,
        context={"request": request},
    )
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    connection = serializer.save()
    return Response(
        {
            "message": "Connection request sent.",
            "connection": BusinessConnectionSerializer(connection).data,
        },
        status=status.HTTP_201_CREATED,
    )


# ============================================================
# LIST MY CONNECTIONS (sent + received)
# GET /businessConnections/connections/
# Optional query param: ?status=pending|accepted|rejected|blocked
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_connections(request):
    business_ids = _user_business_ids(request.user)
    if not business_ids:
        return Response(
            {"count": 0, "results": []},
            status=status.HTTP_200_OK,
        )

    qs = (
        BusinessConnection.objects
        .filter(Q(requester_id__in=business_ids) | Q(receiver_id__in=business_ids))
        .select_related("requester", "receiver")
        .order_by("-created_at")
    )

    status_filter = request.query_params.get("status")
    if status_filter:
        qs = qs.filter(status=status_filter)

    return Response(
        {
            "count": qs.count(),
            "results": BusinessConnectionSerializer(qs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# RETRIEVE ONE CONNECTION
# GET /businessConnections/connections/<id>/
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def retrieve_connection(request, connection_id):
    connection = _find_connection_for_business(connection_id, request.user)
    if connection is None:
        return Response(
            {"message": "Connection not found."},
            status=status.HTTP_404_NOT_FOUND,
        )
    return Response(
        BusinessConnectionSerializer(connection).data,
        status=status.HTTP_200_OK,
    )


# ============================================================
# UPDATE CONNECTION STATUS (accept / reject / block)
# PATCH /businessConnections/connections/<id>/status/
# Only the receiver can change status.
# ============================================================

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_connection_status(request, connection_id):
    connection = _find_connection_for_business(connection_id, request.user)
    if connection is None:
        return Response(
            {"message": "Connection not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    # Only the receiver can accept / reject / block
    receiver_business_ids = _user_business_ids(request.user)
    if connection.receiver_id not in receiver_business_ids:
        return Response(
            {"message": "Only the receiver can change this connection's status."},
            status=status.HTTP_403_FORBIDDEN,
        )

    serializer = BusinessConnectionUpdateSerializer(
        connection,
        data=request.data,
        partial=True,
    )
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    serializer.save()
    return Response(
        {
            "message": "Connection updated.",
            "connection": BusinessConnectionSerializer(connection).data,
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# DELETE A CONNECTION (either side)
# DELETE /businessConnections/connections/<id>/delete/
# ============================================================

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_connection(request, connection_id):
    connection = _find_connection_for_business(connection_id, request.user)
    if connection is None:
        return Response(
            {"message": "Connection not found."},
            status=status.HTTP_404_NOT_FOUND,
        )
    connection.delete()
    return Response(
        {"message": "Connection deleted."},
        status=status.HTTP_200_OK,
    )


# ============================================================
# LIST MESSAGES FOR A CONNECTION
# GET /businessConnections/connections/<id>/messages/
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_connection_messages(request, connection_id):
    connection = _find_connection_for_business(connection_id, request.user)
    if connection is None:
        return Response(
            {"message": "Connection not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    qs = (
        ConnectionMessage.objects
        .filter(connection=connection)
        .select_related("sender")
        .order_by("created_at")
    )
    return Response(
        {
            "count": qs.count(),
            "results": ConnectionMessageSerializer(qs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# SEND A MESSAGE IN A CONNECTION
# POST /businessConnections/connections/<id>/messages/create/
# Only allowed when the connection is accepted.
# ============================================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_connection_message(request, connection_id):
    connection = _find_connection_for_business(connection_id, request.user)
    if connection is None:
        return Response(
            {"message": "Connection not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if connection.status != BusinessConnection.Status.ACCEPTED:
        return Response(
            {"message": "You can only message accepted connections."},
            status=status.HTTP_403_FORBIDDEN,
        )

    serializer = ConnectionMessageCreateSerializer(
        data=request.data,
        context={"request": request, "connection": connection},
    )
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    msg = serializer.save()
    return Response(
        {
            "message": "Message sent.",
            "data": ConnectionMessageSerializer(msg).data,
        },
        status=status.HTTP_201_CREATED,
    )