# engagements/urls.py

from django.urls import path

from . import views


urlpatterns = [
    path(
        "follows/create/",
        views.create_follow,
        name="create-follow",
    ),
    path(
        "follows/",
        views.list_follows,
        name="list-follows",
    ),
    path(
        "follows/<uuid:business_id>/",
        views.delete_follow,
        name="delete-follow",
    ),
    path(
        "businesses/<uuid:business_id>/followers/count/",
        views.business_followers_count,
        name="business-followers-count",
    ),
]