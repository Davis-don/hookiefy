"""
Django settings for hookify project.
"""

from pathlib import Path
from datetime import timedelta
import os

from decouple import config
import dj_database_url


BASE_DIR = Path(__file__).resolve().parent.parent


# ============================================================
# CORE SECURITY SETTINGS
# ============================================================

SECRET_KEY = os.environ.get(
    "DJANGO_SECRET_KEY",
    "django-insecure-!mq$h7%9*#$=q8kr6$#+n5u&m5h&@0#tk++3keh%s+l12l6ac_",
)

DEBUG = os.environ.get("DEBUG", "True") == "True"


# ============================================================
# DOMAIN CONFIGURATION
# ============================================================

FRONTEND_URL = os.environ.get(
    "FRONTEND_URL",
    "https://youpata.kinstryx.co.ke",
).rstrip("/")


API_BASE_URL = os.environ.get(
    "API_BASE_URL",
    "https://hookiefy-server-7d6d.onrender.com",
).rstrip("/")


# ============================================================
# ALLOWED HOSTS
# ============================================================

ALLOWED_HOSTS = [
    host.strip()
    for host in os.environ.get(
        "ALLOWED_HOSTS",
        "localhost,"
        "127.0.0.1,"
        "hookiefy-server-7d6d.onrender.com,"
        "api.hookiefy.kinstryx.co.ke",
    ).split(",")
    if host.strip()
]


# ============================================================
# CSRF TRUSTED ORIGINS
# ============================================================

CSRF_TRUSTED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CSRF_TRUSTED_ORIGINS",
        "https://youpata.kinstryx.co.ke,"
        "https://api.hookiefy.kinstryx.co.ke,"
        "https://hookiefy-server-7d6d.onrender.com",
    ).split(",")
    if origin.strip()
]


# ============================================================
# APPLICATIONS
# ============================================================
#
# Only `account` and `businesses` are user apps here.
# All others were removed.
# ============================================================

INSTALLED_APPS = [
    "corsheaders",

    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",

    # Required for GinIndex / trigram search in businesses
    "django.contrib.postgres",

    "account",
    "businesses",
    "categories",
    "listings",
    "businessConnections",
    "homefeed",
    "engagements",
    "search",
    "UserInterest",
    "notifications",

    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
]


# ============================================================
# MIDDLEWARE
# ============================================================

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]


# ============================================================
# URL CONFIGURATION
# ============================================================

ROOT_URLCONF = "hookify.urls"


# ============================================================
# TEMPLATES
# ============================================================

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]


# ============================================================
# WSGI
# ============================================================

WSGI_APPLICATION = "hookify.wsgi.application"


# ============================================================
# DATABASE
# ============================================================

_DB_SSLMODE = config("DJANGO_DB_SSLMODE", default="require")
_DB_CONN_MAX_AGE = config("DJANGO_DB_CONN_MAX_AGE", default=0, cast=int)
_DB_CONNECT_TIMEOUT = config("DJANGO_DB_CONNECT_TIMEOUT", default=10, cast=int)
_DB_KEEPALIVES = config("DJANGO_DB_KEEPALIVES", default=1, cast=int)
_DB_KEEPALIVES_IDLE = config("DJANGO_DB_KEEPALIVES_IDLE", default=30, cast=int)
_DB_KEEPALIVES_INTERVAL = config("DJANGO_DB_KEEPALIVES_INTERVAL", default=10, cast=int)
_DB_KEEPALIVES_COUNT = config("DJANGO_DB_KEEPALIVES_COUNT", default=5, cast=int)

_DB_SSL_REQUIRE = _DB_SSLMODE != "disable"

DATABASES = {
    "default": dj_database_url.config(
        default=config("DATABASE_URL"),
        conn_max_age=_DB_CONN_MAX_AGE,
        ssl_require=_DB_SSL_REQUIRE,
        conn_health_checks=True,
    )
}

DATABASES["default"].setdefault("OPTIONS", {})
DATABASES["default"]["OPTIONS"].update({
    "sslmode": _DB_SSLMODE,
    "connect_timeout": _DB_CONNECT_TIMEOUT,
    "keepalives": _DB_KEEPALIVES,
    "keepalives_idle": _DB_KEEPALIVES_IDLE,
    "keepalives_interval": _DB_KEEPALIVES_INTERVAL,
    "keepalives_count": _DB_KEEPALIVES_COUNT,
})


# ============================================================
# AUTH USER MODEL
# ============================================================

AUTH_USER_MODEL = "account.Accounts"


