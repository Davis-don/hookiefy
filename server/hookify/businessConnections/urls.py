# businessConnections/urls.py

from django.urls import path

from . import views


urlpatterns = [
    path(
        "businesses/<uuid:business_id>/connections/suggestions/",
        views.suggest_connections,
        name="business-connection-suggestions",
    ),
    path(
        "businesses/<uuid:business_id>/connections/pending/",
        views.list_pending_connections,
        name="business-connection-pending",
    ),
    path(
        "businesses/<uuid:business_id>/connections/create/",
        views.create_connection,
        name="business-connection-create",
    ),
    path(
        "connections/<uuid:connection_id>/status/",
        views.update_connection_status,
        name="business-connection-update-status",
    ),
    path(
        "connections/<uuid:connection_id>/delete/",
        views.delete_connection,
        name="business-connection-delete",
    ),
]