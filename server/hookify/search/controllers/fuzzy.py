# search/controllers/fuzzy.py

from __future__ import annotations

from typing import Callable, Iterable

# ────────────────────────────────────────────────────────────
# STOPWORDS — NLTK base + search-query extras
# ────────────────────────────────────────────────────────────
# Requires:
#   pip install nltk
#   python -c "import nltk; nltk.download('stopwords')"
#
# If NLTK isn't installed we fall back to a small inline set so the
# module still imports and runs.

try:
    from nltk.corpus import stopwords as _nltk_stopwords
    _NLTK_BASE = set(_nltk_stopwords.words("english"))
except Exception:  # nltk missing or corpus not downloaded
    _NLTK_BASE = {
        "i", "me", "my", "we", "our", "you", "your", "he", "him", "his",
        "she", "her", "it", "its", "they", "them", "what", "which", "who",
        "this", "that", "these", "those", "am", "is", "are", "was", "were",
        "be", "been", "being", "have", "has", "had", "do", "does", "did",
        "a", "an", "the", "and", "but", "if", "or", "because", "as", "until",
        "while", "of", "at", "by", "for", "with", "about", "against",
        "between", "into", "through", "during", "before", "after", "above",
        "below", "to", "from", "up", "down", "in", "out", "on", "off",
        "over", "under", "again", "further", "then", "once", "here", "there",
        "when", "where", "why", "how", "all", "any", "both", "each", "few",
        "more", "most", "other", "some", "such", "no", "nor", "not", "only",
        "own", "same", "so", "than", "too", "very", "can", "will", "just",
        "should", "now",
    }

# Words that are meaningful in a listing but NLTK would strip.
# Remove them from the base list so they stay searchable.
_KEEP = {
    "under", "before", "after", "between", "above", "below",
    "over", "up", "down", "in", "out", "on", "off",
    "off", "no", "not", "own", "same", "very",
}

# Search-query filler words that NLTK does NOT include.
_SEARCH_EXTRAS = {
    "look", "looking", "want", "wanted", "need", "needed",
    "find", "finding", "search", "searching", "seek", "seeking",
    "show", "showing", "give", "giving", "get", "getting",
    "see", "seeing", "browse", "browsing", "check", "checking",
    "please", "kindly", "help", "thank", "thanks",
    "buy", "buying", "purchase", "purchasing",
    "sell", "selling", "sale", "offer", "offering",
    "hire", "hiring", "rent", "renting", "book", "booking",
    "order", "ordering", "reserve", "reserving",
    "iam", "im", "ive", "id", "ill", "youre", "theyre",
    "dont", "doesnt", "didnt", "cant", "wont", "isnt", "arent",
    "thing", "things", "stuff", "something", "anything",
    "around", "near", "nearby", "close", "closeby",
}

STOPWORDS: frozenset[str] = frozenset(
    (_NLTK_BASE - _KEEP) | _SEARCH_EXTRAS
)


# ════════════════════════════════════════════════════════════
# NORMALISATION
# ════════════════════════════════════════════════════════════

def _norm(s: str) -> str:
    return " ".join((s or "").lower().split())


def _strip_stopwords(s: str) -> str:
    """
    Lowercase, split on whitespace, drop stopwords, rejoin.
    Returns "" if nothing remains.
    """
    tokens = _norm(s).split()
    if not tokens:
        return ""
    kept = [t for t in tokens if t not in STOPWORDS]
    return " ".join(kept)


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
# BONUS SIGNALS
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
    q_tokens = [t for t in _norm(query).split() if t not in STOPWORDS]
    t_tokens = [t for t in _norm(target).split() if t not in STOPWORDS]
    if not q_tokens or not t_tokens:
        return 0.0

    hits = 0.0
    for q in q_tokens:
        best = 0.0
        for t in t_tokens:
            sim = levenshtein_similarity(q, t)
            if sim > best:
                best = sim
        if best >= 0.6:
            hits += best
    return hits / len(q_tokens)


def token_edit_distance_match(query: str, target: str) -> float:
    """
    Fraction of query tokens that have an edit-distance match within
    a small budget inside the target tokens.
    """
    q_tokens = [t for t in _norm(query).split() if t not in STOPWORDS]
    t_tokens = [t for t in _norm(target).split() if t not in STOPWORDS]
    if not q_tokens or not t_tokens:
        return 0.0

    hits = 0
    for q in q_tokens:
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

    Stopwords are stripped from BOTH query and target before scoring,
    so noise never dilutes the result.
    """
    q = _strip_stopwords(query)
    t = _strip_stopwords(target)

    if not q or not t:
        return 0.0

    if q == t:
        return 1.0

    lev = levenshtein_similarity(q, t)
    tok_edit = token_edit_distance_match(q, t)
    tok_sim = token_similarity(q, t)
    pref = prefix_bonus(q, t)
    cont = contains_bonus(q, t)

    # Short queries: distance alone is length-biased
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