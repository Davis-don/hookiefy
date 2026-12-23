# userInterests/urls.py

from django.urls import path

from .views import my_interests


urlpatterns = [
    path("create/", my_interests, name="user-interests-create"),
]