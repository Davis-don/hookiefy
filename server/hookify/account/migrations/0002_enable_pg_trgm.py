from django.db import migrations
from django.contrib.postgres.operations import TrigramExtension


class Migration(migrations.Migration):

    dependencies = [
        ("account", "0001_initial"),   # ← THIS IS THE FIX
    ]

    operations = [
        TrigramExtension(),
    ]