# ============================================================
# DJANGO REST FRAMEWORK
# ============================================================

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
}


# ============================================================
# FILE UPLOAD LIMITS
# ============================================================

DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024   # 10 MB
FILE_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024    # 5 MB
DATA_UPLOAD_MAX_NUMBER_FILES = 100
DATA_UPLOAD_MAX_NUMBER_FIELDS = 20000


# ============================================================
# JWT CONFIGURATION
# ============================================================

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(days=365),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=1825),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
    "AUTH_HEADER_NAME": "HTTP_AUTHORIZATION",
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
    "UPDATE_LAST_LOGIN": False,
    "ALGORITHM": "HS256",
    "SIGNING_KEY": SECRET_KEY,
    "VERIFYING_KEY": None,
    "TOKEN_TYPE_CLAIM": "token_type",
    "JTI_CLAIM": "jti",
    "AUTH_TOKEN_CLASSES": (
        "rest_framework_simplejwt.tokens.AccessToken",
    ),
    "SLIDING_TOKEN_REFRESH_EXP_CLAIM": "refresh_exp",
    "SLIDING_TOKEN_LIFETIME": timedelta(days=365),
    "SLIDING_TOKEN_REFRESH_LIFETIME": timedelta(days=1825),
}


# ============================================================
# CORS
# ============================================================

default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    FRONTEND_URL,
    API_BASE_URL,
    "https://hookiefy-server-7d6d.onrender.com",
]


cors_env = os.environ.get("CORS_ALLOWED_ORIGINS", "")

if cors_env:
    cors_origins = [
        origin.strip()
        for origin in cors_env.split(",")
        if origin.strip()
    ]
else:
    cors_origins = default_origins.copy()


for origin in (FRONTEND_URL, API_BASE_URL):
    if origin not in cors_origins:
        cors_origins.append(origin)


CORS_ALLOWED_ORIGINS = cors_origins


CORS_ALLOW_ALL_ORIGINS = True if DEBUG else False
CORS_ALLOW_CREDENTIALS = True

CORS_ALLOW_METHODS = ["DELETE", "GET", "OPTIONS", "PATCH", "POST", "PUT"]

CORS_ALLOW_HEADERS = [
    "accept",
    "accept-encoding",
    "authorization",
    "content-type",
    "dnt",
    "origin",
    "user-agent",
    "x-csrftoken",
    "x-requested-with",
    "x-custom-header",
]

CORS_PREFLIGHT_MAX_AGE = 86400


# ============================================================
# CSRF
# ============================================================

csrf_env = os.environ.get("CSRF_TRUSTED_ORIGINS", "")

if csrf_env:
    csrf_origins = [
        origin.strip()
        for origin in csrf_env.split(",")
        if origin.strip()
    ]
else:
    csrf_origins = [
        FRONTEND_URL,
        API_BASE_URL,
        "https://hookiefy-server-7d6d.onrender.com",
    ]

if FRONTEND_URL not in csrf_origins:
    csrf_origins.append(FRONTEND_URL)

if API_BASE_URL not in csrf_origins:
    csrf_origins.append(API_BASE_URL)

CSRF_TRUSTED_ORIGINS = csrf_origins


# ============================================================
# SESSION / CSRF COOKIES
# ============================================================

SESSION_COOKIE_SECURE = os.environ.get("SESSION_COOKIE_SECURE", "False") == "True"
CSRF_COOKIE_SECURE = os.environ.get("CSRF_COOKIE_SECURE", "False") == "True"
SESSION_COOKIE_HTTPONLY = True
CSRF_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_SAMESITE = "Lax"


# ============================================================
# INTERNATIONALIZATION
# ============================================================

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True


# ============================================================
# STATIC FILES
# ============================================================

STATIC_URL = "static/"


# ============================================================
# PRODUCTION SECURITY
# ============================================================

if not DEBUG:
    SECURE_SSL_REDIRECT = True
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_HSTS_SECONDS = 31536000
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True


# ============================================================
# LOGGING
# ============================================================

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "verbose": {
            "format": "{levelname} {asctime} {module} {process:d} {thread:d} {message}",
            "style": "{",
        },
        "simple": {
            "format": "{levelname} {message}",
            "style": "{",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "verbose",
        },
    },
    "loggers": {
        "django.request": {
            "handlers": ["console"],
            "level": "DEBUG" if DEBUG else "ERROR",
            "propagate": True,
        },
        "django.security.csrf": {
            "handlers": ["console"],
            "level": "DEBUG" if DEBUG else "INFO",
            "propagate": True,
        },
    },
}