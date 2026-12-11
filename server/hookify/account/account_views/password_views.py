# account/account_views/password_views.py
#
# Handles password change only.

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from account.serializers import UpdatePasswordSerializer

from .profile_views import no_cache


# ============================================================
# CHANGE PASSWORD — POST /account/password/change/
# ============================================================

@no_cache
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password(request):
    serializer = UpdatePasswordSerializer(
        data=request.data,
        context={"request": request},
    )

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer.save()

    return Response(
        {"message": "Password changed successfully."},
        status=status.HTTP_200_OK,
    )