# homefeed/views.py

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from .services import FeedParams, get_feed
from .serializers import FeedCardSerializer


def _int(value, default, minimum=1, maximum=100):
    try:
        n = int(value)
    except (TypeError, ValueError):
        return default
    return max(minimum, min(maximum, n))


@api_view(["GET"])
@permission_classes([AllowAny])
def home_feed(request):
    """
    GET /homefeed/?page=1&page_size=10
        &listing_type=product
        &category_slug=food-beverage
        &subcategory_slug=cafes-coffee-shops
        &business_id=<uuid>
        &search=shoe
        &strategy=rule|ai
    """
    params = FeedParams(
        page=_int(request.query_params.get("page"), 1),
        page_size=_int(request.query_params.get("page_size"), 10, 1, 100),
        listing_type=request.query_params.get("listing_type") or None,
        status=request.query_params.get("status", "active") or "active",
        business_id=request.query_params.get("business_id") or None,
        category_id=request.query_params.get("category_id") or None,
        category_slug=request.query_params.get("category_slug") or None,
        subcategory_id=request.query_params.get("subcategory_id") or None,
        subcategory_slug=request.query_params.get("subcategory_slug") or None,
        search=request.query_params.get("search") or None,
        strategy=request.query_params.get("strategy", "rule"),
    )

    items, total, strategy = get_feed(request.user, params)

    return Response(
        {
            "count": total,
            "page": params.page,
            "page_size": params.page_size,
            "strategy": strategy,
            "results": FeedCardSerializer(items, many=True).data,
        },
        status=status.HTTP_200_OK,
    )