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
    Returns (follow, created).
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
# UNFOLLOW BUSINESS (idempotent)
# ============================================================

@transaction.atomic
def unfollow_business(user, business_id):
    """
    Delete a UserFollow and decrement Businesses.follows_count.
    Idempotent: returns deleted (bool).
    """
    business = Businesses.objects.select_for_update().get(id=business_id)

    follow = UserFollow.objects.filter(
        user=user,
        business=business,
    ).first()

    if follow is None:
        return False

    follow.delete()

    Businesses.objects.filter(id=business.id).update(
        follows_count=F("follows_count") - 1,
    )

    return True


# ============================================================
# GET FOLLOWERS COUNT
# ============================================================

def get_business_followers_count(business_id):
    business = Businesses.objects.only(
        "id",
        "follows_count",
    ).get(id=business_id)

    return business.follows_count