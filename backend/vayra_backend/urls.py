from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from store.views import CollectionViewSet, OfferViewSet, ProductViewSet

router = DefaultRouter()
router.register('products', ProductViewSet, basename='product')
router.register('collections', CollectionViewSet, basename='collection')
router.register('offers', OfferViewSet, basename='offer')

urlpatterns = [
    path('django-admin/', admin.site.urls),
    path('api/auth/', include('store.auth_urls')),
    path('api/', include(router.urls)),
]
