# homefeed/services.py

from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

from django.db.models import QuerySet, Count, Case, When, IntegerField


# ============================================================
# FEED PARAMS
# ============================================================

@dataclass(frozen=True)
class FeedParams:
    page: int = 1
    page_size: int = 10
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
    from listings.models import Listing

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
# CATEGORY SIGNALS (user interests + global popularity)
# ============================================================

def _get_user_interest_model():
    """
    Lazy import so a misnamed app label can never break module
    import at Django startup. The try/except falls through the two
    most likely names.
    """
    try:
        from UserInterest.models import UserInterest
        return UserInterest
    except ImportError:
        from userInterests.models import UserInterest
        return UserInterest


def _user_interest_categories(user) -> set[str]:
    """Category IDs the given user has saved. Empty set if anonymous."""
    if not getattr(user, "is_authenticated", False):
        return set()

    UserInterest = _get_user_interest_model()
    return {
        str(cid)
        for cid in UserInterest.objects
        .filter(user=user, subcategory__isnull=True)
        .values_list("category_id", flat=True)
    }


def _category_popularity() -> dict[str, int]:
    """
    Map category_id → number of distinct users who selected it,
    across the whole platform. One cheap aggregate query.
    """
    UserInterest = _get_user_interest_model()
    rows = (
        UserInterest.objects
        .filter(subcategory__isnull=True)
        .values("category_id")
        .annotate(user_count=Count("user_id", distinct=True))
    )
    return {str(r["category_id"]): r["user_count"] for r in rows}


# ============================================================
# RANKING STRATEGIES
# ============================================================

def _rank_rule(qs: QuerySet, user) -> Iterable[Listing]:
    """
    Default ranking:

      1. Listings whose business belongs to one of the user's
         interested categories come first.
      2. Then by the category's global popularity — categories
         that more users selected rank higher.
      3. Tie-break: newest first.

    Both tiers are DB-side CASE expressions, so the whole sort
    happens in SQL — no Python re-sort, no N+1.
    """
    user_cats = _user_interest_categories(user)
    popularity = _category_popularity()

    # ── Tier 1: user interest ─────────────────────────────
    if user_cats:
        interest_whens = [
            When(business__category_id=cid, then=2) for cid in user_cats
        ]
        interest_tier = Case(
            *interest_whens,
            default=0,
            output_field=IntegerField(),
        )
    else:
        interest_tier = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    # ── Tier 2: global popularity ─────────────────────────
    if popularity:
        pop_whens = [
            When(business__category_id=cid, then=count)
            for cid, count in popularity.items()
        ]
        pop_tier = Case(
            *pop_whens,
            default=0,
            output_field=IntegerField(),
        )
    else:
        pop_tier = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    return qs.annotate(
        _interest_tier=interest_tier,
        _pop_tier=pop_tier,
    ).order_by(
        "-_interest_tier",
        "-_pop_tier",
        "-created_at",
    )


def _rank_ai(qs: QuerySet, user) -> Iterable[Listing]:
    """
    PLACEHOLDER for AI / ML ranking.

    Receives the already-filtered queryset + the user. Must return
    an ordered iterable of Listing instances.
    """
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

    items = list(ordered[start:end])

    return items, total, params.strategy