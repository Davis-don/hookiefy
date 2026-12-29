# homefeed/services.py

from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

from django.db.models import QuerySet, Count, Case, When, IntegerField, F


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
# CATEGORY SIGNALS (interests + global popularity)
# ============================================================

def _get_user_interest_model():
    """
    Lazy import so a misnamed app label can never break module
    import at Django startup. Tries both common spellings.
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
# BEHAVIOUR SIGNALS (opens + impressions + follows)
# ============================================================

def _seen_listing_ids(user) -> set[str]:
    """Listings the user has OPENED (clicked into detail)."""
    if not getattr(user, "is_authenticated", False):
        return set()

    from listings.models import ListingView
    return {
        str(lid)
        for lid in ListingView.objects
        .filter(user=user)
        .values_list("listing_id", flat=True)
    }


def _impression_counts(user) -> dict[str, int]:
    """Map listing_id → how many times the user has SEEN it in the feed."""
    if not getattr(user, "is_authenticated", False):
        return {}

    from listings.models import ListingImpression
    return {
        str(lid): count
        for lid, count in (
            ListingImpression.objects
            .filter(user=user)
            .values_list("listing_id", "impression_count")
        )
    }


def followed_business_ids(user) -> set[str]:
    """Business IDs the user currently follows. Empty set if anonymous."""
    if not getattr(user, "is_authenticated", False):
        return set()

    from engagements.models import UserFollow
    return {
        str(bid)
        for bid in UserFollow.objects
        .filter(user=user)
        .values_list("business_id", flat=True)
    }


# ============================================================
# RANKING STRATEGIES
# ============================================================

def _rank_rule(qs: QuerySet, user) -> Iterable:
    """
    Score-based ranking (higher score wins, newest breaks ties):

      +200  from a followed business AND unseen-on-click
      +120  from a followed business (already opened)
      +100  unseen-on-click (non-followed)
      + 50  in user's interest categories
      +0-99 popularity bucket (capped; more pickers = higher)
      −  5  per prior impression (capped at −50)
      − 60  if the user has opened it

    Followed + unseen always beats everything else, so a fresh
    listing from a followed business lands at the top of the feed.
    All in a single SQL query — no Python sort, no N+1.
    """
    user_cats = _user_interest_categories(user)
    popularity = _category_popularity()
    opened_ids = _seen_listing_ids(user)
    impression_counts = _impression_counts(user)
    followed_ids = followed_business_ids(user)

    # ── Follow bonus ─────────────────────────────────────────
    # Two tiers: followed+unseen (+200) beats followed+opened (+120).
    if followed_ids and opened_ids:
        follow_bonus = Case(
            When(business_id__in=followed_ids, pk__in=opened_ids, then=120),
            When(business_id__in=followed_ids, then=200),
            default=0,
            output_field=IntegerField(),
        )
    elif followed_ids:
        follow_bonus = Case(
            When(business_id__in=followed_ids, then=200),
            default=0,
            output_field=IntegerField(),
        )
    else:
        follow_bonus = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    # ── Unseen-on-click bonus ────────────────────────────────
    if opened_ids:
        unseen_bonus = Case(
            When(pk__in=opened_ids, then=0),
            default=100,
            output_field=IntegerField(),
        )
        opened_penalty = Case(
            When(pk__in=opened_ids, then=-60),
            default=0,
            output_field=IntegerField(),
        )
    else:
        unseen_bonus = Case(
            When(pk__isnull=False, then=100),
            default=100,
            output_field=IntegerField(),
        )
        opened_penalty = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    # ── Interest bonus ───────────────────────────────────────
    if user_cats:
        interest_whens = [
            When(business__category_id=cid, then=50) for cid in user_cats
        ]
        interest_bonus = Case(
            *interest_whens,
            default=0,
            output_field=IntegerField(),
        )
    else:
        interest_bonus = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    # ── Popularity bonus (capped at 99) ──────────────────────
    if popularity:
        pop_whens = [
            When(business__category_id=cid, then=min(count, 99))
            for cid, count in popularity.items()
        ]
        pop_bonus = Case(
            *pop_whens,
            default=0,
            output_field=IntegerField(),
        )
    else:
        pop_bonus = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    # ── Impression fatigue (−5 per show, capped at −50) ──────
    if impression_counts:
        fatigue_whens = [
            When(pk=lid, then=-min(count, 10) * 5)
            for lid, count in impression_counts.items()
        ]
        fatigue = Case(
            *fatigue_whens,
            default=0,
            output_field=IntegerField(),
        )
    else:
        fatigue = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    return qs.annotate(
        _follow_bonus=follow_bonus,
        _unseen_bonus=unseen_bonus,
        _opened_penalty=opened_penalty,
        _interest_bonus=interest_bonus,
        _pop_bonus=pop_bonus,
        _fatigue=fatigue,
    ).annotate(
        _score=(
            F("_follow_bonus")
            + F("_unseen_bonus")
            + F("_opened_penalty")
            + F("_interest_bonus")
            + F("_pop_bonus")
            + F("_fatigue")
        )
    ).order_by("-_score", "-created_at")


def _rank_ai(qs: QuerySet, user) -> Iterable:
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