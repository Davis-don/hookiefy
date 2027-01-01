# businesses/urls.py
#
# PHASE 1 — CREATE BUSINESS + LOCATION LOOKUP.

from django.urls import path
from . import views


urlpatterns = [
    # ── Business creation ─────────────────────────────────
    path(
        "create/",
        views.create_business,
        name="create-business",
    ),

    # ── Location lookups (public) ─────────────────────────
    path(
        "countries/",
        views.list_countries,
        name="list-countries",
    ),
    path(
        "administrative-areas/",
        views.list_administrative_areas,
        name="list-administrative-areas",
    ),
    path(
        "localities/",
        views.list_localities,
        name="list-localities",
    ),
    path("businesses/mine/", views.list_my_businesses, name="list-my-businesses"),
]