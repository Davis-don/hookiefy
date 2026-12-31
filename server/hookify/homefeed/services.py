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
# SOCIAL GRAPH SIGNALS (B2B connections + followers)
# ============================================================

def _owned_business_ids(user) -> set[str]:
    """
    Business IDs the user OWNS. The user's personal follow graph
    is attached to the user, but the social expansion is
    business-to-business: we need the user's businesses to see
    who they are connected to and who follows them.
    """
    if not getattr(user, "is_authenticated", False):
        return set()

    from businesses.models import Businesses
    return {
        str(bid)
        for bid in Businesses.objects
        .filter(owner=user)
        .values_list("id", flat=True)
    }


def _accepted_connection_business_ids(business_ids: set[str]) -> set[str]:
    """
    Businesses that have an ACCEPTED B2B connection with any of
    the given businesses (either direction). This is the
    "business to business" hop of the social graph.
    """
    if not business_ids:
        return set()

    from businessConnections.models import BusinessConnection

    pairs = (
        BusinessConnection.objects
        .filter(
            status="accepted",
        )
        .filter(
            # requester in our set  OR  receiver in our set
            # (filtered in Python below to avoid two OR branches
            #  on a large table; the queryset is already narrowed
            #  by status="accepted")
        )
        .values_list("requester_id", "receiver_id")
    )

    out: set[str] = set()
    for req_id, rec_id in pairs:
        req_id = str(req_id)
        rec_id = str(rec_id)
        if req_id in business_ids:
            out.add(rec_id)
        if rec_id in business_ids:
            out.add(req_id)

    return out - business_ids


def _follower_business_ids_of(business_ids: set[str]) -> set[str]:
    """
    Businesses that FOLLOW any of the given businesses.

    A business B "follows" a business A when a user who owns B
    has a UserFollow row on A. We look up the owners of the
    given businesses, then find every Business owned by any
    user who follows one of those owners' businesses.

    Simpler and more direct reading of the requirement:
    "businesses followed by any business this owner owns" →
    we resolve owners of `business_ids`, then their followed
    businesses, then expand to all businesses those followers own.
    """
    if not business_ids:
        return set()

    from engagements.models import UserFollow
    from businesses.models import Businesses

    # Owners of the source businesses
    owner_ids = set(
        str(uid)
        for uid in Businesses.objects
        .filter(id__in=business_ids)
        .values_list("owner_id", flat=True)
    )
    if not owner_ids:
        return set()

    # Businesses that these owners follow
    followed = set(
        str(bid)
        for bid in UserFollow.objects
        .filter(user_id__in=owner_ids)
        .values_list("business_id", flat=True)
    )

    # All businesses owned by users who follow the source businesses
    follower_owner_ids = set(
        str(uid)
        for uid in UserFollow.objects
        .filter(business_id__in=business_ids)
        .values_list("user_id", flat=True)
    )
    follower_businesses = set(
        str(bid)
        for bid in Businesses.objects
        .filter(owner_id__in=follower_owner_ids)
        .values_list("id", flat=True)
    )

    return (followed | follower_businesses) - business_ids


def _social_expansion_ids(user, direct_followed: set[str]) -> tuple[set[str], set[str]]:
    """
    Build the two-hop social expansion for the feed.

    Returns (b2b_ids, follower_ids):

      b2b_ids      — businesses connected (accepted) to the user's
                     own businesses, OR to the user's directly
                     followed businesses.
      follower_ids — businesses owned by users who follow the
                     user's businesses / directly followed
                     businesses (i.e. "their followers").

    Direct follows are NOT included here — they are handled
    separately with the highest bonus tier.
    """
    owned = _owned_business_ids(user)

    # Seed the graph with the user's own businesses + what they follow
    seed = owned | direct_followed

    b2b_ids = _accepted_connection_business_ids(seed)
    follower_ids = _follower_business_ids_of(seed)

    # Never let a direct follow or an owned business be re-classified
    b2b_ids -= direct_followed | owned
    follower_ids -= direct_followed | owned | b2b_ids

    return b2b_ids, follower_ids


# ============================================================
# RANKING STRATEGIES
# ============================================================

def _rank_rule(qs: QuerySet, user) -> Iterable:
    """
    Score-based ranking (higher score wins, newest breaks ties):

      Social graph tiers (new):
        +300  from a directly followed business AND unseen-on-click
        +220  from a directly followed business (already opened)
        +160  from a B2B-connected business (unseen)
        +110  from a B2B-connected business (opened)
        + 90  from a business that follows the user's businesses (unseen)
        + 60  from a business that follows the user's businesses (opened)

      Behaviour tiers (existing):
        +100  unseen-on-click (non-followed)
        + 50  in user's interest categories
        +0-99 popularity bucket (capped; more pickers = higher)
        −  5  per prior impression (capped at −50)
        − 60  if the user has opened it

    Priority order enforced by the score magnitudes:

      1. Direct follows (unseen > opened)
      2. B2B connections of the user's businesses / follows
      3. Followers of the user's businesses / follows
      4. Everyone else (unseen > opened)
      5. Interest + popularity + fatigue as tiebreakers

    All in a single SQL query — no Python sort, no N+1.
    """
    user_cats = _user_interest_categories(user)
    popularity = _category_popularity()
    opened_ids = _seen_listing_ids(user)
    impression_counts = _impression_counts(user)
    followed_ids = followed_business_ids(user)

    b2b_ids, follower_ids = _social_expansion_ids(user, followed_ids)

    # ── Tier 1: direct follow bonus ──────────────────────────
    if followed_ids and opened_ids:
        follow_bonus = Case(
            When(business_id__in=followed_ids, pk__in=opened_ids, then=220),
            When(business_id__in=followed_ids, then=300),
            default=0,
            output_field=IntegerField(),
        )
    elif followed_ids:
        follow_bonus = Case(
            When(business_id__in=followed_ids, then=300),
            default=0,
            output_field=IntegerField(),
        )
    else:
        follow_bonus = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    # ── Tier 2: B2B connection bonus ─────────────────────────
    if b2b_ids and opened_ids:
        b2b_bonus = Case(
            When(business_id__in=b2b_ids, pk__in=opened_ids, then=110),
            When(business_id__in=b2b_ids, then=160),
            default=0,
            output_field=IntegerField(),
        )
    elif b2b_ids:
        b2b_bonus = Case(
            When(business_id__in=b2b_ids, then=160),
            default=0,
            output_field=IntegerField(),
        )
    else:
        b2b_bonus = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    # ── Tier 3: follower-of-my-business bonus ────────────────
    if follower_ids and opened_ids:
        follower_bonus = Case(
            When(business_id__in=follower_ids, pk__in=opened_ids, then=60),
            When(business_id__in=follower_ids, then=90),
            default=0,
            output_field=IntegerField(),
        )
    elif follower_ids:
        follower_bonus = Case(
            When(business_id__in=follower_ids, then=90),
            default=0,
            output_field=IntegerField(),
        )
    else:
        follower_bonus = Case(
            When(pk__isnull=False, then=0),
            default=0,
            output_field=IntegerField(),
        )

    # ── Unseen-on-click bonus (applies to everyone) ──────────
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
        _b2b_bonus=b2b_bonus,
        _follower_bonus=follower_bonus,
        _unseen_bonus=unseen_bonus,
        _opened_penalty=opened_penalty,
        _interest_bonus=interest_bonus,
        _pop_bonus=pop_bonus,
        _fatigue=fatigue,
    ).annotate(
        _score=(
            F("_follow_bonus")
            + F("_b2b_bonus")
            + F("_follower_bonus")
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