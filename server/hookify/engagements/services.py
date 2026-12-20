# engagements/services.py

from django.db import transaction
from django.db.models import F

from businesses.models import Businesses
from .models import UserFollow


# ============================================================
# FOLLOW BUSINESS
# ============================================================

@transaction.atomic
def follow_business(user, business_id):
    """
    Create a UserFollow and increment Businesses.follows_count.

    - Uses select_for_update() so concurrent requests serialize.
    - Returns (follow, created). `created` is False if the
      follow already existed (idempotent).
    """
    business = Businesses.objects.select_for_update().get(id=business_id)

    follow, created = UserFollow.objects.get_or_create(
        user=user,
        business=business,
    )

    if created:
        Businesses.objects.filter(id=business.id).update(
            follows_count=F("follows_count") + 1,
        )

    return follow, created


# ============================================================
# UNFOLLOW BUSINESS
# ============================================================

@transaction.atomic
def unfollow_business(user, business_id):
    """
    Delete a UserFollow and decrement Businesses.follows_count.
    Idempotent — returns False if the user wasn't following.
    """
    business = Businesses.objects.select_for_update().get(id=business_id)

    deleted, _ = UserFollow.objects.filter(
        user=user,
        business=business,
    ).delete()

    if deleted:
        Businesses.objects.filter(id=business.id).update(
            follows_count=F("follows_count") - 1,
        )

    return deleted > 0


# ============================================================
# GET FOLLOWERS COUNT
# ============================================================

def get_business_followers_count(business_id):
    """
    Return the current follower count for a business.
    Reads the denormalized column — no COUNT query.
    """
    business = Businesses.objects.only(
        "id",
        "follows_count",
    ).get(id=business_id)

    return business.follows_count