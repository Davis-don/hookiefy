# listings/signals.py

from django.db.models.signals import post_delete
from django.dispatch import receiver

from account.controllers.cloudinary_utils import delete_image_from_cloudinary
from .models import ListingImage


@receiver(post_delete, sender=ListingImage)
def delete_listing_image_asset(sender, instance, **kwargs):
    """
    When a ListingImage row is deleted (directly, or via a
    listing's / business's CASCADE), remove its Cloudinary file.
    """
    if not instance.public_id:
        return
    try:
        delete_image_from_cloudinary(instance.public_id)
    except Exception as e:
        print(
            f"⚠️ Could not delete Cloudinary image "
            f"{instance.public_id}: {e}"
        )