# businessConnections/urls.py

from django.urls import path

from . import views


urlpatterns = [
    # ── Connections ────────────────────────────────────────
    path(
        "connections/",
        views.list_connections,
        name="list-business-connections",
    ),

    # NEW: business-scoped create (user must own <business_id>)
    path(
        "businesses/<uuid:business_id>/connections/create/",
        views.create_connection,
        name="create-business-connection",
    ),

    path(
        "connections/<uuid:connection_id>/",
        views.retrieve_connection,
        name="retrieve-business-connection",
    ),
    path(
        "connections/<uuid:connection_id>/status/",
        views.update_connection_status,
        name="update-business-connection-status",
    ),
    path(
        "connections/<uuid:connection_id>/delete/",
        views.delete_connection,
        name="delete-business-connection",
    ),

    # ── Messages ───────────────────────────────────────────
    path(
        "connections/<uuid:connection_id>/messages/",
        views.list_connection_messages,
        name="list-connection-messages",
    ),
    path(
        "connections/<uuid:connection_id>/messages/create/",
        views.create_connection_message,
        name="create-connection-message",
    ),
]