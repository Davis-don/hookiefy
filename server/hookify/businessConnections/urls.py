# businessConnections/urls.py

from django.urls import path

from . import views


urlpatterns = [
    path(
        "businesses/<uuid:business_id>/connections/suggestions/",
        views.suggest_connections,
        name="business-connection-suggestions",
    ),
]