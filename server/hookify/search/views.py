# search/views.py

from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status

from businesses.models import Businesses
from categories.models import Category
from listings.models import Listing

from .controllers.fuzzy import rank_by_fuzzy


# ============================================================
# SEARCH — GET /search/?q=<text>&limit=<n>
#
# Fuzzy ranking across Listings, Businesses, Categories.
#
# Strategy:
#   1. Pull up to CANDIDATE_POOL rows per model (active only).
#   2. Score every candidate with fuzzy_score(query, text).
#   3. Keep the top `limit` per model — anything below
#      FUZZY_THRESHOLD is dropped.
#   4. Flatten into one result list, grouped by type.
#
# No DB substring pre-filter → typos like "jva", "cwo", "toyta"
# are scored and can match "java", "cow", "toyota".
# ============================================================

# How many DB rows to pull before ranking in Python.
# Bigger pool = better recall at the cost of more Python work.
CANDIDATE_POOL = 200

# Minimum fuzzy_score for a candidate to survive.
FUZZY_THRESHOLD = 0.20


def _limit_from(request, default: int = 20, maximum: int = 50) -> int:
    try:
        n = int(request.query_params.get("limit", default))
    except (TypeError, ValueError):
        return default
    return max(1, min(maximum, n))


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def search(request):
    q = (request.query_params.get("q") or "").strip()

    if not q:
        return Response(
            {"query": "", "count": 0, "results": []},
            status=status.HTTP_200_OK,
        )

    limit = _limit_from(request)

    # ── 1. Listings — all active, fuzzy ranks ───────────────
    listing_candidates = list(
        Listing.objects
        .filter(status="active")
        .select_related("business", "category")
        .order_by("-created_at")[:CANDIDATE_POOL]
    )

    ranked_listings = rank_by_fuzzy(
        q,
        listing_candidates,
        key=lambda l: f"{l.title} {l.description or ''}",
        threshold=FUZZY_THRESHOLD,
        limit=limit,
    )

    # ── 2. Businesses — all active ──────────────────────────
    business_candidates = list(
        Businesses.objects
        .filter(status="active")
        .select_related("category")
        .order_by("-created_at")[:CANDIDATE_POOL]
    )

    ranked_businesses = rank_by_fuzzy(
        q,
        business_candidates,
        key=lambda b: f"{b.name} {b.description or ''}",
        threshold=FUZZY_THRESHOLD,
        limit=limit,
    )

    # ── 3. Categories — all active ──────────────────────────
    category_candidates = list(
        Category.objects
        .filter(is_active=True)
        .order_by("name")[:CANDIDATE_POOL]
    )

    ranked_categories = rank_by_fuzzy(
        q,
        category_candidates,
        key=lambda c: f"{c.name} {c.description or ''}",
        threshold=FUZZY_THRESHOLD,
        limit=limit,
    )

    # ── Flatten ─────────────────────────────────────────────
    results = []

    for _score, l in ranked_listings:
        results.append({
            "id":       f"listing-{l.id}",
            "type":     "listing",
            "title":    l.title,
            "subtitle": (
                f"{l.business.name}"
                + (f" · {l.category.name}" if l.category_id else "")
            ),
            "url":      "/account/individual/listing",
        })

    for _score, b in ranked_businesses:
        results.append({
            "id":       f"business-{b.id}",
            "type":     "business",
            "title":    b.name,
            "subtitle": (
                "Business"
                + (f" · {b.category.name}" if b.category_id else "")
            ),
            "url":      "/account/individual/business",
        })

    for _score, c in ranked_categories:
        results.append({
            "id":       f"category-{c.id}",
            "type":     "category",
            "title":    c.name,
            "subtitle": "Category",
            "url":      f"/account/individual/search?category_slug={c.slug}",
        })

    return Response(
        {
            "query":   q,
            "count":   len(results),
            "results": results,
        },
        status=status.HTTP_200_OK,
    )