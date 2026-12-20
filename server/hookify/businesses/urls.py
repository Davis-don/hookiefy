# businesses/urls.py

from django.urls import path
from . import views

urlpatterns = [
    # Categories
    path("categories/", views.list_categories, name="list-categories"),
    path("categories/create/", views.create_category, name="create-category"),
    path("categories/<uuid:category_id>/update/", views.update_category,
         name="update-category"),
    path("categories/<uuid:category_id>/delete/", views.delete_category,
         name="delete-category"),

    # Businesses — public (no auth)
    path(
        "public/businesses/<uuid:business_id>/",
        views.public_business_detail,
        name="public-business-detail",
    ),

    # Businesses — owner / authenticated
    path("create/", views.create_business, name="create-business"),
    path("businesses/mine/", views.list_my_businesses, name="list-my-businesses"),
    path("businesses/all/", views.list_all_businesses, name="list-all-businesses"),

    path("businesses/<uuid:business_id>/", views.retrieve_business,
         name="retrieve-business"),
    path("businesses/<uuid:business_id>/details/",
         views.retrieve_business_details, name="retrieve-business-details"),
    path("businesses/<uuid:business_id>/update/",
         views.update_business, name="update-business"),
    path("businesses/<uuid:business_id>/status/",
         views.update_business_status, name="update-business-status"),
    path("businesses/<uuid:business_id>/delete/",
         views.delete_business, name="delete-business"),
]