# search/controllers/fuzzy.py

from __future__ import annotations

from typing import Callable, Iterable


# ════════════════════════════════════════════════════════════
# NORMALISATION
# ════════════════════════════════════════════════════════════

def _norm(s: str) -> str:
    return " ".join((s or "").lower().split())


# ════════════════════════════════════════════════════════════
# DAMERAU–LEVENSHTEIN DISTANCE (with transpositions)
# ════════════════════════════════════════════════════════════

def damerau_levenshtein(a: str, b: str) -> int:
    """
    Optimal string alignment (restricted Damerau–Levenshtein) distance.
    Counts inserts, deletes, substitutions, AND adjacent transpositions
    as a single edit. "cwo" -> "cow" costs 1 (swap), not 2.
    """
    la, lb = len(a), len(b)
    if a == b:
        return 0
    if not la:
        return lb
    if not lb:
        return la

    # DP matrix (la+1) x (lb+1)
    d = [[0] * (lb + 1) for _ in range(la + 1)]
    for i in range(la + 1):
        d[i][0] = i
    for j in range(lb + 1):
        d[0][j] = j

    for i in range(1, la + 1):
        for j in range(1, lb + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            d[i][j] = min(
                d[i - 1][j] + 1,        # delete
                d[i][j - 1] + 1,        # insert
                d[i - 1][j - 1] + cost, # substitute
            )
            # transposition of adjacent chars
            if (
                i > 1 and j > 1
                and a[i - 1] == b[j - 2]
                and a[i - 2] == b[j - 1]
            ):
                d[i][j] = min(d[i][j], d[i - 2][j - 2] + 1)

    return d[la][lb]


def levenshtein_similarity(a: str, b: str) -> float:
    """
    Normalised edit-distance similarity: 1.0 = identical, 0.0 = maximally
    different. Based on the longer string's length.
    """
    a, b = _norm(a), _norm(b)
    if not a and not b:
        return 1.0
    if not a or not b:
        return 0.0
    if a == b:
        return 1.0
    dist = damerau_levenshtein(a, b)
    return max(0.0, 1.0 - dist / max(len(a), len(b)))


# ════════════════════════════════════════════════════════════
# BONUS SIGNALS (keep the good parts of the old matcher)
# ════════════════════════════════════════════════════════════

def prefix_bonus(query: str, target: str) -> float:
    q, t = _norm(query), _norm(target)
    if not q or not t:
        return 0.0
    return 1.0 if t.startswith(q) else 0.0


def contains_bonus(query: str, target: str) -> float:
    q, t = _norm(query), _norm(target)
    if not q or not t:
        return 0.0
    if q in t:
        return 1.0
    return 0.0


def token_similarity(query: str, target: str) -> float:
    """
    Per-token best-match via Damerau–Levenshtein. Handles multi-word
    queries like "jva hous" -> "java house".
    """
    q_tokens = _norm(query).split()
    t_tokens = _norm(target).split()
    if not q_tokens or not t_tokens:
        return 0.0

    hits = 0.0
    for q in q_tokens:
        best = 0.0
        for t in t_tokens:
            # Short tokens: allow 1 edit max, else too permissive
            sim = levenshtein_similarity(q, t)
            if sim > best:
                best = sim
        # Require a reasonably close match per token
        if best >= 0.6:
            hits += best
    return hits / len(q_tokens)


def token_edit_distance_match(query: str, target: str) -> float:
    """
    Fraction of query tokens that have an edit-distance match within
    a small budget inside the target tokens.
    Handles "cwo" -> "cow" (distance 1), "milkk" -> "milk" (distance 1).
    """
    q_tokens = _norm(query).split()
    t_tokens = _norm(target).split()
    if not q_tokens or not t_tokens:
        return 0.0

    hits = 0
    for q in q_tokens:
        # budget: 1 edit for tokens <=4 chars, 2 for longer
        budget = 1 if len(q) <= 4 else 2
        if any(damerau_levenshtein(q, t) <= budget for t in t_tokens):
            hits += 1
    return hits / len(q_tokens)


# ════════════════════════════════════════════════════════════
# COMPOSITE SCORE
# ════════════════════════════════════════════════════════════

def fuzzy_score(query: str, target: str) -> float:
    """
    Edit-distance-first blended score, 0..1. Higher = better match.

    Signals:
      - levenshtein  : full-string Damerau–Levenshtein similarity
      - token_edit   : per-token edit-distance budget match
      - token_sim    : per-token best similarity
      - prefix       : exact prefix bonus
      - contains     : exact substring bonus
    """
    q = _norm(query)
    t = _norm(target)
    if not q or not t:
        return 0.0

    # Exact match short-circuit
    if q == t:
        return 1.0

    lev = levenshtein_similarity(q, t)
    tok_edit = token_edit_distance_match(q, t)
    tok_sim = token_similarity(q, t)
    pref = prefix_bonus(q, t)
    cont = contains_bonus(q, t)

    # Short queries: edit distance alone is length-biased
    # (e.g. "cwo" vs "cow" = 0.67; vs "cows" = 0.50)
    if len(q) <= 3:
        return min(1.0, (
            0.55 * lev
            + 0.25 * pref
            + 0.20 * tok_edit
        ))

    return min(1.0, (
        0.40 * lev
        + 0.25 * tok_edit
        + 0.15 * tok_sim
        + 0.10 * pref
        + 0.10 * cont
    ))


# ════════════════════════════════════════════════════════════
# FILTER + RANK
# ════════════════════════════════════════════════════════════

def rank_by_fuzzy(
    query: str,
    items: Iterable,
    *,
    key: Callable,
    threshold: float = 0.30,
    limit: int = 20,
) -> list[tuple[float, object]]:
    """
    Score every item, keep those above `threshold`,
    sort high → low, cap at `limit`.
    """
    scored: list[tuple[float, object]] = []
    for it in items:
        s = fuzzy_score(query, key(it))
        if s >= threshold:
            scored.append((s, it))
    scored.sort(key=lambda x: x[0], reverse=True)
    return scored[:limit]