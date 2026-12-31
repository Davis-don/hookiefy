# businessConnections/views.py

from django.db.models import Q
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from businesses.models import Businesses

from .models import BusinessConnection
from .services.suggestions import suggest_businesses


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def suggest_connections(request, business_id):
    # 1. Verify the business belongs to the authenticated user
    business = (
        Businesses.objects
        .filter(id=business_id, owner=request.user)
        .first()
    )
    if business is None:
        return Response(
            {"message": "Business not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    # 2. Parse pagination params
    #    ?page=1&page_size=10   (page_size capped at 50)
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

    # 3. Exclude businesses already connected (either direction)
    connected = (
        BusinessConnection.objects
        .filter(Q(requester=business) | Q(receiver=business))
        .values_list("requester_id", "receiver_id")
    )
    exclude_ids = {x for pair in connected for x in pair}

    # 4. Run the suggestion algorithm.
    #    Ask for one extra page worth so we can tell if there are more
    #    results beyond the current page without a separate count query.
    fetch_limit = page * page_size + 1
    all_suggestions = suggest_businesses(
        business,
        limit=fetch_limit,
        exclude_ids=exclude_ids,
    )
    all_suggestions = list(all_suggestions)

    total = len(all_suggestions)

    # 5. Slice the requested page
    start = (page - 1) * page_size
    end = start + page_size
    page_items = all_suggestions[start:end]

    has_next = total > end
    has_previous = page > 1

    # 6. Return everything a user needs to learn about each business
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
                    "id": str(b.id),
                    "name": b.name,
                    "description": b.description,
                    "logo_url": b.logo_url,

                    # taxonomy
                    "category_id": str(b.category_id) if b.category_id else None,
                    "category_name": (
                        b.category.name if b.category_id and b.category else None
                    ),

                    # contact / location
                    "location": b.location,
                    "address": b.address,
                    "phone_number": b.phone_number,
                    "email": b.email,
                    "website": b.website,

                    # state
                    "verification_status": b.verification_status,
                    "status": b.status,
                    "status_display": b.status_display,
                    "verification_status_display": b.verification_status_display,

                    # social proof
                    "likes_count": b.likes_count,
                    "follows_count": b.follows_count,

                    # timestamps
                    "created_at": b.created_at.isoformat() if b.created_at else None,

                    # ranking
                    "match_score": getattr(b, "match_score", 0),
                    "match_reasons": getattr(b, "match_reasons", []),
                }
                for b in page_items
            ],
        },
        status=status.HTTP_200_OK,
    )