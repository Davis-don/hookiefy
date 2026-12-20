# engagements/views.py

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from businesses.models import Businesses
from .models import UserFollow
from .serializers import (
    UserFollowSerializer,
    UserFollowCreateSerializer,
)
from .services import (
    follow_business,
    unfollow_business,
    get_business_followers_count,
)


# ============================================================
# FOLLOW A BUSINESS
# POST /engagements/follows/create/
# ============================================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_follow(request):
    serializer = UserFollowCreateSerializer(
        data=request.data,
        context={"request": request},
    )
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    business = serializer.validated_data["business"]

    follow, created = follow_business(
        user=request.user,
        business_id=business.id,
    )

    return Response(
        {
            "message": (
                "Business followed." if created
                else "Already following this business."
            ),
            "follow": UserFollowSerializer(follow).data,
            "created": created,
        },
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )


# ============================================================
# LIST MY FOLLOWS
# GET /engagements/follows/
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_follows(request):
    qs = (
        UserFollow.objects
        .filter(user=request.user)
        .select_related("business")
        .order_by("-created_at")
    )
    return Response(
        {
            "count": qs.count(),
            "results": UserFollowSerializer(qs, many=True).data,
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# UNFOLLOW A BUSINESS (idempotent)
# DELETE /engagements/follows/<business_id>/
# ============================================================

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_follow(request, business_id):
    deleted = unfollow_business(
        user=request.user,
        business_id=business_id,
    )

    return Response(
        {
            "message": (
                "Business unfollowed." if deleted
                else "Not following (no-op)."
            ),
            "deleted": deleted,
        },
        status=status.HTTP_200_OK,
    )


# ============================================================
# GET BUSINESS FOLLOWERS COUNT
# GET /engagements/businesses/<business_id>/followers/count/
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def business_followers_count(request, business_id):
    try:
        count = get_business_followers_count(business_id)
    except Businesses.DoesNotExist:
        return Response(
            {"message": "Business not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response({"count": count}, status=status.HTTP_200_OK)