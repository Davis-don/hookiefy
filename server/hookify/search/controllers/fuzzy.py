# search/controllers/fuzzy.py

from __future__ import annotations

from typing import Iterable


# ════════════════════════════════════════════════════════════
# NORMALISATION
# ════════════════════════════════════════════════════════════

def _norm(s: str) -> str:
    return " ".join((s or "").lower().split())


# ════════════════════════════════════════════════════════════
# TRIGRAMS
# ════════════════════════════════════════════════════════════

def _trigrams(s: str) -> set[str]:
    """Trigram set with boundary padding."""
    s = _norm(s)
    if not s:
        return set()
    padded = f"~{s}~"
    if len(padded) < 3:
        return {padded}
    return {padded[i:i + 3] for i in range(len(padded) - 2)}


# ════════════════════════════════════════════════════════════
# SIMILARITY SCORES
# ════════════════════════════════════════════════════════════

def trigram_similarity(a: str, b: str) -> float:
    """Jaccard similarity over trigram sets. 0..1."""
    ta, tb = _trigrams(a), _trigrams(b)
    if not ta or not tb:
        return 0.0
    inter = ta & tb
    union = ta | tb
    return len(inter) / len(union) if union else 0.0


def token_similarity(query: str, target: str) -> float:
    """
    Fraction of query tokens that appear (as substring) inside
    any target token.
    """
    q_tokens = _norm(query).split()
    t_tokens = _norm(target).split()
    if not q_tokens or not t_tokens:
        return 0.0

    hits = 0
    for q in q_tokens:
        if any(q in t or t in q for t in t_tokens):
            hits += 1
    return hits / len(q_tokens)


def prefix_bonus(query: str, target: str) -> float:
    """1.0 when target starts with query."""
    q, t = _norm(query), _norm(target)
    if not q or not t:
        return 0.0
    return 1.0 if t.startswith(q) else 0.0


def contains_bonus(query: str, target: str) -> float:
    """
    1.0 when query appears as a substring anywhere in the target.
    Handles "java" → "Java House Westlands" (substring not prefix).
    Partial credit (0.5) for word-level matches.
    """
    q, t = _norm(query), _norm(target)
    if not q or not t:
        return 0.0
    if q in t:
        return 1.0
    # Word-level containment: all query tokens appear somewhere
    q_tokens = q.split()
    t_tokens = t.split()
    if not q_tokens:
        return 0.0
    hits = sum(1 for qtok in q_tokens if any(qtok in ttok or ttok in qtok for ttok in t_tokens))
    return 0.5 * (hits / len(q_tokens))


def subsequence_similarity(query: str, target: str) -> float:
    """
    Fraction of the query characters that appear in the target
    IN ORDER. Handles typo/short queries like "jva" → "java" (1.0).
    Returns 0 when not a subsequence at all.
    """
    q, t = _norm(query), _norm(target)
    if not q or not t:
        return 0.0

    i = 0
    for ch in t:
        if i < len(q) and q[i] == ch:
            i += 1

    # Full subsequence: every char of q appeared, in order.
    if i == len(q):
        return 1.0
    # Partial credit proportional to how much of q was matched in order
    return i / len(q)


# ════════════════════════════════════════════════════════════
# COMPOSITE SCORE
# ════════════════════════════════════════════════════════════

def fuzzy_score(query: str, target: str) -> float:
    """
    Blended score, 0..1 (roughly). Higher = better match.

    Five signals — each addresses a different case:
      - prefix       : "java" → "Java House" (starts with)
      - contains     : "house" → "Java House" (substring / token)
      - token        : word-level fuzzy ("jva house" → "java house")
      - trigram      : general typo tolerance (2+ char words)
      - subsequence  : short queries / typos ("jva" → "java")

    Weights sum to 1.0.
    """
    # Short query → skip trigram Jaccard (too length-biased) and lean
    # on subsequence + token matching.
    if len(_norm(query)) <= 3:
        return (
            0.35 * prefix_bonus(query, target)
            + 0.35 * contains_bonus(query, target)
            + 0.30 * subsequence_similarity(query, target)
        )

    return (
        0.25 * prefix_bonus(query, target)
        + 0.20 * contains_bonus(query, target)
        + 0.20 * token_similarity(query, target)
        + 0.25 * trigram_similarity(query, target)
        + 0.10 * subsequence_similarity(query, target)
    )


# ════════════════════════════════════════════════════════════
# FILTER + RANK
# ════════════════════════════════════════════════════════════

def rank_by_fuzzy(
    query: str,
    items: Iterable,
    *,
    key: callable,
    threshold: float = 0.25,
    limit: int = 20,
) -> list[tuple[float, object]]:
    """
    Score every item and keep those above `threshold`.
    Returns `(score, item)` tuples, sorted high → low.
    """
    scored: list[tuple[float, object]] = []
    for it in items:
        s = fuzzy_score(query, key(it))
        if s >= threshold:
            scored.append((s, it))

    scored.sort(key=lambda x: x[0], reverse=True)
    return scored[:limit]