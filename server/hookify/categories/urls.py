# categories/urls.py

from django.urls import path

from . import views


urlpatterns = [
    path(
        "all/",
        views.list_categories,
        name="list-categories",
    ),
    path(
        "<uuid:category_id>/subcategories/",
        views.list_subcategories,
        name="list-subcategories",
    ),
]