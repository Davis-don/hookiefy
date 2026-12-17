# homefeed/services.py

from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

from django.db.models import QuerySet

from listings.models import Listing


# ============================================================
# FEED PARAMS
# ============================================================

@dataclass(frozen=True)
class FeedParams:
    page: int = 1
    page_size: int = 20
    listing_type: str | None = None
    status: str = "active"
    business_id: str | None = None
    search: str | None = None
    strategy: str = "rule"


# ============================================================
# ELIGIBILITY (single source of truth)
# ============================================================

def _eligible_listings(params: FeedParams) -> QuerySet:
    """
    The *only* place that decides which listings can appear in the
    feed. Every ranking strategy must start from this queryset so
    business rules (status, type, etc.) can never be bypassed.
    """
    qs = (
        Listing.objects
        .select_related("business")
        .prefetch_related("images", "properties")
    )

    if params.status:
        qs = qs.filter(status=params.status)

    if params.listing_type:
        qs = qs.filter(listing_type=params.listing_type)

    if params.business_id:
        qs = qs.filter(business_id=params.business_id)

    if params.search:
        qs = qs.filter(title__icontains=params.search)

    return qs


# ============================================================
# RANKING STRATEGIES
# ============================================================

def _rank_rule(qs: QuerySet, user) -> Iterable[Listing]:
    """Default: newest first. DB-ordered, no Python sort."""
    return qs.order_by("-created_at")


def _rank_ai(qs: QuerySet, user) -> Iterable[Listing]:
    """
    PLACEHOLDER for AI / ML ranking.

    Receives the already-filtered queryset + the user. Must return
    an ordered iterable of Listing instances.

    Future implementation sketch:
        1. candidate_ids = list(qs.values_list("id", flat=True))
        2. ranked_ids = recommender.rank(user.id, candidate_ids)
        3. reorder qs by ranked_ids (Case/When or fetch-by-id + sort)
    """
    # Fall back to rule-based until the recommender exists.
    return _rank_rule(qs, user)


RANKING_STRATEGIES = {
    "rule": _rank_rule,
    "ai":   _rank_ai,
}


# ============================================================
# PUBLIC ENTRY POINT
# ============================================================

def get_feed(user, params: FeedParams):
    """
    Returns (items, total, strategy_used).

    - items   : list of Listing (ranked + sliced)
    - total   : eligible count BEFORE slicing (for pagination)
    - strategy: strategy actually applied
    """
    qs = _eligible_listings(params)
    total = qs.count()

    ranker = RANKING_STRATEGIES.get(params.strategy, _rank_rule)
    ordered = ranker(qs, user)

    start = (params.page - 1) * params.page_size
    end = start + params.page_size

    # Works whether `ordered` is a QuerySet or a plain list.
    items = list(ordered[start:end])

    return items, total, params.strategy