from django.urls import path

from . import views

urlpatterns = [
    path("", views.list_notifications, name="notification-list"),
    path("unread-count/", views.unread_count, name="notification-unread-count"),
    path("read-all/", views.mark_all_read, name="notification-read-all"),
    path("clear/", views.delete_all_notifications, name="notification-clear"),
    path("<uuid:notification_id>/read/", views.mark_notification_read, name="notification-read"),
    path("<uuid:notification_id>/unread/", views.mark_notification_unread, name="notification-unread"),
    path("<uuid:notification_id>/", views.delete_notification, name="notification-delete"),
]