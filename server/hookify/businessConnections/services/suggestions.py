# businessConnections/services/suggestions.py
"""
Business-to-business connection suggestions.

Ranking is driven by *taxonomy overlap*: a business has a `category`
and its listings each carry a `category` + `subcategory`. Another
business is a good suggestion when it operates in the same category
and, more importantly, shares subcategories with us.

Why subcategory overlap matters:
  - "Automotive" is broad.
  - A business whose listings are mostly "Car Parts → Brakes" is
    far more relevant to another "Brakes" seller than to a generic
    car-wash. Overlap on subcategories sharpens the match.

The module exposes:
  - `suggest_businesses(business, limit=20, exclude_ids=None)`
    → list of ranked `Businesses` (unsaved, annotated).
  - Each suggestion carries `.match_score` and `.match_reasons`
    so the UI can show *why* it was suggested.

Everything is pure ORM + Python aggregation — no external service,
no cached table yet. That keeps it easy to swap or extend.
"""

from __future__ import annotations

from collections import Counter
from typing import Iterable

from django.db.models import Q, QuerySet

from businesses.models import Businesses
from businessConnections.models import BusinessConnection
from listings.models import Listing


# ------------------------------------------------------------
# Tunable weights — one place to re-balance the algorithm.
# ------------------------------------------------------------

WEIGHT_SAME_CATEGORY = 10
WEIGHT_SHARED_SUBCATEGORY = 4       # per shared subcategory
WEIGHT_SHARED_LISTING_TYPE = 1      # per shared listing_type
WEIGHT_RECIPROCAL_STATUS = 2        # bonus for active+verified peers


# ------------------------------------------------------------
# Public entry point
# ------------------------------------------------------------

def suggest_businesses(
    business: Businesses,
    *,
    limit: int = 20,
    exclude_ids: Iterable[str] | None = None,
) -> list[Businesses]:
    """
    Return up to `limit` businesses most likely to be a good
    connection for `business`, ranked by match_score desc.

    Parameters
    ----------
    business : Businesses
        The business we're generating suggestions *for*.
    limit : int
        Max suggestions to return.
    exclude_ids : iterable of UUID, optional
        Businesses to always exclude (already connected, blocked,
        self, etc.).
    """
    exclude = set(exclude_ids or [])
    exclude.add(business.id)

    # 1. Build our taxonomy fingerprint.
    my_subcats, my_types = _taxonomy_fingerprint(business)

    # 2. Candidate pool — everyone in the same top-level category.
    candidates = _candidate_pool(business, exclude)

    # 3. Score each candidate.
    scored: list[tuple[int, Businesses, list[str]]] = []
    for cand in candidates:
        cand_subcats, cand_types = _taxonomy_fingerprint(cand)
        score, reasons = _score(
            business,
            cand,
            my_subcats=my_subcats,
            my_types=my_types,
            cand_subcats=cand_subcats,
            cand_types=cand_types,
        )
        if score <= 0:
            continue
        cand.match_score = score
        cand.match_reasons = reasons
        scored.append((score, cand, reasons))

    # 4. Sort + trim.
    scored.sort(key=lambda row: (-row[0], row[1].name))
    return [row[1] for row in scored[:limit]]


# ------------------------------------------------------------
# Candidate pool
# ------------------------------------------------------------

def _candidate_pool(
    business: Businesses,
    exclude_ids: set,
) -> QuerySet[Businesses]:
    """
    Everyone in the same category as `business`, still active,
    not already excluded.
    """
    return (
        Businesses.objects
        .filter(category=business.category)
        .filter(status="active")
        .exclude(id__in=exclude_ids)
        .only(
            "id", "name", "category_id", "logo_url",
            "verification_status", "status", "created_at",
        )
    )


# ------------------------------------------------------------
# Taxonomy fingerprint
# ------------------------------------------------------------

def _taxonomy_fingerprint(business: Businesses) -> tuple[Counter, Counter]:
    """
    Return two Counters describing what this business actually does:

      subcats: Counter[subcategory_id] → number of listings using it
      types:   Counter[listing_type]   → number of listings using it

    Counters (not sets) so a business with 10 listings in "Brakes"
    scores higher than one with a single "Brakes" listing.
    """
    rows = (
        Listing.objects
        .filter(business=business, status="active")
        .values_list("subcategory_id", "listing_type")
    )

    subcats: Counter = Counter()
    types: Counter = Counter()
    for subcat_id, listing_type in rows:
        if subcat_id:
            subcats[subcat_id] += 1
        if listing_type:
            types[listing_type] += 1
    return subcats, types


# ------------------------------------------------------------
# Scoring
# ------------------------------------------------------------

def _score(
    me: Businesses,
    cand: Businesses,
    *,
    my_subcats: Counter,
    my_types: Counter,
    cand_subcats: Counter,
    cand_types: Counter,
) -> tuple[int, list[str]]:
    """
    Score a candidate and return (score, reasons).

    `reasons` are short human-readable strings the UI can show as
    "why suggested" chips, e.g. ["Automotive", "Shares: Brakes, Tyres"].
    """
    score = 0
    reasons: list[str] = []

    # 1. Same top-level category — the baseline signal.
    if me.category_id and cand.category_id and me.category_id == cand.category_id:
        score += WEIGHT_SAME_CATEGORY
        reasons.append(_category_label(me.category_id))

    # 2. Shared subcategories — the real signal.
    shared_subcats = set(my_subcats) & set(cand_subcats)
    if shared_subcats:
        contribution = 0
        for sid in shared_subcats:
            overlap = min(my_subcats[sid], cand_subcats[sid], 5)
            contribution += overlap * WEIGHT_SHARED_SUBCATEGORY
        score += contribution
        reasons.append("Shares: " + ", ".join(_subcat_labels(shared_subcats)))

    # 3. Shared listing_type — weaker, useful for broad categories.
    shared_types = set(my_types) & set(cand_types)
    if shared_types:
        score += len(shared_types) * WEIGHT_SHARED_LISTING_TYPE
        reasons.append("Same type: " + ", ".join(sorted(shared_types)))

    # 4. Quality bonus — verified + active peers get a small bump.
    if cand.verification_status == "verified":
        score += WEIGHT_RECIPROCAL_STATUS
    if cand.status == "active":
        score += WEIGHT_RECIPROCAL_STATUS

    return score, reasons


# ------------------------------------------------------------
# Label helpers (memoized in-process)
# ------------------------------------------------------------

_CATEGORY_LABEL_CACHE: dict[str, str] = {}
_SUBCATEGORY_LABEL_CACHE: dict[str, str] = {}


def _category_label(category_id: str) -> str:
    if category_id not in _CATEGORY_LABEL_CACHE:
        from categories.models import Category
        name = (
            Category.objects
            .filter(id=category_id)
            .values_list("name", flat=True)
            .first()
        )
        _CATEGORY_LABEL_CACHE[category_id] = name or ""
    return _CATEGORY_LABEL_CACHE[category_id]


def _subcat_labels(subcat_ids: set[str]) -> list[str]:
    missing = [sid for sid in subcat_ids if sid not in _SUBCATEGORY_LABEL_CACHE]
    if missing:
        from categories.models import Subcategory
        rows = Subcategory.objects.filter(id__in=missing).values_list("id", "name")
        for sid, name in rows:
            _SUBCATEGORY_LABEL_CACHE[sid] = name
    return sorted(_SUBCATEGORY_LABEL_CACHE.get(sid, "") for sid in subcat_ids)