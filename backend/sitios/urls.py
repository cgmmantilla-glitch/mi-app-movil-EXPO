from django.urls import path
from .views import SitioListView, SitioDetailView

urlpatterns = [
    path('sitios/', SitioListView.as_view(), name='lista-sitios'),
    path('sitios/<str:sitio_id>/', SitioDetailView.as_view(), name='detalle-sitio'),
]