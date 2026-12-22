# search/views.py

from rest_framework.decorators import (
    api_view, permission_classes, authentication_classes,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status

from businesses.models import Businesses
from categories.models import Category
from listings.models import Listing

from .controllers.fuzzy import (
    rank_by_fuzzy,
    STOPWORDS,
    _norm,
    damerau_levenshtein,
)


CANDIDATE_POOL = 200
FUZZY_THRESHOLD = 0.20


def _limit_from(request, default: int = 20, maximum: int = 50) -> int:
    try:
        n = int(request.query_params.get("limit", default))
    except (TypeError, ValueError):
        return default
    return max(1, min(maximum, n))


def _listing_search_text(listing) -> str:
    """Combine title + description + properties + FK fields."""
    parts = [
        listing.title or "",
        listing.description or "",
    ]
    for p in listing.properties.all():
        if p.name:
            parts.append(p.name)
        if p.value:
            parts.append(str(p.value))
    if listing.business_id:
        parts.append(listing.business.name or "")
        parts.append(listing.business.location or "")
    if listing.category_id:
        parts.append(listing.category.name or "")
    if listing.subcategory_id:
        parts.append(listing.subcategory.name or "")
    return " ".join(p for p in parts if p)


def _business_search_text(business) -> str:
    """Combine name + description + location + address + category."""
    parts = [
        business.name or "",
        business.description or "",
        business.location or "",
        getattr(business, "address", "") or "",
    ]
    if business.category_id:
        parts.append(business.category.name or "")
    return " ".join(p for p in parts if p)


def _category_search_text(category) -> str:
    """Combine name + description + all subcategory names."""
    parts = [category.name or "", category.description or ""]
    for sub in category.subcategories.all():
        if sub.name:
            parts.append(sub.name)
    return " ".join(p for p in parts if p)


def _all_terms_match(query: str, text: str) -> bool:
    """
    True only when EVERY meaningful query token has an edit-distance
    match inside the target text.
    """
    q_tokens = [t for t in _norm(query).split() if t not in STOPWORDS]
    t_tokens = [t for t in _norm(text).split() if t not in STOPWORDS]
    if not q_tokens:
        return True
    if not t_tokens:
        return False

    for q in q_tokens:
        budget = 1 if len(q) <= 4 else 2
        if not any(damerau_levenshtein(q, t) <= budget for t in t_tokens):
            return False
    return True


def _filter_full_coverage(ranked, query, text_fn):
    """Keep only items where ALL query tokens match."""
    return [
        (score, item)
        for score, item in ranked
        if _all_terms_match(query, text_fn(item))
    ]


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
    fetch_limit = min(limit * 4, 200)

    # ── 1. Listings ─────────────────────────────────────────
    listing_candidates = list(
        Listing.objects
        .filter(status="active")
        .select_related("business", "category", "subcategory")
        .prefetch_related("properties")
        .order_by("-created_at")[:CANDIDATE_POOL]
    )

    ranked_listings = rank_by_fuzzy(
        q,
        listing_candidates,
        key=_listing_search_text,
        threshold=FUZZY_THRESHOLD,
        limit=fetch_limit,
    )
    ranked_listings = _filter_full_coverage(
        ranked_listings, q, _listing_search_text,
    )[:limit]

    # ── 2. Businesses ───────────────────────────────────────
    business_candidates = list(
        Businesses.objects
        .filter(status="active")
        .select_related("category")
        .order_by("-created_at")[:CANDIDATE_POOL]
    )

    ranked_businesses = rank_by_fuzzy(
        q,
        business_candidates,
        key=_business_search_text,
        threshold=FUZZY_THRESHOLD,
        limit=fetch_limit,
    )
    ranked_businesses = _filter_full_coverage(
        ranked_businesses, q, _business_search_text,
    )[:limit]

    # ── 3. Categories ───────────────────────────────────────
    category_candidates = list(
        Category.objects
        .filter(is_active=True)
        .prefetch_related("subcategories")
        .order_by("name")[:CANDIDATE_POOL]
    )

    ranked_categories = rank_by_fuzzy(
        q,
        category_candidates,
        key=_category_search_text,
        threshold=FUZZY_THRESHOLD,
        limit=fetch_limit,
    )
    ranked_categories = _filter_full_coverage(
        ranked_categories, q, _category_search_text,
    )[:limit]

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