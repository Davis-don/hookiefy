# homefeed/urls.py

from django.urls import path

from . import views

urlpatterns = [
    path("mine/", views.home_feed, name="home-feed"),
]