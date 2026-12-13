from django.urls import path, include, re_path
from django.views.static import serve
from money.view.view import main_template
from service.settings import MEDIA_ROOT, STATIC_ROOT

urlpatterns = [
    path("", include("authentication.urls")),
    path("", include("money.urls")),
    path("", include("api.urls")),
    re_path(r"^media/(?P<path>.*)$", serve, {"document_root": MEDIA_ROOT}),
    re_path(r"^static/(?P<path>.*)$", serve, {"document_root": STATIC_ROOT}),
    # catch-all: любой путь вне api/media/static отдаёт index.html —
    # SPA-маршруты (/dashboard и т.п.) открываются прямой ссылкой и
    # переживают перезагрузку страницы (React Router v7, BrowserRouter)
    re_path(r"^(?!(?:api|media|static)(?:/|$)).*$", main_template),
]
